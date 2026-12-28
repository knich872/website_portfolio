
{
const C=window.SEKIREI, ja=C.lang==='ja';
const R={}; C.rooms.forEach(r=>R[r[0]]={en:r[1],ja:r[2],p:r[3]});
const yen=n=>'¥'+n.toLocaleString('en-US');
const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Tokyo'}));
// rate for a night: weekends and holidays cost more (sample pricing)
const rate=(room,d)=>{const base=R[room].p, w=d.getDay(); return base+((w===5||w===6)?12000:0)};
const full=d=>((d.getDate()*7+d.getMonth()*3)%11)===0;
// Home quote bar
const ci=document.getElementById('ci');
if(ci){
  const d0=new Date(now); d0.setDate(now.getDate()+14); ci.valueAsDate=new Date(Date.UTC(d0.getFullYear(),d0.getMonth(),d0.getDate()));
  const ni=document.getElementById('ni'), gu=document.getElementById('gu');
  function q(){const g=+gu.value,n=+ni.value; const d=new Date(ci.value||d0); let tot=0;
    for(let i=0;i<n;i++){const x=new Date(d); x.setDate(d.getDate()+i); tot+=rate('valley',x)*(g>2?(1+0.45*(g-2)):1);}
    document.getElementById('qp').textContent=(ja?'':'From ')+yen(Math.round(tot/100)*100)+(ja?'〜':'');
    document.getElementById('qs').textContent=ja?(g+'名・'+n+'泊・2食付き'):(g+(g>1?' guests':' guest')+' · '+n+(n>1?' nights':' night')+' · dinner & breakfast');
    document.getElementById('qgo').href=document.getElementById('qgo').href.split('?')[0]+'?ci='+ci.value+'&n='+n+'&g='+g;}
  [ci,ni,gu].forEach(e=>e.addEventListener('change',q)); q();
}
// Bath timeline
const ax=document.getElementById('axis');
if(ax){ for(let h=0;h<24;h++){const s=document.createElement('span');s.textContent=h;ax.appendChild(s)}
  const nh=now.getHours()+now.getMinutes()/60;
  document.querySelectorAll('.track').forEach(tr=>{
    tr.dataset.s.split('|').forEach(p=>{const a=p.split(','),seg=document.createElement('i');seg.className='seg'+(tr.dataset.p?' p':'');seg.style.left=(a[0]/24*100)+'%';seg.style.width=((a[1]-a[0])/24*100)+'%';tr.appendChild(seg)});
    const l=document.createElement('i');l.className='now';l.style.left=(nh/24*100)+'%';tr.appendChild(l);});
}
// Booking calendar
const cal=document.getElementById('cal');
if(cal){
  const P=new URLSearchParams(location.search);
  const st={room:P.get('room')&&R[P.get('room')]?P.get('room'):C.rooms[0][0], g:+(P.get('g')||2), a:null, b:null, m:new Date(now.getFullYear(),now.getMonth(),1)};
  if(P.get('ci')){const d=new Date(P.get('ci')+'T00:00'); if(!isNaN(d)){st.a=d; st.m=new Date(d.getFullYear(),d.getMonth(),1); const n=+(P.get('n')||1); st.b=new Date(d); st.b.setDate(d.getDate()+n);}}
  const sel=(id,key,attr)=>{document.querySelectorAll('#'+id+' button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset[attr])===String(st[key]));b.onclick=()=>{st[key]=attr==='g'?+b.dataset.g:b.dataset.r;sel(id,key,attr);draw()}})};
  sel('rsel','room','r'); sel('gsel','g','g');
  const wd=ja?['日','月','火','水','木','金','土']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const mult=()=>st.g>2?(1+0.45*(st.g-2)):(st.g===1?0.75:1);
  const same=(x,y)=>x&&y&&x.toDateString()===y.toDateString();
  function draw(){
    document.getElementById('mon').textContent=ja?(st.m.getFullYear()+'年'+(st.m.getMonth()+1)+'月'):st.m.toLocaleString('en-US',{month:'long',year:'numeric'});
    cal.innerHTML=wd.map(w=>'<div class="h">'+w+'</div>').join('');
    for(let i=0;i<st.m.getDay();i++) cal.insertAdjacentHTML('beforeend','<span></span>');
    const days=new Date(st.m.getFullYear(),st.m.getMonth()+1,0).getDate();
    for(let dd=1;dd<=days;dd++){
      const d=new Date(st.m.getFullYear(),st.m.getMonth(),dd), past=d<new Date(now.getFullYear(),now.getMonth(),now.getDate());
      const b=document.createElement('button'); const isFull=!past&&full(d);
      b.innerHTML='<b>'+dd+'</b><small>'+(past?'&nbsp;':isFull?(ja?'満室':'Full'):yen(Math.round(rate(st.room,d)*mult()/1000))+'k')+'</small>';
      if(past){b.className='past'; b.disabled=true;}
      if(isFull){b.className='full'; b.disabled=true; b.setAttribute('aria-label',dd+(ja?'日 満室':' full'));}
      if(same(d,st.a)||same(d,st.b)) b.setAttribute('aria-pressed','true');
      if(st.a&&st.b&&d>st.a&&d<st.b) b.classList.add('in');
      b.onclick=()=>{ if(!st.a||st.b||d<=st.a){st.a=d;st.b=null}else{st.b=d} draw(); };
      cal.appendChild(b);
    }
    // summary
    document.getElementById('sR').textContent=ja?R[st.room].ja:R[st.room].en;
    document.getElementById('sG').textContent=st.g+(ja?'名':'');
    const fmt=d=>ja?((d.getMonth()+1)+'月'+d.getDate()+'日'):d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
    if(st.a&&st.b){ let n=0,tot=0; for(let x=new Date(st.a);x<st.b;x.setDate(x.getDate()+1)){n++;tot+=rate(st.room,x)*mult()}
      document.getElementById('sD').textContent=fmt(st.a)+' – '+fmt(st.b); document.getElementById('sN').textContent=n; document.getElementById('sT').textContent=yen(Math.round(tot/100)*100);
    } else { document.getElementById('sD').textContent=st.a?fmt(st.a)+(ja?' 〜 チェックアウト日を選択':' – choose check-out'):'—'; document.getElementById('sN').textContent='—'; document.getElementById('sT').textContent='—'; }
  }
  document.getElementById('prev').onclick=()=>{const p=new Date(st.m.getFullYear(),st.m.getMonth()-1,1); if(p>=new Date(now.getFullYear(),now.getMonth(),1)){st.m=p;draw()}};
  document.getElementById('next').onclick=()=>{st.m=new Date(st.m.getFullYear(),st.m.getMonth()+1,1);draw()};
  document.getElementById('go').onclick=()=>{document.getElementById('done').hidden=false};
  draw();
}
}
