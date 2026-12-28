
{
const C=window.OKIBI, ja=C.lang==='ja', H=C.hours;
const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Tokyo'}));
const d=now.getDay(), m=now.getHours()*60+now.getMinutes();
const f=x=>Math.floor(x/60)+':'+('0'+x%60).slice(-2);
const range=s=>s.length?s.map(a=>f(a[0])+'–'+f(a[1])).join(', '):(ja?'定休日':'Closed');
const row=document.querySelector('#hrs tr[data-d="'+d+'"]'); if(row) row.classList.add('today');
const stt=document.getElementById('stt');
if(stt){
  const s=H[d]||[]; let open=null;
  s.forEach(a=>{if(m>=a[0]&&m<a[1]) open=a});
  let msg;
  if(open) msg=ja?('営業中・'+f(open[1])+'まで'):("Oven's lit · open until "+f(open[1]));
  else { const nx=s.find(a=>a[0]>m);
    msg=nx?(ja?('本日'+f(nx[0])+'から営業'):('Opens today at '+f(nx[0]))):(d===3?(ja?'本日は定休日（水曜）':'Closed today (Wednesday)'):(ja?'本日の営業は終了しました':'Closed now · book for tomorrow'));
    document.getElementById('st').classList.add('closed'); }
  stt.textContent=msg;
  document.getElementById('sts').textContent=(ja?'本日：':'Today: ')+range(s)+(ja?'・水曜定休':' · Closed Wednesdays');
}
// Menu filtering: diet chips (Thrive-style entry points), category tabs, search
const menu=document.getElementById('menu');
if(menu){
  const P=new URLSearchParams(location.search);
  let diet=P.get('diet')||'all', cat='all', q=(P.get('q')||'').trim().toLowerCase();
  const chips=[...document.querySelectorAll('.chip')], tabs=[...document.querySelectorAll('[role=tab]')];
  const qi=document.getElementById('qinfo');
  function apply(){
    let n=0;
    menu.querySelectorAll('li').forEach(li=>{
      const ok=(diet==='all'||li.dataset.diet.split(' ').includes(diet))&&(cat==='all'||li.dataset.cat===cat)&&(!q||li.dataset.name.includes(q)||li.textContent.toLowerCase().includes(q));
      li.hidden=!ok; if(ok)n++; });
    document.getElementById('empty').hidden=n>0;
    chips.forEach(c=>c.setAttribute('aria-pressed',c.dataset.diet===diet));
    tabs.forEach(t=>t.setAttribute('aria-selected',t.dataset.cat===cat));
    qi.textContent=q?((ja?'「'+q+'」の検索結果：':'Results for “'+q+'”: ')+n):'';
  }
  chips.forEach(c=>c.onclick=()=>{diet=c.dataset.diet;apply()});
  tabs.forEach(t=>t.onclick=()=>{cat=t.dataset.cat;apply()});
  const qin=document.getElementById('q'); if(qin&&q) qin.value=q;
  apply();
}
// Booking widget
const days=document.getElementById('days');
if(days){
  const st={p:'2',d:null,t:null};
  const wd=ja?['日','月','火','水','木','金','土']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  for(let i=0;i<10;i++){
    const dt=new Date(now); dt.setDate(now.getDate()+i);
    const b=document.createElement('button'); b.className='opt'; b.setAttribute('aria-pressed','false');
    const lab=i===0?(ja?'今日':'Today'):i===1?(ja?'明日':'Tomorrow'):wd[dt.getDay()];
    b.innerHTML=lab+'<small>'+(dt.getMonth()+1)+'/'+dt.getDate()+'</small>';
    b.dataset.day=dt.getDay(); b.dataset.label=(dt.getMonth()+1)+'/'+dt.getDate()+' ('+wd[dt.getDay()]+')';
    if(!(H[dt.getDay()]||[]).length) b.disabled=true;
    b.onclick=()=>{days.querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');st.d=b.dataset.label;st.t=null;times(+b.dataset.day,i===0);sum()};
    days.appendChild(b);
  }
  function times(day,today){
    const T=document.getElementById('times'); T.innerHTML='';
    (H[day]||[]).forEach(a=>{for(let x=a[0];x<=a[1]-90;x+=30){
      const b=document.createElement('button'); b.className='opt'; b.textContent=f(x); b.setAttribute('aria-pressed','false');
      if(today&&x<m+60) b.disabled=true;
      b.onclick=()=>{T.querySelectorAll('.opt').forEach(y=>y.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');st.t=f(x);sum()};
      T.appendChild(b);}});
    if(!T.children.length) T.textContent=ja?'日付を選んでください':'Choose a day first';
  }
  times(-1,false);
  document.querySelectorAll('#ppl .opt').forEach(b=>b.onclick=()=>{document.querySelectorAll('#ppl .opt').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');st.p=b.dataset.v;sum()});
  function sum(){document.getElementById('sP').textContent=st.p;document.getElementById('sD').textContent=st.d||'—';document.getElementById('sT').textContent=st.t||'—';}
  document.getElementById('go').onclick=()=>{document.getElementById('done').hidden=false};
}
}
