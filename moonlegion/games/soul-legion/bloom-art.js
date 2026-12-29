// Keep the boundary and dash target visible even in a large battle.
function bloomGround(b){
 const q=1-b.t/b.s
 withAt(b.x,b.y,1,0,()=>{
  dot(0,0,b.r,'#e2374760',ink,7)
  dot(0,0,b.r*q,'#ff463a80')
  for(let j=0;j<12;j++)withAt(0,0,1,j*PI/6,()=>{
   p('M32 0 Q79 -33 145 0 Q79 33 32 0',j%2?'#ff99445b':'#ff69667d','#ffe69a73',2)
   el(121,0,13,6,'#ffecd58c')
  })
 })
}
function bloomAim(b){
 const q=1-b.t/b.s,ready=!G.cd[1]&&dist(H,b)<263
 withAt(b.x,b.y,1,0,()=>{
  dot(0,0,b.r,null,'#ffd585',3)
  let arc=new Path2D();arc.arc(0,0,b.r,-PI/2,TAU*q-PI/2)
  paint(arc,null,'#fe4024',8)
  for(let j=0;j<8;j++)withAt(0,0,1,j*PI/4,()=>{
   withAt(b.r,0,.31+.12*q,PI/2,()=>Grove.cap(0,0,1,false))
   if(j%2===0)withAt(53+7*sin(clock*7),0,1,0,()=>{
    p('M-13 0 L13 -12 6 0 13 12Z',ready?cyan:gold,ink,3)
   })
  })
  for(let i=0;i<10;i++){
   const t=(q*1.8+i*.32)%1,x=sin(2.4*i)*95
   dot(x,-25-98*t,3+4*t,i%2?light:'#ffb64c',ink,1.5)
  }
  if(dist(H,b)>100&&!rareEnemy()){
   c.save()
   const a=ang(b,H)
   c.rotate(a);c.setLineDash([8,9])
   p('M65 0 H'+(dist(H,b)-30),null,ready?cyan:light,3)
   c.restore()
  }
 })
}
function bloomBurst(f,t){
 const radius=f.r*(1-(1-t)**3),co=f.co
 el(0,0,radius,radius*.85,null,co,9*(1-t)+.1)
 for(let j=0;j<14;j++){
  const a=j*TAU/14,r=radius*(.84+.12*sin(j*17))
  withAt(r*cos(a),.8*r*sin(a)-65*sin(t*PI),1,a+t*4,()=>{
   p('M0 -14 Q17 0 0 14 Q-17 0 0 -14',co,ink,2)
   star(0,0,8)
  })
 }
}
function canopyArt(t){
 const scale=1-(1-min(1,t*4))**3
 withAt(0,-58-12*sin(t*PI),scale,0,()=>{
  Grove.cap(0,0,1.14,true)
  star(31,-17,12,light)
  for(let j of [-1,0,1])star(24*j,14+t*32,6,cyan)
 })
}
