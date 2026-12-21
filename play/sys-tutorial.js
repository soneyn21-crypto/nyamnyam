/* 첫 진입·튜토리얼 (기획안 12/15: 생활형, 바로 시작, 하나씩 알려주기)
   새 플레이어: 타이틀 → 바로 1-1 전투. 빛나는 손가락 + 한 줄 말풍선, 아무 곳이나 누르면 넘어감.
   1-1 페어 소환 · 1-2 다시 돌리기·재료 교환 · 1-3 합성 · 1-5 스킬 자동 발동
   1-3 클리어 → 상점 손가락 → 무료 입문 팩 개봉 → 출전 편성 넣기. 단계별 메뉴 해금, 같은 단계 2패 시 편성 추천 안내 1회.
   기존 플레이어(예전 튜토리얼 완료)는 이 흐름을 건너뛴다. */
(()=>{
 'use strict';
 const S=window.nyamSys;if(!S||window.nyamSysTut)return;
 const $=id=>document.getElementById(id);
 let finger=null,watch=0,chain=null;
 function hide(){finger?.remove();finger=null;chain=null}
 function visible(el){if(!el||el.hidden)return false;const r=el.getBoundingClientRect();return r.width>4&&r.height>4&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth&&getComputedStyle(el).visibility!=='hidden'}
 // 빛나는 손가락 + 한 줄 말풍선. 어디를 눌러도 사라지고, 누른 동작은 그대로 통과한다.
 function point(el,text,then){
  hide();if(!visible(el))return false;
  const r=el.getBoundingClientRect();
  finger=document.createElement('div');finger.className='sysFinger';finger.setAttribute('role','status');
  const below=r.top<innerHeight*.42;
  finger.innerHTML='<i class="sysFingerHand" aria-hidden="true"></i><span class="sysFingerText"></span>';
  finger.querySelector('.sysFingerText').textContent=text;
  const host=el.closest('dialog[open]')||document.body;host.append(finger);
  const x=Math.min(innerWidth-24,Math.max(24,r.left+r.width/2)),y=below?r.bottom:r.top;
  finger.style.left=x+'px';finger.style.top=y+'px';finger.dataset.dir=below?'down':'up';
  finger.style.setProperty('--fx',Math.round(Math.min(0,innerWidth-150-x)+Math.max(0,150-x))+'px');
  // Keep the battle controls and card faces readable while pointing at them.
  if(['slots','cook','reroll','exchange'].includes(el.id)&&r.left>275&&innerWidth>innerHeight){
   finger.dataset.dir='right';
   finger.style.left=(r.left-6)+'px';
   finger.style.top=Math.max(45,Math.min(innerHeight-45,r.top+r.height/2))+'px';
   finger.style.setProperty('--fx','0px');
  }
  chain=then||null;
  return true;
 }
 document.addEventListener('pointerdown',()=>{if(!finger)return;const next=chain;setTimeout(()=>{hide();next?.()},0)},true);
 const once=(k,el,text,then)=>{if(S.state.tut.hints[k]||!visible(el))return false;if(point(el,text,then)){S.markHint(k);return true}return false};

 // ── 전투 중 안내(시스템 1-1~1-5, 처음 한 번씩) ─────────────
 const STAGE_HINTS={
  '1-1':[['h11a','#slots','재료를 맞추면 족보 완성!'],['h11b','#cook','눌러서 요리몬을 소환해요']],
  '1-2':[['h12a','#reroll','다시 돌리기로 패를 바꿔요'],['h12b','#exchange','재료 교환도 할 수 있어요']],
  '1-3':[['h13a','#grid','같은 요리몬은 저절로 합성돼요']],
  '1-5':[['h15a','#field','보스전! 스킬은 알아서 나가요']]
 };
 function tick(){
  const a=window.nyamSysBattle?.active;
  if(!a||a.d||a.floor)return;
  if(window.stdPreparing?.(player)||document.querySelector('.coachLayer:not([hidden])')){
   if(finger)hide();
   if(window.stdPreparing?.(player)&&a.w===1&&a.l===1)S.state.tut.hints.h11a=S.state.tut.hints.h11b=1;
   return;
  }
  if(finger)return;
  if(typeof ended!=='undefined'&&ended)return;
  if($('overlay')&&!$('overlay').hidden||document.querySelector('dialog[open]')||document.querySelector('.cinema,.storySlides,[data-cinema-open]'))return;
  const list=STAGE_HINTS[a.w+'-'+a.l];if(!list)return;
  for(const [k,sel,text] of list){if(S.state.tut.hints[k])continue;const el=document.querySelector(sel);if(el&&!el.disabled&&once(k,el,text))return}
 }
 document.addEventListener('nyamsysstart',()=>{clearInterval(watch);if(S.tutStep()!=='done'||!S.cleared(1,5,0))watch=setInterval(tick,450)});

 // ── 1-3 클리어 후: 선물(입문 팩) → 편성 ─────────────────
 function packFlow(){
  S.state.pending='introPack';S.save();
  // The player already requested the gift on the results screen.
  if(!S.state.tut.packOpened)window.nyamSysUI?.open('shop');
 }
 function onTab(id){
  const st=S.state;
  if(id==='camp'&&!st.tut.packOpened&&(st.tut.step==='pack'||st.pending==='introPack')){setTimeout(()=>window.nyamSysUI?.open('shop'),0);return}
  if(id==='shop'&&!st.tut.packOpened&&(st.tut.step==='pack'||st.pending==='introPack'))setTimeout(()=>point(document.querySelector('[data-sys="introPack"]'),'무료 입문 팩을 열어요'),120);
  if(id==='form'&&st.tut.step==='pack'&&st.tut.packOpened)setTimeout(()=>point(document.querySelector('#sysHub [data-sys="recommend"]'),'추천 편성으로 바로 넣어요',()=>{st.tut.step='play';S.save()}),150);
 }
 function afterPack(){S.state.tut.step='pack';S.save()}
 function onResult(out,info){
  if(info&&!info.d&&info.w===1&&info.l===10&&out.won){try{localStorage.setItem('nyamnyam.play.tutorial.v1','done')}catch{}}
 }
 function afterBattle(out,info){
  if(out&&out.stuck&&info){S.state.tut.stuckShown[info.key]=1;S.save();setTimeout(()=>point($('sysHubOpen'),'편성 추천·강화를 써 봐요'),400)}
 }
 function onHubClose(){if(finger&&finger.closest('dialog'))hide()}
 function replay(){
  try{window.nyamSysBattle?.stop()}catch{}
  const b=$('tutorialStart');if(b)b.click();
 }

 // ── 단계별 메뉴 잠금(새 플레이어만) ───────────────────────
 const LOCKS={shopOpen:'shop',portraitStore:'shop',heroOpen:'hero',collectionOpen:'codex',homeBook:'codex',homeRanks:'codex',dailyAtt:'attend',dailyMission:'missions',homePaid:'missions'};
 function paintLocks(){
  for(const [id,f] of Object.entries(LOCKS)){
   const b=$(id);if(!b)continue;
   const lock=!S.state.legacy&&!S.unlocked(f);
   if(lock){b.dataset.sysLock=S.lockText(f);b.dataset.sysLockShort=S.UNLOCK[f].join('-')}else{delete b.dataset.sysLock;delete b.dataset.sysLockShort}
  }
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-sys-lock]');if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();window.nyamSysUI?.toast(b.dataset.sysLock);
 },true);
 new MutationObserver(()=>{if(document.body.dataset.lobby)paintLocks()}).observe(document.body,{attributes:true,attributeFilter:['data-lobby']});

 // ── 첫 실행: 타이틀 → 바로 1-1 ─────────────────────────
 function firstRun(){
  const st=S.state;
  if(st.legacy||st.tut.step!=='battle'||S.state.camp.prog[0]>0)return;
  let force=false;try{force=localStorage.getItem('nyamnyam.play.sys.forceTut')==='1'}catch{}
  if(navigator.webdriver&&!force)return;      // 기존 자동 검사는 예전 흐름 그대로
  if(new URLSearchParams(location.search).has('noSysTut'))return;
  S.metric('firstRun');
  S.select(1,1,0);
  // Let guests see the title and choose the large lobby button.
 }
 const ready=()=>!$('boot');
 if(ready())setTimeout(firstRun,300);else{const mo=new MutationObserver(()=>{if(ready()){mo.disconnect();setTimeout(firstRun,300)}});mo.observe(document.body,{childList:true})}
 $('tutorialStart')?.addEventListener('click',()=>window.nyamSysBattle?.stop(),true);
 paintLocks();
 window.nyamSysTut={point,hide,packFlow,onTab,afterPack,onResult,afterBattle,onHubClose,replay,paintLocks,firstRun};
})();
