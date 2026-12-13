/* 스테이지 별점 ★1~3 (2026-12-13 체크리스트 3번: 재도전 동기)
   ★1 방어 성공 · ★2 최대 생존 적이 패배선의 60% 미만 · ★3 30% 미만. 최고 기록만 이 기기에 저장.
   결과 창 맨 위에 별 연출, 전투 선택 창 스테이지 줄에 최고 별 표시. */
(()=>{
 'use strict';
 const KEY='nyamnyam.play.stars.v1';
 let best={};try{best=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
 const stageKey=()=>{try{return chosenWorld()+'-'+chosenLevel()}catch{try{return String(player.stageNo)}catch{return '?'}}};
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(best))}catch{}};
 const starText=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 window.stdStars={get:k=>best[k]||0,key:stageKey};
 addEventListener('stdmatchend',e=>{
  try{if(typeof mode!=='undefined'&&mode!=='solo')return}catch{}
  const won=e.detail?.status==='won';
  let n=0;
  if(won){
   const lim=typeof defeatLimit==='function'?defeatLimit():100;
   const peak=(player.peakEnemies||0);
   n=1+(peak<lim*.6?1:0)+(peak<lim*.3?1:0);
  }
  const k=stageKey(),prevBest=best[k]||0,isNew=n>prevBest;
  try{dispatchEvent(new CustomEvent('stdstars',{detail:{n,stage:k}}))}catch{}
  if(isNew){best[k]=n;save()}
  let tries=0;
  const put=()=>{
   const dlg=document.getElementById('dialog'),ov=document.getElementById('overlay');
   if(!dlg||ov?.hidden||!/방어 (성공|실패)/.test(dlg.textContent)){if(++tries<30)setTimeout(put,150);return}
   dlg.querySelector('.stdStars')?.remove();
   const box=document.createElement('div');box.className='stdStars'+(won?' won':' lost');
   const row=document.createElement('div');row.className='stdStarRow';
   for(let i=0;i<3;i++){const s=document.createElement('i');s.textContent='★';s.dataset.on=String(i<n);s.style.animationDelay=(.25+i*.28)+'s';row.append(s)}
   const cap=document.createElement('small');
   cap.textContent=won?(n===3?'완벽한 방어!':n===2?'훌륭해요! 적을 더 적게 남기면 ★3':'방어 성공! 적을 덜 쌓이게 하면 별이 늘어요')+(isNew&&prevBest?' · 최고 기록 갱신':''):'최고 기록 '+starText(prevBest);
   box.append(row,cap);
   const title=dlg.firstElementChild;title?title.after(box):dlg.prepend(box);
   try{if(won&&n===3)navigator.vibrate?.([30,40,30,40,80])}catch{}
   // 첫 승리 축하: 이 기기에서 처음 이긴 판이면 결과 창 위에 축하 띠 + 다음 목표 안내 (한 번만)
   try{
    if(won&&localStorage.getItem('nyamnyam.play.firstwin.v1')!=='done'){
     localStorage.setItem('nyamnyam.play.firstwin.v1','done');
     const fw=document.createElement('div');fw.className='stdFirstWin';
     fw.innerHTML='<b>첫 승리를 축하해요!</b><small>로비의 출석 보상과 일일 미션에서 보상을 받아 가세요</small>';
     box.before(fw);try{navigator.vibrate?.([40,60,40,60,120])}catch{}
     try{window.stdMusic?.duck(1800,.35)}catch{}
     try{const a=new Audio(window.stdAssets?.sfx?.impactLegend||'../s/jackpot.mp3');if(typeof audioAllowed!=='function'||audioAllowed())a.play().catch(()=>{})}catch{}
    }
   }catch{}
  };
  setTimeout(put,200);
 });
 // 전투 선택 창: 현재 스테이지 최고 별
 const sheet=document.getElementById('startSheet');
 if(sheet)sheet.addEventListener('toggle',()=>{
  if(!sheet.open)return;
  setTimeout(()=>{
   const line=[...sheet.querySelectorAll('*')].find(n=>!n.children.length&&/스테이지\s*\d+-\d+/.test(n.textContent));
   if(!line)return;
   line.querySelector?.('.stdStageStars')?.remove();
   const sp=document.createElement('span');sp.className='stdStageStars';sp.textContent=' '+starText(best[stageKey()]||0);line.append(sp);
  },60);
 });
})();
