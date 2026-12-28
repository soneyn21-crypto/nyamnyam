// Lazy two-deck score. Keep user volume independent from temporary ducking.
(()=>{
 'use strict';
 const scene=globalThis.battleScene;
 const nextFrame=scene?scene.request:fn=>requestAnimationFrame(fn);
 const stopFrame=scene?scene.cancel:id=>cancelAnimationFrame(id);

 const VOL='nyamnyam.play.bgm.volume.v1';
 let BASE=.32;try{const v=localStorage.getItem(VOL);if(v!==null&&isFinite(+v))BASE=Math.max(0,Math.min(1,+v))*.5}catch{}
 const FADE=700;
 const decks=[new Audio(),new Audio()];
 for(const a of decks){a.loop=false;a.preload='none';a.volume=0}
 let front=0,current='',unlocked=false,duckUntil=0,duckLevel=1;
 const allowed=()=>{try{return typeof audioAllowed==='function'?audioAllowed():!document.hidden}catch{return true}};
 const $=id=>document.getElementById(id);
 // In battle, score panels only change on open/close or DOM insertion.
 // A live collection avoids a full document scan on every 100ms beat.
 const dialogs=document.getElementsByTagName('dialog');
 function hasPanel(){
  if(!globalThis.stdPower?.low||!$('homeScreen')?.hidden)return document.querySelector('[open]');
  for(let i=0;i<dialogs.length;i++)if(dialogs[i].open)return true;
  return false
 }
 function want(){
  try{
   // The open attribute changes on the same task as showModal/close.
   // Only inspect score selectors when a panel can own the music.
   if(hasPanel()){
   const scene=document.querySelector('.filmScreen[open]')||document.querySelector('#supperBook[open]');
   if(scene?.dataset.score)return scene.dataset.score==='boss'?'boss':'story-'+scene.dataset.score;
   const league=document.querySelector('dialog[data-arena][open]');
   if(league)return league.querySelector('div')?.shadowRoot?.querySelector('.raid')?'raid':'story-forge';
   if(document.querySelector('#heroPanel[open],#sysHub[open][data-section=form]'))return 'study';
   if(document.querySelector('#sysHub[open][data-section=camp],#cinemaTheater[open],.nyBook[open]'))return 'story-archive';

   if(document.querySelector('.passBook[open],#sysHub[open][data-section=missions]'))return 'daily';
   if(document.querySelector('#sysHub[open][data-section=shop]'))return 'shop';
   if(document.querySelector('#sysHub[open][data-section=gacha]'))return 'summon';
   if(document.querySelector('dialog.gfx[open]'))return 'summon';
   if($('feastSheet')?.open)return 'feast';
   if(document.querySelector('dialog.stdDaily[open]'))return 'daily';
   if($('store')?.open)return $('store').dataset.shopView==='draw'?'summon':'shop';
   if($('worldSheet')?.open)return 'map'+(Number($('worldPick')?.value)||1);
   }
   if(!$('homeScreen')?.hidden||!player)return 'lobby';
   if(ended)return battleOutcome()==='win'?'win':'lose';
   if(modal&&$('dialog')?.classList.contains('jokerchoice'))return player.stageNo%2===0?'spooky':'joker';
   const alive=player.enemies||[];
   if(alive.some(e=>e.type==='boss'&&e.hp>0))return player.stageNo===10?'finale':'boss';
   if(!player.bossSpawn&&player.time>=134&&bossStage(player))return 'omen';
   if(alive.length>=defeatLimit()*.6)return 'danger';
   if(mode==='solo'&&!player.cooks&&!player.time)return 'map'+(player.stageNo||1);
   if(mode==='solo'&&player.time>=28){
    const zone=player.stageNo||1;
    if(zone===1||zone===2||zone===4)return 'battle';
    if(zone===6||zone===8||zone===10)return 'forge';
    return 'march'+zone;
   }
   return 'battle';
  }catch{return 'lobby'}
 }
 // File, audible entry, end of musical tail, relative mix level.
 const px={
  lobby:['lobby-bon-voyage',.42,94.4,.95],
  shop:['shop-tavern',8.25,160.9,1.45],
  map1:['region-medieval',0,218,2.55],
  map7:['region-mysterious-box',.1,151.3,1.12],
  battle:['battle-prelude',1.95,132.5,.65],
  danger:['battle-moment-of-truth',1.7,128.8,.52],
  boss:['boss-to-the-death',0,198.7,.37],
  finale:['boss-final',0,237,.66],
  joker:['joker-halloween-waltz',.08,108.5,.99],
  spooky:['joker-spooky',0,98.1,.42]
 };
 const oneShot=new Set(['win','lose','omen']);
 const score={lobby:'hearth',map1:'study',study:'study',shop:'plaza',battle:'rush',forge:'forge',raid:'raid',boss:'raid'};
 const fallback={raid:'boss',forge:'battle',study:'story-oath',finale:'boss',spooky:'joker'};
 const config=new WeakMap();
 // Preserve the battle phrase across a Joker choice, but never across runs.
 let interrupted=null;
 function play(key,repeat=false,local=false){
  if(key===current&&!repeat)return;
  const theme=!local&&score[key];
  const custom=theme?'s/score41/'+theme+'.mp3?v=mix41':window.stdAssets?.music?.[key];
  const cue=!custom&&!local&&px[key];
  const url=cue?'s/px/bgm/'+cue[0]+'.mp3':(!local&&custom)||'s/'+(fallback[key]||key)+'.mp3';
  if((key==='joker'||key==='spooky')&&/^(battle|march[0-9]+|danger|boss|finale)$/.test(current)){
   interrupted={key:current,owner:player,time:decks[front].currentTime};
  }
  let start=cue?cue[1]:0;
  if(interrupted&&key!=='joker'&&key!=='spooky'){
   if(!local&&interrupted.key===key&&interrupted.owner===player)start=Math.max(start,interrupted.time);
   interrupted=null;
  }
  const next=decks[1-front];
  next.pause();next.volume=0;
  config.set(next,{local,end:cue?cue[2]:Infinity,gain:theme?(['rush','raid','forge'].includes(theme)?.57:.74):cue?cue[3]:1});
  next.onerror=()=>{
   if(next===decks[front]&&!local&&allowed()&&musicWanted&&BASE)play(key,true,true);
  };
  current=key;front=1-front;
  next.loop=!!theme;
  next.src=url;
  next.currentTime=start;
  next.play().catch(()=>{});
 }
 let last=performance.now(),checkAt=0;
 let tickId=0,nap=0,moved=true;
 // 음량이 바뀌는 동안만 매 프레임, 그대로일 때는 0.1초에 한 번만 살핀다
 const wakeMusic=()=>{if(!nap)return;clearTimeout(nap);nap=0;const now=performance.now();last=now-16;tick(now)};
 function resumeMusic(){
  stopFrame(tickId);clearTimeout(nap);nap=0;
  if(document.hidden||document.documentElement.classList.contains('battleSleeping')){
   for(const deck of decks)deck.pause();
   return;
  }
  tickId=nextFrame(tick);
 }
 addEventListener('nyambattlesleep',resumeMusic);
 function tick(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;moved=false;
  if(unlocked){
   const on=allowed()&&musicWanted&&BASE>0;
   if(on&&now>=checkAt){play(want());checkAt=now+100}
   const a=decks[front],info=config.get(a);
   if(on&&info&&!a.loop&&!oneShot.has(current)&&!a.seeking&&
      (a.ended||Math.min(a.duration,info.end)-a.currentTime<=FADE/1000))play(current,true,info.local);
   const target=on?BASE*(now<duckUntil?duckLevel:1):0;
   const ready=decks[front].readyState>=2&&!decks[front].seeking;
   decks.forEach((deck,i)=>{
    const gain=config.get(deck)?.gain||1;
    const step=dt*1000/FADE*Math.max(BASE*gain,.05);
    const goal=i===front?(ready?target*gain:0):(ready||decks[front].error?0:deck.volume);
    const v=!on?0:deck.volume+Math.max(-step,Math.min(step,goal-deck.volume));
    if(Math.abs(deck.volume-v)>.0005){moved=true;deck.volume=Math.max(0,Math.min(1,v))}
    if(deck.volume===0&&!deck.paused&&(i!==front||!on))deck.pause();
    else if(deck.volume>0&&!deck.ended&&deck.paused&&!deck.error&&on&&i===front)deck.play().catch(()=>{});
   });
  }
  if(moved)tickId=nextFrame(tick);
  else nap=setTimeout(wakeMusic,100);
 }
 const silence=()=>{if(!allowed())for(const a of decks){a.pause();a.volume=0}};
 document.addEventListener('visibilitychange',silence);
 portraitAudio.addEventListener?.('change',silence);
 const unlock=()=>{if(unlocked)return;unlocked=true;if(allowed()&&musicWanted&&BASE)play(want())};
 addEventListener('pointerdown',unlock,{capture:true});
 addEventListener('keydown',unlock,{capture:true});
 addEventListener('stdassets',()=>{if(!score[current]&&window.stdAssets?.music?.[current])current=''});
 resumeMusic();
 window.stdMusic={
  duck(ms,level=.15){const now=performance.now();if(now<duckUntil&&duckLevel<level)return;duckUntil=now+ms;duckLevel=level;wakeMusic()},
  get volume(){return BASE/.5},
  setVolume(v){BASE=Math.max(0,Math.min(1,v))*.5;wakeMusic();try{localStorage.setItem(VOL,String(BASE/.5))}catch{}},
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
