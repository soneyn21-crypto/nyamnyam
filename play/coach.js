/* 친절한 튜토리얼 (2026-12-13 대표 지시: 처음 하는 사람도 갓난아기 한글 배우듯 편하게)
   1) 시작 전 게임 소개 카드 6장(기존 승인 그림만 사용)
   2) 단계마다 눌러야 할 버튼 바로 옆 말풍선 + 화살표 + 주변 어둡게(구멍 조명) + 버튼 맥동 고리
   기존 튜토리얼 진행·판정 로직은 그대로 두고, 보이는 안내만 덧붙인다. */
(()=>{
 'use strict';
 const INTRO='nyamnyam.play.intro.v1';
 const STEP_TEXT=[
  ['재료 받기','이 버튼을 눌러 <b>재료 카드 5장</b>을 받아요.','코인 5개가 들어요. 코인은 위쪽에 노랗게 빛나는 <b>금화 숫자</b>예요. 적을 잡으면 다시 생겨요.'],
  ['첫 요리','받은 재료로 만들 수 있는 <b>요리</b>가 나왔어요. 반짝이는 요리를 눌러요!','요리를 하면 <b>요리몬</b>이 나와서 적을 알아서 때려요.'],
  ['한 번 더','재료를 한 번 더 받아요.','같은 요리를 한 번 더 만들 거예요.'],
  ['같은 요리','아까와 <b>같은 요리</b>를 골라요.','같은 요리몬이 두 마리가 되면 합칠 수 있어요.'],
  ['합성','반짝이는 <b>합성</b>을 눌러요.','두 마리가 한 마리로 합쳐져 <b>더 강해지고</b>, 칸도 하나 비어요.'],
  ['새 재료','새 재료를 받아 볼까요?','좋은 짝을 만들 재료를 찾아요.'],
  ['재료 고정',null,'누른 카드는 고정돼서 다시 돌려도 안 바뀌어요. 같은 재료를 모아 두면 좋은 짝이 돼요.'],
  ['다시 돌리기','<b>다시 돌리기</b>를 눌러요.','고정하지 않은 카드만 새로 바뀌어요. 코인이 조금 들어요.'],
  ['재료 교환','<b>재료 교환</b>을 눌러요.','카드 한 장을 내가 원하는 재료로 바꿀 수 있어요.'],
  ['요리 완성','반짝이는 <b>요리</b>를 눌러요.','같은 재료가 많을수록(좋은 족보일수록) 더 센 요리몬이 나와요.'],
  ['조커 선택','<b>조커 카드</b> 한 장을 골라요.','조커는 전투를 도와주는 특별한 카드예요. 글을 읽고 마음에 드는 걸 눌러요.'],
  ['전투 체험',null,'요리몬은 알아서 공격해요. 위치만 잘 잡아 주면 돼요.']
 ];
 const SLIDES=[
  ['어서 오세요, 셰프님!','반가워요! 지금부터 <b>냠냠 포커 디펜스</b> 하는 법을 차근차근 알려 드릴게요.<br>① 게임 소개 → ② 따라 하기 12단계 → ③ 편리한 기능 둘러보기 순서예요.','hello'],
  ['적이 길을 빙글빙글 돌아요','길 위에 적이 계속 나와요. <b>100마리가 쌓이면 져요.</b>','mob'],
  ['코인으로 재료 카드를 받아요','오른쪽 위 <b>금화가 코인</b>이에요. 코인으로 재료 카드 5장을 받아요.<br>적을 잡으면 코인이 다시 생겨요.','food'],
  ['포커처럼 짝을 맞춰요','<b>같은 재료가 많을수록</b> 좋은 짝(족보)이에요.<br>마음에 드는 카드는 눌러서 고정하고 나머지만 다시 돌려요.','food2'],
  ['요리하면 요리몬이 나와요','재료로 요리를 하면 <b>요리몬</b>이 전장에 나와서<br><b>알아서</b> 적을 공격해요.','unit'],
  ['합치면 더 강해져요','같은 요리몬 두 마리를 <b>합성</b>하면 더 강해져요.<br>특별한 조합으로는 <b>신수</b>도 부를 수 있어요!','guardian'],
  ['보스까지 막으면 승리!','3분 동안 버티고 마지막 <b>보스</b>를 잡으면 이겨요.<br>지금부터 하나씩 같이 해 봐요!','boss']
 ];
 const art=k=>{
  const p=(n)=>'<i class="cvPiece" style="background-position:'+((n%5)*25)+'% '+(Math.floor(n/5)*25)+'%"></i>';
  if(k==='hello')return '<i class="cvGuard big" style="background-position:100% 0%"></i>';
  if(k==='mob')return '<i class="cvMob" style="background-position:0% 0%"></i><i class="cvMob" style="background-position:'+(3*100/14)+'% 0%"></i><i class="cvMob" style="background-position:'+(6*100/14)+'% 0%"></i>';
  if(k==='food')return p(1)+p(5)+p(8)+p(11)+p(3);
  if(k==='food2')return p(5)+p(5)+p(5)+p(8)+p(8);
  if(k==='unit')return '<i class="cvGuard" style="background-position:0% 0%"></i>';
  if(k==='guardian')return '<i class="cvGuard" style="background-position:0% 0%"></i><i class="cvGuard" style="background-position:0% 33.33%"></i><i class="cvGuard" style="background-position:0% 66.66%"></i><i class="cvGuard" style="background-position:0% 100%"></i>';
  return '<i class="cvMob big" style="background-position:'+(12*100/14)+'% 0%"></i>';
 };
 function intro(done){
  const d=document.createElement('dialog');d.className='coachIntro';let i=0;
  const draw=()=>{
   const [t,body,k]=SLIDES[i];
   d.innerHTML='<div class="ciTop"><small>냠냠 포커 디펜스는?</small><button type="button" class="ciSkip">건너뛰기</button></div><div class="ciArt"></div><h3></h3><p></p><div class="ciDots"></div><button type="button" class="ciNext"></button>';
   d.querySelector('.ciArt').innerHTML=art(k);d.querySelector('h3').textContent=t;d.querySelector('p').innerHTML=body;
   d.querySelector('.ciDots').innerHTML=SLIDES.map((_,j)=>'<i'+(j===i?' class="on"':'')+'></i>').join('');
   const nx=d.querySelector('.ciNext');nx.textContent=i<SLIDES.length-1?'다음':'튜토리얼 시작!';
   nx.onclick=()=>{if(i<SLIDES.length-1){i++;draw()}else d.close()};
   d.querySelector('.ciSkip').onclick=()=>d.close();
  };
  draw();d.addEventListener('close',()=>{d.remove();try{localStorage.setItem(INTRO,'done')}catch{}done&&done()});
  document.body.append(d);d.showModal();
 }
 window.stdIntro=intro;

 // 말풍선·조명
 const layer=document.createElement('div');layer.className='coachLayer';layer.hidden=true;
 layer.innerHTML='<i class="coachHole"></i><i class="coachRing"></i><i class="coachRing coachRing2"></i><div class="coachBubble"><small></small><p class="coachMain"></p><p class="coachSub"></p><b class="coachArrow" aria-hidden="true"></b></div>';
 document.body.append(layer);
 // 안내 층은 '맨 위 층(popover)'에 올려서 상점·영웅 같은 창 위에도 보이게 한다
 const canPop=typeof layer.showPopover==='function';if(canPop)layer.setAttribute('popover','manual');
 const setVis=on=>{layer.hidden=!on;if(!canPop)return;try{const open=layer.matches(':popover-open');if(on){const top=[...document.querySelectorAll('dialog[open]')].filter(d=>!d.classList.contains('coachIntro')).pop();const host=top||document.body;if(!open||layer.parentNode!==host){if(open)layer.hidePopover();host.append(layer);layer.showPopover()}}else if(open)layer.hidePopover()}catch{}};
 const hole=layer.querySelector('.coachHole'),ring=layer.querySelector('.coachRing'),ring2=layer.querySelector('.coachRing2'),bub=layer.querySelector('.coachBubble');
 let lastKey='';
 function target(){
  const ov=document.getElementById('overlay');
  if(ov&&!ov.hidden){const m=[...ov.querySelectorAll('[data-practice-modal]')].filter(el=>{const r=el.getBoundingClientRect();return r.width>4&&r.height>4&&!el.disabled});if(m.length)return m[0]}
  const list=[...document.querySelectorAll('[data-practice-target]')].filter(el=>{const r=el.getBoundingClientRect();return r.width>4&&r.height>4&&!el.disabled});
  return list[0]||null;
 }
 function tick(){
  if(touring)return;
  let active=false;
  try{active=!!document.body.dataset.practice&&typeof tutorialActive!=='undefined'&&tutorialActive&&!document.querySelector('dialog.coachIntro[open]')}catch{}
  const t=active?target():null;
  if(!t){setVis(false);return}
  const step=Math.min(11,Math.max(0,tutorialStep|0)),row=STEP_TEXT[step];
  let main=row[1]||document.getElementById('tutorialText')?.textContent||'',sub=row[2]||'';
  const ov=document.getElementById('overlay'),inModal=ov&&!ov.hidden&&ov.contains(t);
  if(step===6){let left=0;try{left=player.hand.filter((m,i)=>m===3&&!player.hold.includes(i)).length}catch{}main=left>1?'<b>당근 카드 '+left+'장</b>을 하나씩 모두 눌러요.':'<b>남은 당근 카드</b>도 눌러요.'}
  if(inModal){
   const title=document.getElementById('battleDialogTitle')?.textContent||ov.querySelector('h2,h3')?.textContent||'';
   if(step===8&&/교환할 칸/.test(title)){main='① <b>바꿀 카드</b>를 하나 골라요.';sub='고정한 당근은 목록에 없어요. 반짝이는 카드 중 아무거나 하나 눌러요.'}
   else if(step===8){main='② 이제 <b>받고 싶은 재료</b>를 골라요.';sub='당근을 고르면 당근이 하나 더 늘어서 더 좋은 짝이 돼요.'}
   else if(step===4){main='반짝이는 <b>합성</b> 칸을 눌러요.';sub='두 마리가 합쳐져서 한 마리가 더 강해져요.'}
   else if(step===10){main='마음에 드는 <b>조커 카드</b> 한 장을 눌러요.';sub='카드 아래에 효과가 적혀 있어요. 어느 걸 골라도 괜찮아요.'}
   else{main='반짝이는 칸을 눌러요.';sub=ov.querySelector('.practiceDialogNote')?.textContent||''}
  }
  const key=step+'|'+main+'|'+sub;
  if(key!==lastKey){lastKey=key;bub.querySelector('small').textContent=(step+1)+' / 12 · '+row[0];bub.querySelector('.coachMain').innerHTML=main;bub.querySelector('.coachSub').innerHTML=sub;bub.classList.remove('pop');void bub.offsetWidth;bub.classList.add('pop')}
  setVis(true);
  const r=t.getBoundingClientRect(),pad=6;
  const box={x:r.left-pad,y:r.top-pad,w:r.width+pad*2,h:r.height+pad*2};
  Object.assign(hole.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'});
  Object.assign(ring.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'});
  const coin=step===0?document.getElementById('coins')?.parentElement:null;
  if(coin){const c=coin.getBoundingClientRect();ring2.hidden=false;Object.assign(ring2.style,{left:(c.left-4)+'px',top:(c.top-4)+'px',width:(c.width+8)+'px',height:(c.height+8)+'px'})}else ring2.hidden=true;
  const bw=Math.min(340,innerWidth-16),bh=bub.offsetHeight||110;
  const below=r.top<bh+24;const top=below?Math.min(innerHeight-bh-8,box.y+box.h+14):Math.max(8,box.y-bh-14);
  const left=Math.max(8,Math.min(innerWidth-bw-8,r.left+r.width/2-bw/2));
  Object.assign(bub.style,{left:left+'px',top:top+'px',width:bw+'px'});
  const arrow=bub.querySelector('.coachArrow');arrow.dataset.dir=below?'up':'down';arrow.style.left=Math.max(14,Math.min(bw-28,r.left+r.width/2-left-10))+'px';
 }
 setInterval(tick,120);addEventListener('resize',tick);

 // 튜토리얼이 처음 시작될 때 소개 카드 먼저
 let introShown=false;
 setInterval(()=>{
  if(introShown||!document.body.dataset.practice)return;
  let seen=false;try{seen=localStorage.getItem(INTRO)==='done'}catch{}
  if(seen||navigator.webdriver){introShown=true;return}
  const home=document.getElementById('homeScreen');
  if((home&&!home.hidden)||document.querySelector('dialog[open]'))return;// 전장이 보이고 다른 창이 없을 때
  introShown=true;intro();
 },300);

 // 따라 하기를 마친 뒤 첫 실전에서 편리한 기능 둘러보기 (한 번만, [다음]으로 넘김)
 const TOUR='nyamnyam.play.tour.v1';
 const STOPS=[
  ['#speed','빠르게 보기','누를 때마다 1배속 → 2배속으로 빨라져요.'],
  ['#suggestPairs','추천 합성','합칠 수 있는 요리몬이 생기면 여기에 바로 떠요. 누르기만 하면 합쳐져요.'],
  ['#rankbook','족보 보기','어떤 짝이 얼마나 센지 언제든 볼 수 있어요.'],
  ['#jokerstatus','조커 효과','지금 켜져 있는 조커 효과와 남은 시간이 여기 보여요.'],
  ['#chefCast','영웅 기술','영웅을 데려오면 이 버튼으로 기술을 써요. 차오르면 반짝여요.'],
  ['#matchMenu','전투 설정','일시정지, 소리, 자동 합성·자동 재료 받기 같은 편의 기능이 여기 다 있어요.']
 ];
 function tour(list=STOPS,label='편리한 기능',doneKey=TOUR,pause=true){
  const stops=list.map(([q,t,d])=>[typeof q==='string'?document.querySelector(q):q(),t,d]).filter(([el])=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>4&&r.height>4});
  if(!stops.length)return false;
  let i=0;setVis(true);layer.classList.add('tour');
  const next=document.createElement('button');next.type='button';next.className='coachNext';bub.append(next);
  const show=()=>{
   const [el,t,d]=stops[i];const r=el.getBoundingClientRect(),pad=6;
   bub.querySelector('small').textContent=label+' '+(i+1)+' / '+stops.length;bub.querySelector('.coachMain').innerHTML='<b>'+t+'</b>';bub.querySelector('.coachSub').textContent=d;
   next.textContent=i<stops.length-1?'다음':'알겠어요!';
   const box={x:r.left-pad,y:r.top-pad,w:r.width+pad*2,h:r.height+pad*2};
   for(const n of [hole,ring])Object.assign(n.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'});ring2.hidden=true;
   const bw=Math.min(340,innerWidth-16),bh=bub.offsetHeight||130,below=r.top<bh+24;
   const top=below?Math.min(innerHeight-bh-8,box.y+box.h+14):Math.max(8,box.y-bh-14),left=Math.max(8,Math.min(innerWidth-bw-8,r.left+r.width/2-bw/2));
   Object.assign(bub.style,{left:left+'px',top:top+'px',width:bw+'px'});const ar=bub.querySelector('.coachArrow');ar.dataset.dir=below?'up':'down';ar.style.left=Math.max(14,Math.min(bw-28,r.left+r.width/2-left-10))+'px';
   bub.classList.remove('pop');void bub.offsetWidth;bub.classList.add('pop');
  };
  touring=true;if(pause)try{paused=true}catch{}
  next.onclick=()=>{if(i<stops.length-1){i++;show()}else{touring=false;next.remove();layer.classList.remove('tour');setVis(false);if(pause)try{paused=false;prev=performance.now()}catch{}try{localStorage.setItem(doneKey,'done')}catch{}}};
  show();return true;
 }
 let touring=false;window.stdTour=tour;
 setInterval(()=>{
  if(touring)return;
  let need=false;try{need=localStorage.getItem(TOUR)!=='done'&&localStorage.getItem('nyamnyam.play.tutorial.v1')==='done'&&!tutorialActive&&!navigator.webdriver}catch{}
  if(!need)return;
  const home=document.getElementById('homeScreen');
  try{if((home&&!home.hidden)||document.querySelector('dialog[open]')||modal||player?.status!=='live'||!player?.cooks)return}catch{return}
  tour();
 },700);
 // 창을 처음 열 때마다 그 자리에서 짧은 안내 (메이저 게임 관례 · 창별 한 번)
 const FIRST='nyamnyam.play.firstopen.';
 const q=sel=>()=>document.querySelector(sel);
 const GUIDES=[
  ['shop',()=>document.querySelector('#store.stdShop[open]'),[
   [q('#store .stdTabs'),'상점 둘러보기','왼쪽에서 종류를 골라요. 추천·스킨·패키지·편의·재화·무료가 있어요.'],
   [q('#store .stdCard .stdArt'),'상품 자세히 보기','그림을 누르면 미리 입어 보거나 전투 화면에서 어떻게 보이는지 볼 수 있어요.'],
   [q('#store .stdCard .stdPrice'),'사기·장착','가격 버튼을 누르면 사요. 이미 가진 건 같은 버튼으로 장착해요.'],
   [q('#store .stdWallet'),'내 재화','지금 가진 골드와 캐시예요. 베타 기간에는 넉넉하게 드려요.']]],
  ['collection',()=>document.querySelector('#collectionLab[open]'),[
   [q('#collectionLab .labNav'),'요리몬 창','뽑기·강화·덱 편성·기록을 여기서 옮겨 다녀요.'],
   [q('#collectionLab .drawPack'),'카드팩','팩마다 잘 나오는 요리몬이 달라요. 가운데가 대표 요리몬이에요.'],
   [q('#collectionLab .drawPack .bannerDraw.ten'),'뽑기','1회 또는 10회를 바로 눌러 뽑아요. 10번 안에 희귀가 꼭 나와요.'],
   [q('#collectionLab .drawPack .drawOdds'),'확률 보기','어떤 요리몬이 몇 % 확률로 나오는지 다 공개돼 있어요.']]],
  ['hero',()=>document.querySelector('#heroPanel[open]'),[
   [q('#heroPanel .heroLayout nav'),'영웅 창','영웅·장비·능력치를 여기서 바꿔요.'],
   [q('#heroPanel .heroPaging'),'영웅 고르기','화살표로 다른 영웅을 볼 수 있어요. 영웅마다 기술이 달라요.'],
   [q('#heroPanel .stdGrade'),'영웅 등급','별을 누르면 등급 혜택을 볼 수 있어요. 승급하면 전투가 더 쉬워져요.'],
   [()=>[...document.querySelectorAll('#heroPanel button')].find(b=>/출전/.test(b.textContent)),'출전','이 버튼을 누르면 다음 전투에 이 영웅이 함께 싸워요.']]],
  ['settings',()=>document.querySelector('#settingsSheet[open]'),[
   [q('#settingsSheet .stdVolRow'),'음악 크기','막대를 밀어서 배경음악 크기를 바꿔요.'],
   [q('#autoStrategySettings'),'전투 도우미','자동 합성·재료 자동 받기처럼 손을 덜 쓰게 해 주는 기능이에요. 켜고 끌 수 있어요.'],
   [q('#settingsSheet .coachAgain'),'다시 배우기','헷갈리면 언제든 여기서 게임 방법을 다시 볼 수 있어요.']]],
  ['missions',()=>document.querySelector('dialog.stdDaily[open] .msTabs'),[
   [q('dialog.stdDaily .msTabs'),'미션','일일·주간·업적 탭이 있어요. 빨간 점이 있으면 받을 보상이 있어요.'],
   [q('dialog.stdDaily .msRow button'),'보상 받기','미션을 끝내면 버튼이 노랗게 빛나요. 눌러서 받아요.']]],
  ['ranks',()=>{const d=document.getElementById('overlay');return d&&!d.hidden&&/족보/.test(document.getElementById('battleDialogTitle')?.textContent||d.querySelector('h2,h3')?.textContent||'')?d:null},[
   [q('#dialog table, #dialog .dialogBody'),'족보표','위에 있을수록 센 짝이에요. 오른쪽 숫자만큼 요리몬 공격이 세져요.']]]
 ];
 setInterval(()=>{
  if(touring)return;
  try{if(typeof tutorialActive!=='undefined'&&tutorialActive)return}catch{}
  if(navigator.webdriver||document.querySelector('dialog.coachIntro[open]'))return;
  for(const [key,open,stops] of GUIDES){
   let seen=false;try{seen=localStorage.getItem(FIRST+key)==='done'}catch{}
   if(seen||!open())continue;
   setTimeout(()=>{if(!touring&&open()){if(!tour(stops,'처음 오셨네요!',FIRST+key,false))try{localStorage.setItem(FIRST+key,'done')}catch{}}},450);
   break;
  }
 },600);
 // 설정에 '게임 방법 다시 보기'
 const help=document.querySelector('#settingsSheet .settingsHelp');
 if(help&&!help.querySelector('.coachAgain')){const b=document.createElement('button');b.type='button';b.className='coachAgain';b.textContent='게임 방법 다시 보기';b.onclick=()=>intro();help.prepend(b)}
})();
