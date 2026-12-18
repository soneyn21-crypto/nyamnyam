// 12-16 물량 전투 (대표: "물량 이빠이 하기로 했지 않나, 물량이 안 나오는 거 같네")
// 턴제 솔로 전투에서만: 무리 크기 ×F(개별 체력은 나눠서 총량 유지), 라운드마다 대형 웨이브(예고 → 저체력 대군), 처치 시 연쇄 펑·코인 튐.
// 숫자는 play/qa/horde_sim.py 로 맞춤(play/docs/balance_1215.md '물량 전투' 절). 끄기: localStorage nyamnyam.play.horde1216=off
(function(){
 'use strict';
 if(typeof spawnPack!=='function'||typeof step!=='function'||window.horde1216)return;
 let off=false;try{off=localStorage.getItem('nyamnyam.play.horde1216')==='off'}catch{}
 const H={
  enabled:!off,
  F:[[45,2.4],[80,1.6]],   // 살아있는 적 수에 따른 호위 무리 머릿수 배수(화면이 비었을 때만 크게)
  escortHp:.85,     // 늘어난 호위 무리 총 체력 / 원래 총 체력
  megaFrom:2,       // 대형 웨이브 시작 라운드
  target:90,megaMin:16,megaMax:72,     // 대형 웨이브 = 화면 적이 target 근처가 되도록(최소·최대)
  megaHp:.075,      // 대형 웨이브 1마리 체력 = 그 시점 일반 적 체력 × megaHp
  times:[[5,8],[16,19],[27,30]],        // 라운드 시작 후 [예고, 출현](초) — 라운드당 3번
  stats:{mega:0,extra:0}
 };
 const live=s=>H.enabled&&s&&typeof player!=='undefined'&&s===player&&typeof turnBattle==='function'&&turnBattle(s)&&!(typeof tutorialActive!=='undefined'&&tutorialActive);
 const round=s=>{try{return jokerRound(s)}catch{return s.wave||1}};

 // 1) 무리 크기 ×F — 리더(보상 담당)는 그대로, 호위만 늘리고 체력은 나눔
 const origPack=spawnPack;
 window.spawnPack=function(s,type,r){
  const start=s.enemies.length;
  origPack.apply(this,arguments);
  if(!live(s))return;
  const esc=s.enemies.slice(start).filter(e=>e.escort&&e.type!=='boss'&&e.type!=='armor');
  if(!esc.length)return;
  const total=esc.reduce((a,e)=>a+e.max,0)*H.escortHp;
  const alive=s.enemies.length,F=(H.F.find(([a])=>alive<a)||[0,1])[1];
  const want=Math.max(esc.length,Math.round(esc.length*F));
  if(want===esc.length)return;
  for(let j=esc.length;j<want;j++){spawn(s,j%3===2?'fast':'normal');const e=s.enemies.at(-1);e.escort=true;e.horde=1}
  const all=s.enemies.slice(start).filter(e=>e.escort&&e.type!=='boss'&&e.type!=='armor');
  const each=total/all.length;
  for(const e of all){e.hp=e.max=each;e.horde=1}
  H.stats.extra+=want-esc.length;
 };

 // 2) 대형 웨이브: 라운드마다 한 번, 예고 후 저체력 대군
 function megaCount(s){
  const n=Math.min(H.megaMax,H.target-s.enemies.length-(s.incoming?.length||0));
  return n>=H.megaMin?n:0;
 }
 let warnTimer;
 function warn(s,n){
  if(!playing||s!==player)return;
  try{battleMoment('대형 웨이브!','적 '+n+'마리가 몰려와요',true);const bm=document.getElementById('battleMoment');if(bm){bm.classList.add('megaWave');setTimeout(()=>bm.classList.remove('megaWave'),1400)}}catch{}
  const field=document.getElementById('field');
  if(field){
   clearTimeout(warnTimer);
   field.dataset.hordeWarn='1';
   warnTimer=setTimeout(()=>{delete field.dataset.hordeWarn},2600);
  }
  try{window.combatAudio?.play?.('wave-warning')}catch{}
 }
 function mega(s,r){
  const n=megaCount(s),start=s.enemies.length;if(!n)return;
  spawn(s,'normal');const ref=s.enemies.pop();       // 지금 시점 일반 적 체력 기준
  const hp=Math.max(1,ref.max*H.megaHp);
  for(let j=0;j<n;j++){spawn(s,j%4===3?'fast':'normal');const e=s.enemies.at(-1);e.hp=e.max=hp;e.escort=true;e.horde=2}
  try{scatterPack(s,start,true)}catch{}
  // 대군은 길 위에 넓게 퍼져 들어온다(한 덩어리로 겹치지 않게)
  const group=s.enemies.slice(start).concat((s.incoming||[]).filter(x=>x.e.horde===2&&!x.e._hs).map(x=>x.e));
  group.forEach((e,j)=>{e._hs=1;e.d=Math.max(0,(e.d||0)-(j%6)*.012);e.pace=(e.pace||1)*(.92+.16*((j*37)%10)/10)});
  H.stats.mega+=n;
  if(playing&&s===player){try{s.stageNotice='대형 웨이브 · '+n+'마리';s.stageNoticeUntil=s.time+3}catch{}}
 }
 const origStep=step;
 window.step=function(s,dt,isAI){
  const r0=origStep.apply(this,arguments);
  try{
   if(!isAI&&live(s)&&s.enemies){let c=0;for(const e of s.enemies)if(!e.horde)c++;if(!(s.peakCore>=c))s.peakCore=c}
   if(!isAI&&live(s)&&s.status==='live'&&(!globalThis.stdTurn||stdTurn.phase==='fight')){
    const r=round(s);
    if(s._hordeRound!==r){s._hordeRound=r;s._hordeT=0;s._hordeK=0;s._hordeWarned=-1}
    s._hordeT+=dt;
    const k=s._hordeK,t=H.times[k];
    if(r>=H.megaFrom&&t&&!s.bossSpawn){
     if(s._hordeWarned<k&&s._hordeT>=t[0]){s._hordeWarned=k;const n=megaCount(s);if(n)warn(s,n)}
     if(s._hordeT>=t[1]){s._hordeK++;mega(s,r)}
    }
   }
  }catch{}
  return r0;
 };

 // Confirmed rewards use the aggregated HUD amount only.
 const st=document.createElement('style');
 st.textContent=`
#field::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:8;opacity:0;box-shadow:inset 0 0 0 3px #ff5a3c,inset 0 0 28px #ff3b1f99}
#field[data-horde-warn]::after{animation:hordeWarn .45s ease-in-out 6 alternate}
@keyframes hordeWarn{from{opacity:.15}to{opacity:1}}
@media (prefers-reduced-motion:reduce){#field[data-horde-warn]::after{animation:none;opacity:.8}}
#grid[data-r16dense] .yoriActor{animation-play-state:paused!important}`;
 document.head.append(st);

 // 4) 최적화(끄기: localStorage nyamnyam.play.perf1216=off) — 적 60마리 이상일 때
 let perf=true;try{perf=localStorage.getItem('nyamnyam.play.perf1216')!=='off'}catch{}
 H.perf=perf;
 if(perf){
  // a) 대형 웨이브 잡몹 피해 숫자 생략(치명타·보스는 그대로) — 숫자 너비 읽기·DOM 생성 감소
  if(typeof globalThis.showDamage==='function'){
   const orig=globalThis.showDamage;
   globalThis.showDamage=function(field,hits){
    try{if(player&&player.enemies.length>=40&&hits&&hits.length){const keep=hits.filter(q=>!q.enemy?.horde||q.critical);if(!keep.length)return;if(keep.length!==hits.length)return orig.call(this,field,keep)}}catch{}
    return orig.apply(this,arguments);
   };
  }
  // b) 코인 튐 묶기: 120ms 안의 연속 지급은 한 번에(좌표 읽기 횟수 감소, 지급액은 그대로 표시)
  const cf=globalThis.stdCoinFx;
  if(cf&&typeof cf.burst==='function'&&!cf._h16){
   const ob=cf.burst;let acc=0,tm=0;
   cf.burst=function(delta){
    if(!(player?.enemies?.length>=40))return ob.apply(this,arguments);
    acc+=delta||0;if(tm)return;
    tm=setTimeout(()=>{tm=0;const d=acc;acc=0;try{ob.call(cf,d)}catch{}},120);
   };cf._h16=1;
  }
  // d) 발사 위치: 적 40마리 이상이면 판 칸 중심·적 그림 좌표로(매 프레임 사각형 재기 생략)
  if(!(globalThis.nyamFxRectLimit<40))globalThis.nyamFxRectLimit=40;
  // c) 밀집 표시: 판 요리몬 대기 애니메이션 멈춤(공격 프레임은 그대로)
  let dense=false;
  setInterval(()=>{try{const d=!!(playing&&player&&player.enemies.length>=60);if(d!==dense){dense=d;document.getElementById('grid')?.toggleAttribute('data-r16dense',d)}}catch{}},500);
 }
 window.horde1216=H;
})();
