// A fixed hit region lets the thumb wait on the button while the weak point moves.
function oreHud(featured){
 const q=G.ore,ready=oreAligned(q),x=W/2
 const compact=portrait&&B<1180
 const y=portrait?(featured?202:compact?255:326):100
 const s=portrait?(featured?.70:compact?.80:1):1
 const co=ready?gold:'#998bea'
 withAt(x,y,s,0,()=>{
  frame(-246,-57,492,114,19,grad(-57,57,ready?'#754134':'#4c3861','#211933'),co)
  txt(ready?'지금 파쇄!':mobile?'결정이 금빛에 닿을 때 터치':'결정이 금빛에 닿을 때 G',-217,-29,21,ready?gold:light,null,0,'left')
  txt((Math.ceil(q.t*10)/10).toFixed(1)+'초',77,-29,20,light,null,0,'right')
  box(-222,2,305,29,10,'#180f29','#9282b5',2)
  let w=144,cx=-69
  box(cx-w*.30,1,w*.6,31,5,ready?'#fff2a6':'#c27c2a',gold,2)
  for(let i of [-1,1])withAt(cx+i*66,16,i,0,()=>p('M-6 -7 L-14 0 -6 7',null,light,3),1)
  const dx=cx+w*orePosition(q)
  withAt(dx,16,1,0,()=>{
   p('M0 -22 L16 0 0 22 -16 0Z',cyan,ink,4)
   p('M0 -18 L3 -2 -11 0Z',light)
   p('M-11 0 L3 -2 0 17Z','#5167ed')
   if(ready)star(2,0,12)
  })
  box(104,-38,122,81,15,'#170f2c',ink,3)
  box(104,-42,122,81,15,grad(-42,39,light,ready?'#ffcb47':'#c0b3e4',ready?'#ed7829':'#837bbe'),ink,3)
  withAt(164,-16,.86,.64,()=>{
   box(-3,-5,7,27,2,'#ab6749',ink,2.8)
   box(-21,-15,42,15,3,'#7280ba',ink,3)
   box(-8,-18,16,20,2,gold,ink,2);jewel(0,-8,.73)
  })
  txt(mobile?'파쇄':'파쇄  G',165,18,24,ink,null)
 })
 add(x-246*s,y-57*s,492*s,114*s,()=>crackOre(q),'ore')
}
function oreNotice(){
 const a=G.oreResult
 if(!a||a.until<=G.time)return false
 const y=portrait?min(B*.32,318):159
 const co=a.win?cyan:'#ffc083'
 frame(W/2-220,y-29,440,58,16,'#271d3bef',co)
 txt(a.win?'갑주 파쇄!  영입 시 수정 성벽 획득':'파쇄 실패!  솟아오르는 바위를 피해요',W/2,y,21,co,null)
 return true
}
function oreOrbit(u){
 const q=G.ore
 if(!q||q.id!==u.id)return
 const a=orePosition(q)*1.4,ready=oreAligned(q)
 withAt(u.x,u.y-68,1,0,()=>{
  el(0,0,111,51,null,'#372343',7)
  el(0,0,111,51,null,'#ffaf55',3)
  let part=new Path2D()
  part.ellipse(0,0,111,51,0,PI/2-.42,PI/2+.42)
  paint(part,null,gold,11)
  for(let i of [-1,1])withAt(90*sin(a+i*2.1),45*cos(a+i*2.1),1,-a,()=>Orefolk.shard(0,9,.96,0,'#9980dc'))
  withAt(111*sin(a),51*cos(a),1,0,()=>{
   glow(0,0,64,ready?'#ffda43fa':'#8272ffdc')
   jewel(0,0,3.4,ready?light:cyan)
   if(ready)star(-2,0,21)
  })
 })
}
function stoneCircle(b,foreground){
 const dt=b.until-G.time
 const co=b.flash>G.time?light:cyan
 c.save();c.globalAlpha*=clamp(dt*4,0,1)
 withAt(b.x,b.y,1,0,()=>{
  if(!foreground){
   dot(0,0,b.r,'#46fbff2b','#1a4169',8)
   dot(0,0,b.r,null,co,4)
   dot(0,0,b.r-12,null,'#eeffffab',2)
   return
  }
  dot(0,0,b.r,null,'#1b3078b8',11)
  dot(0,0,b.r,null,co,4)
  for(let i=0;i<12;i++){
   const a=(i+.5)*PI/6
   const rim=new Path2D()
   rim.arc(0,0,b.r,a-.26,a+.26)
   rim.arc(0,-22,b.r,a+.26,a-.26,true)
   rim.closePath()
   paint(rim,b.flash>G.time?'#a0ffff8c':'#37bff45c','#a4ffffba',2)
   const x=b.r*cos(a),y=b.r*sin(a)
   withAt(x,y,1,0,()=>{
    const grow=quiet?1:min(1,(3-dt)*7)
    glow(0,-20,45,'#30c6ff95')
    Orefolk.shard(0,0,grow*(i%3?1.06:1.68),.27*cos(a),'#38ddff')
    if(!(i%3))Orefolk.shard(-14,0,grow*.95,-.33,'#9eafff')
   })
  }
 })
 c.restore()
}
// This readout stays beside the storm button even after the knight leaves cover.
function stoneHud(){
 const b=G.bastion,dt=b.until-G.time
 const co=underStone(H)?cyan:'#ffcd89'
 const x=mobile?W-348:W/2+273,y=mobile?B-223:B-88
 withAt(x,y,1,0,()=>{
  box(-58,-39,116,78,15,'#141731f2',co,2.8)
  txt(underStone(H)?'성벽 안':'성벽 밖',0,-21,19,co,null)
  txt((Math.ceil(dt*10)/10).toFixed(1)+'초',0,1,23,light,null)
  txt('방어 '+b.blocks+'회',0,24,18,b.flash>G.time?gold:light,null)
 })
}
function stoneBurst(f,t){
 if(f.kind==='ridge'){
  for(let j=-2;j<=2;j++)Orefolk.shard(j*30,20-abs(j)*8,(3.6-abs(j)*.7)*min(1,.15+6*t),j*.19,f.co)
  return
 }
 const spread=1-(1-t)**3
 glow(0,0,f.r*(1-t),f.co+'db')
 for(let i=0;i<10;i++){
  const a=i*PI/5,d=spread*f.r*(i%2?.74:1)
  withAt(cos(a)*d,sin(a)*d+54*t*t,1,a+1.57,()=>{
   p('M-7 2 L0 -5 6 2 0 95Z',f.co+'a5')
   Orefolk.shard(0,0,1.05-.55*t,t*2.3,i%2?f.co:'#c1afff')
   star(-10,12,9)
  })
 }
 star(0,0,90*(1-t)**3)
}
