// One visual clock. The simulation still owns the fixed tick, cooldowns and RNG.
// Work queued by a contact can land on that very paint. Requeues wait one frame.
globalThis.battleScene=(()=>{
 const jobs=new Map(),ready=[],actors=new Set(),shown=new Set()
 // Geometry is in the original actor's local coordinates. Cache the cut parts,
 // not a video of the pose. Only matrix rows change on subsequent frames.
 const parts=new WeakMap(),lights=new Map()
 function surface(w,h,fn){
  const fast=typeof OffscreenCanvas!=='undefined'&&OffscreenCanvas.prototype.transferToImageBitmap
  const c=fast?new OffscreenCanvas(w,h):document.createElement('canvas')
  if(!fast){c.width=w;c.height=h}
  fn(c.getContext('2d'))
  return fast?c.transferToImageBitmap():c
 }
 function part(im,x,y,w,h){
  const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height
  if(!x&&!y&&w===iw&&h===ih&&Math.max(w,h)<=192)return im
  let table=parts.get(im)
  if(!table)parts.set(im,table=new Map())
  const key=x+','+y+','+w+','+h
  if(table.has(key))return table.get(key)
  const z=Math.min(1,164/Math.max(w,h)),tw=Math.ceil(w*z),th=Math.ceil(h*z)
  const bitmap=surface(tw,th,c=>{c.imageSmoothingQuality='medium';c.drawImage(im,x,y,w,h,0,0,tw,th)})
  // 아직 다 내려오지 않은 그림의 빈 조각은 간직하지 않는다
  if(im.complete!==false)table.set(key,bitmap)
  return bitmap
 }
 function light(key,fn){
  if(!lights.has(key))lights.set(key,surface(96,96,fn))
  return lights.get(key)
 }
 class Pose {
  constructor(){this.frames=[];this.stack=[];this.index=0;this.reset()}
  reset(){
   this.count=this.index=0;this.globalAlpha=1;this.globalCompositeOperation='source-over'
   this.setTransform(1,0,0,1,0,0);return this
  }
  save(){
   const f=this.stack[this.index]??=(new Array(8));this.index++
   f[0]=this.a;f[1]=this.b;f[2]=this.c;f[3]=this.d;f[4]=this.x;f[5]=this.y
   f[6]=this.globalAlpha;f[7]=this.globalCompositeOperation
  }
  restore(){
   const f=this.stack[--this.index]
   this.setTransform(f[0],f[1],f[2],f[3],f[4],f[5])
   this.globalAlpha=f[6];this.globalCompositeOperation=f[7]
  }
  setTransform(a,b,c,d,x,y){this.a=a;this.b=b;this.c=c;this.d=d;this.x=x;this.y=y}
  translate(x,y){this.x+=this.a*x+this.c*y;this.y+=this.b*x+this.d*y}
  scale(x,y){this.a*=x;this.b*=x;this.c*=y;this.d*=y}
  transform(a,b,c,d,x,y){
   this.translate(x,y)
   this.setTransform(this.a*a+this.c*b,this.b*a+this.d*b,this.a*c+this.c*d,this.b*c+this.d*d,this.x,this.y)
  }
  rotate(t){const c=Math.cos(t),s=Math.sin(t);this.transform(c,s,-s,c,0,0)}
  drawImage(im,x,y,w,h,dx,dy,dw,dh){
   if(dw!==undefined){im=part(im,x,y,w,h);x=dx;y=dy;w=dw;h=dh}
   else im=part(im,0,0,im.naturalWidth||im.width,im.naturalHeight||im.height)
   const f=this.frames[this.count]??={};this.count++
   f.img=im;f.a=this.a*w;f.b=this.b*w;f.c=this.c*h;f.d=this.d*h
   f.x=this.x+this.a*x+this.c*y;f.y=this.y+this.b*x+this.d*y
   f.alpha=Math.min(1,Math.max(0,this.globalAlpha));f.add=this.globalCompositeOperation==='lighter'
  }
  radial(x,y,r,color,inside){
   const im=light(color+inside,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48)
    if(inside)g.addColorStop(0,inside)
    g.addColorStop(inside?.21:0,color);g.addColorStop(1,color.slice(0,7)+'00')
    c.fillStyle=g;c.fillRect(0,0,96,96)
   })
   this.drawImage(im,x-r,y-r,2*r,2*r)
  }
  // Redraw on loss, pause and exit from a dense wave, even between pose updates.
  recover(actor){
   const ctx=actor.ctx||actor.c
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
   for(let i=0;i<this.count;i++){
    const f=this.frames[i]
    ctx.setTransform(f.a,f.b,f.c,f.d,f.x,f.y)
    ctx.globalAlpha=f.alpha;ctx.globalCompositeOperation=f.add?'lighter':'source-over'
    ctx.drawImage(f.img,0,0,1,1)
   }
   ctx.restore()
  }
 }
 function pen(a,allowed){
  if(allowed&&shown.has(a)&&typeof gpuLane!=='undefined'&&gpuLane){
   a.direct=true
   return (a.list??=new Pose()).reset()
  }
  a.direct=false
  return a.ctx||a.c
 }
 const stats={direct:0,bones:0,frames:0,units:0,tiles:0,shots:0,particles:0,backoff:0,passes:0}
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
   try{stats.passes++;fn(now)}catch(err){if(/[?&]debug=1/.test(location.search))console.error('Battle pass',err)}
  }
  ready.length=0;draining=false
  ensure()
 }
 function restore(a){
  if(a.direct){a.list.recover(a);a.direct=false}
  if(shown.delete(a))a.canvas.style.removeProperty('visibility')
 }
 function resetUnits(){
  for(const a of shown)restore(a)
 }
 function lose(){
  gpu=null;resetUnits()
 }
 let quality=0,strain=0,relief=0;
 function sampleFx(dt){
  if(!globalThis.stdPower?.low||!globalThis.stdTurn?.on()||stdTurn.phase!=='fight'){
   quality=strain=relief=0;return
  }
  if(!(dt>0&&dt<250))return;
  // Require sustained pressure. Don't resize on a single hit-stop or on resume.
  strain=dt>20?strain+1:Math.max(0,strain-2);
  relief=dt<18?relief+1:0;
  if(strain>=14&&quality<2){quality++;strain=relief=0}
  else if(relief>=75&&quality){quality--;strain=relief=0}
 }
 function begin(t){
  running=true
  sampleFx(t-stamp);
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
    for(const a of shown)if(!a.direct&&a.revision!==a.sent)gpu.refresh(a.ctx?.canvas||a.canvas,a.revision)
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
   if(a.direct){
    const sx=g.width/a.canvas.width,sy=g.height/a.canvas.height
    for(let k=0;k<a.list.count;k++)batch.bone(a.list.frames[k],g.x,g.y,sx,sy)
    stats.direct++;stats.bones+=a.list.count
   }else batch.pose(a.ctx?.canvas||a.canvas,a.revision,g.x,g.y,g.width,g.height)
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
 return {pen,part,request,cancel:id=>jobs.delete(id),begin,end,register,unregister,units,lose,composite,stats,
  get fxScale(){return quality===2?.72:quality===1?.86:1},get open(){return running},get busy(){return pressure>=12}}
})()
