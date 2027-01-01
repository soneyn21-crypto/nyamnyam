// Original b/ms_* sheets in alphabetic order, 3 columns by 3 rows each.
const enemyStages=[
 [0,19,3,2,5],[2,17,26,24,12],[22,18,3,8,25],[9,0,26,14,23],
 [15,18,6,14,28],[8,21,1,7,11],[12,24,26,15,4],[27,19,6,7,16],
 [13,21,9,14,20],[4,18,1,10,17]
];
const stillEnemies=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
function enemySprite(n,e,time,stage){
 const group=enemyStages[stage-1]||enemyStages[0];
 const id=group[{normal:0,fast:1,armor:2,split:3,child:3,boss:4}[e.type]??0];
 const dir=Math.floor(((e.d%1+1)%1)*4);
 if(n.value>e.hp)n.hitUntil=time+.16;
 const frame=stillEnemies?.matches?0:time<n.hitUntil?2:Math.floor(time*5)%2;
 const key=id*12+dir*3+frame;
 if(n.frame===key)return;
 n.frame=key;
 const style=n.el.firstElementChild.style;
 style.backgroundPosition=((id%5*3+frame)*100/14)+'% '+((Math.floor(id/5)*3+[0,1,0,2][dir])*100/17)+'%';
 style.scale=(dir===2?'-':'')+(e.type==='child'?'.73 .73':'1 1');
}

// Normal IDs are e.type. Boss IDs use the chapter number from bossintro.js (art 368 + stageNo).
const enemyFrameFiles={
 fast:'enemy-fast',
 'boss:2':'boss-370',
};
const walkCycle=[0,1,2,1];
const enemySheets=new Map();
function warmEnemyFrames(id){
 const prefix=enemyFrameFiles[id];
 if(!prefix||enemySheets.has(id))return;
 const images=['walk1','walk2','walk3','attack'].map(name=>{
  const img=new Image();
  img.alt='';img.src='art/enemy/'+prefix+'-'+name+'.webp';
  img.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center bottom;visibility:hidden';
  return img;
 });
 enemySheets.set(id,null);
 Promise.all(images.map(img=>img.decode())).then(()=>enemySheets.set(id,images))
  .catch(()=>console.warn('Using still enemy art:',prefix));
}
for(const id of Object.keys(enemyFrameFiles))if(!id.startsWith('boss:'))warmEnemyFrames(id);

let laneWidth=0,laneHeight=0,laneObserver;
function prepareEnemyLane(stage){
 warmEnemyFrames('boss:'+stage);
 if(laneObserver)return;
 const lane=document.getElementById('enemies');
 if(window.requestIdleCallback)requestIdleCallback(warmLane,{timeout:1800});else setTimeout(warmLane,0);
 laneObserver=new ResizeObserver(([{contentRect:r}])=>{laneWidth=r.width;laneHeight=r.height});
 laneObserver.observe(lane);
 laneWidth=lane.clientWidth;laneHeight=lane.clientHeight;
}
// Motion, pixels per cycle, source reaction variants. Children have a separate skin pool.
const gaitTable={
 normal:['beast',36],fast:['biped',58],armor:['biped',52],split:['wing',68],child:['slime',39],
 boss:['boss',80],'boss:10':['wing',84]
};
const gaitTransforms=new WeakMap();
function gaitFrame(n,art,reduced){
 const clips=globalThis.motionBank?.curves[n.gait];
 if(reduced||!clips){if(n.walk!=null){art.style.transform='';n.walk=null}return}
 const clip=clips[n.variant],lite=(globalThis.stdCombatPerf?.low&&((typeof player!=='undefined'&&player?.enemies?.length)||0)>=80)||navigator.hardwareConcurrency<=2||crowdSize>0;
 const frame=Math.floor(n.phase*.25*(clip.frames-1)/(lite?3:1))*(lite?3:1);
 if(n.walk===frame)return;
 n.walk=frame;
 if(!gaitTransforms.has(clip)){
  gaitTransforms.set(clip,clip.keys.map(([x,y,a,s])=>{
   const squash=n.gait==='slime'?s:0;
   return 'translate('+x+'%,'+(-y)+'%) rotate('+a+'deg) scale('+(1-squash)+','+(1+squash)+')';
  }));
 }
 art.style.transform=gaitTransforms.get(clip)[frame];
 if(n.gait!=='boss'||lite)return;
 const down=clip.keys[frame][1]<.8;
 if(down&&n.down===false&&enhancedFeedback()){
  const dust=document.createElement('span');
  dust.style.cssText='position:absolute;left:5%;bottom:0;width:90%;height:12%;border-radius:50%;background:#31142266;box-shadow:-6px -3px 3px #ffd693bb,6px -2px 3px #ffe8b888;pointer-events:none';
  n.el.append(dust);
  const a=dust.animate(clip.keys.slice(0,12).map((k,i)=>({transform:'translateX('+k[0]+'px) scale('+(1+i*.09)+','+(1-i/11)+')'})),{duration:190});
  a.onfinish=a.oncancel=()=>dust.remove();
 }
 n.down=down;
}
function enemyReaction(n,dead,dir=0,travel=0){
 const clips=globalThis.motionBank?.curves[dead?'death':'hit'];
 if(!clips||stillEnemies?.matches||!motionBank.visible)return;
 const clip=clips[n.gait==='boss'&&!dead?2:n.variant];
 const side=n.right?1:-1;
 return clip.keys.map(([x,y,a,s],i)=>{
  const dx=dead?side*x+'%':x*[1,0,-1,0][dir]*travel+'px';
  const dy=dead?-y+'%':(x*[0,1,0,-1][dir]*travel-y*.3)+'px';
  const scale=dead?Math.min(1,(clip.frames-1-i)/6):1;
  return {transform:'translate('+dx+','+dy+') rotate('+a*side+'deg) scale('+scale*(1-s)+','+scale*(1+s)+')'};
 });
}
// Visual records live outside serialized enemies. Retain one final point for kills.
const enemyPoints=new WeakMap();
function enemyPaintPoint(e){return enemyPoints.get(e)}
const enemyBounds=new ResizeObserver(entries=>{
 for(const item of entries){
  const n=enemyOwner.get(item.target);
  if(n)n.height=item.contentRect.height;
 }
});
const enemyOwner=new WeakMap();
let bossGauge;
function updateBossGauge(e){
 if(!e){if(bossGauge)bossGauge.hidden=true;return}
 if(!bossGauge){
  bossGauge=document.createElement('div');bossGauge.id='battleBossHP';
  bossGauge.innerHTML='<b></b><i></i><strong></strong>';
  $('field').append(bossGauge);bossGauge.shown=1;
 }
 bossGauge.hidden=false;
 const f=Math.max(0,Math.min(1,e.hp/e.max));
 // 막대만 꾸민다(글자의 %는 실제 값): 깎인 만큼 밝은 잔상이 남았다 따라 줄고, 맞으면 흔들리고, 살아 있으면 한 줄은 남는다.
 const bar=f>0?Math.max(f,.035):0;
 if(bar!==bossGauge.shown){
  const was=bossGauge.shown,[ghost,fill]=bossGauge.children,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  bossGauge.shown=bar;
  fill.style.transform=ghost.style.transform='scaleX('+bar+')';
  // 전장 안은 CSS 전환을 꺼 두었으므로(렉 방지) 이 막대 하나만 직접 움직인다.
  if(bar<was-.004&&!still){
   bossGauge.ghostMove?.cancel();
   bossGauge.ghostMove=ghost.animate([{transform:'scaleX('+was+')'},{transform:'scaleX('+was+')',offset:.34},{transform:'scaleX('+bar+')'}],{duration:760,easing:'ease-out'});
   bossGauge.animate([{translate:'0 0'},{translate:'-2px 1px'},{translate:'2px -1px'},{translate:'-1px 0'},{translate:'0 0'}],{duration:180});
   fill.animate([{filter:'brightness(2.2)'},{filter:'brightness(1)'}],{duration:90});
  }
  const low=f>0&&f<=.25;
  if(low&&!bossGauge.lowPulse&&!still)bossGauge.lowPulse=fill.animate([{opacity:.62},{opacity:1}],{duration:550,direction:'alternate',iterations:Infinity,easing:'ease-in-out'});
  if(!low&&bossGauge.lowPulse){bossGauge.lowPulse.cancel();bossGauge.lowPulse=null}
 }
 const title=bossName(player)+'　'+Math.ceil(f*100)+'%';
 if(bossGauge.lastChild.textContent!==title)bossGauge.lastChild.textContent=title;
}
const packScale=e=>e.lane==null||e.type==='boss'?1:e.elite?.92:e.type==='armor'?.84:.66;
function initEnemyMotion(n,e,s){
 n.sprite=n.el.firstElementChild;
 window.applyMobArt?.(n.sprite,e);
 enemyOwner.set(n.sprite,n);enemyBounds.observe(n.sprite);
 n.point=[0,0,32];enemyPoints.set(e,n.point);
 if(e.lane!=null&&e.type!=='boss'){
  n.el.style.scale=String(packScale(e));
  n.el.classList.add('packMember');
 }
 n.id=e.type==='boss'?(mode==='solo'&&window.chronicle?.art(s)?'boss':'boss:'+s.stageNo):e.type;
 // The AI arena still uses the original directional atlas for its boss.
 n.atlasBoss=e.type==='boss'&&mode!=='solo';
 const [gait,stride]=gaitTable[n.id]||gaitTable[e.type]||gaitTable.normal;
 n.gait=gait;n.stride=stride;n.variant=Math.random()<.5?0:1;
 n.sprite.style.transformOrigin='50% 88%';
 n.phase=Math.random()*4;
 n.from=n.to=n.distance=e.d;
 n.pulse=s.stagePulses||0;
 n.el.style.left=n.el.style.top='0px';
 n.el.style.transition='none';
}
// Keep all visual state off the saved enemies. Interpolate the last fixed tick,
// including slow and dash, around the corners of the rectangular path.
function gateDistance(e,d,fraction){
 const at=gateEntry.get(e);
 if(at==null)return d;
 const age=player.time-at+fraction*.1;
 if(age>=.36||age<0){gateEntry.delete(e);return d}
 return d*(1-(1-age/.36)**2);
}
function paintEnemyMotion(s,fraction){
 if(globalThis.motionBank?.visible===false)return;
 const now=performance.now();
 paintCrowd(fraction,now);
 const reduced=stillEnemies?.matches;
 const placed=[];

 for(const [e,n] of mobNodes){
  if(!n.sprite||e.hp<=0)continue;
  if(globalThis.stdBattleFx?.reactions?.get(e)?.until>now)continue;
  if(n.tick!==s.time){
   if(s.time<n.tick)n.attackUntil=0; // extra turn rewinds the wave clock
   n.from=enemyPrevious.get(e)??n.to;n.to=e.d;n.tick=s.time;n.fraction=0;
  }
  // Clearing the display clock on pause must not move an enemy backwards.
  n.fraction=Math.max(n.fraction,fraction);
  const d=reduced?n.to:gateDistance(e,n.from+(n.to-n.from)*n.fraction,n.fraction);
  const dir=Math.floor((d%1)*4);
  const [x,y]=pos(d);
  const entry=Math.min(1,d/.021);
  if(entry<1||n.entering){
   n.entering=entry<1;
   n.el.style.opacity=String(entry);
   n.el.style.scale=String(packScale(e)*(.55+.45*entry));
  }
  const lateral=entry*(e.lane||0)*Math.min(laneHeight,laneWidth*.75)*crowdBend(d*4-Math.floor(d*4)); // 12-16 세로 화면: 짧은 변 기준(길 밖으로 퍼지지 않게)
  n.screenX=x*laneWidth/100+(dir%2?lateral:0);
  n.screenY=y*laneHeight/100+(dir%2?0:lateral);
  // Separate close neighbours visually within the same stretch of road.
  // Bounded to sparse DOM packs. Attack range and path progress stay untouched.
  if(e.lane!=null&&e.type!=='boss'){
   const vertical=dir%2,axis=vertical?'screenY':'screenX',cross=vertical?'screenX':'screenY';
   const gap=Math.min(laneHeight,laneWidth*.75)*MOB_GAP,base=n[axis];
   for(const other of placed){
    if(Math.abs(n[cross]-other[cross])>gap*.72)continue;
    const d=n[axis]-other[axis];
    if(Math.abs(d)<gap)n[axis]=Math.min(base+gap,Math.max(base-gap,other[axis]+(d<0?-gap:gap)));
   }
   placed.push(n);
  }
  if(e.type==='boss'){
   // 발이 길 한가운데를 밟는다. 키는 길 바깥쪽(위쪽)으로만 자라 요리몬 칸을 덮지 않는다
   const r=(n.height||60)*.5,foot=y*laneHeight/100+Math.min(laneHeight*.062,24);
   n.screenX=Math.max(r*.74,Math.min(laneWidth-r*.74,n.screenX));n.screenY=Math.min(laneHeight-r*1.02,foot-r);
  }
  n.point[0]=n.screenX;n.point[1]=n.screenY;n.point[2]=(n.height||32)*packScale(e);
  n.el.style.translate=n.screenX+'px '+n.screenY+'px';
  const art=n.sprite;
  if(n.atlasBoss){enemySprite(n,e,s.time,s.stageNo);continue}
  if(!n.layers&&enemySheets.get(n.id)){
   n.layers=enemySheets.get(n.id).map(img=>img.cloneNode());
   art.style.position='relative';
   art.style.setProperty('background-image','none','important');
   art.append(...n.layers);
   n.facing=null;art.style.translate='';
  }
  // Supplied poses look left. The still normal and split illustrations look right.
  if(!(dir%2)||n.right==null)n.right=dir<2;
  const leftFacing=art.walkLeft||n.layers||e.type==='fast'||e.type==='boss';
  const flip=leftFacing?n.right:!n.right;
  if(n.facing!==flip){art.style.scale=flip?'-1 1':'1 1';n.facing=flip}
  const delta=d-n.distance;
  const pulse=s.stagePulses||0;
  if(Math.floor(d)>Math.floor(n.distance)||(e.type==='boss'&&pulse>n.pulse))
   n.attackUntil=s.time+.28;
  n.pulse=pulse;
  n.distance=d;
  // Each side spans .25 laps. Integrate screen distance, not elapsed time.
  const stepPixels=n.stride/4;
  n.phase=(n.phase+Math.abs(delta)*3.36*(dir%2?laneHeight:laneWidth)/stepPixels)%4;
  if(n.layers){
   const frame=reduced?1:s.time<n.attackUntil?3:walkCycle[Math.floor(n.phase)];
   if(frame!==n.frame){
    if(n.frame!=null)n.layers[n.frame].style.visibility='hidden';
    n.layers[frame].style.visibility='visible';n.frame=frame;
   }
  }
  gaitFrame(n,art,reduced);
 }
 globalThis.stdBattleFx?.paint?.(now);
 if(typeof damageLabels!=='undefined')for(const entry of damageLabels.values()){
  if(!entry.el)continue;
  const p=enemyPoints.get(entry.enemy);
  if(p)entry.el.style.translate=p[0]+'px '+(p[1]-entry.offset)+'px';
 }
}

// Dense waves share one canvas. Bosses retain the full DOM animation and hit cues.
// Blend the lane offset through each bend instead of teleporting sideways.
// Preserve world-space attack ranges and the fixed simulation clock.
function crowdBend(progress){
 const t=Math.min(1,Math.min(progress,1-progress)*16);
 return t*t*(3-2*t);
}
// Contain canvas visibility changes. The outer menu uses :has([hidden])
// and would otherwise restyle hundreds of controls for every empty pack.
const laneMount=document.createElement('span');
laneMount.style.display='contents';
laneMount.setAttribute('aria-hidden','true');
const laneRoot=laneMount.attachShadow?.({mode:'open'})||laneMount;
let crowdLayer=document.createElement('canvas');
const crowdArt=new Map(),crowdPool=[];
crowdLayer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;contain:strict;will-change:transform';
const crowdContext=combatPen(crowdLayer,true);
const cpuLane=crowdLayer;
let gpuLane=null, pendingLane=null;
function useCpuLane(){
 globalThis.battleScene?.lose();
 if(crowdLayer!==cpuLane){
  cpuLane.hidden=crowdLayer.hidden;
  if(crowdLayer.isConnected)crowdLayer.replaceWith(cpuLane);
  crowdLayer=cpuLane;
 }
 gpuLane=null;pendingLane=null;
}
function lostLane(event){
 const active=crowdLayer===event.target;
 if(!active&&pendingLane?.canvas!==event.target)return;
 useCpuLane();
 if(active&&crowdSize)paintCrowd(0,performance.now());
}
// Compile once outside a spawn burst. Swap only at a paint boundary.
function warmLane(){
 if(gpuLane||pendingLane||typeof createCrowdBatch!=='function')return;
 const canvas=document.createElement('canvas');
 canvas.style.cssText=cpuLane.style.cssText;
 try{
  const batch=createCrowdBatch(canvas);
  if(!batch)return;
  canvas.addEventListener('webglcontextlost',lostLane);
  pendingLane={batch,canvas};
 }catch{useCpuLane()}
}
// 길 위의 적은 길 폭을 채운다(대표 2026-12-31 "적이 크기가 너무작지않아? 위협적이지가않아"). 전장 짧은 변에 대한 비율
const MOB_ADULT=.128,MOB_CHILD=.088,MOB_GAP=.1;
// 화면 점 하나까지 또렷하게: 그림은 실제 화소 크기로 줄여 둔다
const mobDots=side=>Math.min(160,Math.round(side*Math.max(1,Math.min(2,devicePixelRatio||1))));
const thumbnails=new WeakMap();
const canSnapshot=typeof OffscreenCanvas!=='undefined'&&!!OffscreenCanvas.prototype.transferToImageBitmap;
// Cache the final raster size for each source. Rebuild lazily after resizing.
function crowdTile(img,side){
 if(!thumbnails.has(img)){
  const tile=document.createElement('canvas');
  tile.width=tile.height=160;
  const scale=160/Math.max(img.naturalWidth,img.naturalHeight);
  const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
  const ctx=tile.getContext('2d');ctx.imageSmoothingQuality='high';
  ctx.fillStyle='rgba(50,24,36,.32)';
  ctx.beginPath();ctx.ellipse(80,147,57,13,0,0,Math.PI*2);ctx.fill();
  ctx.drawImage(img,(160-w)/2,160-h,w,h);
  const mirror=document.createElement('canvas');
  mirror.width=mirror.height=160;
  const flipped=mirror.getContext('2d');
  flipped.setTransform(-1,0,0,1,160,0);
  flipped.drawImage(tile,0,0);
  thumbnails.set(img,[tile,mirror]);
 }
 const pair=thumbnails.get(img);
 let scaled=pair[side===Math.round(Math.min(laneHeight,laneWidth*.75)*MOB_CHILD)?2:3];
 const dots=mobDots(side);
 if(!scaled||scaled[0].width!==dots){
  scaled=pair.slice(0,2).map(src=>{
   // Frequently redrawn source canvases incur dependency tracking in Chromium.
   // Immutable snapshots let the compositor reuse a texture across all actors.
   const tile=canSnapshot?new OffscreenCanvas(dots,dots):document.createElement('canvas');
   if(!canSnapshot)tile.width=tile.height=dots;
   const g=tile.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,dots,dots);
   return canSnapshot?tile.transferToImageBitmap():tile;
  });
  pair[side===Math.round(Math.min(laneHeight,laneWidth*.75)*MOB_CHILD)?2:3]=scaled;
 }
 return scaled;
}
const outsideCrowd=[];
let crowdSize=0,artOwner,artScale,artVersion=0;
function releaseCrowdArt(){
 warmOwner=null;warmEpoch++;
 crowdArt.clear();artVersion++;
 // In-flight slots keep the current image until the next batch.
}
addEventListener('nyampower',releaseCrowdArt);
addEventListener('pagehide',()=>{if(!crowdSize)releaseCrowdArt()});
const markedCrowd=[];const crowdWalk=new Map();
// In preparation, decode this stage's three standard walkers in small batches.
let warmOwner, warmScale, warmEpoch=0;
// A rotation or device resize invalidates the pixel size, not the game's
// coordinate system. The regular image path remains available while loading.
let laneReady52=null,laneWorker52=null,laneSide52=0,laneOwner55=null;
function primeLane52(side){
 if(!(side>0&&side<=200)||(side===laneSide52&&laneOwner55===player)||!canSnapshot||!globalThis.Worker)return;
 laneSide52=side;laneOwner55=player;
 // Only rasterize the current region. Elite and fallback sprites continue
 // through crowdTile. The variant index is uid modulo three.
 const needed=new Set();
 for(const type of ['normal','fast','armor','split'])for(let uid=0;uid<3;uid++){
  const name=globalThis.mobWalkName?.(globalThis.mobVariant?.({type,uid}));
  if(name)needed.add(name);
 }
 laneWorker52?.terminate();laneWorker52=null;
 try{
  const worker=laneWorker52=new Worker('lane-worker52.js?v=lane113');
  worker.onmessage=e=>{
   if(laneWorker52!==worker)return;
   laneWorker52=null;
   if(!e.data)return;
   const rows=new Map(e.data);
   laneReady52={side,rows};
  };
  worker.onerror=()=>{if(laneWorker52===worker)laneWorker52=null;worker.terminate()};
  worker.postMessage({side:mobDots(side),needed:[...needed]});
 }catch{}
}
function prepareWalkers(scale){
 if(!scale||!player||!window.mobVariant||!globalThis.stdTurn?.on()||stdTurn.phase!=='prep')return;
 const size=Math.round(Math.min(Math.round(laneHeight),Math.round(laneWidth)*.75)*MOB_ADULT);
 primeLane52(size);
 const key=[size,player.stageNo,player.levelNo,scale,artVersion].join('/');
 if(warmOwner===player&&warmScale===key)return;
 warmOwner=player;warmScale=key;
 const epoch=++warmEpoch,queue=[];
 for(const type of ['normal','armor','fast'])for(let uid=0;uid<3;uid++){
  const path=mobVariant({uid,type});if(!path)continue;
  const url=globalThis.stdPower?.asset(path)??path;
  let img=crowdArt.get(url);
  if(!img){img=new Image();img.decoding='async';if(path!==url)img.onerror=()=>{img.onerror=null;img.src=path};img.src=url;crowdArt.set(url,img)}
  const wn=window.mobWalkName?.(path);
  if(wn&&laneReady52?.side===size&&laneReady52.rows.has(wn))continue;
  if(!queue.includes(img))queue.push(img);
  if(!wn)continue;
  if(!crowdWalk.has(wn))crowdWalk.set(wn,[0,1,2,3].map(k=>{const im=new Image();im.decoding='async';im.src='art/mob/walk/'+wn+'-'+k+'.webp';return im}));
  for(const im of crowdWalk.get(wn))if(!queue.includes(im))queue.push(im);
 }
 const run=async()=>{
  if(epoch!==warmEpoch||artOwner!==player||!queue.length||stdTurn.phase!=='prep')return;
  const images=queue.splice(0,3);
  await Promise.all(images.map(im=>im.decode().catch(()=>{})));
  if(epoch!==warmEpoch||artOwner!==player||stdTurn.phase!=='prep')return;
  const side=Math.round(Math.min(Math.round(laneHeight),Math.round(laneWidth)*.75)*MOB_ADULT);
  if(side>0)for(const im of images)if(im.naturalWidth)crowdTile(im,side);
  if(queue.length)setTimeout(run,12);
 };
 setTimeout(run,0);
}
function batchEnemies(list){
 markedCrowd.length=0;
 const scale=globalThis.stdPower?.low?(devicePixelRatio<=1.5?48:96):0;
 if(artOwner!==player||scale!==artScale){
  releaseCrowdArt();artOwner=player;artScale=scale;
 }
 if(!list.length&&scale){
  prepareWalkers(scale);
  if(globalThis.stdTurn?.phase==='prep')globalThis.primeDamageFont?.();
 }
 // Small packs at triple speed otherwise mount and remove dozens of DOM sprites
 // within the first 100ms. Preserve the individual renderer for special states.
 const sparse=scale&&speed===3&&list.length<24,acceptLoading=scale&&!sparse;
 const dense=globalThis.stdTurn?.on()&&list.length>=(globalThis.stdPower?.low?(speed===3?1:(crowdSize?16:24)):(crowdSize?32:48));
 if(!dense){
  outsideCrowd.length=0;
  globalThis.battleScene?.lose();
  for(let i=0;i<crowdSize;i++)crowdPool[i].frameImage=crowdPool[i].pair=crowdPool[i].enemy=crowdPool[i].img=null;
  if(crowdSize){
   crowdContext.clearRect(0,0,crowdContext.canvas.width,crowdContext.canvas.height);
   for(const n of crowdNumbers)n.until=0;
  }
  crowdSize=0;if(!crowdLayer.hidden)crowdLayer.hidden=true;
  return list;
 }
 if(!laneMount.isConnected)document.getElementById('enemies').prepend(laneMount);
 if(crowdLayer.parentNode!==laneRoot)laneRoot.append(crowdLayer);
 const remaining=outsideCrowd,previousSize=crowdSize;remaining.length=0;
 crowdSize=0;
 for(const e of list){
  if(e.type==='boss'||sparse&&(e.lane==null||e.elite||e.iced>0||e.flames?.length||
    lokiMarkFactor(player,e)>1||strategySlowFactor(player,e)<1)){remaining.push(e);continue}
  const id=e.type;
  // Stable slots keep their decoded tile. No per-tick filename construction
  // or map lookup until a death moves the slot, quality changes or art expires.
  // A burst can remove a whole prefix. Swap surviving records back into
  // draw order so their walk frames, interpolation and hit flashes follow them.
  if(crowdPool[crowdSize]?.enemy!==e){
   const prior=enemyPoints.get(e)?.poolIndex;
   if(prior>crowdSize&&crowdPool[prior]?.enemy===e){
    const displaced=crowdPool[crowdSize];
    crowdPool[crowdSize]=crowdPool[prior];crowdPool[prior]=displaced;
    if(displaced?.enemy)displaced.point.poolIndex=prior;
   }
  }
  const cached=crowdPool[crowdSize];
  let img=cached?.enemy===e&&cached.version===artVersion&&cached.type===id&&cached.elite===e.elite?cached.img:null;
  const reuse=!!img;
  let variant;
  if(!img){
   variant=window.mobVariant?.(e);
   const original=variant||(id==='child'?'art/mob/bean.webp':'art/enemy-'+id+'.webp');
   const src=globalThis.stdPower?.asset(original)??original;
   img=crowdArt.get(src);
   if(!img){
    img=new Image();
    if(src!==original)img.onerror=()=>{img.onerror=null;img.src=original};
    img.src=src;
    crowdArt.set(src,img);
   }
  }
  if(!acceptLoading&&!img.naturalWidth){remaining.push(e);continue}
  const slot=crowdPool[crowdSize++]??={};
  if(!reuse)slot.emblem=e.elite?eliteFeedback.tile(e.elite):null;
  if(slot.enemy!==e){
   slot.enemy=e;slot.uid=e.uid;slot.to=e.d;slot.time=null;
   slot.point=enemyPoints.get(e)||[0,0,24];enemyPoints.set(e,slot.point);
   // Removing an earlier enemy shifts the pool. Keep the last health
   // sample on the enemy's render point so surviving AoE hits still flash.
   slot.flash=false;slot.hp=slot.point.lastHP??1;slot.until=slot.point.barUntil??0;
  }
  slot.point.poolIndex=crowdSize-1;
  if(slot.emblem)markedCrowd.push(slot);
  const ratio=e.hp/e.max;
  if(ratio<slot.hp){
   slot.until=player.time+1;
   slot.flash=impactPrefs.flash&&!stillEnemies?.matches;
  }
  if(slot.time!==player.time){
   slot.from=enemyPrevious.get(e)??slot.to;slot.to=e.d;slot.time=player.time;slot.fraction=0;
  }
  slot.point.barUntil=slot.until;slot.hp=slot.point.lastHP=ratio;
  // Movement and hit state change every tick. Sprite identity changes only
  // on slot reassignment, transformation, or an art invalidation.
  if(reuse)continue;
  slot.elite=e.elite;
  slot.lane=e.lane??(((e.uid>>>0)%3-1)*.044);
  slot.gait=gaitTable[id]?.[0]||'beast';
  slot.version=artVersion;slot.type=id;
  slot.img=img;slot.child=id==='child';slot.fast=id==='fast';
  const wn=variant&&window.mobWalkName?.(variant);
  slot.walkName=wn;
  if(wn&&scale&&!slot.child&&laneReady52?.side===Math.round(Math.min(Math.round(laneHeight),Math.round(laneWidth)*.75)*MOB_ADULT)&&laneReady52.rows.has(wn)){
   slot.walk=null;continue;
  }
  let frames=wn&&crowdWalk.get(wn);
  if(wn&&!frames){
   frames=[0,1,2,3].map(k=>{const im=new Image();im.src='art/mob/walk/'+wn+'-'+k+'.webp';return im});
   crowdWalk.set(wn,frames);
  }
  slot.walk=frames||null;
 }
 for(let i=crowdSize;i<previousSize;i++)crowdPool[i].frameImage=crowdPool[i].pair=crowdPool[i].enemy=crowdPool[i].img=null;
 // A freeze or a lone boss may move every sprite back to the DOM.
 // With no walkers paintCrowd skips the frame, so hide the previous image.
 if(!crowdSize)globalThis.battleScene?.lose();
 if(crowdLayer.hidden!==(crowdSize===0))crowdLayer.hidden=crowdSize===0;
 return remaining;
}
const readyWalk=images=>images.ready||(images.ready=images.every(im=>im.naturalWidth));
function paintCrowd(fraction,now){
 if(!crowdSize||!laneWidth||!laneHeight){globalThis.battleScene?.lose();return}
 if(pendingLane){
  const {batch,canvas}=pendingLane;pendingLane=null;
  crowdLayer.replaceWith(canvas);crowdLayer=canvas;gpuLane=batch;
 }
 if(gpuLane){
  try{drawLane(fraction,now,gpuLane);return}
  catch{useCpuLane()}
 }
 drawLane(fraction,now,null);
}
const visibleBars=[];
function drawLane(fraction,now,gpu){
 const c=crowdContext,w=Math.round(laneWidth),h=Math.round(laneHeight);
 const target=gpu?crowdLayer:c.canvas;
 // Scale presentation only. Preserve combat and pointer coordinates in CSS pixels.
 const ratio=Math.max(1,Math.min(devicePixelRatio,globalThis.stdPower?.low?1.4:2,Math.sqrt(920000/(w*h||1))))
 const px=Math.round(w*ratio),py=Math.round(h*ratio)
 if(target.width!==px||target.height!==py){target.width=px;target.height=py}
 if(!gpu)c.setTransform(px/(w||1),0,0,py/(h||1),0,0)
 if(gpu){gpu.begin(w,h);globalThis.battleScene?.units(gpu,w,h)}else c.clearRect(0,0,w,h);
 const still=stillEnemies?.matches;
 const compact=globalThis.stdPower?.low&&crowdSize>=80;
 const bank=!still&&globalThis.motionBank?.curves;
 const scale=Math.min(h,w*.75),adult=Math.round(scale*MOB_ADULT),child=Math.round(scale*MOB_CHILD);
 if(globalThis.stdPower?.low)primeLane52(adult);
 const prepared=laneReady52?.side===adult?laneReady52.rows:null;
 const reactions=globalThis.stdBattleFx?.reactions;
 const separate=crowdSize<24&&speed===3&&globalThis.stdPower?.low;
 let bars=0;
 for(let i=0;i<crowdSize;i++){
  const n=crowdPool[i];
  n.fraction=Math.max(n.fraction,fraction);
  const d=still?n.to:gateDistance(n.enemy,n.from+(n.to-n.from)*n.fraction,n.fraction);
  const path=(d-Math.floor(d))*4,dir=Math.floor(path),q=path-dir;
  const x=dir===0?8+84*q:dir===1?92:dir===2?92-84*q:8;
  const y=dir===0?8:dir===1?8+84*q:dir===2?92:92-84*q;
  const entry=Math.min(1,d/.021);
  const offset=entry*n.lane*scale*crowdBend(q);
  // 세로 전장의 좁은 길에서도 그림 크기와 차선 간격에 같은 기준을 쓴다.
  let px=x*w/100+(dir%2?offset:0),py=y*h/100+(dir%2?0:offset);
  if(separate){
   const gap=scale*MOB_GAP,vertical=dir%2,base=vertical?py:px;
   for(let j=0;j<i;j++){
    const other=crowdPool[j].point;
    if(Math.abs(vertical?px-other[0]:py-other[1])>gap*.72)continue;
    const dist=vertical?py-other[1]:px-other[0];
    if(Math.abs(dist)>=gap)continue;
    const next=Math.max(base-gap,Math.min(base+gap,other[vertical]+(dist<0?-gap:gap)));
    if(vertical)py=next;else px=next;
   }
  }
  // 정예는 졸개보다 머리 하나 크다. 그림 조각은 같은 것을 쓴다
  const cut=n.child?child:adult,side=n.elite?Math.round(cut*1.32):cut;
  // Keep damaged enemies and the leading stretch animated. Distant
  // escorts reuse a single frame and never allocate flashes or gait strips.
  if(n.until>player.time&&n.enemy.elite!=='mist')visibleBars[bars++]=n;
  const simple=compact&&d%1<.8&&!n.flash&&n.until<=player.time;
  const packed=!n.child&&prepared?.get(n.walkName);
  // If the player resized mid-wave, retain the walking animation until
  // the new atlas is ready. Art and direction always follow this enemy.
  if(!packed&&!n.walk&&n.walkName){
   if(!crowdWalk.has(n.walkName))crowdWalk.set(n.walkName,[0,1,2,3].map(k=>{const im=new Image();im.src='art/mob/walk/'+n.walkName+'-'+k+'.webp';return im}));
   n.walk=crowdWalk.get(n.walkName);
  }
  const wf=packed||(n.walk&&readyWalk(n.walk)?n.walk:null);
  const frames=!wf&&!simple&&n.fast&&enemySheets.get('fast');
  const img=wf?wf[still?0:(Math.floor(d*(simple?32:64))+(n.uid|0))%4]:frames?frames[still?1:walkCycle[Math.floor(d*80)%4]]:n.img;
  if(!packed&&n.frameImage!==img&&!img?.naturalWidth){
   if(gpu)gpu.bar(px-3,py-3,6,6,0xffbb99);else{c.fillStyle='#fb9';c.fillRect(px-3,py-3,6,6)}
   n.point[0]=px;n.point[1]=py;n.point[2]=side;
   n.left=px-13;n.top=py-(side>>1);continue;
  }
  if(n.frameImage!==img||n.frameSize!==cut){
   n.frameImage=img;n.frameSize=cut;n.pair=packed?img:crowdTile(img,cut);
  }
  const tile=n.pair[(dir<2)===!!(wf||n.fast)?1:0];
  n.point.surface=tile;
  // Dense mode keeps the sampled footfall but skips rotation and DOM FX.
  const clip=!simple&&bank?.[n.gait]?.[n.uid&1];
  const lift=clip?Math.round(clip.keys[Math.floor(d*32*(clip.frames-1))%(clip.frames-1)][1]*side*.01):0;
  const f=reactions?.get(n.enemy);
  const age=f?now-f.start:Infinity;
  if(age<60&&impactPrefs.flash)n.flash=true;
  const litGPU=n.flash&&gpu?.flash;
  if(n.flash&&!litGPU&&!tile.flash){
   const lit=tile.flash=document.createElement('canvas');
   lit.width=lit.height=tile.width;
   const ctx=lit.getContext('2d');ctx.drawImage(tile,0,0);
   ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(0,0,tile.width,tile.width);
  }
  const frame=n.flash&&!litGPU?tile.flash:tile;
  if(!gpu&&entry<1)c.globalAlpha=entry;
  if(age<290){
   const dt=now-f.until,t=Math.min(1,Math.max(0,dt/46));
   const k=f.kick*t*Math.max(0,1-Math.max(0,dt-46)/(244-f.hold));
   const sx=side*(1+.28*(1-t)),sy=side*(1-.29*(1-t));
   const x=(dt<0?f.x:px)+(f.dx??[-1,0,1,0][dir])*k,y=(dt<0?f.y:py-lift)+(f.dy??[0,-1,0,1][dir])*k;
   if(gpu)(litGPU||gpu.sprite)(frame,x-sx/2,y-sy/2,sx,sy,entry);
   else c.drawImage(frame,x-sx/2,y-sy/2,sx,sy);
  }else if(gpu)(litGPU||gpu.sprite)(frame,px-(side>>1),py-(side>>1)-lift,side,side,entry);
  else if(compact)c.drawImage(frame,Math.round(px)-(side>>1),Math.round(py)-(side>>1)-lift,side,side);
  else c.drawImage(frame,px-(side>>1),py-(side>>1)-lift,side,side);
  if(!gpu&&entry<1)c.globalAlpha=1;
  n.flash=false;
  n.point[0]=px;n.point[1]=py-lift;n.point[2]=side;
  n.left=px-13;n.top=py-(side>>1)-lift-2;
 }
 for(let pass=0;bars&&pass<2;pass++){
  const back=pass===0;
  c.fillStyle=back?'#421729':'#ff9069';
  for(let i=0;i<bars;i++){
   const n=visibleBars[i];
    if(back&&n.enemy.shieldFloor>0){
     if(gpu)gpu.bar(n.left-1,n.top-1,28,5,0xbbe6ff);
     else{c.fillStyle='#bbe6ff';c.fillRect(Math.round(n.left)-1,Math.round(n.top)-1,28,5);c.fillStyle='#421729'}
    }
   const width=back?26:Math.ceil(26*n.hp);
   if(gpu)gpu.bar(n.left,n.top,width,3,back?0x421729:0xff9069);
   // At 1:1 only, an opaque, pixel-aligned fill covers the entire track.
   else if(!back||px!==w||py!==h||!(n.hp>25/26))c.fillRect(Math.round(n.left),Math.round(n.top),width,3);
  }
 }
 visibleBars.length=0;
 // Paint the cached marks after all bars. Keep the rim centered on the
 // sprite even when the upper road leaves no room above the head.
 for(const n of markedCrowd){
  const [x,y,side]=n.point;
  const r=Math.round(side*.54);
  if(gpu)gpu.sprite(n.emblem,x-r,y-r,2*r,2*r,1,0,0,32,32);
  else c.drawImage(n.emblem,0,0,32,32,x-r,y-r,2*r,2*r);
  const high=y-r<10;
  if(gpu)gpu.sprite(n.emblem,high?x+r-4:x-9,Math.max(0,high?y-10:y-r-16),18,18,1,32,0,18,18);
  else c.drawImage(n.emblem,32,0,18,18,high?x+r-4:x-9,Math.max(0,high?y-10:y-r-16),18,18);
 }
 paintCrowdNumbers(c,w,h,gpu,now);
 if(gpu&&!globalThis.battleScene?.open)gpu.flush();
}
// Rasterize only when a slot receives a new amount. Text on the live canvas can
// force a style/layout flush on every interpolated frame.
const crowdNumbers=Array.from({length:12},()=>({until:0}));
// One surface per existing damage slot, including the GPU atlas path.
const damagePaint23=new Map();
function burst23(){
 const key=document.body.dataset.dmgSkin?.replace(/^dmg-/,'');
 if(!['market','stall','gold','choco','frost','ink'].includes(key))return;
 if(!damagePaint23.has(key)){
  const img=new Image();img.src='gem23/'+key+'.webp';img.decode().catch(()=>{});
  damagePaint23.set(key,img);
 }
 return damagePaint23.get(key)
}
function crowdDamage(hits,group=false){
 const badge=burst23();
 let leading=0;
 if(globalThis.stdPower?.low&&hits.length){
  // Combine each paint into one number, anchored on the largest contact.
  let amount=0,anchor=hits[0],critical=false;
  for(const q of hits){
   if(q.loss>0)amount+=q.loss;
   if(q.loss>anchor.loss)anchor=q;
   critical||=q.critical;
  }
  hits=[{...anchor,critical,loss:amount,lines:null}];group=false;
 }
 const now=performance.now();
 for(const q of hits){
  const strong=q.critical||q.feel?.anchor||q.enemy?.type==='boss'||q.cadence==='heavy';
  let n=crowdNumbers.find((n,i)=>(group||i<3)&&n.until<=now);
  if(!n&&strong)n=crowdNumbers.find((n,i)=>(group||i<3)&&!n.strong&&n.until-now<210);
  if(!n)continue;
  if(!(q.loss>0))continue;
  if(!n.tile){
   n.tile=document.createElement('canvas');
   n.tile.width=192;n.tile.height=144;
   const ctx=n.ctx=n.tile.getContext('2d');ctx.scale(2,2);
   ctx.font='bold 14px sans-serif';ctx.textAlign='center';
   ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeStyle='#421729';
  }
  n.until=now+295;n.crit=q.critical;n.x=q.x;n.y=q.y;n.point=enemyPoints.get(q.enemy);
  const rows=q.lines?.length?q.lines:[q];
  n.strong=!!strong;
  n.badge=!!badge?.naturalWidth&&leading++<2;
  n.count=n.badge?3:Math.min(3,rows.length);
  // Same damage, same outline and font. Reuse only the ink, never the
  // contact anchor, motion, critical status or the timer.
  const single=n.count===1&&!n.badge&&rows[0]===q;
  const tint=q.critical?1:strong?2:q.jokerBonus?3:4;
  if(single&&n.inkLoss===q.loss&&n.inkTint===tint&&n.inkStrong===n.strong)continue;
  n.inkLoss=single?q.loss:null;n.inkTint=tint;n.inkStrong=n.strong;
  n.revision=(n.revision||0)+1;
  n.ctx.clearRect(0,0,96,72);
  if(n.badge){
   const ctx=n.ctx,text=(q.critical?'★':'')+fmtDmg(q.loss);
   ctx.drawImage(badge,0,0,96,63);
   ctx.font='900 '+(strong?21:18)+'px Kitchen,sans-serif';
   ctx.strokeStyle='#240f1c';ctx.lineWidth=4;
   ctx.strokeText(text,48,38,76);
   ctx.fillStyle=strong?'#fff299':'#fff';ctx.fillText(text,48,38,76);ctx.lineWidth=3;
   continue
  }
  for(let j=0;j<n.count;j++){
   const row=rows[rows.length-n.count+j],y=17+j*21;
   n.ctx.font='900 '+(row.critical?25:strong?18:14)+'px Kitchen,sans-serif';
   n.ctx.strokeStyle=row.critical?'#931b08':'#421729';
   const text=(row.critical?'★치명 ':'')+fmtDmg(row.loss);
   n.ctx.fillStyle=row.critical?'#ffb342':strong?'#ffed87':q.jokerBonus?'#ffe553':'#fff';
   n.ctx.strokeText(text,48,y,90);n.ctx.fillText(text,48,y,90);
  }
 }
}
function paintCrowdNumbers(c,w,h,gpu,now=performance.now()){
 for(const n of crowdNumbers){
  if(n.until<=now)continue;
  const x=Math.max(0,Math.min(w-96,(n.point?.[0]??n.x*w/100)-48));
  const anchor=n.point?.[1]??n.y*h/100;
  let y=Math.max(4,anchor+(anchor<21*n.count+34?32:-21*n.count-12)-(295-n.until+now)*.075);
  // 앞에서 그린 숫자와 겹칠 때 화면 안의 가장 가까운 빈 줄을 찾는다.
  const top=4,bottom=h-24*n.count-4,base=Math.min(bottom,y);
  let free=false;
  for(let j=0;j<=8;j++){
   y=base+(j%2?1:-1)*Math.ceil(j/2)*30;
   if(y<top||y>bottom)continue;
   free=true;
   for(const m of crowdNumbers){
    if(m===n)break;
    if(m.until<=now||m.rowY==null||Math.abs(x-m.rowX)>94)continue;
    if(y<m.rowY+27*m.count&&m.rowY<y+27*n.count){free=false;break}
   }
   if(free)break;
  }
  n.rowX=x;n.rowY=free?y:null;
  if(!free)continue;
  const age=Math.max(0,295-n.until+now);
  const scale=n.strong||n.badge?1+(n.strong?.32:.15)*Math.sin(Math.PI*Math.min(1,age/121))-.17*Math.max(0,(age-225)/70):1+.17*Math.sin(Math.PI*Math.min(1,age/145));
  if(gpu){gpu.number(n,x+48,y+12,scale);continue}
  const height=n.count===1?32:72;
  if(!n.crit){
   c.drawImage(n.tile,0,0,192,height*2,x+48-48*scale,y+12-12*scale,96*scale,height*scale);
   continue;
  }
  c.save();c.translate(x+48,y+12);c.rotate(-.12);c.scale(scale,scale);
  c.drawImage(n.tile,0,0,192,height*2,-48,-12,96,height);c.restore();
 }
}

// Dense crowds reuse a single pre-rendered tile per variant.
const eliteFeedback=(()=>{
 const found=id=>globalThis.stdWallet?.discovered(id);
 let introduced=false;
 function intro(){
  if(!playing||introduced)return;
  introduced=true;
  const key='nyamnyam.play.elite.intro.v1';
  try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1')}catch{}
  const tip=document.createElement('span');
  tip.className='eliteIntro';tip.setAttribute('role','status');
  tip.textContent='변종을 잡으면 추가 골드!';
  document.querySelector('.fightBanner')?.append(tip);
  setTimeout(()=>tip.remove(),4200);
 }
 const tiles=new Map();
 function tile(id){
  intro();
  if(tiles.has(id))return tiles.get(id);
  const {glyph,color}=eliteMobs.types[id];
  const icon=document.createElement('canvas');icon.width=50;icon.height=32;
  const c=icon.getContext('2d');
  c.beginPath();c.arc(16,16,14,0,2*Math.PI);
  c.lineWidth=4;c.strokeStyle='#251832';c.stroke();
  c.lineWidth=2;c.strokeStyle=color;c.stroke();
  c.beginPath();c.arc(41,9,8,0,2*Math.PI);c.fillStyle='#241833';c.fill();c.stroke();
  c.fillStyle=color;c.font='bold 12px system-ui';c.textAlign='center';c.textBaseline='middle';
  c.fillText(glyph,41,9);tiles.set(id,icon);return icon;
 }
 function badge(id){
  const {name,glyph,color}=eliteMobs.types[id];
  const b=document.createElement('b');
  b.className='eliteBadge';b.style.setProperty('--tint',color);b.textContent=glyph;
  b.title=name;b.setAttribute('aria-hidden','true');
  return b;
 }
 function mount(el,e){
  const id=e.elite;
  if(!id)return;
  const {name,color,trait}=eliteMobs.types[id];
  el.classList.add('eliteMob','elite-'+id);
  el.style.setProperty('--tint',color);el.style.scale='.86';
  el.setAttribute('aria-label',name+' 변종 · '+trait);
  const ring=document.createElement('span');ring.className='eliteRing';
  ring.append(badge(id));el.append(ring);
  intro();
 }
 // Reserve a single announcement slot in the side panel. Batch simultaneous
 // kills without covering a placement cell or hiding the wave counter.
 let burst,timeout;
 function kill(s,e,amount,shop,first){
  intro();
  const panel=document.querySelector('.fightBanner');
  if(!panel)return;
  if(burst?.owner!==s||burst.time!==s.time){
   clearTimeout(timeout);
   panel.querySelector('.eliteIntro')?.remove();
   const label=burst?.label||document.createElement('div');
   if(!label.isConnected){
    label.className='eliteWin';label.dataset.noCoinunit='';label.setAttribute('role','status');
    for(const tag of ['b','small']){
     const row=document.createElement(tag);row.append(document.createTextNode(''));label.append(row);
    }
    panel.append(label);
   }
   burst={owner:s,time:s.time,label,count:0,gold:0,wallet:0,registered:0};
   if(!stillEnemies?.matches)label.firstChild.animate([
    {transform:'scale(.77)'},{offset:.35,transform:'scale(1.1)'},{transform:'scale(1)'}
   ],255);
  }
  const {label}=burst;
  burst.count++;
  burst.wallet+=(shop?amount:0)+(first?10:0);
  if(first)burst.registered++;
  label.style.setProperty('--tint',eliteMobs.types[e.elite].color);
  label.firstChild.firstChild.data='변종 격파!'+(burst.count>1?' ×'+burst.count:first?' 첫 등록':'');
  label.lastChild.firstChild.data=burst.wallet?"상점 +"+burst.wallet+"G":"";
  clearTimeout(timeout);
  timeout=setTimeout(()=>{label.remove();burst=null},burst.registered?1400:850);
 }
 function album(grid){
  grid.classList.add('eliteAlbum');
  for(const [id,{name,color,trait,counter,mult}] of Object.entries(eliteMobs.types)){
   const row=document.createElement('section'),known=found(id);
   row.style.setProperty('--tint',color);
   const icon=document.createElement('div'),title=document.createElement('b');
   icon.append(badge(id));title.textContent=name;
   const state=document.createElement('span');state.textContent=known?'✓ 등록':'미발견';
   state.className=known?'registered':'';
   const body=document.createElement('p'),tip=document.createElement('p');
   body.textContent=trait;tip.textContent=counter;
   const bounty=document.createElement('strong');bounty.textContent='×'+mult;
   row.append(icon,title,state,bounty,body,tip);grid.append(row);
  }
  const summary=document.createElement('section');
  summary.className='eliteTotal';
  const n=Object.keys(eliteMobs.types).filter(found).length;
  summary.innerHTML='<b>변종 도감 · '+n+' / 7</b><p>첫 처치마다 상점 골드 10 추가</p><p>선두는 전투 골드 · 호위는 상점 골드</p>';
  grid.append(summary);
 }
 return {mount,kill,album,tile};
})();
