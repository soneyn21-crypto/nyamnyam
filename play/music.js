// Lazy two-deck score. Keep user volume independent from temporary ducking.
(()=>{
 'use strict';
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
   if(document.querySelector('dialog.gfx[open]'))return 'summon';
   if($('feastSheet')?.open)return 'feast';
   if(document.querySelector('dialog.stdDaily[open]'))return 'daily';
   if($('store')?.open)return 'shop';
   if($('worldSheet')?.open)return 'map'+(Number($('worldPick')?.value)||1);
   if(!$('homeScreen')?.hidden||!player)return 'lobby';
   if(ended)return battleOutcome()==='win'?'win':'lose';
   if(modal&&$('dialog')?.classList.contains('jokerchoice'))return 'joker';
   const alive=(player.enemies||[]).filter(e=>e.hp>0);
   if(alive.some(e=>e.type==='boss'))return 'boss';
   if(!player.bossSpawn&&player.time>=134)return 'omen';
   if(alive.length>=defeatLimit()*.6)return 'danger';
   if(mode==='solo'&&!player.cooks&&!player.time)return 'map'+(player.stageNo||1);
   if(mode==='solo'&&player.time>=28)return 'march'+(player.stageNo||1);
   return 'battle';
  }catch{return 'lobby'}
 }
 function play(key){
  if(key===current)return;
  current=key;
  const next=decks[1-front];
  next.loop=!['win','lose','omen'].includes(key);
  next.src=window.stdAssets?.music?.[key]||('s/'+key+'.mp3');next.currentTime=0;next.volume=0;
  next.play().catch(()=>{});
  front=1-front;
 }
 let last=performance.now(),checkAt=0;
 function tick(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(unlocked){
   const on=allowed()&&musicWanted&&BASE>0;
   if(on&&now>=checkAt){play(want());checkAt=now+100}
   const target=on?BASE*(performance.now()<duckUntil?duckLevel:1):0;
   const step=dt*1000/FADE*Math.max(BASE,.05);
   decks.forEach((a,i)=>{
    const goal=i===front?target:0;
    const v=!on?0:a.volume+Math.max(-step,Math.min(step,goal-a.volume));
    a.volume=Math.max(0,Math.min(1,v));
    if(a.volume===0&&!a.paused&&(i!==front||!on))a.pause();
    else if(a.volume>0&&!a.ended&&a.paused&&!a.error&&on&&i===front)a.play().catch(()=>{});
   });
  }
  requestAnimationFrame(tick);
 }
 const silence=()=>{if(!allowed())for(const a of decks){a.pause();a.volume=0}};
 document.addEventListener('visibilitychange',silence);
 portraitAudio.addEventListener?.('change',silence);
 const unlock=()=>{if(unlocked)return;unlocked=true;if(allowed()&&musicWanted&&BASE)play(want())};
 addEventListener('pointerdown',unlock,{capture:true});
 addEventListener('keydown',unlock,{capture:true});
 addEventListener('stdassets',()=>{current=''});
 requestAnimationFrame(tick);
 window.stdMusic={
  duck(ms,level=.15){const now=performance.now();if(now<duckUntil&&duckLevel<level)return;duckUntil=now+ms;duckLevel=level},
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
