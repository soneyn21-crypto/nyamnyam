// Render-only motion library. Input is normalized clip time. No save or simulation writes.
const SwordMotion=(()=>{
 const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
 // Local axes follow the target. The hand goes through guard, load,
 // contact, follow-through and recovery. Feet and torso counter-rotate.
 function pose(combo,time,weapon=0){
  const heavy=combo===2,sign=combo===1?-1:1
  const hit=heavy?.39:.31
  const pull=smooth(time/(hit*.58)),snap=smooth((time-hit*.58)/(hit*.42))
  const through=smooth((time-hit)/.26),settle=smooth((time-hit-.26)/(.74-hit))
  const load=pull-snap,drive=snap-.38*through-.62*settle
  const spear=weapon===9,hammer=weapon===10,dual=weapon===11
  const arc=spear?.21:hammer?1.63:dual?1.24:heavy?2.02:1.47
  const turn=sign*(-.68*(1-pull)-arc*load+(spear?.15:hammer?.74:arc)*through*(1-settle)-.68*settle)
  return {heavy,sign,load,drive,turn,settle,
   thrust:(spear?37:hammer?12:heavy?23:17)*drive-9*load,
   lean:sign*(.21*drive-.26*load+.15*through*(1-settle)),bend:load*6+drive*3,
   reach:(spear?1.07:1.1)+.16*drive,extension:26+drive*(spear?19:10)-load*5}
 }
 // In-between drawing on the contact beat. Reconstruct the two poses in
 // local space so a skipped frame, a pause or a flipped hero costs no history.
 function smear(combo,time){
  if(typeof quiet!=='undefined'&&quiet||typeof reduced!=='undefined'&&reduced)return 0
  const d=time-(combo===2?.39:.31)
  return smooth((d+.114)/.074)*(1-smooth((d-.006)/.081))
 }
 function sweep(tier,w,rank,b,a,x,y,face,force,off=false){
  if(!force)return
  const [co,hi,lo]=Regalia.tones[w],sense=b.sign*face*(off?-1:1)
  const hammer=w===10,dual=w===11,thrust=w===9
  const tip=(thrust?109:hammer?85:dual?59:49+tier*7)*b.reach*(1+.045*(rank-1))
  const spread=(b.heavy?1.56:hammer?1.24:dual?.92:1.01)*force
  withAt(x,y,1,a,()=>{
   c.scale(1,sense)
   c.globalAlpha*=.94*force
   // A thrust stretches the metal point; a hammer smears the mass at the head.
   if(thrust){
    c.scale(tip/110,1)
    p('M-59 -2 L61 -16 140 0 51 16 19 8 74 3Z',lo,ink,2)
    p('M-55 -1 L78 -8 134 0 34 7 80 0Z',hi)
    p('M-15 -21 L88 -13 2 -15Z M-54 13 L103 11 26 16Z',co)
    return
   }
   function strip(inner,outer,delay,travel,fill,line){
    const path=new Path2D()
    for(let j=0;j<=10;j++){
     const f=j/10,rad=tip*(outer-.28*f),s=delay+travel*f
     path.lineTo(rad*cos(s)-6*f,-rad*sin(s)-17*f)
    }
    for(let j=10;j>=0;j--){
     const f=j/10,rad=tip*(inner+(outer-inner-.28)*f),s=delay+travel*f
     path.lineTo(rad*cos(s)-6*f,-rad*sin(s)-17*f)
    }
    path.closePath();paint(path,fill,line,2.15)
   }
   strip(hammer?.53:.12,1.08,0,spread,lo,ink)
   strip(hammer?.64:.25,1.02,0,spread*.85,co)
   strip(.76,1.05,.01,spread*.94,hi)
   strip(1.09,1.16,.08,spread*.78,light)
   strip(.43,.51,.06,spread*1.12,hi)
   if(b.heavy||hammer)strip(.93,1.25,.27,spread*1.02,co)
   p('M-42 -34 Q-20 -19 6 -9 L8 6 -17 -6 -8 -9Z',tier>1?gold:'#b69efa',ink,2)
  })
 }
 function knight(tier,walk,facing,combo,dir,time,kit=legacy){
  const w=kit.equip[0],b=pose(combo,time,w),a=dir+b.turn*facing
  const force=smear(combo,time)
  const dx=b.thrust*cos(dir),dy=b.thrust*sin(dir),y=dy-23+b.bend
  const two=w===10||w===9||w===2
  const gripX=dx+b.extension*cos(a),gripY=y+b.extension*sin(a)
  function arm(x0,y0,x1,y1,side){
   const arm=new Path2D();arm.moveTo(x0,y0)
   arm.lineTo((x0+x1)/2-5*side,(y0+y1)/2+8)
   arm.lineTo(x1,y1);c.lineCap='round';paint(arm,null,ink,15);paint(arm,null,tier>1?gold:'#8552c9',8)
   dot(x1,y1,6.5,'#55367a',ink,2.7);dot(x1-2,y1-3,2.2,light)
  }
  const back=()=>{
   const angle=dir-b.turn*facing+facing*.36,off=w===11?33:-21
   const x=dx+cos(angle)*off,yy=y+sin(angle)*off
   if(w===11)sweep(tier,w,kit.ranks[w],b,angle,x,yy,facing,force,true)
   if(w===11)withAt(x,yy,b.reach,angle+PI/2,()=>knightBlade(tier,w,kit.ranks[w]))
   arm(dx-12*facing,y,x,yy,-facing)
  }
  if(!two)back()
  const front=()=>{
   sweep(tier,w,kit.ranks[w],b,a,gripX,gripY,facing,force)
   arm(dx+10*facing,y,gripX,gripY,facing)
   withAt(gripX,gripY,b.reach*(1-.12*force),a+PI/2,()=>{
    knightBlade(tier,w,kit.ranks[w])
    dot(0,0,6,'#523663',ink,2.4);dot(-2,-2,2,light)
   },b.reach*(1+force*(w===9?.23:b.heavy?.18:.09)))
   if(two)arm(dx-11*facing,y+3,gripX-14*cos(a),gripY-14*sin(a),-facing)
  }
  if(sin(a)<-.4)front()
  withAt(dx*.68,dy*.62+b.bend,1,b.lean*facing,()=>hero(tier,walk,1,facing,kit,b))
  if(sin(a)>=-.4)front()
 }
 function cut(f,t){
  const {weapon:w,rank=1,heavy,dir,r}=f
  const sign=(f.flip?-1:1)*(cos(dir)<0?-1:1)
  const [co,hi,shade]=Regalia.tones[w||0]
  c.rotate(dir);c.scale(1,sign)
  c.globalAlpha*=1-smooth((t-.32)/.65)
  if(w===9){
   const d=r*(.92+.13*t)
   for(let i of [-1,0,1]){
    const a=i*(heavy?.31:.09)
    withAt(20,0,1,a,()=>{
     const x=d-24-abs(i)*18
     p('M0 0 Q'+x*.66+' -14 '+x+' 0 Q'+x*.66+' 14 0 0',co+'ad',shade,1)
     p('M0 0 L'+(x-30)+' -4 '+(x+12)+' 0 '+(x-30)+' 4Z',light)
    })
   }
   return
  }
  if(w===10){
   const x=heavy?48:79
   withAt(x,0,1,0,()=>{
    const rad=(heavy?r:r*.56)*(.32+.74*(1-(1-t)**3))
    el(0,0,rad,.73*rad,shade+'44',co,8*(1-t))
    for(let j=0;j<10;j++)withAt(0,0,1,j*.628,()=>p('M12 0 L'+(.7*rad)+' -7 '+rad+' 0 '+(.55*rad)+' 3Z',hi))
    star(0,0,48*(1-t),light)
   })
   return
  }
  function ribbon(radius,width,start,end,color){
   const line=new Path2D()
   for(let j=0;j<=22;j++){
    const k=j/22,a=start+(end-start)*k,d=radius*(.72+.28*k)
    line.lineTo(d*cos(a),d*sin(a))
   }
   for(let j=22;j>=0;j--){
    const k=j/22,a=start+(end-start)*k,d=radius*(.72+.28*k)-width*sin(k*PI)
    line.lineTo(d*cos(a),d*sin(a))
   }
   line.closePath();paint(line,color)
  }
  const end=(heavy?1.97:1.46)*smooth(t*2.65)
  const start=end-(heavy?2.45:1.84)*(1-t)
  const slash=()=>{
   ribbon(r,33,start,end,shade+'ac')
   ribbon(r,19,start,end,co)
   ribbon(r-2,8,start,end,light)
   if(rank>=3)ribbon(r*.82,5,start,end,hi)
   for(let i=0;i<rank+3;i++){
    const a=start+(end-start)*i/(rank+3)
    star(cos(a)*r,sin(a)*r,(6+rank)*(1-t),hi)
   }
  }
  slash()
  if(w===11||heavy)withAt(0,0,1,w===11?.32:PI,slash,w===11?-1:1)
 }
 // Primary direction stays visible during the impact hold.
 function contact(dir,t,heavy,blocked=false,color=null){
  const co=blocked?'#c4bbf7':color||(heavy?gold:cyan)
  withAt(0,0,1,dir,()=>{
   if(blocked){
    let arc=new Path2D();arc.arc(0,0,29+14*t,2.05,4.23)
    paint(arc,null,co,7*(1-t)+.1);star(-29,0,17*(1-t),light)
    return
   }
   let k=1-(1-t)**3
   c.globalAlpha*=1-t
   c.rotate(heavy?-.58:.58)
   const len=(heavy?86:59)*(.65+.35*k)
   glow(0,0,len*.72,co+'bf')
   for(let i=0;i<2;i++)withAt(0,0,i?.56:1,i*PI/2,()=>{
    p('M-'+len+' 0 L-8 -5 0 -12 9 -4 '+len+' 0 7 5 0 12 -6 5Z',light,co,2)
   })
   for(let i=0;i<(heavy?10:6);i++)withAt(0,0,1,i*2.4,()=>{
    let x=len*(.24+k*(.85+.21*sin(i*82)))
    p('M'+x+' -3 l16 3 -16 3 -12 -3Z',i%2?light:co)
   })
  })
 }
 function soul(t,lost,small=false){
  let a=1-t,co=lost?'#ff95bc':cyan
  if(lost){
   const y=-60*t
   glow(0,y,38,co+'75')
   if(t<.57)ghost(0,y,.99-t,co)
   for(let j=0;j<(small?4:9);j++){
    let h=12+t*40
    withAt(cos(j*2.4)*h,y+sin(j*2.4)*h,1,j-t*5,()=>{
     p('M-4 -5 L6 -10 2 6 -3 8Z',j%2?co:'#dfceff',ink,1.2)
    })
   }
   return
  }
  let y=-12-52*sin(PI*t),r=19+17*sin(PI*t)
  el(0,16,r,9,null,co,2.2)
  if(!small){
   for(let j of [-1,1]){
    let strand=new Path2D()
    for(let i=0;i<=14;i++){
     let v=i/14,dx=cos(v*5+t*8)*j*r*(1-v)
     strand.lineTo(dx,13+(y-13)*v)
    }
    paint(strand,null,'#93fffdad',3)
   }
  }
  glow(0,y,34,co+'94')
  ghost(0,y,.72+.25*sin(PI*t),co)
  for(let i=0;i<3;i++)star(cos(t*6+i*2.1)*r,y+sin(t*6+i*2.1)*12,6+4*a,light)
 }
 return {pose,smear,knight,cut,contact,soul}
})()
