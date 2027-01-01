// 2026-12-13 대표 제안 + GPT·Gemini 회의 찬성 → 대표 확정('이걸로 고정'): 솔로 전투는 턴제(준비→전투). 튜토리얼 따라 하기·AI 대전은 기존 실시간.
// 라운드당 준비 1회. ★2 ×3, ★3 ×9. 적 기본 체력과 라운드 보정을 함께 적용한다.
(function(){
 if(typeof step!=='function'||window.stdTurn)return;
 const KEY='nyamnyam.play.turn.v1',GRADE=3,ROUNDS=8,EXTRA=3,K=[1.1,1.2,1.5,1.9,3,4.7,7.5,11.8],K_EASY=[1,1.1,1.35,1.8,2.8,4.4,7,9.8];
 // 12/13 대표 확정: 턴제를 기본으로 고정. (자동 테스트는 window.stdTurnInTest 를 켠 경우만, 비상용으로 저장 키 off 면 꺼짐)
 const readEnabled=()=>{try{if(navigator.webdriver&&!window.stdTurnInTest)return false;return localStorage.getItem(KEY)!=='off'}catch{return false}};
 // Hundreds of hits in one fixed step share the turn setting. Re-read after the step.
 let lockedMode
 let frameMode,modeFrame=-1
 function enabled(){
  if(lockedMode!=null)return lockedMode
  if(!globalThis.battleScene?.open)return readEnabled()
  if(modeFrame!==battleScene.stats.frames){modeFrame=battleScene.stats.frames;frameMode=readEnabled()}
  return frameMode
 }
 function fightStep(s,dt,isAI){
  const prior=lockedMode;lockedMode=true
  try{return baseStep.call(this,s,dt,isAI)}finally{lockedMode=prior}
 }
 const on=()=>{try{return enabled()&&mode==='solo'&&!tutorialActive}catch{return false}};
 let phase='prep',owner=null,bar=null;
 // 엔진의 3분(5웨이브) 시계는 그대로 두고, 4웨이브 구간 끝에서 시계를 한 구간 되감아 라운드를 늘린다(시각 기준 값들도 같이 옮김)
 function shift(o,d,depth){if(!o||typeof o!=='object'||depth>3)return;for(const k in o){const v=o[k];if(typeof v==='number'){if(Number.isFinite(v)&&v>0&&(/Until$/.test(k)||k==='nextSpawn'||k==='lastOfferTime'||k==='ready'||(k==='end'&&depth>0)))o[k]=v-d}else if(v&&typeof v==='object'&&!['shots','hand','hold','claimed','ingredientDeck','jokerQueue'].includes(k))shift(v,d,depth+1)}}
 // 1-4는 5웨이브, 1-5는 6웨이브(2026-12-30 대표 "줄여"). 1-1~1-3(2~4웨이브)과 1-6(8웨이브) 사이를 잇는다. 값은 판을 만들 때 player.rounds47 로 정한다
 const SHORT={4:5,5:6},SHORT_BOSS={4:4.6,5:5.2};
 const roundsOf=s=>s?.rounds47||ROUNDS;
 const roundOf=s=>Math.max(1,Math.min(roundsOf(s),(s.wave<=4?s.wave:5)+(s.turnExtra||0)));
 function preStep(s,dt){
  if(s.wave===4&&(s.turnExtra||0)<Math.min(EXTRA,roundsOf(s)-5)&&s.time+dt>=144-1e-6){settleJokers(s,roundOf(s),false);const d=s.time-108.001;s.time=108.001;shift(s,d,0);s.turnExtra=(s.turnExtra||0)+1;s.draws=0;s.extraDraw=0;try{if(s.economy!=='fixed'&&s.coins<rollCost(s))s.coins=rollCost(s)}catch{}return true}
  return false;
 }
 // Increase pressure gradually across chapters without changing the tutorial or duels.
 function pressure(s,boss){
  const progress=s.floor?1:((s.stageNo-1)*30+s.levelNo-1)/299;
  if(s.stageNo===1)return 1;
  // Spread the old mid-season pressure over all ten realms.
  const ramp=progress**1.6;
  return 1+ramp*(boss?2.1:.32);
 }
 // Count the repeated fourth wave as rounds 5–7. Keep bosses and tower unchanged.
 const opening=[.90,.91,.92,.93,.94];
 function kOf(s){
  const i=roundOf(s)-1;
  return (s.stageNo===1&&s.levelNo<=3?K_EASY:K)[i]*(s.floor||RECIPE_LAB?1:opening[i]??1);
 }
 // 4-30부터 최종 정리 시간은 15초. 이전 스테이지와 실시간은 30초 유지.
 const overtime=s=>on()&&s===player&&(s.stageNo>4||s.stageNo===4&&s.levelNo===30)?15:30;
 const clock=s=>{if(s.intro46){
  const left=s.wave*(s.intro46*4+6)-s.time;
  return (left<0?'연장 ':'')+Math.max(0,Math.ceil(left<0?left+overtime(s):left))+'초'
 }const w=s.wave>=5?5:s.wave,left=Math.max(0,Math.ceil(w*36-s.time));return s.wave>=5?(s.time>=180?'연장 '+Math.max(0,Math.ceil(180+overtime(s)-s.time))+'초':(bossStage(s)?'보스 ':'정예 ')+left+'초'):left+'초'};
 const st=document.createElement('style');st.textContent=`
#field .enemy.entryShield .hp{outline:1px solid #bbe6ff}
#field .enemy.iced .piece{filter:brightness(1.4) drop-shadow(0 0 5px #58edff)}
#field .enemy.burning .hp i{background:#ff642c!important}
#settingsSheet label:has([data-stage-locked]){display:none!important}
#grid .pairSpark{position:absolute;top:1px;left:1px;z-index:6;color:#ffdf63;text-shadow:0 1px 2px #462400;font:16px/1 sans-serif;pointer-events:none}
body[data-turn="prep"] #enemies,body[data-turn="prep"] #enemies *{visibility:hidden!important}
body[data-turn="fight"] .pairSpark{display:none}
.dishRule,.newControl{white-space:nowrap;word-break:keep-all;font:clamp(11px,3.4dvh,15px) Kitchen,sans-serif;text-align:center;padding:3px}
.newControl{position:fixed;top:16%;left:50%;transform:translateX(-50%);z-index:99999;background:#175344;color:#fff2be;padding:9px 16px;border-radius:20px;pointer-events:none}

.turnBar{position:absolute;right:6px;bottom:clamp(40px,12dvh,54px);transition:opacity .18s;z-index:45;display:flex;align-items:center;gap:6px;padding:4px 5px 4px 10px;border-radius:999px;background:rgba(24,30,26,.9);border:2px solid #ffd54a;box-shadow:0 4px 14px rgba(0,0,0,.45);font-family:Kitchen,sans-serif;color:#fff6dc;white-space:nowrap;max-width:96%}
.turnBar[hidden]{display:none}
.turnBar.yield{opacity:0;pointer-events:none}
.turnBar b{font-size:clamp(11px,3.1dvh,14px);font-weight:400}
.turnBar small{font-size:clamp(9px,2.5dvh,11px);color:#ffe9a8}
.turnBar button{min-height:38px;padding:0 13px;border-radius:999px;border:0;background:linear-gradient(#ffdf6b,#f2a81d);color:#3a2408;font:400 clamp(13px,3.7dvh,16px) Kitchen,sans-serif;box-shadow:0 3px 0 #a86a08;animation:turnPulse 1.1s ease-in-out infinite}
.turnBar button:disabled{filter:grayscale(1);opacity:.7;animation:none}
@keyframes turnPulse{50%{scale:1.06}}
.turnChip{position:absolute;z-index:6;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border-radius:999px;border:2px solid #ffd54a;background:rgba(24,30,26,.88);color:#fff6dc;font:400 14px Kitchen,sans-serif;white-space:nowrap}
.turnChip[aria-pressed="true"]{background:linear-gradient(#ffdf6b,#f2a81d);color:#3a2408}`;
 document.head.append(st);
 const NEXT=['일반','돌격병+일반','방패병+돌격병','분열병+방패병','전 종류 · 강화','전 종류 · 강화','전 종류 · 최정예','보스 등장'];
 // 화면 등급은 저장 코드보다 한 단계 높다. 기존 카드 수량과 승급 비용은 유지한다.
 const passive={
  SR:['선제타 · 체력 70% 이상에 ×1.3',e=>e.hp>=e.max*.7?1.3:1],
  SSR:['마무리 · 체력 절반 이하에 ×1.5',e=>e.hp<=e.max*.5?1.5:1],
  UR:['왕의 일격 · 보스에게 ×1.7',e=>e.type==='boss'?1.7:1]
 };
 const families={
  fry:'튀김 · 처치 시 연쇄 폭발',
  cold:'냉채 · 적을 잠시 얼려요',
  hot:'매운맛 · 화상 최대 5중첩',
  rice:'밥 요리',oven:'오븐 요리',grill:'구이',soup:'국물 요리'
 };
 // 3차(backlog #9): 계열 줄 앞 이모지 대신 기존 요리 그림(dishes.webp) 한 칸, 코스 줄은 키트 셰프 모자 아이콘
 const FAMILY_ART={fry:'friedEgg',cold:'sushi',hot:'spicyNoodles',rice:'riceBowl',oven:'pizza',grill:'steak',soup:'soup'};
 const ruleIcon=f=>{try{return '<span class="dishRuleIco">'+(typeof dishArt==='function'?dishArt(FAMILY_ART[f]):'')+'</span>'}catch{return ''}};
 function family(r){
  if(/튀김|돈가스|돈까스|프라이|생선전|팬케이크|김말이|치킨|고로케/.test(r.name))return 'fry';
  if(/냉면|냉채|차가운|차갑|얼음|화채|빙수|초밥|푸딩|샐러드|아이스|주스|스무디|카나페/.test(r.name))return 'cold';
  if(/매운|매콤|고추|불닭|떡볶이|카레|김치|마라|라면|불맛/.test(r.name)||r.need?.includes(12))return 'hot';
  if(/밥|리소토|라이스/.test(r.name))return 'rice';
  if(/빵|토스트|그라탱|피자|파이/.test(r.name))return 'oven';
  if(/구이|구운|스테이크|불고기/.test(r.name))return 'grill';
  if(/국|스튜|수프|탕/.test(r.name))return 'soup';
 }
 function course(s,f){
  return f&&new Set(s.board.filter(u=>u&&family(dish(u.id))===f).map(u=>u.id)).size>=3;
 }
 function description(r){
  if(!on())return '';
  const f=family(r),grade=stdFoil.best(r.id);
  const lines=[families[f]&&ruleIcon(f)+families[f],f&&((window.nyamIcon?nyamIcon('chefhat'):'')+(course(player,f)?'코스 발동':'같은 계열 3종')+' · 공격 ×1.25'),passive[grade]&&((window.nyamIcon?nyamIcon({SR:'star',SSR:'medal',UR:'crown'}[grade]||'star'):'')+passive[grade][0])];
  return lines.filter(Boolean).map(t=>'<div class="dishRule">'+t+'</div>').join('');
 }
 function factor(s,u,r,e){
  if(!turnBattle(s))return 1;
  return (course(s,family(r))?1.25:1)*(passive[stdFoil.best(u.id)]?.[1](e)??1);
 }
 function tick(s,dt){
  if(!on()||s!==player)return;
  for(const e of s.enemies){
   // 등장 방어막은 점차 약해진다. 방어막에 막힌 적 대신 다른 적을 조준한다.
   e.age=(e.age||0)+dt;
   e.shieldFloor=e.type!=='boss'&&e.type!=='armor'?0:e.max*.14*Math.max(0,1-e.age/(e.type==='boss'?14:s.stageNo>=4?4.5:3));
   if(e.iced>0)e.iced=Math.max(0,e.iced-dt);
   if(e.flames?.length){
    for(const x of e.flames){dealDamage(e,x.dps*Math.min(dt,x.left));x.left-=dt}
    e.flames=e.flames.filter(x=>x.left>1e-8);
   }
  }
 }
 function season(s,i,u,r,target,damage,targets){
  if(!on()||s!==player)return;
  const f=family(r);
  if(f==='cold'&&target.hp>0&&!(target.thawUntil>s.time)){
   target.iced=target.type==='boss'?.25:.7;target.thawUntil=s.time+2;
  }
  if(f==='hot'&&target.hp>0){
   (target.flames??=[]).push({dps:damage*.12,left:3});
   if(target.flames.length>5)target.flames.shift();
  }
  if(f!=='fry')return;
  const kills=targets.filter(e=>e.hp<=0);
  for(const from of kills)for(const e of targets){
   if(e.hp<=0||pathGap(from.d,e.d)>.13)continue;
   const loss=dealDamage(e,damage*.55);
   if(loss)queueHit(s,i,e,from,'splash',loss);
   if(e.hp<=0)kills.push(e);
  }
 }
 const controlKey='nyamnyam.play.stageUnlock.v1';
 let unlocked=1;
 try{unlocked=Number(localStorage.getItem(controlKey))||1}catch{unlocked=7}
 // 12/14 대표: 다시 돌리기·재료 교환(추천 교환 포함)은 처음부터 열어 둠
 const OPEN=new Set([2,6]);
 const locked=(s,n)=>n!==7&&!OPEN.has(n)&&s===player&&on()&&(s.intro46?(s.intro46===1?1:4):unlocked)<n;
 function controls(){
  const active=on();
  for(const [n,ids] of [[2,['reroll','rerollRankRisk']],[4,['wild','jokerstatus','lotteryOpen']],[5,['heroOpen','heroJob','chefBar','chefCast']],[6,['exchange','pokerChaseActions']],[1,['guardianGoal']]]){
   for(const id of ids){
    const el=document.getElementById(id);
    if(!el)continue;
    const hide=active&&locked(player,n);
    if(hide&&el.style.display!=='none')el.style.setProperty('display','none','important');
    if(!hide&&el.hasAttribute('data-stage-locked'))el.style.removeProperty('display');
    el.toggleAttribute('data-stage-locked',hide);
   }
  }
 }
 // A missing or undecodable illustration leaves the built-in suit pattern intact.
 const backArt=new Image();
 backArt.onload=()=>document.documentElement.classList.add('hasCardBack');
 backArt.src='art/ui/card-back.webp';
 let waveStartKills=0,lastFightHand;
 function syncCounters(s){
  hudText('fightPrice',(globalThis.stdCoinUnit?.f(s.coins)??s.coins*100)+'G');
  hudText('fightAlive',String(s.enemies.length));
  hudText('fightKills',String(s.kills-waveStartKills));
 }
 function fightReport(s,w){
  const report=document.querySelector('.fightReport');
  if(report){
   const order=s.f2?.order&&window.nyamFun2?'보스 피해 '+Math.round(window.nyamFun2.cfg.order.share*100)+'% · '+s.f2.order.replace(/(으로|로)$/,''):'';
   if(report.dataset.order!==order)report.dataset.order=order;
  }
  const rounds=s.intro46?s.intro46+1:roundsOf(s);
  hudText('fightWave','웨이브 '+w+' / '+rounds);
  hudText('fightNextLabel',w===rounds?'최종 목표':'다음 웨이브');
  hudText('fightPreview',w===rounds?'남은 적 모두 처치':w===rounds-1?(bossStage(s)?'보스 등장':'정예 등장'):NEXT[w]);
 }
 function enterPrep(s){
  (globalThis.requestIdleCallback||setTimeout)(()=>{try{globalThis.warmLossLane?.()}catch{}});
  if(phase==='fight')cancelUnitDrag();
  phase='prep';
  if(s.guardian)window.divinity41?.restTurn(s);
  if(!on())return;
  document.body.dataset.turn='prep';
  // Clear both renderers, never the simulation's survivor list or pending arrivals.
  if(s===player&&(mobNodes.size||crowdSize))syncEnemies([]);
 }
 function prepare(s){
  if(!on()){controls();return}
  const level=s.intro46?(s.intro46===1?1:4):s.stageNo>1?7:Math.min(7,Math.max(s.levelNo||1,worldJourney.clearedCount()+1));
  unlock(level);
  controls();
  owner=s;enterPrep(s);
 }
 // Reattach a live turn without re-dealing, merging or starting a second fight.
 function restoreTurn(s,turn){
  if(!on()||!turn||turn.phase!=='fight'||(!s.cooks&&!s.guardian)||
     !Number.isSafeInteger(turn.kills)||turn.kills<0||turn.kills>s.kills)return;
  owner=s;phase='fight';waveStartKills=turn.kills;
  document.body.dataset.turn=phase;
 }
 function unlock(level){
  if(level>unlocked){
   unlocked=level;
   try{localStorage.setItem(controlKey,String(level))}catch{}
   if(level===7||level<=3)return;
   const note=document.createElement('div');
   note.className='newControl';note.role='status';
   if(OPEN.has(level))return;note.textContent=['','','다시 돌리기','재료 고정','조커','영웅','재료 교환'][level]+' 해금!';
   const put=n=>{if(n>0&&document.querySelector('.rfx,.stdCine')){setTimeout(put,300,n-1);return}
    document.querySelector('.newControl')?.remove();document.body.append(note);setTimeout(()=>note.remove(),3000)};put(20);
  }
 }
 function combine(s){
  if(on()&&phase==='prep')return combineReady(s);
 }
 function handLocked(){
  return on()&&phase==='prep'&&player?.status==='live'&&!player.hand&&player.coins<rollCost(player);
 }
 function setLock(locked){
  const panel=document.querySelector('.kitchen');
  if(!panel||panel.classList.contains('handLocked')===locked)return;
  panel.classList.toggle('handLocked',locked);
  for(const child of panel.children)if(child!==bar)child.inert=locked;
  for(const id of ['chefBar','suggestPairs']){
   const el=document.getElementById(id);
   if(el)el.inert=locked;
  }
  if(locked)selected=-1;
 }
 function ui(){
  if(on()&&unlocked<7&&worldJourney.clearedCount()>=unlocked&&document.getElementById('homeScreen')?.hidden===false){
   unlock(Math.min(7,worldJourney.clearedCount()+1));
  }
  controls();
  const s=typeof player!=='undefined'?player:null,f=document.getElementById('field');
  if(s&&owner!==s){owner=s;enterPrep(s)}
  const show=on()&&s&&s.status==='live'&&f;
  const turn=show?phase:'';
  if(document.body.dataset.turn!==turn)document.body.dataset.turn=turn;
  const prepHand=show&&phase==='prep'&&s.hand;
  document.getElementById('exchange')?.toggleAttribute('data-no-gold',!!(prepHand&&!s.exchanged&&s.coins<exchangeCost(s)));
  if(!show){setLock(false);if(bar&&!bar.hidden)bar.hidden=true;return}
  if(!bar){bar=document.createElement('div');bar.className='turnBar';bar.innerHTML='<div><b></b><br><small></small></div><button id="turnStart" type="button"></button>';bar.querySelector('button').onclick=e=>{e.stopPropagation();start()}}
  const parent=document.querySelector('.kitchen');
  if(bar.parentNode!==parent)parent.append(bar);
  const w=roundOf(s);
  if(phase==='fight')fightReport(s,w);
  const label=(el,value)=>{if(el.textContent!==value)el.textContent=value};
  label(bar.querySelector('b'),'웨이브 '+w+' 준비');
  label(bar.querySelector('small'),handLocked()?'골드 부족':free(s)<0?'만석 · 바로 전투 가능':w===roundsOf(s)?(bossStage(s)?'보스':'정예')+' · 연장 '+overtime(s)+'초':'다음 적 · '+NEXT[w-1]);
  const btn=bar.querySelector('button');
  const locked=handLocked();
  setLock(locked);
  if(locked&&btn.classList.contains('p16Float')){
   btn.classList.remove('p16Float');
   for(const key of ['left','top','--floatHeight'])btn.style.removeProperty(key);
  }
  const disabled=phase==='fight'||(!s.cooks&&!s.guardian);
  if(disabled!==btn.disabled||!btn.dataset.launch46){
   btn.dataset.launch46='1';
   btn.style.setProperty('touch-action','manipulation','important');
   btn.style.setProperty('pointer-events',disabled?'none':'auto','important');
   btn.setAttribute('aria-disabled',String(disabled))
  }
  if(phase==='prep'&&matchMedia('(orientation:landscape)').matches){
   btn.classList.toggle('p16Flow',!disabled);
   document.body.classList.toggle('p16HasStart',!disabled)
  }
  if(btn.hidden!==disabled)btn.hidden=disabled;
  if(btn.disabled!==disabled)btn.disabled=disabled;
  if(!btn.firstElementChild)btn.replaceChildren(document.createElement("span"));
  label(btn.firstElementChild,phase==='fight'?'전투 중…':disabled?'먼저 소환하세요':'전투 시작');

  if(bar.hidden)bar.hidden=false;
  yieldTo();
 }
 // 등장·진화·고등급 연출이 뜨는 동안에는 준비 상자를 숨겨 연출을 가리지 않게 함
 // 12/14 대표 '조커 끝나고 맵이 이래': 연출 요소가 hidden=false로 남으면 준비 상자가 투명(yield) 상태로 굳어 자리만 차지 → 실제로 보이는 연출만 인정 + 최대 4초 후 강제 복귀
 let yieldSince=0,yieldTimer=0;
 function shown(e){if(!e||e.hidden)return false;if(!e.getClientRects().length)return false;const cs=getComputedStyle(e);return cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>.05}
 function yieldTo(){if(!bar)return;let busy=['rareArrival'].some(id=>shown(document.getElementById(id)))||!!document.querySelector('dialog.gfx[open]');
  const now=performance.now();if(busy){if(!yieldSince)yieldSince=now;if(now-yieldSince>4000)busy=false;clearTimeout(yieldTimer);yieldTimer=setTimeout(yieldTo,4100)}else yieldSince=0;
  bar.classList.toggle('yield',busy)}
 {const watch=()=>{for(const id of ['rareArrival','battleMoment']){const e=document.getElementById(id);if(e&&!e.dataset.turnWatch){e.dataset.turnWatch='1';new MutationObserver(yieldTo).observe(e,{attributes:true,attributeFilter:['hidden']})}}};watch();setTimeout(watch,1500)}
 function start(){try{unstick()}catch{}const s=player;if(!on()||!s||s.status!=='live'||phase!=='prep'||(!s.cooks&&!s.guardian)||modal||paused||ended)return;
  // Disabling a focused button after switching panels forces synchronous
  // style and layout for the entire battlefield. Release focus first.
  if(document.activeElement?.id==='turnStart')document.activeElement.blur();
  if(!playing){window.start();syncBattleSleep()}owner=s;waveStartKills=s.kills;phase='fight';scheduleBattleFrame();syncCounters(s);globalThis.combatAudio?.accent?.('wave');ui();
  // Mount the combat passes alongside the HUD. Do not invalidate the
  // whole arena at the instant of the first skill and first defeat.
  if(playing&&globalThis.stdPower?.low&&laneWidth>0&&laneHeight>0){
   globalThis.stdBattleFx?.preparePasses?.();
   globalThis.stdHitFeel?.counters(s);
  }
  // Let the fight HUD settle before mounting the crowd and its first contacts.
  if(playing&&globalThis.stdPower?.low&&s.enemies.length>=60){
   primeTurn(s);
  }else{
   if(playing){
    syncEnemies(s.enemies);
    // The prep controls have already rendered. Do not rebuild them in
    // the first burst of attacks unless the board or round has changed.
    if(globalThis.stdPower?.low&&!s.enemies.length&&typeof rememberTurn==='function')rememberTurn(s);
   }
   try{prev=performance.now()}catch{}
  }}
 const baseStep=window.step;
 window.step=function(s,dt,isAI){
  if(window.stdRankPaused?.())return;
  if(isAI||!on()||s!==player)return baseStep.apply(this,arguments);
  if(owner!==s){owner=s;enterPrep(s);return}
  if(phase==='prep')return;
  const interest=()=>{const gain=Math.min(3,Math.floor((s.coins||0)/5));if(gain>0){s.coins=Math.min(999,s.coins+gain);try{battleMoment('이자 +'+gain+'코인','500골드당 100골드 · 최대 300골드',false)}catch{}}};
  if(preStep(s,dt)){enterPrep(s);combineReady(s,playing&&document.getElementById('homeScreen').hidden);interest();dealNext(s);if(playing)ui();return}
  const before=s.wave,out=fightStep.apply(this,arguments);
  if(s.status==='live'&&s.wave!==before){
   enterPrep(s);combineReady(s,playing&&document.getElementById('homeScreen').hidden);interest();dealNext(s);
   // 12/14 대표 '웨이브 준비 창이 한 템포 늦어 렉 같다': 0.3초 주기 대기 없이 즉시 표시
   if(playing)try{ui();queueMicrotask(()=>{try{render()}catch{}})}catch{}
  }
  return out;
 };
 const baseGrade=window.unitGradeFactor;
 window.unitGradeFactor=function(g){return on()?Math.pow(GRADE,Math.max(0,Math.min(8,Number(g)-1))):baseGrade.apply(this,arguments)};
 const baseSpawn=window.spawn;
 window.spawn=function(s,type){const r=baseSpawn.apply(this,arguments);try{if(on()&&s===player){const e=s.enemies.at(-1),m=type==="boss"?(s.rounds47?SHORT_BOSS[s.levelNo]||6.2:s.stageNo===1&&s.levelNo<=3?4:6.2):kOf(s);if(e){const scale=m*pressure(s,type==='boss');e.hp*=scale;e.max*=scale;e.shieldFloor=e.max*.14}}}catch{}return r};
 const baseRoll=window.roll;
 window.roll=function(s){if(on()&&s===player&&phase==='fight'){try{battleMoment('전투 중','다음 준비 때 받을 수 있어요',false)}catch{}return false}return baseRoll.apply(this,arguments)};
 // 2026-12-13 대표 버그: 재료 패를 들고 전투 시작을 누르면 전투 중에도 요리(소환)·합성·재공급이 계속됨 → 준비 시간에만 허용
 const lockMsg=t=>{try{battleMoment('전투 중',t,false)}catch{}};
 for(const [name,msg] of [['cook','소환은 준비 시간에'],['merge','합성은 준비 시간에'],['reroll','다시 돌리기는 준비 시간에'],['exchange','교환은 준비 시간에']]){
  const base=window[name];if(typeof base!=='function')continue;
  window[name]=function(s,a,b,p,source){
   if(on()&&s===player&&phase==='fight'){lockMsg(msg);return false}
   return base.apply(this,arguments);
  };
 }
;(globalThis.stdPower?.every||setInterval)(()=>{
  if(document.hidden||paused)return;
  // The battle clock updates the counters. Keep the prep poll for changes
  // to the hand, restored turns and transient panels only.
  if(phase==='fight'&&on()&&owner===player&&player?.status==='live'&&
     document.body.dataset.turn==='fight'&&bar?.isConnected&&playing&&!ended){
   if(player.hand!==lastFightHand){
    lastFightHand=player.hand;dispatchEvent(new Event('nyamturnui'))
   }
   return;
  }
  lastFightHand=undefined;
  ui();
  dispatchEvent(new Event('nyamturnui'));
 },300);
 controls();
 // 전투 지킴이: 싸우는 중인데 화면에 아무 창도 연출도 없이 시간이 1.6초 넘게 서 있으면 붙들고 있는 것을 모두 놓고 다시 흐르게 한다.
 // 쉬는 화면에서는 stdPower.every 가 함께 멈추므로 보통 setInterval 을 쓴다.
 let lastClock=-1,still=0;
 const HOLDERS='dialog[open],.summonScene,.rfx,.stdCine,.stdHelper:not([hidden]),.nyGuide:not([hidden]),.tour:not([hidden])';
 function watch(){
  const s=typeof player!=='undefined'?player:null;
  if(!s||phase!=='fight'||!on()||owner!==s||!playing||ended||s.status!=='live'||s.adHold||s.restByUser&&paused||tutorialActive||document.hidden||
     !document.getElementById('homeScreen')?.hidden||!document.getElementById('overlay')?.hidden||s.time!==lastClock||
     [...document.querySelectorAll(HOLDERS)].some(e=>e.getClientRects().length)){lastClock=s?s.time:-1;still=0;return}
  if(++still<4)return;
  still=0;
  noteStall('멈춤 '+JSON.stringify({w:s.stageNo+'-'+s.levelNo,t:s.time,paused,modal,rank:!!window.stdRankPaused?.(),cine:!!window.summonCine?.active,frame:!!gameFrame,rest:!!restFrame,sleep:document.documentElement.classList.contains('battleSleeping')}));
  try{window.stdRankFx?.cancel?.()}catch{}
  try{window.stdHoldRank?.(null)?.()}catch{}
  try{window.summonCine?.cancel()}catch{}
  paused=modal=false;
  cancelAnimationFrame(gameFrame);clearTimeout(restFrame);gameFrame=restFrame=0;
  syncBattleSleep();
 }
 setInterval(watch,400);
 window.stdTurn={syncCounters,restoreTurn,snapshot:()=>on()?{phase,kills:waveStartKills}:null,family,handLocked,syncPanel:ui,overtime,prepare,combine,locked,tick,season,factor,description,enabled,on,K,K_EASY,GRADE,ROUNDS,SHORT,roundsOf,roundOf,preStep,kOf,clock,get phase(){return phase},start};
})();
