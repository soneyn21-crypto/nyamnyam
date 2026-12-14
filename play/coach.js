/* 친절한 튜토리얼 (2026-12-13 대표 지시: 처음 하는 사람도 갓난아기 한글 배우듯 편하게)
   1) 시작 전 게임 소개 카드 6장(기존 승인 그림만 사용)
   2) 단계마다 눌러야 할 버튼 바로 옆 말풍선 + 화살표 + 주변 어둡게(구멍 조명) + 버튼 맥동 고리
   기존 튜토리얼 진행·판정 로직은 그대로 두고, 보이는 안내만 덧붙인다. */
(()=>{
 'use strict';
 const INTRO='nyamnyam.play.intro.v1';
 // 단계마다 [제목, 방금 일어난 일, 이게 뭐냐면, 지금 할 일, 그러면 생기는 일] — 원인→결과를 이어서 설명
 const STEP_TEXT=[
  ['재료 받기','전투가 시작됐어요. 곧 왼쪽 길로 <b>적</b>이 나와요.','적을 막으려면 <b>요리몬</b>이 필요하고, 요리몬은 <b>재료 카드</b>로 요리해서 만들어요.','<b>재료 받기</b>를 눌러요.','<b>500G로 재료 5장 받기</b> · 적을 잡으면 G를 벌어요.'],
  ['첫 요리','500G로 <b>재료 카드 5장</b>을 받았어요. (초록 테두리)','이 5장으로 만들 수 있는 <b>요리</b>가 아래에 떴어요. 같은 재료가 많이 겹칠수록 더 센 요리가 돼요.','반짝이는 <b>요리 카드</b>를 눌러요.','재료를 써서 <b>요리몬</b>이 전장에 나오고, 적을 알아서 공격해요.'],
  ['한 번 더','<b>요리몬</b>이 전장에 나왔어요! 쓴 재료 카드는 사라졌어요. (초록 테두리)','요리몬은 조종하지 않아도 가까운 적을 때려요. 많고 강할수록 적을 빨리 잡아요.','<b>재료 받기</b>를 한 번 더 눌러요.','새 재료 5장으로 요리몬을 하나 더 만들 거예요.'],
  ['같은 요리','새 재료 카드 5장이 왔어요. (초록 테두리)','전장의 요리몬과 <b>같은 요리</b>를 만들면, 나중에 둘을 하나로 합칠 수 있어요.','아까와 <b>같은 요리</b>를 눌러요.','같은 요리몬이 <b>2마리</b>가 돼요.'],
  ['합성','같은 요리몬이 <b>2마리</b>가 됐어요.','같은 별 두 마리는 화력이 줄지 않으면 <b>자동 합성</b>돼요. 별(★)이 올라 훨씬 세지고, 특별한 조합이면 <b>상위 요리몬</b>이 나와요!','자동으로 합쳐져요.','더 센 요리몬 1마리가 되고, <b>빈 칸</b>이 하나 생겨 새 요리몬을 놓을 수 있어요.'],
  ['새 재료','합성 성공! 두 마리가 더 센 한 마리가 됐고, 빈 칸도 하나 생겼어요.','이번엔 <b>좋은 짝(족보)</b>을 노려 봐요. 같은 재료가 많이 겹칠수록 별 높은 요리몬이 나와요.','<b>재료 받기</b>를 눌러요.','받은 카드에서 겹치는 재료를 찾아볼 거예요.'],
  ['재료 고정','재료 카드 5장이 왔어요. <b>당근</b>이 여러 장 겹쳐요!','카드를 누르면 <b>고정</b>돼요. 고정한 카드는 다시 돌려도 안 바뀌어요. 겹친 당근을 지켜 두고 나머지만 바꾸면 당근을 더 모을 수 있어요.',null,'누른 당근에 <b>고정</b> 표시가 붙어요.'],
  ['다시 돌리기','당근을 모두 <b>고정</b>했어요.','<b>다시 돌리기</b>는 G를 조금 내고, 고정하지 않은 카드만 새로 뽑는 기능이에요.','<b>다시 돌리기</b>를 눌러요.','당근은 그대로 두고 나머지만 바뀌어요. 운이 좋으면 당근이 더 나와요.'],
  ['재료 교환','고정한 당근은 그대로고, 나머지 카드만 바뀌었어요.','막막할 땐 <b>재료 교환</b>! 카드 1장을 원하는 재료로 바꿔요. 바꾸면 <b>어떤 족보가 되는지 미리 보여 주고</b>, 제일 좋은 건 <b>추천</b>으로 알려 줘요.','<b>재료 교환</b>을 눌러요.','바꿀 카드 → <b>추천</b> 재료 순서로 누르면 끝!'],
  ['요리 완성','교환 완료! <b>당근</b>이 한 장 더 늘었어요. (초록 테두리)','당근이 많이 겹쳐서 <b>좋은 족보</b>가 됐어요. 족보가 좋을수록 별이 높고 공격이 센 요리몬이 나와요.','반짝이는 <b>요리 카드</b>를 눌러요.','아까보다 훨씬 센 요리몬이 나와요.'],
  ['조커 선택','<b>조커 카드</b>를 받을 기회가 왔어요!','조커는 이번 판 동안 G를 더 주거나, 공격을 세게 하거나, 적을 느리게 하는 특별한 카드예요.','효과를 읽고 마음에 드는 <b>한 장</b>을 눌러요.','고른 효과가 바로 켜져요. 어느 걸 골라도 괜찮아요.'],
  ['전투 체험','조커 효과가 켜졌어요. 이제 진짜 전투예요!','솔로 실전은 <b>준비</b> 때만 옮겨요. 빈칸에 놓으면 이동, 다른 요리몬에 놓으면 자리 바꾸기. 합성은 자동이에요.',null,'적이 <b>300마리</b> 쌓이기 전에 계속 잡아 나가요.']
 ];
 const SLIDES=[
  ['어서 오세요, 셰프님!','반가워요! 지금부터 <b>냠냠 포커 디펜스</b> 하는 법을 차근차근 알려 드릴게요.<br>① 게임 소개 → ② 따라 하기 12단계 → ③ 1-1 실전(도우미와 함께) 순서예요.','hello'],
  ['적이 길을 빙글빙글 돌아요','<b>전투 시작</b>을 누르면 적이 나와요.<br><b>300마리가 쌓이면 져요.</b>','mob'],
  ['500G로 재료 5장 받기','적을 잡아 G를 모아요.<br>재료를 골라 요리하면 요리몬이 적을 막아요.','food'],
  ['포커처럼 짝을 맞춰요','<b>같은 재료가 많을수록</b> 좋은 짝(족보)이에요.<br>스테이지를 깨면 <b>새 족보</b>가 하나씩 열려요.','food2'],
  ['요리하면 요리몬이 나와요','재료로 요리를 하면 <b>요리몬</b>이 전장에 나와서<br><b>알아서</b> 적을 공격해요.','unit'],
  ['합치면 더 강해져요','같은 별이면 화력이 줄지 않을 때 <b>자동 합성</b>돼요!<br>특별한 조합이면 든든한 <b>상위 요리몬</b>이 나와요!','guardian'],
  ['조커와 영웅이 도와줘요','전투 중에 <b>조커 카드</b>를 골라 G·공격을 더 얻고,<br>데려온 <b>영웅</b>의 기술로 위기를 뒤집어요.','joker'],
  ['보스까지 막으면 승리!','<b>준비 → 전투</b>를 8번 넘기고 <b>보스</b>를 잡으면 이겨요.<br>지금부터 하나씩 같이 해 봐요!','boss']
 ];
 const introCards=[SLIDES[2],SLIDES[5],SLIDES[7]];
 const art=k=>{
  const p=(n)=>'<i class="cvPiece" style="background-position:'+((n%5)*25)+'% '+(Math.floor(n/5)*25)+'%"></i>';
  if(k==='hello')return '<i class="cvGuard big" style="background-position:100% 0%"></i>';
  const ms=(n,c)=>'<i class="cvMs'+(c?' '+c:'')+'" style="background-image:url(../b/ms_'+n+'.webp)"></i>';
  if(k==='mob')return ms('aworm')+ms('bean')+ms('bdrag');
  if(k==='food')return p(1)+p(5)+p(8)+p(11)+p(3);
  if(k==='food2')return p(5)+p(5)+p(5)+p(8)+p(8);
  if(k==='unit')return '<i class="cvGuard" style="background-position:0% 0%"></i>';
  if(k==='guardian')return '<i class="cvGuard" style="background-position:0% 0%"></i><i class="cvGuard" style="background-position:0% 33.33%"></i><i class="cvGuard" style="background-position:0% 66.66%"></i><i class="cvGuard" style="background-position:0% 100%"></i>';
  if(k==='joker')return '<i class="cvJoker"></i><i class="cvGuard big" style="background-position:100% 0%"></i>';
  // 보스 전용 원화(GPT 주문 369~)가 들어오면 assets.json의 intro.boss로 자동 교체
  const bossArt=window.stdAssets?.intro?.boss;
  if(bossArt)return '<span class="cvBoss"><img src="'+bossArt+'" alt=""><b>BOSS</b></span>';
  return ms('bean','minion')+'<span class="cvBoss">'+ms('wshark')+'<b>BOSS</b></span>'+ms('cat','minion');
 };
 function intro(done){
  const d=document.createElement('dialog');d.className='coachIntro';let i=0;
  const draw=()=>{
   const [t,body,k]=introCards[i];
   d.innerHTML='<div class="ciTop"><small>냠냠 포커 디펜스는?</small><button type="button" class="ciSkip">건너뛰기</button></div><div class="ciArt"></div><h3></h3><p></p><div class="ciDots"></div><button type="button" class="ciNext"></button>';
   d.querySelector('.ciArt').innerHTML=art(k);d.querySelector('h3').textContent=t;d.querySelector('p').innerHTML=body;
   d.querySelector('.ciDots').innerHTML=introCards.map((_,j)=>'<i'+(j===i?' class="on"':'')+'></i>').join('');
   const nx=d.querySelector('.ciNext');nx.textContent=i<introCards.length-1?'다음':'튜토리얼 시작!';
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
 layer.innerHTML='<i class="coachHole"></i><i class="coachRing"></i><i class="coachRing coachRing2"></i><div class="coachBubble"><small></small><p class="coachDid"></p><p class="coachWhy"></p><p class="coachMain"></p><p class="coachSub"></p><b class="coachArrow" aria-hidden="true"></b></div>';
 document.body.append(layer);
 // 안내 층은 '맨 위 층(popover)'에 올려서 상점·영웅 같은 창 위에도 보이게 한다
 const canPop=typeof layer.showPopover==='function';if(canPop)layer.setAttribute('popover','manual');
 const setVis=on=>{if(layer.hidden===on)layer.hidden=!on;if(!canPop)return;try{const open=layer.matches(':popover-open');if(on){const top=[...document.querySelectorAll('dialog[open]')].filter(d=>!d.classList.contains('coachIntro')).pop();const host=top||document.body;if(!open||layer.parentNode!==host){if(open)layer.hidePopover();host.append(layer);layer.showPopover()}}else if(open)layer.hidePopover()}catch{}};
 const hole=layer.querySelector('.coachHole'),ring=layer.querySelector('.coachRing'),ring2=layer.querySelector('.coachRing2'),bub=layer.querySelector('.coachBubble');
 let lastKey='';
 function target(){
  const ov=document.getElementById('overlay');
  if(ov&&!ov.hidden){const m=[...ov.querySelectorAll('[data-practice-modal]')].filter(el=>{const r=el.getBoundingClientRect();return r.width>4&&r.height>4&&!el.disabled});if(m.length)return m[0]}
  const list=[...document.querySelectorAll('[data-practice-target]')].filter(el=>{const r=el.getBoundingClientRect();return r.width>4&&r.height>4&&!el.disabled});
  return list[0]||null;
 }
 function placeBubble(r,box,bw,bh){
  // 위·아래가 좁으면 옆자리 폭에 맞춰 말풍선을 좁혀서 옆에 둔다(작은 화면)
  {const up=box.y-14,dn=innerHeight-(box.y+box.h)-14,lf=box.x-14,rt=innerWidth-(box.x+box.w)-14,side=Math.max(lf,rt)-8;
   if(Math.max(up,dn)<bh+8&&side>=240&&side<bw){bw=Math.floor(side);bub.style.width=bw+'px';bh=bub.offsetHeight||bh}}
  const arrow=bub.querySelector('.coachArrow');arrow.style.top='';arrow.style.left='';
  // 누를 곳(빛나는 칸)과 '방금 생긴 것'(초록 칸)을 가리지 않는 자리를 고른다: 아래·위·왼쪽·오른쪽
  const avoid=[box];if(!ring2.hidden){const g=ring2.getBoundingClientRect();avoid.push({x:g.left,y:g.top,w:g.width,h:g.height})}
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
 function tick(){
  if(touring)return;
  let active=false;
  try{active=!!document.body.dataset.practice&&typeof tutorialActive!=='undefined'&&tutorialActive&&!document.querySelector('dialog.coachIntro[open]')}catch{}
  const busy=window.summonCine?.active||document.querySelector('.stdCine, #rareArrival:not([hidden])');
  const t=active&&!busy?target():null;
  if(active&&busy)document.getElementById('tutorialGuide').hidden=true;
  else if(active)document.getElementById('tutorialGuide').hidden=false;
  if(!t){setVis(false);return}
  const step=Math.min(11,Math.max(0,tutorialStep|0)),row=STEP_TEXT[step];
  let did=row[1],why=row[2],main=row[3]||document.getElementById('tutorialText')?.textContent||'',sub=row[4]?'→ '+row[4]:'';
  const ov=document.getElementById('overlay'),inModal=ov&&!ov.hidden&&ov.contains(t);
  if(step===6){let left=0,all=0;try{all=player.hand.filter(m=>m===3).length;left=player.hand.filter((m,i)=>m===3&&!player.hold.includes(i)).length}catch{}
   if(all)did='재료 카드 5장이 왔어요. <b>당근이 '+all+'장</b> 겹쳐요!';
   main=left>1?'<b>당근 카드 '+left+'장</b>을 하나씩 모두 눌러요.':'<b>남은 당근 카드</b>도 눌러요.'}
  const quick=bub.querySelector('.practiceQuick');
  if(step!==5)quick?.remove();
  else {
   why='지금 실전에 도전하거나, 재료 받기를 눌러 추가 연습을 할 수 있어요.';
   main='실전에서는 준비 후 전투 시작을 눌러요.';sub='';
   if(!quick){
    const b=document.createElement('button');b.className='coachNext practiceQuick';b.textContent='실전 시작';
    b.style.pointerEvents='auto';
    b.onclick=()=>{if(!tutorialActive||tutorialStep!==5)return;finishTutorial();ended=true;setVis(false);b.remove();beginGame('solo',false,true)};
    bub.append(b);
   }
  }
  const rk=()=>{try{return RANK[rankKey(player.hand)][0].split(' · ')[0]}catch{return ''}},cnt=m=>{try{return player.hand.filter(x=>x===m).length}catch{return 0}};
  if(step===9&&!inModal){const c=cnt(3),k=rk();did='교환 완료! <b>당근이 '+c+'장</b>이 됐어요. (초록 테두리)';why='같은 재료가 '+c+'장 겹쳐서 <b>'+k+'</b> 족보가 됐어요. 족보가 좋을수록 별이 높고 공격이 센 요리몬이 나와요.'}
  if(step===8&&!inModal){const k=rk();if(k)why='지금 족보는 <b>'+k+'</b>예요. '+why}
  if(inModal){
   const title=document.getElementById('battleDialogTitle')?.textContent||ov.querySelector('h2,h3')?.textContent||'';
   if(step===8&&/교환할 칸/.test(title)){did='<b>교환 창</b>이 열렸어요.';why='먼저 버릴 카드를 골라요. 고정한 당근은 지켜야 해서 목록에 없어요.';main='① <b>바꿀 카드</b>를 하나 눌러요.';sub='→ 다음 화면에서 받고 싶은 재료를 고를 수 있어요.'}
   else if(step===8){did='바꿀 카드를 골랐어요.';why='이제 그 자리에 들어올 재료를 골라요. 이미 겹친 재료를 고르면 짝이 더 좋아져요.';main='② 반짝이는 <b>당근</b>을 눌러요.';sub='→ 당근이 한 장 더 늘어서 더 센 족보가 돼요. 실전에선 아무 재료나 골라도 돼요.'}
   else if(step===4){main='자동으로 합쳐지는 모습을 보세요.'}
   else if(step===10){main='마음에 드는 <b>조커 카드</b> 한 장을 눌러요.';sub='→ 카드 아래 효과가 바로 켜져요. 어느 걸 골라도 괜찮아요.'}
   else{main='반짝이는 칸을 눌러요.';sub=ov.querySelector('.practiceDialogNote')?.textContent||''}
  }
  const key=step+'|'+did+'|'+main+'|'+sub;
  if(key!==lastKey){lastKey=key;bub.querySelector('small').textContent=practiceTitle(step,row[0]);
   bub.querySelector('.coachDid').innerHTML=did?'<em>방금</em>'+did:'';bub.querySelector('.coachWhy').innerHTML=why||'';
   bub.querySelector('.coachMain').innerHTML=main;bub.querySelector('.coachSub').innerHTML=sub;bub.classList.remove('pop');void bub.offsetWidth;bub.classList.add('pop')}
  setVis(true);
  let r=t.getBoundingClientRect();const pad=6;
  if(step===6){
   const cards=[...document.querySelectorAll('#slots [data-practice-target]')].map(e=>e.getBoundingClientRect());
   if(cards.length>1){
    const left=Math.min(...cards.map(b=>b.left));
    r=new DOMRect(left,r.top,Math.max(...cards.map(b=>b.right))-left,r.height);
   }
  }
  const box={x:r.left-pad,y:r.top-pad,w:r.width+pad*2,h:r.height+pad*2};
  Object.assign(hole.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'});
  Object.assign(ring.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'});
  const NEWQ={1:'#slots',2:'#field',3:'#slots',9:'#slots'};const coin=step===0?document.getElementById('coins')?.parentElement:(!inModal&&NEWQ[step]?document.querySelector(NEWQ[step]):null);
  ring2.dataset.label=step===0?'G':'방금 생긴 것';
  if(coin){const c=coin.getBoundingClientRect();ring2.hidden=false;ring2.dataset.pos=c.top<20?'below':'';Object.assign(ring2.style,{left:(c.left-4)+'px',top:(c.top-4)+'px',width:(c.width+8)+'px',height:(c.height+8)+'px'})}else ring2.hidden=true;
  const bw=Math.min(innerWidth>900?440:380,innerWidth-16);bub.style.width=bw+'px';const bh=bub.offsetHeight||110;
  placeBubble(r,box,bw,bh);
 }
 setInterval(tick,120);addEventListener('resize',tick);

 // 튜토리얼을 시작할 때마다(다시 보기 포함) 게임 소개 카드부터 — 건너뛰기 가능
 let introShown=false,wasPractice=false;
 let introAt=-1e9;// 같은 시작 동작에서 두 번 튀는 클릭은 무시
 document.addEventListener('click',e=>{if(e.target.closest?.('#tutorialStart'))setTimeout(()=>{try{if(tutorialActive&&(tutorialStep|0)===0&&performance.now()-introAt>2000&&!document.querySelector('dialog.coachIntro[open]'))introShown=false}catch{}},50)});
 setInterval(()=>{
  let on=false;try{on=!!tutorialActive}catch{}
  if(!on){wasPractice=false;introShown=false;return}
  if(!document.body.dataset.practice)return;
  if(!wasPractice){wasPractice=true;introShown=false}
  if(introShown)return;
  let step=0;try{step=tutorialStep|0}catch{}
  if(step>0||(navigator.webdriver&&!window.stdIntroInTest)){introShown=true;return}
  const home=document.getElementById('homeScreen');
  if((home&&!home.hidden)||document.querySelector('dialog[open]'))return;// 전장이 보이고 다른 창이 없을 때
  introShown=true;introAt=performance.now();intro();
 },300);

 // 따라 하기를 마친 뒤 첫 실전에서 편리한 기능 둘러보기 (한 번만, [다음]으로 넘김)
 const TOUR='nyamnyam.play.tour.v1';
 const STOPS=[
  ['#speed','빠르게 보기','누를 때마다 1배속 → 2배속으로 빨라져요.'],
  ['#rankbook','족보 보기','어떤 짝이 얼마나 센지 언제든 볼 수 있어요.'],
  ['#jokerstatus','조커 효과','지금 켜져 있는 조커 효과와 남은 시간이 여기 보여요.'],
  ['#chefCast','영웅 기술','영웅을 데려오면 이 버튼으로 기술을 써요. 차오르면 반짝여요.'],
  ['#matchMenu','전투 설정','일시정지, 소리, 자동 재료 받기 같은 편의 기능이 여기 다 있어요.']
 ];
 function tour(list=STOPS,label='편리한 기능',doneKey=TOUR,pause=true){
  const stops=list.map(([q,t,d])=>[typeof q==='string'?document.querySelector(q):q(),t,d]).filter(([el])=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>4&&r.height>4});
  if(!stops.length)return false;
  let i=0;setVis(true);layer.classList.add('tour');
  const next=document.createElement('button');next.type='button';next.className='coachNext';bub.append(next);
  const show=()=>{
   const [el,t,d]=stops[i];
   bub.querySelector('small').textContent=label+' '+(i+1)+' / '+stops.length;bub.querySelector('.coachDid').innerHTML='';bub.querySelector('.coachWhy').innerHTML='';lastKey='';bub.querySelector('.coachMain').innerHTML='<b>'+t+'</b>';bub.querySelector('.coachSub').textContent=d;
   next.textContent=i<stops.length-1?'다음':'알겠어요!';
   const bw=Math.min(innerWidth>900?440:380,innerWidth-16);bub.style.width=bw+'px';
   // 창 안에 숨은 항목은 화면 안으로 끌어오고, 말풍선이 가리면 위·아래로 다시 맞춰 본다
   const fit=()=>{const r=el.getBoundingClientRect(),pad=6;
    const box={x:r.left-pad,y:Math.max(2,r.top-pad),w:r.width+pad*2,h:Math.min(r.height+pad*2,innerHeight-4-Math.max(2,r.top-pad))};
    for(const n of [hole,ring])Object.assign(n.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'});ring2.hidden=true;
    return placeBubble(r,box,bw,bub.offsetHeight||130)};
   const sv=b=>{try{el.scrollIntoView({block:b,inline:'nearest',behavior:'instant'})}catch{el.scrollIntoView(b==='start')}};
   {const r0=el.getBoundingClientRect();if(r0.top<8||r0.bottom>innerHeight-8)sv('center')}
   if(fit()>0){for(const b of ['start','end','center']){sv(b);if(fit()===0)break}}
   bub.classList.remove('pop');void bub.offsetWidth;bub.classList.add('pop');
  };
  touring=true;if(pause)try{paused=true}catch{}
  const end=done=>{clearInterval(watch);touring=false;next.remove();layer.classList.remove('tour');setVis(false);if(pause)try{paused=false;prev=performance.now()}catch{}if(done)try{localStorage.setItem(doneKey,'done')}catch{}};
  // 안내 도중 창이 닫히면 안내도 같이 끝낸다(다음에 그 창을 열면 다시 안내)
  const watch=setInterval(()=>{const el=stops[i]&&stops[i][0];const r=el&&el.isConnected?el.getBoundingClientRect():null;if(!r||(r.width<2&&r.height<2))end(false)},300);
  next.onclick=()=>{if(i<stops.length-1){i++;show()}else end(true)};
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
 const labTab=()=>document.querySelector('#collectionLab[open] .labNav button[aria-pressed=true]')?.textContent.trim()||'';
 const ovTitle=re=>{const d=document.getElementById('overlay');return d&&!d.hidden&&re.test(document.getElementById('battleDialogTitle')?.textContent||'')?d:null};
 const GUIDES=[
  ['shop',()=>document.querySelector('#store.stdShop[open]'),[
   [q('#store .stdSides'),'골드 상점 · 다이아 상점','골드 상점은 게임으로 모은 골드로, 다이아 상점은 충전한 다이아로 사는 곳이에요.'],
   [q('#store .stdTabs'),'상점 둘러보기','왼쪽에서 종류를 골라요. 아이템은 골드로 사는 전투 도우미, 재화는 골드·토큰을 바꾸는 곳이에요.'],
   [q('#store .stdCard .stdArt'),'상품 자세히 보기','그림을 누르면 미리 입어 보거나 전투 화면에서 어떻게 보이는지 볼 수 있어요.'],
   [q('#store .stdCard .stdPrice'),'사기·장착','가격 버튼을 누르면 사요. 이미 가진 건 같은 버튼으로 장착해요.'],
   [q('#store .stdWallet'),'내 재화','골드는 전투·미션으로 벌고, 다이아는 충전하는 재화예요. 베타 기간에는 넉넉하게 드려요.']]],
  ['collection',()=>labTab()==='뽑기'&&document.querySelector('#collectionLab[open] .drawPack'),[
   [q('#collectionLab .labNav'),'요리몬 창','뽑기·강화·기록을 여기서 옮겨 다녀요.'],
   [q('#collectionLab .drawPack'),'카드팩','팩마다 잘 나오는 요리몬이 달라요. 가운데가 대표 요리몬이에요.'],
   [q('#collectionLab .drawPack .bannerDraw.ten'),'뽑기','1회나 10회를 눌러 뽑아요. 운이 좋으면 UR·LR 카드가 바로 나와요!'],
   [q('#collectionLab .drawPack .drawOdds'),'확률 보기','어떤 요리몬이 몇 % 확률로 나오는지 다 공개돼 있어요.']]],
  ['hero',()=>document.querySelector('#heroPanel[open]'),[
   [q('#heroPanel .heroPortrait>strong'),'영웅','전투를 도와주는 동료예요. 영웅마다 고유 기술이 달라요. 장비·능력치는 왼쪽 위 프로필의 [내 캐릭터]에 있어요.'],
   [q('#heroPanel .heroPaging'),'영웅 고르기','화살표로 다른 영웅을 볼 수 있어요. 영웅마다 기술이 달라요.'],
   [q('#heroPanel .stdGrade'),'영웅 등급','별을 누르면 등급 혜택을 볼 수 있어요. 승급하면 전투가 더 쉬워져요.'],
   [()=>[...document.querySelectorAll('#heroPanel button')].find(b=>/출전/.test(b.textContent)),'출전','이 버튼을 누르면 다음 전투에 이 영웅이 함께 싸워요.']]],
  ['settings',()=>document.querySelector('#settingsSheet[open]'),[
   [q('#settingsSheet .stdVolRow'),'음악 크기','막대를 밀어서 배경음악 크기를 바꿔요.'],
   [q('#autoStrategySettings legend'),'전투 도우미','자동 합성·재료 자동 받기처럼 손을 덜 쓰게 해 주는 기능이에요. 켜고 끌 수 있어요.'],
   [q('#settingsSheet #tutorialStart'),'다시 배우기','헷갈리면 언제든 여기서 따라 하기 연습을 처음부터 다시 할 수 있어요. 옆의 [게임 방법 다시 보기]는 게임 소개 카드만 빠르게 다시 보여 줘요.']]],
  ['missions',()=>document.querySelector('dialog.stdDaily[open] .msTabs'),[
   [q('dialog.stdDaily .msTabs'),'미션','일일·주간·업적 탭이 있어요. 빨간 점이 있으면 받을 보상이 있어요.'],
   [q('dialog.stdDaily .msRow button'),'보상 받기','미션을 끝내면 버튼이 노랗게 빛나요. 눌러서 받아요.']]],
  ['ranks',()=>{const d=document.getElementById('overlay');return d&&!d.hidden&&/족보/.test(document.getElementById('battleDialogTitle')?.textContent||d.querySelector('h2,h3')?.textContent||'')?d:null},[
   [()=>document.querySelector('#dialog table tr:nth-child(2)')||document.querySelector('#dialog .dialogBody'),'족보표','위에 있을수록 센 짝이에요. 오른쪽 숫자만큼 요리몬 공격이 세져요.']]]
  ,['upgrade',()=>labTab()==='강화'&&document.querySelector('#collectionLab[open]'),[
   [q('#collectionLab .labNav button[aria-pressed=true]'),'강화','같은 카드를 합성하면 등급(R→SR→SSR→UR→LR)이 올라 더 세져요.']]]
  ,['paid',()=>labTab()==='프리미엄'&&document.querySelector('#collectionLab[open]'),[
   [q('#collectionLab .stdEmpty'),'프리미엄','패키지·스킨은 상점에 모여 있어요. 버튼을 누르면 바로 상점으로 가요.'],
   [q('#collectionLab .labItem'),'무료 체험','지금 바로 공짜로 받을 수 있는 혜택이에요. [무료로 받기]를 눌러요.']]]
  ,['history',()=>labTab()==='기록'&&document.querySelector('#collectionLab[open]'),[
   [q('#collectionLab .labNav button[aria-pressed=true]'),'기록','뽑은 요리몬과 그때 확률이 모두 남아요. 언제든 확인할 수 있어요.']]]
  ,['attendance',()=>document.querySelector('dialog.stdDaily[open] .attGrid'),[
   [()=>document.querySelector('dialog.stdDaily[open] .attDay[data-state=now]')||document.querySelector('dialog.stdDaily[open] .attDay'),'출석 보상','하루에 한 번 들어오면 한 칸씩 받아요. 7일째에 가장 큰 보상이 있어요.'],
   [()=>[...document.querySelectorAll('dialog.stdDaily[open] button')].find(b=>/받기/.test(b.textContent)),'받기','오늘 칸이 빛나면 이 버튼을 눌러 받아요. 못 받은 날이 있어도 이어서 받을 수 있어요.']]]
  ,['cinema',()=>document.querySelector('#cinemaTheater[open]'),[
   [q('#cinemaList'),'시네마틱 극장','냠냠디펜스 세계 이야기를 영상으로 봐요. 보고 싶은 편을 눌러요.'],
   [q('#cinemaDetail'),'줄거리','고른 편의 줄거리가 여기 나와요. 아직 만들고 있는 편은 곧 열려요.']]]
  ,['recipe',()=>ovTitle(/레시피북/),[
   [q('#recipeSearch'),'찾기','분류별 수집률을 보고 요리나 재료를 검색해요. 히든 탭에서 합성 단서도 확인하세요.'],
   [q('#recipeRole'),'역할로 보기','빠른 공격·광역·감속처럼 원하는 역할의 요리만 골라 볼 수 있어요.'],
   [q('#recipeResults button'),'목표 지정','목표 재료를 잠그고 다시 돌려요. G3 이상 조리 직후엔 완성 요리의 목표 재료 추첨 확률이 올라요.']]]
  ,['feast',()=>document.querySelector('#feastSheet[open] #fsPick:not([hidden])'),[
   [q('#fsHeroes>*'),'폭식 대작전','상위 요리몬 한 마리를 골라 출발해요. 손가락으로 끌면 따라와요. 음식을 먹고 커지면 쫓아오던 적을 거꾸로 잡아먹어요!']]]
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
 const ts=document.getElementById('tutorialStart');
 if(ts&&!document.querySelector('#settingsSheet .coachAgain')){const b=document.createElement('button');b.type='button';b.className='coachAgain';b.textContent='게임 방법 다시 보기';b.onclick=()=>intro();ts.after(b)}
})();
