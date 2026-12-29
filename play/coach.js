// 실습은 한 곳만 비추고, 설명 카드는 어디를 눌러도 넘긴다.
(()=>{
 'use strict';
 let touring=false;
 const INTRO='nyamnyam.play.intro.v1';
 const introCards=[
  ['요리몬을 소환해요','소환하면 골드로 다음 패를 사요.','food'],
  ['같은 별끼리 자동 합성','잠근 요리몬은 합성에서 빠져요.','guardian'],
  ['보스를 막으면 승리!','8라운드까지 버텨요.','boss']
 ];
 const art=k=>{
  const p=(n)=>'<i class="cvPiece" style="background-position:'+((n%5)*25)+'% '+(Math.floor(n/5)*25)+'%"></i>';
  if(k==='hello')return '<i class="cvMong"></i>';
  const ms=(n,c)=>'<i class="cvMs'+(c?' '+c:'')+'" style="background-image:url(../b/ms_'+n+'.webp)"></i>';
  if(k==='mob')return ms('aworm')+ms('bean')+ms('bdrag');
  if(k==='food')return p(1)+p(5)+p(8)+p(11)+p(3);
  if(k==='food2')return p(5)+p(5)+p(5)+p(8)+p(8);
  if(k==='unit')return '<i class="cvYori"></i>';
  if(k==='joker')return '<i class="cvJoker"></i><i class="cvMong"></i>';
  // 보스 전용 원화(GPT 주문 369~)가 들어오면 assets.json의 intro.boss로 자동 교체
  const bossArt=window.stdAssets?.intro?.boss;
  if(bossArt)return '<span class="cvBoss"><img src="'+bossArt+'" alt=""><b>BOSS</b></span>';
  return ms('bean','minion')+'<span class="cvBoss">'+ms('wshark')+'<b>BOSS</b></span>'+ms('cat','minion');
 };
 function intro(done){
  const d=document.createElement('dialog');d.className='coachIntro';let i=0;
  const draw=()=>{
   const [t,body,k]=introCards[i];
   d.innerHTML='<div class="ciTop"><small>냠냠디펜스는?</small><button type="button" class="ciSkip">건너뛰기</button></div><div class="ciArt"></div><h3></h3><p></p><div class="ciDots"></div><button type="button" class="ciNext"></button>';
   d.querySelector('.ciArt').innerHTML=art(k);d.querySelector('h3').textContent=t;d.querySelector('p').innerHTML=body;
   d.querySelector('.ciDots').innerHTML=introCards.map((_,j)=>'<i'+(j===i?' class="on"':'')+'></i>').join('');
   const nx=d.querySelector('.ciNext');nx.textContent=i<introCards.length-1?'아무 곳이나 눌러 넘기기':'아무 곳이나 눌러 시작하기';
   nx.onclick=()=>{if(i<introCards.length-1){i++;draw()}else d.close()};
   d.querySelector('.ciSkip').onclick=()=>d.close();
  };
  d.onclick=e=>{if(!e.target.closest('button'))d.querySelector('.ciNext').click()};
  draw();d.addEventListener('close',()=>{d.remove();try{localStorage.setItem(INTRO,'done')}catch{}done&&done()});
  document.body.append(d);d.showModal();
 }
 window.stdIntro=intro;

 // 말풍선·조명
 const layer=document.createElement('div');layer.className='coachLayer';layer.hidden=true;
 layer.innerHTML='<i class="coachHole"></i><i class="coachRing"></i><div class="coachBubble"><small></small><p class="coachMain"></p><b class="coachArrow" aria-hidden="true"></b></div>';
 document.body.append(layer);
 // 안내 층은 '맨 위 층(popover)'에 올려서 상점·영웅 같은 창 위에도 보이게 한다
 const canPop=typeof layer.showPopover==='function';if(canPop)layer.setAttribute('popover','manual');
 const setVis=on=>{if(layer.hidden===on){layer.hidden=!on;document.documentElement.toggleAttribute('data-coaching',on)}if(!canPop)return;try{const open=layer.matches(':popover-open');if(on){const top=[...document.querySelectorAll('dialog[open]')].filter(d=>!d.classList.contains('coachIntro')).pop();const host=top||document.body;if(!open||layer.parentNode!==host){if(open)layer.hidePopover();host.append(layer);layer.showPopover()}}else if(open)layer.hidePopover()}catch{}};
 const hole=layer.querySelector('.coachHole'),ring=layer.querySelector('.coachRing'),bub=layer.querySelector('.coachBubble');
 function placeBubble(r,box,bw,bh){
  // 위·아래가 좁으면 옆자리 폭에 맞춰 말풍선을 좁혀서 옆에 둔다(작은 화면)
  {const up=box.y-14,dn=innerHeight-(box.y+box.h)-14,lf=box.x-14,rt=innerWidth-(box.x+box.w)-14,side=Math.max(lf,rt)-8;
   if(Math.max(up,dn)<bh+8&&side>=240&&side<bw){bw=Math.floor(side);bub.style.width=bw+'px';bh=bub.offsetHeight||bh}}
  const arrow=bub.querySelector('.coachArrow');arrow.style.top='';arrow.style.left='';
  const avoid=[box];if(document.querySelector('.practiceKitchen')){const a=document.querySelector('.practiceKitchen .actions')?.getBoundingClientRect();if(a)avoid.push({x:a.x,y:a.y,w:a.width,h:a.height})}
  const cx=r.left+r.width/2,cy=r.top+r.height/2,clX=x=>Math.max(8,Math.min(innerWidth-bw-8,x)),clY=y=>Math.max(8,Math.min(innerHeight-bh-8,y));
  const cands=[
   {d:'up',x:clX(cx-bw/2),y:box.y+box.h+14,fit:innerHeight-(box.y+box.h)-14>=bh+8},
   {d:'down',x:clX(cx-bw/2),y:box.y-bh-14,fit:box.y-14>=bh+8},
   {d:'right',x:box.x-bw-14,y:clY(cy-bh/2),fit:box.x-14>=bw+8},
   {d:'left',x:box.x+box.w+14,y:clY(cy-bh/2),fit:innerWidth-(box.x+box.w)-14>=bw+8}
  ];
  const over=c=>avoid.reduce((n,q)=>n+Math.max(0,Math.min(c.x+bw,q.x+q.w)-Math.max(c.x,q.x))*Math.max(0,Math.min(c.y+bh,q.y+q.h)-Math.max(c.y,q.y)),0);
  const pick=cands.filter(c=>c.fit).sort((m,n)=>over(m)-over(n))[0]||cands.sort((m,n)=>over(m)-over(n))[0];
  pick.x=clX(pick.x);pick.y=clY(pick.y);
  Object.assign(bub.style,{left:pick.x+'px',top:pick.y+'px'});arrow.dataset.dir=pick.d;
  if(pick.d==='up'||pick.d==='down')arrow.style.left=Math.max(14,Math.min(bw-28,cx-pick.x-10))+'px';
  else arrow.style.top=Math.max(12,Math.min(bh-34,cy-pick.y-11))+'px';
  return over(pick);
 }
 const main=bub.querySelector('.coachMain'),caption=bub.querySelector('small');
 const quick=document.createElement('button');
 quick.className='coachNext practiceQuick';quick.textContent='실전 시작';
 quick.onclick=()=>{
  if(!tutorialActive||tutorialStep!==5)return;
  finishTutorial();ended=true;setVis(false);quick.remove();beginGame('solo',false,true);
 };
 let lastTarget,modalSize,prep,observed,dismissed;
 // Tapping the explanation or background dismisses only the text. Never spend gold for the player.
 document.addEventListener('click',e=>{
  if(!prep||touring||layer.hidden||!lastTarget||lastTarget.contains(e.target))return;
  if(!e.target.closest('button,[role=button],input,select,a'))dismissed=lastTarget;
 },true);
 window.stdFirstPrep=()=>{prep=null};
 window.stdShowHand=s=>{
  if(!window.stdPreparing(s)||!s.hand||s.rankSeen)return false;
  const [name,bonus]=rank(s.hand);
  const label=name.split(' · ')[0]+' · 공격 +'+Math.round(bonus*100)+'%';
  if(tour([[()=>$('summary'),'족보 보기',label]],'지금 내 패',null,false)){
   s.rankSeen=true;
   render();
  }
  return true;
 };
 window.stdPreparing=s=>prep===s&&stdTurn.phase==='prep';
 const busy=()=>window.summonCine?.active||document.querySelector('.stdCine,.summonScene,#rareArrival:not([hidden])');
 function actionable(){
  const dialog=document.querySelector('#overlay:not([hidden]) #dialog');
  if(document.querySelector('dialog[open],.stdHelper:not([hidden])'))return;
  if(dialog&&prep===player&&prep){
   return dialog.querySelector('.exchangeGuideChoice:not(:disabled)')||
    dialog.querySelector('.exchangeChoice:not(:disabled)')||
    (dialog.querySelector('h2,h3')?.textContent.startsWith('교환할 칸')&&dialog.querySelector('.options button:not(.wide)'));
  }
  if(dialog)return dialog.querySelector('.startFirstBattle,[data-practice-modal]');
  if(tutorialActive&&!ended){
   const candidates=[...document.querySelectorAll('[data-practice-target]')];
   if(tutorialStep===3)return candidates.find(b=>b.dataset.dish===player.board.find(Boolean)?.id)||candidates[0];
   return candidates[0];
  }
  if(prep!==player||!prep||!window.stdTurn?.on())return;
  if(stdTurn.phase!=='prep'||ended){prep=null;return}
  if(player.cooks)return $('turnStart');
  if(!player.hand)return;
  if(!player.rankSeen)return $('summary');
  if(!player.exchanged)return document.querySelector('#pokerChaseActions .exchangeGuideLine')||$('exchange');
  return player.rerollCount?$('cook'):$('reroll');
 }
 function visibleRect(el){
  if(!el||el.disabled||!el.getClientRects().length)return;
  let r=el.getBoundingClientRect();
  const size=el.closest('#dialog')?[el.offsetWidth,el.offsetHeight,innerWidth,innerHeight].join(','):'';
  if(lastTarget!==el||modalSize!==size){
   modalSize=size;
   lastTarget=el;dismissed=null;
   el.scrollIntoView({block:size?'center':'nearest',inline:'nearest',behavior:'instant'});
   r=el.getBoundingClientRect();
  }
  if(r.width<4||r.height<4||r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)return;
  if(el.matches('.exchangeChoice')){
   const list=el.closest('.options')?.getBoundingClientRect();
   if(list&&(r.top<list.top-1||r.bottom>list.bottom+1))return;
  }
  if(el.checkVisibility&&!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))return;
  for(const [x,y] of [[.5,.5],[.15,.2],[.85,.2],[.15,.8],[.85,.8]]){
   if(!el.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y)))return;
  }
  return r;
 }
 function tick(){
  if(touring)return;
  const active=tutorialActive&&$('homeScreen').hidden;
  if(prep&&prep!==player)prep=null;
  if(!active&&!prep){if(!layer.hidden)setVis(false);return}
  const blocked=busy();
  if(active&&$('tutorialGuide').hidden!==(!!blocked||ended))$('tutorialGuide').hidden=!!blocked||ended;
  const t=!blocked&&$('homeScreen').hidden&&actionable();
  const waiting=t&&((t.matches('.slot,#reroll,#cook,#exchange,.recipe')&&performance.now()<reelLockUntil)||t.hasAttribute('data-hand-wait'));
  const r=!waiting&&visibleRect(t);
  if(!r){if(!layer.hidden)setVis(false);return}
  const step=active?tutorialStep:-1;
  let text=active?$('tutorialText').textContent:
   '요리몬을 소환해요.';
  if(t.matches('.startFirstBattle'))text='1-1 실전을 시작해요.';
  if(t.matches('[data-practice-modal]')&&step===8)text=t.matches('.exchangeChoice')?
   (t.querySelector('.exHead')?.textContent.includes('당근')?'당근으로 교환해요.':'새 재료를 눌러요.'):'바꿀 재료를 눌러요.';
  if(t.id==='summary')text='카드 아래 족보를 눌러 공격 보너스를 확인해요.';
  if(t.matches('.exchangeGuideLine'))text='교환 추천에서 더 센 패를 골라요.';
  if(prep&&t.id==='exchange')text='재료 교환을 눌러요.';
  if(prep&&t.closest('#dialog'))text=t.matches('.exchangeChoice')?'새 재료를 눌러요.':'바꿀 재료를 눌러요.';
  if(t.matches('.exchangeGuideChoice'))text='추천 교환 · '+t.querySelector('.exHead').textContent.trim()+' 선택';
  if(t.id==='turnStart')text='전투 시작을 눌러요.';
  if(t.id==='reroll')text='다시 돌리기를 눌러요.';
  if(t.id==='cook')text='소환을 눌러요.';
  const title=active&&!ended?$('tutorialStep').textContent:'첫 실전';
  if(caption.textContent!==title)caption.textContent=title;
  if(main.textContent!==text)main.textContent=text;
  if(step===6){if(!quick.isConnected)bub.append(quick)}else quick.remove();
  setVis(true);
  const pad=3,box={x:r.x-pad,y:r.y-pad,w:r.width+2*pad,h:r.height+2*pad};
  for(const n of [hole,ring])Object.assign(n.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'});
  bub.hidden=dismissed===t;
  if(bub.hidden)return;
  const bw=Math.min(300,innerWidth-16);
  bub.style.width=bw+'px';
  placeBubble(r,box,bw,bub.offsetHeight);
 }
 const sceneClock=globalThis.battleScene;
 const nextFrame=sceneClock?sceneClock.request:fn=>requestAnimationFrame(fn);
 const stopFrame=sceneClock?sceneClock.cancel:id=>cancelAnimationFrame(id);
 let tracking=0,nap=0;
 function track(){
  // 안내할 것이 없으면 매 프레임 대신 가끔만 살핀다
  if(typeof tutorialActive==='undefined'||!tutorialActive&&!prep){tracking=0;clearTimeout(nap);nap=setTimeout(()=>{if(!tracking)resumeCoach()},200);if(typeof tutorialActive==='undefined'||layer.hidden)return}
  else tracking=nextFrame(track);
  tick();
  if(tutorialActive&&$('homeScreen').hidden&&practiceMoved&&!ended&&!modal&&observed!==player&&!busy()){
   observed=player;
   tour([[()=>document.querySelector('#grid'),'이동 완료','요리몬이 자동으로 공격해요.']],'전투 체험',null,false);
  }
 }
 function resumeCoach(){
  stopFrame(tracking);clearTimeout(nap);tracking=0;
  if(!document.hidden&&!document.documentElement.classList.contains('battleSleeping'))tracking=nextFrame(track);
  else if(!touring)setVis(false);
 }
 addEventListener('nyambattlesleep',resumeCoach);
 resumeCoach();
 // 처음 시작하거나 다시 볼 때, 첫 버튼을 누르기 전에 소개한다.
 window.stdPracticeIntro=()=>{
  if((!navigator.webdriver||window.stdIntroInTest)&&!document.querySelector('.coachIntro[open]'))intro();
 };

 // 첫 실전의 설명은 어느 곳을 눌러도 넘어간다.
 const TOUR='nyamnyam.play.tour.v1';
 const STOPS=[
  ['#speed','빠르게 보기','배속 버튼으로 속도를 바꿔요.'],
  ['#rankbook','족보 보기','족보별 공격 보너스를 확인해요.'],
  ['#jokerstatus','조커 효과','조커 효과와 남은 시간을 확인해요.'],
  ['#chefCast','영웅 기술','영웅마다 기술 조건이 달라요.'],
  ['#matchMenu','설정','일시정지와 소리 설정을 찾아봐요.']
 ];
 function tour(list=STOPS,label='편리한 기능',doneKey=TOUR,pause=true){
  if(touring||busy()||document.querySelector('.stdHelper:not([hidden])'))return false;
  const stops=list.filter(([q])=>{
   const el=typeof q==='string'?document.querySelector(q):q();
   return el?.getClientRects().length;
  });
  if(!stops.length)return false;
  const host=document.querySelector('dialog[open]'),overlay=!$('overlay').hidden;
  let i=0;
  touring=true;
  const held=pause&&!paused;
  if(held)paused=true;
  quick.remove();
  bub.hidden=false;layer.classList.add('tour');
  setVis(true);
  const next=document.createElement('button');
  next.className='coachNext';next.textContent='아무 곳이나 눌러 넘기기';bub.append(next);
  const show=()=>{
   const [,title,detail]=stops[i];
   caption.textContent=label+' '+(i+1)+' / '+stops.length+' · '+title;
   main.textContent=detail;
  };
  const end=done=>{
   clearInterval(watch);touring=false;next.remove();layer.onclick=null;
   layer.classList.remove('tour');setVis(false);
   if(held){paused=false;prev=performance.now();globalThis.syncBattleSleep?.()}
   if(done&&doneKey)try{localStorage.setItem(doneKey,'done')}catch{}
  };
  const watch=setInterval(()=>{
   if(busy()||!layer.isConnected||host!==document.querySelector('dialog[open]')||overlay===$('overlay').hidden||
      (!doneKey&&!prep&&(!tutorialActive||ended)))end(false);
  },80);
  layer.onclick=e=>{e.stopPropagation();if(++i<stops.length)show();else end(true)};
  show();return true;
 }
 window.stdTour=tour;
;(globalThis.stdPower?.every||setInterval)(()=>{
  if(typeof player==='undefined'||touring||busy()||paused||prep===player)return;
  let need=false;try{need=localStorage.getItem(TOUR)!=='done'&&localStorage.getItem('nyamnyam.play.tutorial.v1')==='done'&&!tutorialActive&&(!navigator.webdriver||window.stdTourInTest)}catch{}
  if(!need||window.stdTurn?.on())return;
  const home=document.getElementById('homeScreen');
  try{if((home&&!home.hidden)||document.querySelector('dialog[open]')||modal||player?.status!=='live'||!player?.cooks)return}catch{return}
  tour();
 },700);
 // 창을 처음 열 때마다 그 자리에서 짧은 안내 (메이저 게임 관례 · 창별 한 번)
 const FIRST='nyamnyam.play.firstopen.';
 const q=sel=>()=>document.querySelector(sel);
 const labTab=()=>document.querySelector('#collectionLab[open] .labNav button[aria-pressed=true]')?.textContent.trim()||'';
 const ovTitle=re=>{const d=document.getElementById('overlay');return d&&!d.hidden&&re.test(document.getElementById('battleDialogTitle')?.textContent||'')?d:null};
 const GUIDES=[
  ['shop',()=>document.querySelector('#store.stdShop[open]:not([data-shop-view=draw])'),[
   [q('#store .stdSides'),'골드 상점 · 다이아 상점','골드나 다이아로 상품을 사요.'],
   [q('#store .stdTabs'),'상점 둘러보기','탭에서 상품 종류를 골라요.'],
   [q('#store .stdCard .stdArt'),'상품 자세히 보기','상품 그림을 눌러 효과를 확인해요.'],
   [q('#store .stdCard .stdPrice'),'사기·장착','가격 버튼으로 구매하거나 장착해요.'],
   [q('#store .stdWallet'),'내 재화','전투와 미션으로 골드를 모아요.']]],
  ['collection',()=>document.querySelector('#store[open] #collectionLab[open] .packSlot'),[
   [q('#store .stdTabs [data-section=draw]'),'뽑기','상점에서 카드팩을 골라요.'],
   [q('#collectionLab .packSlot[data-key=visit]'),'황혼의 주문','매주 픽업 재료가 바뀌는 한정 팩이에요.'],
   [q('#collectionLab .packSlot .bannerDraw.ten'),'뽑기','30장을 뽑으면 3장, 100장을 뽑으면 15장을 더 받아요.'],
   [q('#collectionLab .packSlot .packDetails'),'확률 보기','카드별 뽑기 확률을 확인해요.']]],
  ['hero',()=>document.querySelector('#heroPanel[open]'),[
   [q('#heroPanel .heroPortrait>strong'),'영웅','영웅마다 전투 기술이 달라요.'],
   [q('#heroPanel .heroPaging'),'영웅 고르기','화살표로 다른 영웅을 살펴봐요.'],
   [q('#heroPanel .stdGrade'),'영웅 등급','별을 누르면 등급 혜택이 보여요.'],
   [()=>[...document.querySelectorAll('#heroPanel button')].find(b=>/출전/.test(b.textContent)),'출전','출전한 영웅은 다음 전투에 참여해요.']]],
  ['settings',()=>document.querySelector('#settingsSheet[open]'),[
   [q('#settingsSheet .stdVolRow'),'음악 크기','막대로 배경음악 크기를 조절해요.'],
   [q('#autoStrategySettings legend'),'전투 도우미','자동 합성을 설정해요.'],
   [q('#settingsSheet #tutorialStart'),'다시 배우기','튜토리얼과 소개 카드를 다시 봐요.']]],
  ['missions',()=>document.querySelector('dialog.stdDaily[open] .msTabs'),[
   [q('dialog.stdDaily .msTabs'),'미션','빨간 점은 받을 보상이 있다는 뜻이에요.'],
   [q('dialog.stdDaily .msRow button'),'보상 받기','완료한 미션은 보상 버튼이 빛나요.']]],
  ['ranks',()=>{const d=document.getElementById('overlay');return d&&!d.hidden&&/족보/.test(document.getElementById('battleDialogTitle')?.textContent||d.querySelector('h2,h3')?.textContent||'')?d:null},[
   [()=>document.querySelector('#dialog table tr:nth-child(2)')||document.querySelector('#dialog .dialogBody'),'족보표','위쪽 족보일수록 공격이 강해요.']]]
  ,['upgrade',()=>labTab()==='강화'&&document.querySelector('#collectionLab[open]'),[
   [q('#collectionLab .labNav button[aria-pressed=true]'),'강화','같은 카드를 합치면 등급이 올라요.']]]
  ,['paid',()=>labTab()==='무료 보상'&&document.querySelector('#collectionLab[open]'),[
   [q('#collectionLab .rewardMail'),'보상 우편함','무료 보상을 확인해요.']]]
  ,['history',()=>labTab()==='기록'&&document.querySelector('#collectionLab[open]'),[
   [q('#collectionLab .labNav button[aria-pressed=true]'),'기록','뽑은 카드와 당시 확률을 확인해요.']]]
  ,['attendance',()=>document.querySelector('dialog.stdDaily[open] .attGrid'),[
   [()=>document.querySelector('dialog.stdDaily[open] .attDay[data-state=now]')||document.querySelector('dialog.stdDaily[open] .attDay'),'출석 보상','매일 한 번 출석 보상을 받아요.'],
   [()=>[...document.querySelectorAll('dialog.stdDaily[open] button')].find(b=>/받기/.test(b.textContent)),'받기','지난 보상도 이어서 받을 수 있어요.']]]
  ,['cinema',()=>document.querySelector('#cinemaTheater[open]'),[
   [q('#cinemaList'),'시네마틱 극장','냠냠디펜스 이야기를 영상으로 봐요.'],
   [q('#cinemaDetail'),'줄거리','선택한 편의 줄거리를 읽어요.']]]
  ,['recipe',()=>ovTitle(/레시피북/),[
   [q('#recipeSearch'),'찾기','요리나 재료 이름으로 검색해요.'],
   [q('#recipeRole'),'역할로 보기','공격 방식별로 요리를 살펴봐요.'],
   [q('#recipeResults button'),'목표 지정','목표 재료를 고정하고 다시 돌려요.']]]
 ];
// 창을 열 때마다 안내가 앞을 막지 않는다(2026-12-28 실제로 해 본 사람 의견). 오른쪽 위 물음표를 누른 사람에게만 보여 준다.
;(globalThis.stdPower?.every||setInterval)(()=>{
  if(touring)return;
  try{if(typeof tutorialActive!=='undefined'&&(tutorialActive||prep))return}catch{}
  for(const [key,open,stops] of GUIDES){
   const at=open(),box=at?.closest?.('dialog,#dialog,#overlay')||at;
   const old=box?.querySelector?.('.coachAsk');
   if(!at||!box?.append){document.querySelectorAll('.coachAsk[data-key="'+key+'"]').forEach(n=>n.remove());continue}
   if(old){if(old.dataset.key===key){placeAsk(box,old);return}old.remove()}
   const b=document.createElement('button');b.type='button';b.className='coachAsk';b.dataset.key=key;b.textContent='?';b.setAttribute('aria-label','이 창 안내 보기');
   b.onclick=e=>{e.stopPropagation();if(!touring&&open())tour(stops,'안내',FIRST+key,false)};
   box.append(b);placeAsk(box,b);return;
  }
 },600);
 function placeAsk(box,b){
  const shut=[...box.querySelectorAll('button')].filter(x=>x!==b&&x.offsetParent&&(/^(×|✕|닫기)$/.test(x.textContent.trim())||/닫기/.test(x.getAttribute('aria-label')||'')||/close/i.test(x.className+x.id))).map(x=>x.getBoundingClientRect()).filter(r=>r.width<80).sort((p,q)=>p.top-q.top)[0];
  const r=box.getBoundingClientRect(),size=30,left=shut&&shut.left-r.left<r.width/2;
  b.hidden=!shut;if(!shut)return;
  b.style.left=(left?shut.right-r.left+8:shut.left-r.left-size-8)+box.scrollLeft-box.clientLeft+'px';b.style.top=shut.top-r.top+box.scrollTop-box.clientTop+(shut.height-size)/2+'px';
 }
 // 설정에 '게임 방법 다시 보기'
 const ts=document.getElementById('tutorialStart');
 if(ts&&!document.querySelector('#settingsSheet .coachAgain')){const b=document.createElement('button');b.type='button';b.className='coachAgain';b.textContent='게임 방법 다시 보기';b.onclick=()=>intro();ts.after(b)}
})();
