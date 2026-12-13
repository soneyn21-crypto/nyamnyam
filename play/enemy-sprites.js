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
