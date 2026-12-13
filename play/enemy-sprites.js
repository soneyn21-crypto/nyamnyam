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
 laneObserver=new ResizeObserver(([{contentRect:r}])=>{laneWidth=r.width;laneHeight=r.height});
 laneObserver.observe(lane);
 laneWidth=lane.clientWidth;laneHeight=lane.clientHeight;
}
function initEnemyMotion(n,e,s){
 n.sprite=n.el.firstElementChild;
 n.id=e.type==='boss'?'boss:'+s.stageNo:e.type;
 // The AI arena still uses the original directional atlas for its boss.
 n.atlasBoss=e.type==='boss'&&mode!=='solo';
 n.phase=Math.random()*4;
 n.from=n.to=n.distance=e.d;
 n.pulse=s.stagePulses||0;
 n.el.style.left=n.el.style.top='0px';
 n.el.style.transition='none';
}
// Keep all visual state off the saved enemies. Interpolate the last fixed tick,
// including slow and dash, around the corners of the rectangular path.
function paintEnemyMotion(s,fraction){
 paintCrowd(fraction);
 const reduced=stillEnemies?.matches;
 for(const [e,n] of mobNodes){
  if(!n.sprite||e.hp<=0)continue;
  if(n.tick!==s.time){
   if(s.time<n.tick)n.attackUntil=0; // extra turn rewinds the wave clock
   n.from=n.to;n.to=e.d;n.tick=s.time;n.fraction=0;
  }
  // Clearing the display clock on pause must not move an enemy backwards.
  n.fraction=Math.max(n.fraction,fraction);
  const d=reduced?n.to:n.from+(n.to-n.from)*n.fraction;
  const dir=Math.floor((d%1)*4);
  const [x,y]=pos(d);
  n.screenX=x*laneWidth/100;n.screenY=y*laneHeight/100;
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
  const leftFacing=n.layers||e.type==='fast'||e.type==='boss';
  const flip=leftFacing?n.right:!n.right;
  if(n.facing!==flip){art.style.scale=flip?'-1 1':'1 1';n.facing=flip}
  const delta=d-n.distance;
  const pulse=s.stagePulses||0;
  if(Math.floor(d)>Math.floor(n.distance)||(e.type==='boss'&&pulse>n.pulse))
   n.attackUntil=s.time+.28;
  n.pulse=pulse;
  n.distance=d;
  // Each side spans .25 laps. Integrate screen distance, not elapsed time.
  const stepPixels=e.type==='boss'?11:15;
  n.phase=(n.phase+Math.abs(delta)*3.36*(dir%2?laneHeight:laneWidth)/stepPixels)%4;
  if(n.layers){
   const frame=reduced?1:s.time<n.attackUntil?3:walkCycle[Math.floor(n.phase)];
   if(frame!==n.frame){
    if(n.frame!=null)n.layers[n.frame].style.visibility='hidden';
    n.layers[frame].style.visibility='visible';n.frame=frame;
   }
  }else{
   const beat=n.phase%2;
   const rise=reduced||!delta?0:beat<.6?Math.round(2*Math.sin(Math.PI*beat/.6)):0;
   if(rise!==n.rise){art.style.translate='0 '+(-rise)+'px';n.rise=rise}
  }
 }
}

// Dense waves share one canvas. Bosses retain the full DOM animation and hit cues.
const crowdLayer=document.createElement('canvas'),crowdArt=new Map(),crowdPool=[];
crowdLayer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
const crowdContext=crowdLayer.getContext('2d');
const thumbnails=new WeakMap();
function crowdTile(img){
 if(!thumbnails.has(img)){
  const tile=document.createElement('canvas');
  tile.width=tile.height=48;
  const scale=48/Math.max(img.naturalWidth,img.naturalHeight);
  const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
  tile.getContext('2d').drawImage(img,(48-w)/2,48-h,w,h);
  thumbnails.set(img,tile);
 }
 return thumbnails.get(img);
}
let crowdSize=0;
function batchEnemies(list){
 const dense=globalThis.stdTurn?.on()&&list.length>=(crowdSize?32:48);
 if(!dense){
  crowdSize=0;crowdLayer.hidden=true;
  return list;
 }
 if(!crowdLayer.isConnected)document.getElementById('enemies').prepend(crowdLayer);
 crowdLayer.hidden=false;
 const remaining=[];
 crowdSize=0;
 for(const e of list){
  if(e.type==='boss'){remaining.push(e);continue}
  const id=e.type==='child'?'split':e.type;
  if(!crowdArt.has(id)){
   const img=new Image();
   img.src='art/enemy-'+id+'.webp';
   crowdArt.set(id,img);
  }
  const img=crowdArt.get(id);
  if(!img.naturalWidth){remaining.push(e);continue}
  const slot=crowdPool[crowdSize++]??={};
  if(slot.uid!==e.uid){slot.uid=e.uid;slot.to=e.d;slot.time=null}
  if(slot.time!==player.time){
   slot.from=slot.to;slot.to=e.d;slot.time=player.time;
  }
  slot.img=img;slot.hp=e.hp/e.max;slot.child=e.type==='child';slot.fast=id==='fast';
 }
 return remaining;
}
function paintCrowd(fraction){
 if(!crowdSize||!laneWidth||!laneHeight)return;
 const c=crowdContext,w=Math.round(laneWidth),h=Math.round(laneHeight);
 if(crowdLayer.width!==w||crowdLayer.height!==h){crowdLayer.width=w;crowdLayer.height=h}
 c.clearRect(0,0,w,h);
 for(let i=0;i<crowdSize;i++){
  const n=crowdPool[i],d=stillEnemies?.matches?n.to:n.from+(n.to-n.from)*fraction;
  const dir=Math.floor(d%1*4),[x,y]=pos(d);
  const offset=(n.uid%3-1)*h*.033;
  const px=Math.round(x*w/100+(dir%2?offset:0)),py=Math.round(y*h/100+(dir%2?0:offset));
  const side=Math.round(h*(n.child?.057:.082));
  const frames=n.fast&&enemySheets.get('fast');
  const img=frames?frames[stillEnemies?.matches?1:walkCycle[Math.floor(d*80)%4]]:n.img;
  c.setTransform((dir<2)===n.fast?-1:1,0,0,1,px,py);
  c.drawImage(crowdTile(img),-side/2,-side/2,side,side);
  if(n.hp<1){c.fillStyle='#421729';c.fillRect(-8,-side/2,16,2);c.fillStyle='#ff9069';c.fillRect(-8,-side/2,16*n.hp,2)}
 }
 c.resetTransform();
}
