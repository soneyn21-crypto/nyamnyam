// 2026-12-13 대표 제안 + GPT·Gemini 회의 찬성 → 대표 확정('이걸로 고정'): 솔로 전투는 턴제(준비→전투). 튜토리얼 따라 하기·AI 대전은 기존 실시간.
// 준비: 시간이 멈춘 채 패를 맞춘다 → [전투 시작] → 한 웨이브 진행 → 다음 준비(이자 지급). 전투 중엔 재료를 새로 받을 수 없다(영웅 특수기·합성은 가능).
// 성장 폭발: 합성 ★마다 공격 3배(★2=3, ★3=9, ★4=27). 적 체력은 웨이브별 K배(시뮬레이션으로 맞춤: /tmp/sim_turn.py, 봇 승률 약 60%).
(function(){
 if(typeof step!=='function'||window.stdTurn)return;
 const KEY='nyamnyam.play.turn.v1',GRADE=3,ROUNDS=8,EXTRA=3,K=[1,1.2,1.6,2.4,5,10,19,8],K_EASY=[1,1.1,1.4,2,4,7.5,14,6.5]; // 시뮬레이션(봇 40판, 8라운드): K 약 60%, K_EASY(1-1~1-3) 약 90% // 12/13 대표: 라운드가 짧다 → 8라운드(4웨이브 구간을 3번 더, 점점 강해짐) + 보스. K는 라운드별 적 체력 배수 // 1-1~1-3은 입문 구간(봇 승률 약 78%), 이후 약 63%
 // 12/13 대표 확정: 턴제를 기본으로 고정. (자동 테스트는 window.stdTurnInTest 를 켠 경우만, 비상용으로 저장 키 off 면 꺼짐)
 const enabled=()=>{try{if(navigator.webdriver&&!window.stdTurnInTest)return false;return localStorage.getItem(KEY)!=='off'}catch{return false}};
 const on=()=>{try{return enabled()&&mode==='solo'&&!tutorialActive}catch{return false}};
 let phase='prep',owner=null,bar=null;
 // 엔진의 3분(5웨이브) 시계는 그대로 두고, 4웨이브 구간 끝에서 시계를 한 구간 되감아 라운드를 늘린다(시각 기준 값들도 같이 옮김)
 function shift(o,d,depth){if(!o||typeof o!=='object'||depth>3)return;for(const k in o){const v=o[k];if(typeof v==='number'){if(Number.isFinite(v)&&v>0&&(/Until$/.test(k)||k==='nextSpawn'||k==='lastOfferTime'||k==='ready'||(k==='end'&&depth>0)))o[k]=v-d}else if(v&&typeof v==='object'&&!['shots','hand','hold','claimed','ingredientDeck','jokerQueue'].includes(k))shift(v,d,depth+1)}}
 const roundOf=s=>Math.max(1,Math.min(ROUNDS,(s.wave<=4?s.wave:5)+(s.turnExtra||0)));
 function preStep(s,dt){
  if(s.wave===4&&(s.turnExtra||0)<EXTRA&&s.time+dt>=144-1e-6){const d=s.time-108.001;s.time=108.001;shift(s,d,0);s.turnExtra=(s.turnExtra||0)+1;s.draws=0;s.extraDraw=0;try{if(s.economy!=='fixed'&&s.coins<rollCost(s))s.coins=rollCost(s)}catch{}return true}
  return false;
 }
 const kOf=s=>(s.stageNo===1&&s.levelNo<=3?K_EASY:K)[roundOf(s)-1];
 const clock=s=>{const w=s.wave>=5?5:s.wave,left=Math.max(0,Math.ceil(w*36-s.time));return s.wave>=5?(s.time>=180?'연장':'보스 '+left+'초'):left+'초'};
 const st=document.createElement('style');st.textContent=`
.turnBar{position:absolute;right:6px;bottom:clamp(40px,12dvh,54px);transition:opacity .18s;z-index:45;display:flex;align-items:center;gap:6px;padding:4px 5px 4px 10px;border-radius:999px;background:rgba(24,30,26,.9);border:2px solid #ffd54a;box-shadow:0 4px 14px rgba(0,0,0,.45);font-family:Kitchen,sans-serif;color:#fff6dc;white-space:nowrap;max-width:96%}
.turnBar[hidden]{display:none}
.turnBar.yield{opacity:0;pointer-events:none}
.turnBar b{font-size:clamp(11px,3.1dvh,14px);font-weight:400}
.turnBar small{font-size:clamp(9px,2.5dvh,11px);color:#ffe9a8}
.turnBar button{min-height:38px;padding:0 13px;border-radius:999px;border:0;background:linear-gradient(#ffdf6b,#f2a81d);color:#3a2408;font:400 clamp(13px,3.7dvh,16px) Kitchen,sans-serif;box-shadow:0 3px 0 #a86a08;animation:turnPulse 1.1s ease-in-out infinite}
.turnBar button:disabled{filter:grayscale(1);opacity:.7;animation:none}
@keyframes turnPulse{50%{scale:1.06}}
body[data-turn="fight"] #quickDraw{filter:grayscale(.8) brightness(.8)}
body[data-turn="fight"] #quickDraw::after{content:"전투 중";position:absolute;right:10px;top:6px;font:12px Kitchen,sans-serif;color:#ffe9a8}
.turnChip{position:absolute;z-index:6;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border-radius:999px;border:2px solid #ffd54a;background:rgba(24,30,26,.88);color:#fff6dc;font:400 14px Kitchen,sans-serif;white-space:nowrap}
.turnChip[aria-pressed="true"]{background:linear-gradient(#ffdf6b,#f2a81d);color:#3a2408}`;
 document.head.append(st);
 const NEXT=['일반','돌격병+일반','방패병+돌격병','분열병+방패병','전 종류 · 강화','전 종류 · 강화','전 종류 · 최정예','보스 등장'];
 function ui(){
  const s=typeof player!=='undefined'?player:null,f=document.getElementById('field');
  if(s&&owner!==s){owner=s;phase='prep'}
  const show=on()&&s&&s.status==='live'&&phase==='prep'&&f;
  document.body.dataset.turn=on()&&s&&s.status==='live'?phase:'';
  if(!show){if(bar)bar.hidden=true;return}
  if(!bar||bar.parentNode!==f.parentElement){bar=document.createElement('div');bar.className='turnBar';bar.innerHTML='<div><b></b><br><small></small></div><button type="button">전투 시작 ▶</button>';bar.querySelector('button').onclick=e=>{e.stopPropagation();start()};f.parentElement.append(bar)}
  const w=roundOf(s);
  bar.querySelector('b').textContent='라운드 '+w+' 준비';
  bar.querySelector('small').textContent='다음 적 · '+NEXT[w-1];
  const btn=bar.querySelector('button');btn.disabled=!s.cooks;btn.textContent=s.cooks?'전투 시작 ▶':'요리 먼저!';
  bar.hidden=false;
  yieldTo();
 }
 // 등장·진화·고등급 연출이 뜨는 동안에는 준비 상자를 숨겨 연출을 가리지 않게 함
 function yieldTo(){if(!bar)return;const busy=['rareArrival','battleMoment'].some(id=>{const e=document.getElementById(id);return e&&!e.hidden})||!!document.querySelector('dialog.gfx[open]');bar.classList.toggle('yield',busy)}
 {const watch=()=>{for(const id of ['rareArrival','battleMoment']){const e=document.getElementById(id);if(e&&!e.dataset.turnWatch){e.dataset.turnWatch='1';new MutationObserver(yieldTo).observe(e,{attributes:true,attributeFilter:['hidden']})}}};watch();setTimeout(watch,1500)}
 function start(){const s=player;if(!on()||!s||s.status!=='live'||phase!=='prep'||!s.cooks)return;phase='fight';try{prev=performance.now()}catch{}ui()}
 const baseStep=window.step;
 window.step=function(s,dt,isAI){
  if(window.stdRankPaused?.())return;
  if(isAI||!on()||s!==player)return baseStep.apply(this,arguments);
  if(owner!==s){owner=s;phase='prep';return}
  if(phase==='prep')return;
  const interest=()=>{const gain=Math.min(3,Math.floor((s.coins||0)/5));if(gain>0){s.coins=Math.min(999,s.coins+gain);try{battleMoment('이자 +'+gain+'코인','코인 5개당 +1 · 최대 3',false)}catch{}}};
  if(preStep(s,dt)){phase='prep';interest();return}
  const before=s.wave,out=baseStep.apply(this,arguments);
  if(s.status==='live'&&s.wave!==before){
   phase='prep';interest();
  }
  return out;
 };
 const baseGrade=window.unitGradeFactor;
 window.unitGradeFactor=function(g){return on()?Math.pow(GRADE,Math.max(0,Math.min(8,Number(g)-1))):baseGrade.apply(this,arguments)};
 const baseSpawn=window.spawn;
 window.spawn=function(s,type){const r=baseSpawn.apply(this,arguments);try{if(on()&&s===player){const e=s.enemies.at(-1),m=kOf(s);if(e&&m!==1){e.hp*=m;e.max*=m}}}catch{}return r};
 const baseRoll=window.roll;
 window.roll=function(s){if(on()&&s===player&&phase==='fight'){try{battleMoment('전투 중','다음 준비 때 받을 수 있어요',false)}catch{}return false}return baseRoll.apply(this,arguments)};
 // 2026-12-13 대표 버그: 재료 패를 들고 전투 시작을 누르면 전투 중에도 요리(소환)·합성·재공급이 계속됨 → 준비 시간에만 허용
 const lockMsg=t=>{try{battleMoment('전투 중',t,false)}catch{}};
 for(const [name,msg] of [['cook','소환은 준비 시간에'],['merge','합성은 준비 시간에'],['reroll','다시 돌리기는 준비 시간에'],['exchange','교환은 준비 시간에']]){
  const base=window[name];if(typeof base!=='function')continue;
  window[name]=function(s,a,b,p,source){
   // Only the timed matching pair may merge during combat. Manual actions stay locked.
   const timedPair=name==='merge'&&source==='autoMerge';
   if(on()&&s===player&&phase==='fight'&&!timedPair){lockMsg(msg);return false}
   return base.apply(this,arguments);
  };
 }
 setInterval(()=>{try{ui()}catch{}},300);
 window.stdTurn={enabled,on,K,K_EASY,GRADE,ROUNDS,roundOf,preStep,kOf,clock,get phase(){return phase},start};
})();
