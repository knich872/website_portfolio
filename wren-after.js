
{
const C=window.WREN, ja=C.lang==='ja', H=C.hours;
const tt=(e,j)=>ja?j:e;
const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Tokyo'}));
const d=now.getDay(), m=now.getHours()*60+now.getMinutes();
const f=x=>Math.floor(x/60)+':'+('0'+x%60).slice(-2);
// Home: reason chooser
const R={sick:[tt('Book a general consultation','一般診療を予約'),tt('Fever, cough, stomach trouble or anything that feels wrong. With a fever, choose a fever slot so we can seat you separately.','発熱・咳・胃腸の不調など。発熱のある方は発熱外来の枠をお選びください（別室でお待ちいただきます）。')],
 kid:[tt('Book a pediatric visit','小児科を予約'),tt("We see children of all ages. Bring the Maternal and Child Health Handbook; Setagaya's child medical subsidy usually covers the cost.",'すべての年齢のお子さまを診療します。母子健康手帳をお持ちください。世田谷区の子ども医療費助成で多くの場合自己負担はありません。')],
 vax:[tt('Book a vaccination','予防接種を予約'),tt('Flu, travel and routine vaccines for adults and children. Prices are shown before you book.','インフルエンザ・渡航・定期接種。料金は予約前に表示します。')],
 check:[tt('Book a health check','健康診断を予約'),tt('Company and visa health checks, with results in English. Allow about 45 minutes.','会社・ビザ用の健康診断。英語の結果もお渡しします。所要時間は約45分です。')],
 cert:[tt('Request a medical certificate','診断書を依頼'),tt('For work, school or visas. Most are ready the same day.','勤務先・学校・ビザ用。多くは当日発行できます。')]};
const res=document.getElementById('res');
if(res){
  const show=k=>{const r=R[k];res.innerHTML='<h2>'+r[0]+'</h2><p>'+r[1]+'</p><div class="acts"><a class="btn p" href="'+C.book+'?r='+k+'">'+tt('Choose a time','時間を選ぶ')+'</a><a class="btn s" href="tel:+81300002468">'+tt('Call instead','電話で相談')+'</a></div>'};
  document.querySelectorAll('.chip[data-k]').forEach(c=>c.onclick=()=>{document.querySelectorAll('.chip[data-k]').forEach(x=>x.setAttribute('aria-pressed','false'));c.setAttribute('aria-pressed','true');show(c.dataset.k)});
  show('sick');
}
// Today panel
const stt=document.getElementById('stt');
if(stt){ const s=H[d]||[]; document.getElementById('th').textContent=s.length?s.map(a=>f(a[0])+'–'+f(a[1])).join(', '):tt('Closed','休診');
  let open=null; s.forEach(a=>{if(m>=a[0]&&m<a[1])open=a});
  if(open) stt.textContent=tt('Open now, until ','診療中・')+f(open[1])+tt('','まで');
  else { const nx=s.find(a=>a[0]>m); stt.textContent=nx?tt('Opens today at '+f(nx[0]),'本日'+f(nx[0])+'から診療'):tt('Closed now. Book online for the next opening.','本日の診療は終了しました。次回の予約はオンラインで。'); document.getElementById('today').classList.add('closed'); } }
// Services filter
const tiles=document.getElementById('tiles');
if(tiles){ const P=new URLSearchParams(location.search); let who=P.get('who')||'all', q='';
  const chips=[...document.querySelectorAll('.chip[data-who]')];
  const ap=()=>{let n=0; tiles.querySelectorAll('.tile').forEach(t=>{const ok=(who==='all'||t.dataset.who===who||t.dataset.who==='both')&&(!q||t.textContent.toLowerCase().includes(q)||t.dataset.name.includes(q)); t.hidden=!ok; if(ok)n++}); document.getElementById('none').hidden=n>0; chips.forEach(c=>c.setAttribute('aria-pressed',c.dataset.who===who))};
  chips.forEach(c=>c.onclick=()=>{who=c.dataset.who;ap()});
  document.getElementById('sq').addEventListener('input',e=>{q=e.target.value.trim().toLowerCase();ap()});
  ap(); }
// Insurance checker (Tend-style)
const insel=document.getElementById('insel');
if(insel){ const A={jp:tt('You pay your share at the clinic, usually 30%. Bring your insurance card or My Number card.','窓口で自己負担分（通常3割）をお支払いください。保険証またはマイナ保険証をお持ちください。'),
  cigna:tt('We bill Cigna directly for most outpatient visits, so you usually pay nothing at the desk. Bring your member card.','多くの外来診療でCignaへ直接請求するため、窓口でのお支払いは通常ありません。会員カードをお持ちください。'),
  allianz:tt('We bill Allianz Care directly. Bring your member card and photo ID.','Allianz Careへ直接請求します。会員カードと身分証をお持ちください。'),
  travel:tt('Pay at the clinic, then claim with our English receipt and medical report (¥5,500).','窓口でお支払い後、英文領収書と診断書（¥5,500）で保険会社に請求してください。'),
  none:tt('You pay the full fee. A cold visit is usually ¥5,000–9,000. We tell you the cost before any test.','全額自己負担となります。風邪の受診で通常5,000〜9,000円。検査の前に費用をお伝えします。')};
  const u=()=>document.getElementById('insans').textContent=A[insel.value]; insel.onchange=u; u(); }
// Booking (One Medical-style: same/next-day slots, in person or video)
const slots=document.getElementById('slots');
if(slots){ const P=new URLSearchParams(location.search); const st={r:P.get('r'),m:'clinic',t:null};
  const lab={sick:tt('Feeling unwell','体調不良'),kid:tt('Child is sick','お子さまの病気'),vax:tt('Vaccination','予防接種'),check:tt('Health check','健康診断'),cert:tt('Medical certificate','診断書')};
  const wd=ja?['日','月','火','水','木','金','土']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  function draw(){ slots.innerHTML=''; let shown=0;
    for(let i=0;i<7&&shown<3;i++){ const dt=new Date(now); dt.setDate(now.getDate()+i); const s=H[dt.getDay()]||[]; if(!s.length) continue;
      const g=document.createElement('div'); g.className='daygrp';
      const name=i===0?tt('Today','今日'):i===1?tt('Tomorrow','明日'):wd[dt.getDay()]+' '+(dt.getMonth()+1)+'/'+dt.getDate();
      g.innerHTML='<h3>'+name+(i<=1?'<em>'+tt(i===0?'Same day':'Next day',i===0?'当日':'翌日')+'</em>':'')+'</h3>';
      const row=document.createElement('div'); row.className='slots';
      s.forEach(a=>{for(let x=a[0];x<a[1];x+=st.m==='video'?20:15){ if(i===0&&x<m+30) continue; if(((x/15)+dt.getDate()+(st.m==='video'?1:0))%3===0) continue;
        const b=document.createElement('button'); b.textContent=f(x); const val=name+' '+f(x); b.setAttribute('aria-pressed',String(st.t===val));
        b.onclick=()=>{st.t=val;draw();sum()}; row.appendChild(b);}});
      if(row.children.length){g.appendChild(row);slots.appendChild(g);shown++;} }
  }
  function sum(){document.getElementById('sR').textContent=st.r?lab[st.r]:'—';document.getElementById('sM').textContent=st.m==='video'?tt('Video visit','ビデオ診療'):tt('At the clinic','対面');document.getElementById('sT').textContent=st.t||'—';
    document.querySelectorAll('#rsn .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.k===st.r));}
  document.querySelectorAll('#rsn .chip').forEach(c=>c.onclick=()=>{st.r=c.dataset.k;sum()});
  document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{st.m=b.dataset.m;st.t=null;document.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw();sum()});
  document.getElementById('go').onclick=()=>{document.getElementById('done').hidden=false};
  draw(); sum(); }
}
