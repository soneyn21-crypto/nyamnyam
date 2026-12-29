// Twin fortress batteries and their command window share the simulation's shell clock.
function cannon(o){
 const fort=G.camps[o.id],gun=+(o.x>camps[o.id].x)
 if(fort.won)return
 const broken=batteriesDown(fort)>gun
 const hot=fort.awake&&!broken&&fort.fire<=1.1&&dist(H,camps[o.id])<=500
 const dir=fort.awake&&dist(H,camps[o.id])<550?H.x>o.x?1:-1:gun?1:-1
 const launched=G.siege.find(b=>b.fort===o.id&&b.gun===gun&&!b.side)
 const kick=launched?max(0,1-5*(launched.s-launched.t)):0
 withAt(0,-94,dir,0,()=>{
  if(broken){
   p('M-43 10 L-32 -16 -13 -6 -5 -21 16 -9 29 -15 46 13Z','#52405a',ink,4)
   p('M-19 -7 L-4 3 -10 14 13 26',null,ink,6)
   for(let i=0;i<3;i++){
    let t=(clock*.54+i/3)%1
    c.globalAlpha=1-t;dot(sin(clock*2+i*3)*13,-14-48*t,8+12*t,'#493656')
   }
   c.globalAlpha=1
   p('M-13 -11 L12 12 M-13 12 L12 -11',null,'#ff9662',6)
   return
  }
  box(-38,2,76,20,6,'#795269',ink,4)
  box(-31,2,62,6,2,'#ffe2a3')
  withAt(-kick*10,0,1,-.38,()=>{
   box(-25,-22,76,43,13,grad(-22,20,'#d8d5ee','#66578a','#343353'),ink,5)
   box(3,-23,9,46,3,'#f8b54b',ink,3)
   box(32,-25,18,50,6,'#d28141',ink,4)
   el(49,0,12,25,'#ffc663',ink,4);el(49,0,7,16,ink)
   if(hot||kick>0){
    glow(53,0,57,'#ff7822ed');star(53,0,14+kick*34+4*sin(clock*13),light)
   }
  })
  dot(-17,0,22,'#674465',ink,4);dot(-17,0,15,'#e18e48',ink,3);jewel(-17,0,1.2,hot?light:'#ff5254')
 },1)
}
function returnArc(b){
 const point=t=>[b.ox+(b.x-b.ox)*t,b.oy+(b.y-b.oy)*t-118*sin(PI*t)]
 const t=1-b.t/b.s,[x,y]=point(t),[x0,y0]=point(max(0,t-.23))
 withAt(x,y,1,atan2(y-y0,x-x0),()=>{
  const d=hypot(y-y0,x-x0)
  p('M2 -18 L-'+d+' 0 2 18Z','#47eafb96')
  p('M2 -10 L-'+d+' 0 2 10Z',light)
  glow(0,0,65,'#ffc140f2')
  dot(0,0,21,gold,ink,4);dot(0,0,16,light)
  star(0,0,39,cyan)
 })
}
function shattered(t){
 const a=1-t
 glow(0,0,197*a,'#ffb837c6')
 el(0,0,221*(1-a**3),128*(1-a**3),null,light,13*a)
 for(let i=0;i<15;i++){
  let dir=i*2.4,d=(114+62*sin(i*24))*t
  withAt(cos(dir)*d,sin(dir)*d*.8-380*t*a,1-.85*t,dir+t*7,()=>{
   p('M-6 -10 L6 -13 12 8 -5 15Z',i%3?'#bc6b47':gold,ink,3)
   star(13,-14,12,light)
  })
 }
}
function siegeAim(b){
 const active=b.lead&&!b.response,ready=active&&b.t<=parryTime
 const col=ready?gold:b.response==='guard'?'#8bb5ff':'#ff5635'
 const arc=new Path2D()
 arc.arc(b.x,b.y,b.r,-PI/2,-PI/2+TAU*(1-b.t/b.s))
 dot(b.x,b.y,b.r,null,active?ink:'#ffddd3',active?8:1.8)
 paint(arc,null,col,active?7:4)
 if(active){
  dot(b.x,b.y,b.r+5,null,light,2)
  for(let i=0;i<4;i++)withAt(b.x,b.y,1,i*PI/2+PI/4,()=>{
   withAt(b.r+12+3*sin(clock*14),0,1,0,()=>p('M-16 0 L8 -10 5 0 8 10Z',col,ink,3))
  })
 }
}
function siegeHud(){
 const b=siegeLead(),note=siegeResult()
 if(!b&&!note)return
 const x=portrait?235:W/2,y=B-(portrait?355:mobile?120:226)
 if(!b){
  const counter=note.response==='counter',spread=note.response==='spread'
  const color=counter?gold:cyan
  const incoming=counter&&G.siege.some(b=>b.returning&&b.fort===note.id)
  const remaining=2-batteriesDown(G.camps[note.id])
  const title=incoming?'반격!':counter?(remaining?'포대 파괴!':'포격 차단!'):spread?'긴급 산개':'방어 성공'
  const detail=incoming?note.n+'발을 되돌립니다':counter?(remaining?'남은 포대 1기':'두 포대 모두 파괴'):spread?'착탄 후 기존 진형 복귀':'이번 포격 피해 −60%'
  withAt(x,y,1,0,()=>{
   frame(-185,-33,370,66,21,grad(-30,30,'#55385c','#231e3b'),color)
   txt(title,-104,1,23,color,null);txt(detail,68,1,18,light,null)
  })
  return
 }
 const ready=b.t<=parryTime,co=ready?gold:'#ff9484'
 const n=G.siege.filter(s=>s.fort===b.fort&&s.volley===b.volley&&!s.side).length
 withAt(x,y,1,0,()=>{
  frame(-216,-48,432,96,23,grad(-48,48,ready?'#794439':'#493050','#211e37'),co)
  txt('포격 '+n+'발  ·  '+(Math.ceil(b.t*10)/10).toFixed(1)+'초',0,-22,21,co,null)
  box(-80,-5,160,10,5,'#170f2a')
  box(-80,-5,160*parryTime/b.s,10,5,'#db8f2e')
  let tick=-80+160*b.t/b.s
  box(-80,-4,160*b.t/b.s,8,4,ready?gold:'#ff7968')
  box(tick-3,-10,6,20,3,light)
  txt(ready?'지금 포대 반격!':'금빛에 반격 가능',0,25,18,light,null)
  for(let side of [-1,1]){
   const left=side<0,bg=left?cyan:ready?gold:'#a6bcff',u=side*150
   box(u-54,-36,108,72,15,grad(-36,36,light,bg,bg),ink,3)
   if(left)withAt(u,-13,.9,0,()=>p('M-1 -4 L-17 -15 -17 -5 -25 -9 -20 5 -7 3 -12 -2 -2 5 M1 -4 L17 -15 17 -5 25 -9 20 5 7 3 12 -2 2 5',ink))
   else if(ready)withAt(u,-13,.7,0,()=>p('M0 -24 L19 6 6 1 6 16 -6 16 -6 1 -19 6Z',ink))
   else withAt(u,-14,.55,0,()=>p('M0 -22 Q9 -14 20 -16 Q21 13 0 23 Q-22 10 -20 -16 Q-9 -14 0 -22',ink))
   txt(left?'산개':ready?'반격':'방어',u,16,24,ink,null)
   if(!mobile)keycap(u+43*side,-29,left?'Z':'X')
  }
 })
 for(const side of [-1,1])add(x+side*150-62,y-47,124,94,()=>answerSalvo(side<0,b))
}
