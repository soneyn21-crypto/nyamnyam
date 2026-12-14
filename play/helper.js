/* 1-1 실전 도우미 (2026-12-13 대표 지시: 시키는 대로가 아니라 배우고 재미를 느끼게)
   튜토리얼을 마친 뒤 처음 몇 판 동안, 상황이 생기는 순간 '왜 좋은지'를 몽젤이 짧게 알려 준다.
   막지 않음(전투 계속), 판마다 같은 팁은 한 번, 결정은 플레이어. 설정에서 끌 수 있다. */
(()=>{
 'use strict';
 const KEY='nyamnyam.play.helper.v1',WINS='nyamnyam.play.helper.wins.v1';
 const on=()=>{try{if(navigator.webdriver&&!window.stdHelperInTest)return false;const v=localStorage.getItem(KEY);if(v==='off')return false;if(v==='on')return true;return (+localStorage.getItem(WINS)||0)<3}catch{return false}};
 const box=document.createElement('div');box.className='stdHelper';box.hidden=true;box.setAttribute('role','status');
 box.innerHTML='<i class="shFace" aria-hidden="true"></i><div><small>몽젤 도우미</small><p></p><em>화면 아무 곳이나 누르면 계속해요</em></div>';
 // 12/13 대표: 팁이 뜨면 전투를 멈추고, 화면 아무 곳이나 누르면 닫히며 이어진다(X를 찾아 누를 필요 없음)
 let held=false;
 const hide=()=>{if(box.hidden)return;box.hidden=true;clearTimeout(timer);if(held){held=false;try{paused=false;prev=performance.now()}catch{}}};
 addEventListener('pointerdown',e=>{if(box.hidden)return;if(performance.now()-lastAt<350)return;if(e.target.closest&&e.target.closest('dialog[open],#overlay')){hide();return}e.stopPropagation();e.preventDefault();const stop=ev=>{ev.stopPropagation();ev.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),400);hide()},true);
 let seen=new Set(),owner=null,timer=0,lastAt=0;
 function say(id,html,source=owner){
  if(source!==player||tutorialActive||ended||!$('homeScreen').hidden||window.stdPreparing?.(player)||!on())return;
  if(id==='hello'&&window.stdTurn?.on()&&stdTurn.phase!=='prep')return;
  if(seen.has(id))return;
  if(window.stdTurn?.locked(player,3)&&['pair','twopair'].includes(id))return;
  if(window.stdTurn?.locked(player,6)&&id==='nopair')return;
  try{if(modal||paused||document.querySelector('dialog[open]')){if(id==='hello')setTimeout(()=>say(id,html,source),1500);return}}catch{}const now=performance.now();if(now-lastAt<6000&&!box.hidden)return;
  seen.add(id);lastAt=now;
  const host=document.getElementById('field')?.parentElement;if(!host)return;if(box.parentNode!==host)host.append(box);
  box.querySelector('p').innerHTML=html;box.hidden=false;box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop');
  try{if(!paused){paused=true;held=true}}catch{}
  clearTimeout(timer);timer=setTimeout(hide,9000);
 }
 const counts=h=>{const c={};for(const m of h||[])c[m]=(c[m]||0)+1;return Object.values(c).sort((a,b)=>b-a)};
 function tick(){
  let s;try{if(mode!=='solo'||tutorialActive||!$('homeScreen').hidden||window.stdPreparing?.(player)||!on()){hide();return}s=player}catch{return}
  if(!s||s.status!=='live')return;
  if(owner!==s){
   owner=s;seen=new Set();hide();
   setTimeout(()=>say('hello',window.stdTurn?.on?.()?'소환 후 <b>전투 시작</b>을 눌러요.':'요리몬은 자동으로 공격해요.',s),1200);
   return;
  }
  try{if(modal||document.querySelector('dialog[open]')||paused)return}catch{}
  const alive=s.enemies.filter(e=>e.hp>0),lim=typeof defeatLimit==='function'?defeatLimit():100;
  const fight=!!window.stdTurn?.on?.()&&stdTurn.phase==='fight';
  if(!fight&&s.hand){
   const c=counts(s.hand);let rn='';try{rn=String(rank(s.hand)[0]||'').split(' · ')[0]}catch{}
   if(/스트레이트|플러시|풀하우스|포카드|파이브|로열/.test(rn))say('goodhand','지금 손패는 <b>'+rn+'</b>! 꽤 좋은 짝이에요. 바로 요리해도 좋고, 욕심내서 더 노려도 돼요.');
   else if(c[0]>=3)say('triple','같은 재료가 <b>'+c[0]+'장</b>! 이렇게 많이 모일수록 요리몬이 훨씬 세져요. 지금 요리하면 이득이에요.');
   else if(c[0]===2&&c[1]===2)say('twopair',window.stdHands&&stdHands.active()&&!stdHands.open('3,2')?'같은 재료가 <b>두 쌍</b>, 투페어예요! 한 장 더 모으면 트리플이 돼요.':'같은 재료가 <b>두 쌍</b>이에요! 한 장만 더 맞으면 풀하우스 — 고정하고 다시 돌려 볼까요?');
   else if(c[0]===2)say('pair','같은 재료 <b>2장</b>이 보이죠? 그 카드를 눌러 <b>고정</b>하고 나머지만 다시 돌리면 더 좋은 짝을 노릴 수 있어요.');
   else say('nopair','짝이 없네요. <b>재료 교환</b>을 눌러 봐요. 바꾼 뒤 족보를 미리 보여 주니 <b>추천</b>만 눌러도 돼요!');
  }
  if(!fight&&!s.hand&&s.cooks>=1&&s.coins>=12&&s.board.some(v=>!v))say('coins','코인이 넉넉해요! 요리몬을 한 마리 더 늘리면 적을 더 빨리 잡아요. <b>재료 받기</b>를 눌러 봐요.');
  if(alive.length>=lim*.4&&alive.length<lim*.7)say('crowd','적이 쌓이고 있어요. 여러 마리를 한 번에 때리는 <b>광역</b> 요리몬이 이럴 때 딱이에요.');
  if(alive.length>=lim*.7)say('danger',fight?'적이 많아요! 다음 준비 때 화력을 높여요.':'위험해요! 적이 너무 많아요. 지금은 코인을 아끼지 말고 요리몬을 늘려서 힘을 키워요.');
  if(alive.some(e=>e.type==='boss'))say('boss','<b>보스</b>가 나왔어요! 보스는 체력이 많아요. 강한 요리몬을 앞쪽 길 가까이에 두면 좋아요.');
  if(s.chef&&s.time>25)say('hero','<b>영웅 기술</b> 버튼이 빛나면 눌러 봐요. 위기 때 쓰면 효과가 커요.');
 }
 addEventListener('stdcook',e=>{if(!on()||mode!=='solo')return;const lv=e.detail?.level||0;if(lv>=4)say('bighand','와! 큰 족보예요! 같은 재료를 모을수록 이렇게 세져요. 이 맛에 하는 거죠!')});
 addEventListener('stdmatchend',e=>{if(e.detail?.status==='won'){try{localStorage.setItem(WINS,String((+localStorage.getItem(WINS)||0)+1))}catch{}}hide()});
 setInterval(tick,700);
 // 설정 '솔로 전투 보조'에 도우미 팁 켜기/끄기
 const fs=document.getElementById('autoStrategySettings');
 if(fs&&!document.getElementById('helperTips')){const lab=document.createElement('label');lab.innerHTML='<input id="helperTips" type="checkbox"> 몽젤 도우미 팁 보기';fs.prepend(lab);const cb=lab.querySelector('input');cb.checked=on();cb.onchange=()=>{try{localStorage.setItem(KEY,cb.checked?'on':'off')}catch{}if(!cb.checked)box.hidden=true}}
})();
