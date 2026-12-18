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
 const hide=()=>{if(box.hidden)return;box.hidden=true;clearTimeout(timer);if(held){held=false;try{paused=false;prev=performance.now();globalThis.syncBattleSleep?.()}catch{}}};
 addEventListener('pointerdown',e=>{if(box.hidden)return;if(performance.now()-lastAt<350)return;if(e.target.closest&&e.target.closest('dialog[open],#overlay')){hide();return}e.stopPropagation();e.preventDefault();const stop=ev=>{ev.stopPropagation();ev.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),400);hide()},true);
 let seen=new Set(),owner=null,timer=0,lastAt=0;
 function say(id,html,source=owner){
  if(source!==player||tutorialActive||ended||!$('homeScreen').hidden||window.stdPreparing?.(player)||!on())return;
  if(id==='hello'&&window.stdTurn?.on()&&stdTurn.phase!=='prep')return;
  if(seen.has(id))return;
  if(window.stdTurn?.locked(player,3)&&['pair','twopair'].includes(id))return;
  if(window.stdTurn?.locked(player,6)&&id==='nopair')return;
  try{if(modal||paused||document.querySelector('dialog[open]')){if(id==='hello')setTimeout(()=>say(id,html,source),1500);return}}catch{}const now=performance.now();if(!box.hidden||(lastAt&&now-lastAt<9000))return;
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
   setTimeout(()=>say('hello',window.stdTurn?.on?.()?'소환하면 다음 패가 자동으로 나와요.':'요리몬은 자동으로 공격해요.',s),1200);
   return;
  }
  try{if(modal||document.querySelector('dialog[open]')||paused)return}catch{}
  const alive=s.enemies.filter(e=>e.hp>0),lim=typeof defeatLimit==='function'?defeatLimit():100;
  const fight=!!window.stdTurn?.on?.()&&stdTurn.phase==='fight';
  if(!fight&&s.merges>0&&autoMergeEnabled&&!seen.has('merge'))say('merge','<b>자동 합성!</b> 남길 요리몬은 잠가요.');
  if(!fight&&s.hand){
   const c=counts(s.hand);let rn='';try{rn=String(rank(s.hand)[0]||'').split(' · ')[0]}catch{}
   if(/스트레이트|플러시|풀하우스|포카드|파이브|로열/.test(rn))say('goodhand','<b>'+rn+'</b>! 지금 소환하기 좋아요.');
   else if(c[0]>=3)say('triple','같은 재료 <b>'+c[0]+'장</b>으로 공격력이 올라요.');
   else if(c[0]===2&&c[1]===2)say('twopair','두 쌍을 맞추면 <b>투페어</b>예요.');
   else if(c[0]===2)say('pair','같은 재료를 고정하고 다시 돌려요.');
   else if(!$('exchange').disabled)say('nopair','<b>재료 교환</b>으로 짝을 맞춰요.');
  }
  if(!fight&&!s.hand&&s.cooks>=1&&s.coins>=12&&s.board.some(v=>!v))say('coins','소환하면 다음 패가 자동으로 와요.');
  if(alive.length>=lim*.4&&alive.length<lim*.7)say('crowd','<b>광역</b> 공격은 여러 적을 맞혀요.');
  if(alive.length>=lim*.7)say('danger',fight?'다음 준비 때 화력을 높여요.':'요리몬을 더 소환해요.');
  if(alive.some(e=>e.type==='boss'))say('boss','<b>보스</b>는 체력이 높아요.');
  if(s.chef&&s.time>25&&$('chefCast').offsetWidth)say('hero','<b>영웅 기술</b>은 충전되면 쓸 수 있어요.');
 }
 addEventListener('stdcook',e=>{if(!on()||mode!=='solo')return;const lv=e.detail?.level||0;if(lv>=4)say('bighand','높은 족보로 더 강해졌어요!')});
 addEventListener('stdmatchend',e=>{if(e.detail?.status==='won'){try{localStorage.setItem(WINS,String((+localStorage.getItem(WINS)||0)+1))}catch{}}hide()});
;(globalThis.stdPower?.every||setInterval)(tick,700);
 // 설정 '솔로 전투 보조'에 도우미 팁 켜기/끄기
 const fs=document.getElementById('autoStrategySettings');
 if(fs&&!document.getElementById('helperTips')){const lab=document.createElement('label');lab.innerHTML='<input id="helperTips" type="checkbox"> 몽젤 도우미 팁 보기';fs.prepend(lab);const cb=lab.querySelector('input');cb.checked=on();cb.onchange=()=>{try{localStorage.setItem(KEY,cb.checked?'on':'off')}catch{}if(!cb.checked)box.hidden=true}}
})();
