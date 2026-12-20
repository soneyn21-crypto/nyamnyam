// One visual clock. The simulation still owns the fixed tick, cooldowns and RNG.
// Work queued by a contact can land on that very paint. Requeues wait one frame.
globalThis.battleScene=(()=>{
 const jobs=new Map(),ready=[],actors=new Set(),shown=new Set()
 const stats={frames:0,units:0,tiles:0,shots:0,particles:0,backoff:0,passes:0}
 let serial=0,wake=0,running=false,draining=false,gpu=null,stamp=0,pressure=0,cost=16
 const ensure=()=>{
  if(typeof gameFrame!=='undefined'&&gameFrame&&!paused&&!document.hidden)return
  if(!wake&&!running&&!draining&&jobs.size)wake=requestAnimationFrame(t=>{wake=0;drain(t)})
 }
 function request(fn){
  const id=++serial
  jobs.set(id,fn);ensure()
  return id
 }
 function drain(now){
  if(wake){cancelAnimationFrame(wake);wake=0}
  draining=true
  for(const id of jobs.keys())ready.push(id)
  for(let j=0;j<ready.length;j++){
   const id=ready[j],fn=jobs.get(id)
   if(!fn)continue
   jobs.delete(id)
   try{stats.passes++;fn(now)}catch(err){console.error('Battle pass',err)}
  }
  ready.length=0;draining=false
  ensure()
 }
 function restore(a){
  if(shown.delete(a))a.canvas.style.removeProperty('visibility')
 }
 function resetUnits(){
  for(const a of shown)restore(a)
 }
 function lose(){
  gpu=null;resetUnits()
 }
 function begin(t){
  running=true
  if(stamp&&t>stamp&&t-stamp<240){
   cost+=(t-stamp-cost)*.12
   if(cost>30)pressure=Math.min(30,pressure+3)
   else if(cost<23)pressure=Math.max(0,pressure-1)
  }else if(t-stamp>=240)pressure=0
  stats.backoff=pressure
  stamp=t;stats.frames++
 }
 function end(){
  running=false
  if(!gpu)resetUnits()
  drain(stamp)
  if(gpu){
   try{
    // A contact can change the pose after movement was sampled this frame.
    for(const a of shown)if(a.revision!==a.sent)gpu.refresh(a.ctx?.canvas||a.canvas,a.revision)
    gpu.flush()
   }catch{useCpuLane()}
   gpu=null
  }
 }
 // Large rigs still solve their authored bones locally. Upload only changed
 // poses, never resample their wing or weapon animations on a second clock.
 const tiles=new WeakMap()
 const observer=new ResizeObserver(entries=>{
  const lane=document.getElementById('enemies').getBoundingClientRect()
  for(const entry of entries){
   const a=tiles.get(entry.target)
   if(!a||!a.canvas.isConnected)continue
   const b=a.canvas.getBoundingClientRect()
   a.geo={x:b.left-lane.left,y:b.top-lane.top,width:b.width,height:b.height,vw:innerWidth,vh:innerHeight,lane}
  }
 })
 function register(a){
  actors.add(a)
  if(a.sprite){tiles.set(a.canvas,a);observer.observe(a.canvas)}
 }
 function unregister(a){
  restore(a);actors.delete(a)
  if(a.sprite){observer.unobserve(a.canvas);tiles.delete(a.canvas)}
 }
 function units(batch,w,h){
  if(!running)return
  gpu=batch
  for(const a of actors){
   if(!a.canvas.isConnected){unregister(a);continue}
   const g=a.geo
   if(!globalThis.stdPower?.low||!g||!a.revision||a.canvas.hidden||
     (!a.sprite&&!a.piece.classList.contains('rigHidden'))||g.vw!==innerWidth||g.vh!==innerHeight||
     Math.abs(g.lane.width-w)>1||Math.abs(g.lane.height-h)>1||(a.sprite?player.board[a.index]!==a.unit:g.at!==player.board[a.i]?.largeAt)||
     !battleClockActive()||stdTurn.phase!=='fight'||player.enemies.length<48){
    restore(a);continue
   }
   if(!g.width||!g.height){restore(a);continue}
   batch.pose(a.ctx?.canvas||a.canvas,a.revision,g.x,g.y,g.width,g.height)
   a.sent=a.revision
   if(!shown.has(a)){shown.add(a);a.canvas.style.visibility='hidden'}
   stats.units++;if(a.sprite)stats.tiles++
  }
 }
 function composite(img,x,y,angle,w,h,alpha,kind){
  if(!gpu||!draining||!img||!img.width||img.width>512||img.height>512||alpha<=0)return false
  try{gpu.spin(img,x,y,w,h,angle,Math.min(1,alpha))}
  catch{useCpuLane();return false}
  stats[kind]++
  return true
 }
 addEventListener('nyambattlesleep',()=>{if(document.hidden||paused){stamp=0;pressure=0}})
 return {request,cancel:id=>jobs.delete(id),begin,end,register,unregister,units,lose,composite,stats,
  get open(){return running},get busy(){return pressure>=12}}
})()
