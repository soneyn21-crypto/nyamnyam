/* 첫 진입·튜토리얼 (기획안 12/15: 생활형, 바로 시작, 하나씩 알려주기)
   새 플레이어: 타이틀 → 바로 1-1 전투. 빛나는 손가락 + 한 줄 말풍선, 아무 곳이나 누르면 넘어감.
   1-1 페어 소환 · 1-2 다시 돌리기·재료 교환 · 1-3 합성 · 1-5 스킬 자동 발동
   1-3 클리어 → 상점 손가락 → 무료 입문 팩 개봉 → 출전 편성 넣기. 단계별 메뉴 해금, 같은 단계 2패 시 편성 추천 안내 1회.
   기존 플레이어(예전 튜토리얼 완료)는 이 흐름을 건너뛴다. */
(()=>{
 'use strict';
 const S=window.nyamSys;if(!S||window.nyamSysTut)return;
 const $=id=>document.getElementById(id);
 let watch=0,chain=null;
 function visible(el){if(!el||el.hidden)return false;const r=el.getBoundingClientRect();return r.width>4&&r.height>4&&r.bottom>0&&r.right>0&&r.top<innerHeight&&r.left<innerWidth&&getComputedStyle(el).visibility!=='hidden'}
 // ── 안내 상자 하나 ─────────────
 // 첫 판, 다음 단계, 상점, 편성 안내가 모두 이 상자를 쓴다. 비추는 곳만 밝고, 말은 한 줄, 끄는 단추도 상자 안에 하나뿐이다.
 const box=document.createElement('div');box.className='nyGuide';box.hidden=true;
 box.innerHTML='<i class="ngHole"></i><section role="status"><i class="ngFace"></i><p></p><small></small><button type="button" class="ngSkip">그만 볼래요</button></section>';
 const hole=box.querySelector('.ngHole'),card=box.querySelector('section'),word=box.querySelector('p'),hint=box.querySelector('small');
 const pop=typeof box.showPopover==='function';if(pop)box.popover='manual';document.body.append(box);
 let lit=null,follow=0;
 function hide(){lit=null;chain=null;clearInterval(follow);box.hidden=true;try{if(pop&&box.matches(':popover-open'))box.hidePopover()}catch{}}
 function place(){
  if(!lit)return;
  const list=lit.els.filter(visible).map(e=>e.getBoundingClientRect());
  if(!list.length){if(!box.hidden)box.hidden=true;return}
  const l=Math.min(...list.map(r=>r.left)),t=Math.min(...list.map(r=>r.top)),r=Math.max(...list.map(r=>r.right)),b=Math.max(...list.map(r=>r.bottom)),pad=5;
  if(box.hidden){box.hidden=false;try{if(pop&&!box.matches(':popover-open'))box.showPopover()}catch{}}
  Object.assign(hole.style,{left:l-pad+'px',top:t-pad+'px',width:r-l+pad*2+'px',height:b-t+pad*2+'px'});
  const w=card.offsetWidth,h=card.offsetHeight,gap=16,cx=(l+r)/2,cy=(t+b)/2,X=x=>Math.max(8,Math.min(innerWidth-w-8,x)),Y=y=>Math.max(8,Math.min(innerHeight-h-8,y));
  const spots=[['right',l-pad-gap-w>=8,l-pad-gap-w,Y(cy-h/2)],['up',b+pad+gap+h<=innerHeight-8,X(cx-w/2),b+pad+gap],['down',t-pad-gap-h>=8,X(cx-w/2),t-pad-gap-h],['left',r+pad+gap+w<=innerWidth-8,r+pad+gap,Y(cy-h/2)]];
  const [side,,x,y]=!lit.soft&&spots.find(q=>q[1])||['in',1,X(cx-w/2),Y(b-h-26)];
  card.dataset.side=side;card.style.left=x+'px';card.style.top=y+'px';
  card.style.setProperty('--tip',(side==='right'||side==='left'?Math.max(18,Math.min(h-18,cy-y)):Math.max(24,Math.min(w-24,cx-x)))+'px');
 }
 // act: 비춘 단추를 직접 눌러야 넘어간다. 아니면 아무 곳이나 눌러 넘긴다
 function light(els,text,{act=false,then=null,soft=false}={}){
  els=(Array.isArray(els)?els:[els]).filter(Boolean);if(!els.some(visible))return false;
  lit={els,act,soft};chain=then;box.dataset.act=act?'1':'';box.dataset.soft=soft?'1':'';word.textContent=text;hint.textContent=act?'':'아무 곳이나 눌러 넘기기';
  clearInterval(follow);follow=setInterval(place,120);place();return true;
 }
 const point=(el,text,then)=>light(el,text,{then});
 card.addEventListener('pointerdown',e=>{if(e.target.closest('.ngSkip'))e.stopPropagation()});
 box.querySelector('.ngSkip').onclick=e=>{e.stopPropagation();stopLesson();window.nyamSkipTutorial?.();hide()};
 document.addEventListener('pointerdown',e=>{if(!lit||lit.act||box.hidden||e.target.closest?.('.ngSkip'))return;const next=chain;setTimeout(()=>{hide();next?.()},0)},true);
 const once=(k,el,text,then)=>{if(S.state.tut.hints[k]||!visible(el))return false;if(point(el,text,then)){S.markHint(k);return true}return false};

 // ── 첫 판 배우기: 실제 1-1 전투에서 한 걸음씩 ─────────────
 const LESSON=[
  {at:()=>[$('slots'),$('summary')],say:'재료 다섯 장이 족보가 돼요'},
  {at:()=>[$('cook')],say:'눌러서 요리몬을 소환해요',act:1,ready:()=>usable('cook'),done:s=>s.cooks>0},
  {at:s=>[cellOf(s)],say:'별이 많을수록 강해요',ready:s=>!!cellOf(s)},
  {at:()=>[$('cook')],say:'골드로 한 마리 더 불러요',act:1,ready:()=>usable('cook'),skip:s=>!s.hand||stdTurn.phase!=='prep',done:s=>s.cooks>1},
  {at:()=>[$('turnStart')],say:'준비됐으면 전투 시작!',act:1,ready:()=>usable('turnStart'),done:()=>stdTurn.phase==='fight'},
  {at:()=>[$('grid')],say:'이제 알아서 싸워요',soft:1,time:3200},
  {at:()=>[$('reroll')],say:'패가 아쉬우면 다시 돌려요',ready:()=>stdTurn.phase==='prep'&&usable('reroll'),skip:(s,L)=>{if(stdTurn.phase!=='prep'||usable('reroll')){L.idle=0;return false}L.idle||=performance.now();return performance.now()-L.idle>5000}}
 ];
 let lesson=null;
 const usable=id=>{const b=$(id);return visible(b)&&!b.disabled&&getComputedStyle(b).pointerEvents!=='none'};
 const cellOf=s=>{const i=s.board.findIndex(Boolean);return i<0?null:document.querySelectorAll('#grid .cell')[i]};
 function stopLesson(){if(!lesson)return;clearInterval(lesson.timer);lesson=null;S.state.tut.hints.h11a=S.state.tut.hints.h11b=1;S.save();try{finishTutorial()}catch{}}
 function startLesson(){if(lesson)clearInterval(lesson.timer);hide();lesson={i:0,on:false,owner:player,timer:setInterval(lessonTick,160)}}
 const covered=()=>$('overlay')&&!$('overlay').hidden||document.querySelector('dialog[open],.rfx,.stdCine,.summonScene,#rareArrival:not([hidden]),.cinema,.storySlides,[data-cinema-open]');
 function lessonTick(){
  const L=lesson;if(!L)return;
  if(typeof player==='undefined'||player!==L.owner||typeof ended!=='undefined'&&ended||!$('homeScreen').hidden){stopLesson();hide();return}
  const step=LESSON[L.i];if(!step){stopLesson();hide();return}
  const next=()=>{if(lesson!==L)return;L.i++;L.on=false;hide()};
  if(step.done?.(player)){next();return}
  if(covered()){L.calm=0;if(L.on){L.on=false;hide()}return}
  // 장면이 막 바뀔 때 안내가 떴다가 사라지지 않게 0.3초 조용한 뒤에 띄운다
  if(L.on||(L.calm=(L.calm||0)+1)<3)return;
  if(step.skip?.(player,L)){next();return}
  if(performance.now()<(typeof reelLockUntil==='number'?reelLockUntil:0)||step.ready&&!step.ready(player))return;
  if(light(step.at(player),step.say,{act:!!step.act,soft:!!step.soft,then:step.act?null:next})){L.on=true;if(step.time)setTimeout(()=>{if(lesson===L&&LESSON[L.i]===step)next()},step.time)}
 }

 // ── 전투 중 안내(시스템 1-1~1-5, 처음 한 번씩) ─────────────
 const STAGE_HINTS={
  '1-2':[['h12a','#reroll','다시 돌리기로 패를 바꿔요'],['h12b','#exchange','재료 교환도 할 수 있어요']],
  '1-3':[['h13a','#grid','같은 요리몬은 저절로 합성돼요']],
  '1-5':[['h15a','#field','보스전! 스킬은 알아서 나가요']]
 };
 let hinted='';
 function tick(){
  const a=window.nyamSysBattle?.active;
  if(!a||a.d||a.floor)return;
  if(window.stdPreparing?.(player)||document.querySelector('.coachLayer:not([hidden])')){
   return;
  }
  // 안내가 떠 있는데 족보 연출이나 등장 카드가 덮으면 거두고, 끝난 뒤 다시 알려 준다
  if(hinted&&lit&&covered()){S.state.tut.hints[hinted]=0;S.save();hinted='';hide();return}
  // 준비 시간이 끝나 싸움이 시작되면 안내가 전장을 가리지 않게 거둔다
  if(hinted&&lit&&typeof stdTurn!=='undefined'&&stdTurn.phase==='fight'&&!(a.w===1&&a.l===5)){hinted='';hide();return}
  if(lit||lesson||covered())return;hinted='';
  if(typeof stdTurn!=='undefined'&&stdTurn.phase==='fight'&&!(a.w===1&&a.l===5))return;   // 싸우는 동안에는 단추 이야기를 하지 않는다
  if(typeof ended!=='undefined'&&ended)return;
  if($('overlay')&&!$('overlay').hidden||document.querySelector('dialog[open]')||document.querySelector('.cinema,.storySlides,[data-cinema-open]'))return;
  const list=STAGE_HINTS[a.w+'-'+a.l];if(!list)return;
  for(const [k,sel,text] of list){if(S.state.tut.hints[k])continue;const el=document.querySelector(sel);if(!el||el.disabled||/부족/.test(el.innerText))continue;if(once(k,el,text)){hinted=k;return}}
 }
 document.addEventListener('nyamsysstart',e=>{const n=e.detail;if(n&&!n.d&&!n.floor&&n.w===1&&n.l===1&&!(S.state.tut.hints.h11a&&S.state.tut.hints.h11b))startLesson();clearInterval(watch);if(S.tutStep()!=='done'||!S.cleared(1,5,0))watch=setInterval(tick,450)});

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
 function onHubClose(){if(lit?.els.some(e=>e.closest('dialog')))hide()}
 // 설정의 "튜토리얼 다시 하기": 따로 만든 연습판이 아니라 실제 1-1 을 안내와 함께 다시 연다
 function replay(){
  const go=()=>{
   for(const d of document.querySelectorAll('dialog[open]'))d.close();
   try{window.nyamSysBattle?.stop()}catch{}
   S.state.tut.hints.h11a=S.state.tut.hints.h11b=0;S.save();
   window.nyamSysBattle?.start(S.stageInfo(1,1,0));
  };
  if(typeof sessionStarted!=='undefined'&&sessionStarted&&!ended&&$('homeScreen').hidden)kitConfirm('지금 전투를 끝내고 튜토리얼을 할까요?',{title:'튜토리얼',ok:'시작'}).then(y=>{if(y)go()});
  else go();
 }

 // ── 단계별 메뉴 잠금(새 플레이어만) ───────────────────────
 const LOCKS={shopOpen:'shop',portraitStore:'shop',heroOpen:'hero',collectionOpen:'codex',homeBook:'codex',dailyAtt:'attend',dailyMission:'missions'};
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
 $('tutorialStart')?.addEventListener('click',e=>{if(!e.isTrusted&&navigator.webdriver&&!window.stdLessonInTest)return;e.preventDefault();e.stopImmediatePropagation();replay()},true);
 paintLocks();
 window.nyamSysTut={point,hide,packFlow,onTab,afterPack,onResult,afterBattle,onHubClose,replay,paintLocks,firstRun};
})();
