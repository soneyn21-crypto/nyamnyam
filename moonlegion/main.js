const canvas=document.querySelector('canvas')
c=canvas.getContext('2d',{alpha:false})
let W,B,ratio,last=performance.now(),timer=0
function resize(){
 let w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight
 mobile=matchMedia('(pointer:coarse)').matches||w<740;portrait=w/h<.94
 let k=portrait?max(644/w,970/h):max(1210/w,778/h)
 W=w*k;B=h*k;ratio=min(devicePixelRatio||1,mobile?1.75:1.6,1920/w,1550/h)/k
 for(let key of cache.keys())if(key.startsWith('vignette'))cache.delete(key)
 canvas.width=round(W*ratio);canvas.height=round(B*ratio)
 c.setTransform(ratio,0,0,ratio,0,0);c.lineJoin=c.lineCap='round'
}
function clearInput(){wingDrag=null;keys={};held=false;stick=aim=null;pad.x=pad.y=0;moving=false}
function pause(){
 if(mode==='play'){mode='pause';clearInput();save()}
 else if(mode==='pause'||mode==='confirm'){if(G.time>0)armed=true;mode='play';clearInput()}
}
addEventListener('resize',resize)
addEventListener('blur',()=>{if(mode==='play'&&armed)pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'&&armed)pause();else save();silence()}})
// Storage events can arrive after another renderer has already written.
// Reserve one active writer per origin and expedition. No lock data in the save.
let releaseWriter
function reserveWriter(){
 let manager
 try{manager=navigator.locks}catch{return}
 if(!manager?.request)return
 const queue=pendingWrites=new Set()
 const ready=allowed=>{
  if(pendingWrites!==queue)return
  pendingWrites=null
  if(!allowed)protectSave('busy')
  else for(const write of queue)write()
  invalidate()
 }
 try{
  const name=saveKey+(location.protocol==='file:'?location.pathname:'')
  manager.request(name,{ifAvailable:true},lock=>{
   if(!lock)return ready(false)
   if(pendingWrites!==queue)return
   const held=new Promise(resolve=>{releaseWriter=resolve})
   ready(true)
   return held
  }).catch(()=>ready(true)) // Storage-change checks also work without Web Locks.
 }catch{ready(true)}
}
addEventListener('pagehide',e=>{
 save()
 if(e.isTrusted){
  releaseWriter?.();releaseWriter=null
  pendingWrites=new Set()
 }
})
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
addEventListener('storage',e=>{
 if(e.storageArea===localStorage&&(e.key===saveKey||e.key===null)&&localStorage.getItem(saveKey)!==lastRaw){
  protectSave('changed');invalidate()
 }
})
addEventListener('keydown',e=>{
 if(recovery||pendingWrites||e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.code
 if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 audioStart()
 if(mode==='nextCycle'){if(k==='Escape')mode='pause';return}
 if(rosterAfter){if(k==='Escape'||k==='KeyV')closeComrades();return}
 if(mode==='command'&&tab===8&&showGrades&&!inspectAlly&&(k==='ArrowLeft'||k==='ArrowRight')){turnSquad(k==='ArrowLeft'?-1:1);return}
 if(k==='Tab'){e.preventDefault();command(mode==='command'&&tab===12?-1:12);return}
 if(k==='KeyP'){command(mode==='command'&&tab===14?-1:14);return}
 if(k==='KeyU'){command(mode==='command'&&tab===11?-1:11);return}
 if(k==='KeyV'){if(mode==='command'&&tab===8)closeComrades();else openComrades();return}
 if(k==='Escape'&&mode==='command'){command(-1);return}
 if(mode==='command'&&tab===9&&(k==='ArrowLeft'||k==='ArrowRight')){pageRite(k==='ArrowLeft'?-1:1);return}
 let menu=['KeyM','KeyE','KeyR','KeyI','KeyH','KeyC','KeyT'].indexOf(k)
 if(menu>=0){command(mode==='command'&&tab===menu?-1:menu);return}
 if(mode==='play'&&G.mirage&&/^Digit[123]$/.test(k)){decideMirage(Number(k[5])-1);return}
 if(mode==='play'&&G.sky&&/^Digit[12]$/.test(k)){linkWing(k[5]==='1'?-1:1);return}
 if(mode==='play'&&G.tide&&/^Digit[12]$/.test(k)){floodOrder(k[5]==='1'?-1:1);return}
 if(mode==='play'&&G.eclipse&&/^Digit[12]$/.test(k)){goLamp(Number(k[5])-1);return}
 if(mode==='play'&&G.reef&&k==='KeyG'){parryReef();return}
 if(mode==='play'&&G.ore&&k==='KeyG'){crackOre();return}
 if(k==='KeyY'){launchSortie();return}
 if(k==='KeyQ'){cycleOrder();return}
 if(k==='KeyF'){ultimate();return}
 if(k==='KeyZ'||k==='KeyX'){answerSalvo(k==='KeyZ');return}
 if(k==='KeyB'||mode==='book'&&k==='Escape'){book();return}
 if(mode==='book'){
  if(k==='ArrowRight'||k==='ArrowLeft')selected=(selected+(k==='ArrowRight'?1:atlas.length-1))%atlas.length
  if(k==='ArrowDown'||k==='ArrowUp')selected=(selected+(k==='ArrowDown'?8:atlas.length-8))%atlas.length
  return
 }
 if(mode==='pass'&&k==='Enter'){voyage();return}
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(k==='KeyN'){toggleSound();return}
 if(mode==='level'){choose(+e.key-1);return}
 if(mode!=='play')return
 if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyJ','Space','KeyK','KeyL'].includes(k)){keys[k]=true;armed=true}
 if(k==='Space')use(1)
 if(k==='KeyK')use(2)
 if(k==='KeyL')use(3)
 if(k==='KeyJ')use(0)
})
addEventListener('keyup',e=>delete keys[e.code])
const pointer=e=>{let r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*B/r.height}}
const screenWorld=({x,y})=>({x:cam.x+(x-W/2)/cam.zoom,y:cam.y+(y-B/2)/cam.zoom})
let attackId,wingDrag
canvas.onpointerdown=e=>{
 e.preventDefault();audioStart()
 // A second finger can land between a menu change and the next paint.
 if(pendingWrites||mode!==paintedMode||paintedRoster!==rosterAfter)return
 const {x,y}=pointer(e)
 canvas.setPointerCapture(e.pointerId)
 const a=targets.find(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)
 if(a){
  // The next finger must use the freshly drawn inventory or selection.
  if(mode==='command'||rosterAfter)paintedMode=null
  if(a.wing&&G.sky&&!G.sky.step&&a.wing===G.sky.high){
   wingDrag={id:e.pointerId,q:G.sky,i:G.sky.i,x,y,startX:x,startY:y}
  }
  if(a.id===0){attackId=e.pointerId;held=true;aim=null}
  if(a.id==='route')a.act(x,y);else a.act();return
 }
 if(mode!=='play')return
 if(e.button===2){use(1);return}
 if(mobile&&x<W*.5){
  stick={id:e.pointerId,x,y}
  if(hypot(x-127,y-(B-181))<100){stick.x=127;stick.y=B-181;movePointer(e)}
  return
 }
 held=true;attackId=e.pointerId;aim=mobile?null:{x,y};use(0)
}
function dragWing(e){
 const d=wingDrag
 if(!d||d.id!==e.pointerId)return
 if(d.q!==G.sky||d.i!==G.sky.i||G.sky.step!==1||mode!=='play'){wingDrag=null;return}
 const {x,y}=pointer(e)
 d.x=x;d.y=y
 const to=targets.find(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)
 if(to?.wing===-G.sky.high){linkWing(to.wing,d.q,d.i);wingDrag=null}
}
function movePointer(e){
 if(wingDrag?.id===e.pointerId){dragWing(e);return}
 let {x,y}=pointer(e)
 if(stick?.id===e.pointerId){let dx=x-stick.x,dy=y-stick.y,n=max(56,hypot(dx,dy));pad.x=abs(dx)<6?0:dx/n;pad.y=abs(dy)<6?0:dy/n;armed=true}
 else if(held&&aim)aim={x,y}
 canvas.style.cursor=targets.some(a=>x>a.x&&x<a.x+a.w&&y>a.y&&y<a.y+a.h)?'pointer':'crosshair'
}
canvas.onpointermove=movePointer
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(wingDrag?.id===e.pointerId){
  if(e.type==='pointerup')dragWing(e)
  wingDrag=null
 }
 if(stick?.id===e.pointerId){pad.x=pad.y=0;stick=null}
 if(attackId===e.pointerId){held=false;aim=null}
}
canvas.oncontextmenu=e=>e.preventDefault()
function step(dt){
 if(recovery){mode='recovery';return}
 // A pre-hunting save may be installed before the next animation frame.
 if(!G.hunt)startHunt()
 uiTime+=dt
 if(mode==='play'){
  pulse=max(0,pulse-5.7*dt);rumble*=.82
  if(slowMo>0){slowMo-=dt;dt*=.63}
  if(hitstop>0)hitstop-=dt
  else{
   clock+=dt;timer+=dt;shake=max(0,shake-dt*31)
   for(let f of effects)f.t-=dt
   effects=effects.filter(f=>f.t>0)
   update(dt)
   let k=1-Math.exp(-dt*9),x=H.x,y=H.y
   let zoom=(portrait?1.05:1)-min(portrait?.34:.28,marching().length*.0041)*(armed?1:0)
   if(!G.sky&&!G.tide&&!G.eclipse&&!G.reef&&!G.ore&&!G.mirage){
    const age=G.time-G.hunt.seen
    const duel=G.march?.duel!=null?G.march:null
    const q=G.hunt.pursuit
    const focus=G.realm?Realm.boss(Realm.current().n):q&&(q.stage==='battle'?rareEnemy():q.stage==='trail'||q.stage==='spring'?mythGoal(q):q.stage==='sign'?mythGuide(q):null)
    const foe=!focus&&!duel&&G.hunt.id&&age<1.55?rareEnemy():null
    if(focus){
     // Pull the den into frame before the short dash window starts.
     const s=clamp((590-dist(H,focus))/285,0,1)
     zoom=min(zoom,(portrait?1.05:1)-.24*s)
     x+=clamp((focus.x-H.x)*.48,-145,145)*s
     y+=clamp((focus.y-H.y-58)*.44,-145,120)*s
    }else if(duel||foe?.grade===2){
     const a=duel||foe
     const s=duel?clamp((540-dist(a,H))/270,0,1):clamp((1.55-age)/.68,0,1)
     zoom=min(zoom,(portrait?1.05:1)-.28*s)
     x+=clamp((a.x-H.x)*.45,-119,119)*s
     y+=clamp((a.y-H.y-92)*.42,-155,98)*s
    }
   }
   if(G.sky){
    const q=G.sky
    zoom=min(zoom,portrait?.62:.66)
    x+=clamp((q.x-H.x)*.76,-248,248)
    y+=clamp((q.y-H.y)*.68,-185,185)
    const alert=G.hunt.lead||G.hunt.id||G.prize&&G.time-G.prize.at<3.1||trailPrompt()
    const top=portrait?(alert?min(344,B*.322)+58:B<1180?263:350):alert&&W<1540?313:172
    y=max(H.y-(B/2-220)/zoom,min(y,q.y-362+(B/2-top)/zoom))
   }
   if(G.reef){
    x+=clamp((G.reef.x-H.x)*.48,-126,126)
    y+=clamp((G.reef.y-H.y)*.49,-103,103)
    zoom=min(zoom,portrait?(B<1180?.57:.65):.68)
    // Reserve the area below the telegraph for the crown when a scout
    // report shares the screen. Walking away always gives the knight priority.
    const alert=G.hunt.lead||G.hunt.id||G.prize&&G.time-G.prize.at<3.1||trailPrompt()
    const top=portrait?(alert?min(344,B*.322)+58:B<1180?263:350):alert&&W<1540?313:172
    y=max(H.y-(B/2-233)/zoom,min(y,G.reef.y-322+(B/2-top)/zoom))
   }
   if(G.tide){
    x+=clamp((G.tide.x-H.x)*.77,-182,182)
    y+=clamp((G.tide.y-H.y)*.67,-135,135)
    zoom=min(zoom,portrait?.635:.69)
   }
   if(G.eclipse){
    // Keep the far lantern in sight while the knight crosses the first one.
    const [l,r]=G.eclipse.lamps
    x+=clamp(((l.x+r.x)/2-H.x)*.68,-138,138)
    y+=clamp(((l.y+r.y)/2-H.y)*.52,-93,93)
    zoom=min(zoom,.8)
   }
   cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k
   cam.zoom+=(zoom-cam.zoom)*dt*2.75
   if(timer>3&&armed){save();timer=0}
  }
 }
}
function draw(){
 if(recovery){drawRecovery();return}
 const patient=veteranCrisis()||null
 world(patient);feedback();drawHud(patient)
}
// A stopped battle should not redraw hundreds of actors behind a static menu.
let dirty=true,displayedMode=''
function invalidate(){dirty=true}
for(let event of ['pointerdown','keydown','resize','focus','blur','pageshow'])addEventListener(event,invalidate,true)
document.fonts?.load('20px Jua').then(invalidate,invalidate)
function loop(ms){
 balanceMusic()
 let dt=clamp((ms-last)/1000,0,.075);last=ms
 while(dt>.0001){let slice=min(1/60,dt);step(slice);dt-=slice}
 if(mode==='play'||dirty||mode!==displayedMode){draw();displayedMode=mode;dirty=false}
 else animateForge(ms)
 requestAnimationFrame(loop)
}
resize();init(true);reserveWriter();requestAnimationFrame(loop)
