/* 배경음악 상황 전환 (2026-12-13 대표 지시: 음악도 무시 못 한다)
   로비·상점·전투·위기(보스/적 다수) 상황마다 곡을 바꾸고, 역전 컷인 때는 음악을 낮췄다가 다시 끌어올린다.
   소리 끄기(기존 feedback.js 설정)와 세로 화면·백그라운드에서는 멈춘다. 곡 파일은 ../s/ (Gemini 신곡이 오면 TRACKS만 교체) */
(()=>{
 'use strict';
 const TRACKS={lobby:'bgm_01_home_day',shop:'bgm_05_shop',battle:'bgm_03_battle_fruit',danger:'bgm_04_battle_boss',summon:'bgm_06_summon'};
 const VOL='nyamnyam.play.bgm.volume.v1';
 let BASE=.32;try{const v=localStorage.getItem(VOL);if(v!==null&&isFinite(+v))BASE=Math.max(0,Math.min(1,+v))*.5}catch{}
 const FADE=700;
 const decks=[new Audio(),new Audio()];
 for(const a of decks){a.loop=true;a.preload='auto';a.volume=0}
 let front=0,current='',unlocked=false,duckUntil=0,duckLevel=1;
 const allowed=()=>{try{return typeof audioAllowed==='function'?audioAllowed():!document.hidden}catch{return true}};
 const $=id=>document.getElementById(id);
 function want(){
  try{
   if($('store')?.open)return 'shop';
   if(!$('homeScreen')?.hidden)return 'lobby';
   if(typeof player==='undefined'||!player||typeof playing==='undefined')return 'lobby';
   const alive=(player.enemies||[]).filter(e=>e.hp>0);
   const lim=typeof defeatLimit==='function'?defeatLimit():100;
   if(alive.some(e=>e.type==='boss')||alive.length>=lim*.6)return 'danger';
   return 'battle';
  }catch{return 'lobby'}
 }
 function play(key){
  if(key===current)return;
  current=key;
  const next=decks[1-front];
  next.src=window.stdAssets?.music?.[key]||('../s/'+TRACKS[key]+'.mp3');next.currentTime=0;next.volume=0;
  next.play().catch(()=>{});
  front=1-front;
 }
 let last=performance.now();
 function tick(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(unlocked){
   const on=allowed();
   if(on)play(want());
   const target=on?BASE*(performance.now()<duckUntil?duckLevel:1):0;
   const step=dt*1000/FADE*Math.max(BASE,.05);
   decks.forEach((a,i)=>{
    const goal=i===front?target:0;
    const v=a.volume+Math.max(-step,Math.min(step,goal-a.volume));
    a.volume=Math.max(0,Math.min(1,v));
    if(a.volume===0&&!a.paused&&(i!==front||!on))a.pause();
    else if(a.volume>0&&a.paused&&on&&i===front)a.play().catch(()=>{});
   });
  }
  requestAnimationFrame(tick);
 }
 const unlock=()=>{if(unlocked)return;unlocked=true;current='';};
 addEventListener('pointerdown',unlock,{capture:true});
 addEventListener('keydown',unlock,{capture:true});
 addEventListener('stdassets',()=>{current=''});
 requestAnimationFrame(tick);
 window.stdMusic={
  duck(ms,level=.15){duckUntil=performance.now()+ms;duckLevel=level},
  get volume(){return BASE/.5},
  setVolume(v){BASE=Math.max(0,Math.min(1,v))*.5;try{localStorage.setItem(VOL,String(BASE/.5))}catch{}},
  get state(){return current}
 };

 // 설정 창 맨 위에 배경음악 음량 조절 (메이저 게임 관례: 소리 설정은 슬라이더)
 const sheet=document.getElementById('settingsSheet');
 if(sheet&&!sheet.querySelector('.stdVolRow')){
  const row=document.createElement('label');row.className='stdVolRow';
  row.innerHTML='<span>배경음악</span><input type="range" min="0" max="100" step="5" aria-label="배경음악 음량"><b></b>';
  const r=row.querySelector('input'),out=row.querySelector('b');
  const show=()=>{r.value=Math.round(window.stdMusic.volume*100);out.textContent=r.value+'%'};
  r.oninput=()=>{window.stdMusic.setVolume(r.value/100);out.textContent=r.value+'%'};
  const anchor=sheet.querySelector('.sheetHead')||sheet.firstElementChild;
  anchor.after(row);sheet.addEventListener('toggle',show);show();
 }
})();
