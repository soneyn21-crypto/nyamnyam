// Render-only motion library. Input is normalized clip time. No save or simulation writes.
const SwordMotion=(()=>{
 const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
 function pose(combo,time){
  const heavy=combo===2,sign=combo===1?-1:1
  const swept=1-(1-min(time/.68,1))**3,settle=smooth((time-.54)/.46)
  // The gameplay hit is immediate. Start on contact and spend the rest of the clip following through.
  const angle=(heavy?4.72:1.63)*swept
  return {angle,sign,heavy,settle,turn:(angle-.22*settle)*sign,
   drive:(heavy?19:13)*(1-settle)*(.78+.22*sin(min(1,time*3)*PI)),
   lean:sign*(heavy?.27:.14)*sin(PI*time),reach:(heavy?1.4:1.23)-.14*settle}
 }
 function knight(tier,walk,facing,combo,dir,time,kit=legacy){
  const b=pose(combo,time)
  let a=dir+b.turn,dx=b.drive*cos(dir),dy=b.drive*sin(dir)
  withAt(dx,dy,1,b.lean,()=>hero(tier,walk,1,facing,kit))
  const x=dx+32*cos(a),y=dy-26+32*sin(a)
  let arm=new Path2D();arm.moveTo(dx,dy-25);arm.lineTo(x,y)
  paint(arm,null,ink,13);paint(arm,null,tier>1?gold:'#7850b9',7)
  withAt(x,y,b.reach,a+PI/2,()=>{
   knightBlade(tier,kit.equip[0],kit.ranks[kit.equip[0]])
   dot(0,0,6,'#523663',ink,2.4);dot(-2,-2,2,light)
  })
 }
 function cut(f,t){
  const b=pose(f.heavy?2:f.flip?1:0,t)
  const end=b.angle-.22*b.settle,span=(b.heavy?1.61:1.36)+b.angle
  const start=end-span*(1-smooth((t-.17)/.83)),r=f.r
  const rank=f.rank||1,forge=rank>1||f.weapon>0
  const [co,hi,shade]=forge?Regalia.tones[f.weapon]:[b.heavy?'#ffcc4e':f.co,'#fff6ad',b.heavy?'#fe612a':'#7441ff']
  c.rotate(f.dir);if(b.sign<0)c.scale(1,-1)
  c.translate(b.drive,0)
  function strip(radius,w,color,offset=0){
   let arc=new Path2D(),n=b.heavy?44:24
   arc.arc(0,0,radius,start+offset,end+offset)
   for(let i=n;i>=0;i--){
    let k=i/n,a=start+offset+(end-start)*k,d=radius-w*sin(PI*k)*(.18+k)
    arc.lineTo(d*cos(a),d*sin(a))
   }
   arc.closePath();paint(arc,color)
  }
  strip(r,b.heavy?95:76,shade+'ac')
  strip(r,52,co);strip(r-1,25,'#ffffff')
  strip(r*.74,9,light,-.22);strip(r*1.065,5,co+'d8',-.08)
  if(f.tier>=2)strip(r*.63,6,shade,-.31)
  if(rank>=3){
   strip(r*.84,8,hi,-.09)
   for(let j=0;j<rank+(b.heavy?3:0);j++){
    let u=(j+.5)/(rank+(b.heavy?3:0))
    withAt(0,0,1,start+(end-start)*u,()=>{
     withAt(r*(.92+.16*t),0,(rank===5?1.2:.86)*(1-t),0,()=>{
      if(f.weapon===1)p('M-9 -7 L17 -19 8 -3 19 -5 2 6Z',hi,shade,1.7)
      else if(f.weapon===2)p('M-4 -16 Q22 0 -8 13 Q4 -1 -4 -16',hi,shade,1.7)
      else star(0,0,15,hi)
     })
    })
   }
   if(rank===5)strip(r*1.09,8,hi,-.16)
  }
  if(b.heavy){
   strip(r*.89,9,hi,-.04)
   for(let j=0;j<8;j++)withAt(0,0,1,PI*.25*j+.5*t,()=>{
    let x=r*(.78+t*.48)
    p('M'+x+' -4 l23 4 -23 4 -8 -4Z',co)
   })
  }
  for(let i=0;i<10;i++){
   let a=start+(end-start)*i/10,d=r*(.94+.13*sin(i*35+t*5))
   star(cos(a)*d,sin(a)*d,(6+4*sin(i*41))*(1-t),'white')
  }
  const x=r*cos(end),y=r*sin(end)
  glow(x,y,38,co+'aa');star(x,y,21*(1-t))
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
 return {pose,knight,cut,contact,soul}
})()
