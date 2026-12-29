// Pearl Court mosaic. Draw once per ground tile.
function pearlCourt(X,Y){
 const a=camps[1]
 if(abs(a.x-X-256)>720||abs(a.y-Y-256)>604)return
 withAt(a.x,a.y,1,0,()=>{
  for(const [r,col] of [[375,'#82675c'],[369,'#ffe8a9'],[356,'#db9378'],[349,'#377f92'],[339,'#58c7bf'],[316,'#ffe9b0'],[307,'#dcad72'],[301,'#ffdf95']])el(0,0,r,r*.79,col)
  withAt(0,0,1,0,()=>{
   for(let i=0;i<40;i++)withAt(0,0,1,i*TAU/40,()=>{
    if(i%5===0)p('M0 -281 Q-8 -133 -60 -23 L0 0 60 -23 Q8 -133 0 -281Z','#ebba7280','#d29c64',3)
    p('M0 -342 L18 -327 0 -314 -18 -327Z',i%5?'#96fff0':'#ff7f77','#377f92',2)
    dot(0,-328,6,light,ink,1.7)
   })
  },.79)
  for(let side of [-1,1])for(let j of [-1,1])withAt(side*306,j*161,side,0,()=>{
   el(0,0,62,20,'#6181798e')
   for(const dir of [-1,1])withAt(dir*23,0,.86,dir*.31,()=>{
    const tree='M0 0 Q-14 -50 0 -100 M-6 -41 Q21 -43 23 -68 M-6 -64 Q-28 -69 -26 -91 M-6 -22 Q-33 -26 -36 -50'
    p(tree,null,'#743955',14);p(tree,null,j===dir?'#ff8776':'#ed6490',9)
    p('M-2 -87 L0 -100 M-26 -85 L-26 -91 M22 -61 L23 -68',null,'#ffdbbd',6)
   })
   for(let i=-2;i<=2;i++)withAt(0,4,1,i*.53,()=>el(0,-19,12,22,'#8a9acc',ink,3))
   dot(0,-19,19,grad(-38,0,light,'#c4fff8','#8d79dd'),ink,3);star(-6,-26,10)
  },1)
 })
}
function waveArmor(s){
 withAt(0,-34*s,s,0,()=>sprite('pearlWard',0,0,110,110,55,()=>{
  const d='M0 -46 L32 -33 44 -2 32 24 0 42 -32 24 -44 -2 -32 -33Z'
  p(d,'#46f2ff22','#166998',4);p(d,null,'#90fffe',2.6)
  p('M-37 -6 L-28 -29 -4 -39 -21 -23Z M-22 24 Q10 44 32 8 L27 21 0 37Z','#cbffffbd')
  star(32,-33,10);star(-31,23,7,cyan)
 }))
}
function pearlSplash(f,t){
 for(let i=0;i<8;i++)withAt(0,0,1,i*PI/4,()=>{
  const r=f.r*(.62+t*.97)
  withAt(0,-r,1-t*.75,i+t*4,()=>{
   p('M0 -12 L6 2 1 9 -6 0Z',i%2?cyan:light,'#3084c9',1.8)
   dot(6,11,2.6,light)
  })
 })
}
function reefAim(q,above){
 const ready=q.t<=reefWindow,cut=q.answer===2,t=1-q.t/q.wait
 const co=cut?cyan:ready?'#ffdf62':'#ff595f',fill=cut?'#42fffa32':'#ff22413d'
 // Keep the telegraph on top of the army without crossing either face.
 if(above){
  c.save()
  for(const [x,y,r] of [[H.x,H.y-59,42],[q.x,q.y-courtLift(q)-69,64]]){
   const holes=new Path2D()
   holes.rect(q.tx-700,q.ty-700,1400,1400)
   holes.moveTo(x+r,y);holes.arc(x,y,r,0,TAU)
   c.clip(holes,'evenodd')
  }
 }
 for(const s of q.shapes)withAt(s.x,s.y,1,s.dir||0,()=>{
  if(s.r){
   if(!above){dot(0,0,s.r,fill);dot(0,0,s.r*t,fill);return}
   dot(0,0,s.r,null,'#3b194796',8)
   dot(0,0,s.r,null,co,4)
   for(let i=0;i<5;i++)withAt(0,0,1,i*TAU/5,()=>{
    const y=-s.r
    withAt(0,y,.64,0,()=>{
     p('M-15 4 Q-14 -27 11 -24 Q33 -19 24 -5 Q20 -14 12 -11 Q8 -9 13 4Z','#c558aa',ink,3)
     dot(2,-13,4,light);dot(-4,-5,3,light)
    })
   })
  }else{
   if(!above){box(-s.l,-s.w,s.l*2,s.w*2,0,fill);box(-s.l,-s.w,s.l*2*t,s.w*2,0,fill);return}
   box(-s.l,-s.w,2*s.l,2*s.w,0,null,'#3b194796',8)
   box(-s.l,-s.w,2*s.l,2*s.w,0,null,co,4)
   for(const side of [-1,1])for(let i=0;i<7;i++)withAt(-s.l+24+104*i+(quiet?0:t*96),s.w*side,1,0,()=>{
    p('M-12 -10 L12 0 -12 10 -5 0Z',light,co,2)
   })
  }
 })
 if(!above)return
 c.restore()
 // The flanking spirits are projections. They do not add extra recruits.
 for(let side of [-1,1])withAt(q.tx+side*209,q.ty-115+sin(quiet?0:clock*4)*8,1,0,()=>{
  glow(0,-26,80,co+'bd')
  el(0,1,60,15,'#242159cc',co,3)
  withAt(0,-3,-side*1.06,0,()=>minion(q.k,false,false,0,0,t),1.06)
 })
}
function undertow(f,t){
 if(f.kind==='riposte'){
  withAt(0,0,f.r/128*(.7+t*.68),f.dir,()=>{
   glow(0,0,146,'#2ecbffb0')
   for(const i of [-1,1])withAt(0,0,i,.92*i,()=>{
    p('M-122 64 Q-37 -125 151 -56 Q-18 -80 -122 64Z','#4ff6ff','#3564e3',9)
    p('M-113 52 Q-21 -105 156 -55 Q-26 -65 -113 52Z',light)
   },1)
   star(0,-25,69*(1-t),gold);star(0,-25,46*(1-t))
  })
 }else if(f.shape.r){
  const h=44+sin(t*PI)*117
  el(0,0,f.shape.r,47,'#803ad097',light,4)
  for(const s of [-1,1])withAt(29*s,0,s,0,()=>{
   const d='M-13 0 Q-24 -'+h+' 35 -'+h+' Q48 -'+(h-6)+' 36 -'+(h-22)+' Q6 -'+(h+8)+' 14 0Z'
   p(d,grad(-h,0,'#ff97af','#803adc'),ink,4)
   for(let j=1;j<5;j++)dot(-1,-h*j/6,4,light)
  },1)
 }else withAt(0,0,1,f.shape.dir,()=>{
  const {w,l}=f.shape
  box(-l,-w,2*l,2*w,3,grad(-w,w,light,'#02c5f598','#418eff70',cyan))
  for(let i=0;i<5;i++)withAt((t-.5)*320+i*119-238,0,w/62,0,()=>{
   p('M-33 36 Q12 7 0 -40 Q44 -20 47 35Z','#315bc0',light,3)
   p('M-43 34 Q-8 45 61 32',null,cyan,8)
  })
 })
}
function reefHud(featured){
 const q=G.reef,i=q.index,ready=q.t<=reefWindow,ok=q.answer===2
 const pair=featured&&!portrait&&W>=1540
 const x=W/2-(pair?254:0),y=portrait?(featured||B<1180?201:285):100
 const scale=pair?.91:portrait&&(featured||B<1180)?.68:1
 const col=ok?cyan:q.answer?'#ffb8ae':ready?gold:light
 const label=ok?'성공!':q.answer?'반감':ready?'지금!':'대기'
 const name=q.k===41?'가오리 교차참':q.k===42?'문어 휘감기':'상어 돌파'
 const act=()=>parryReef(q,i)
 function action(){
  const lit=ready&&!q.answer
  box(-59,-43,118,86,16,grad(-43,43,...(lit?['#fff6b5',gold,'#f18528']:['#285789','#232248'])),col,3)
  txt(label,0,-14,26,lit?ink:col,null)
  txt((mobile?'':'G ')+'받아치기',0,17,20,lit?ink:light,null)
 }
 withAt(x,y,scale,0,()=>{
  frame(-254,-56,508,112,21,grad(-56,56,'#1e506d','#171831'),col)
  withAt(-196,29,.93,0,()=>minion(q.k,false,false,0,0,0))
  if(portrait&&!featured&&B>=1180){
   box(-153,-111,306,48,14,'#182b49f2',gold,2)
   txt('산호 궁전  ·  2회 성공 시 파도 전이',0,-86,20,light,null)
  }
  txt((i+1)+'/3  '+name,-27,-30,23,light,null)
  const done=q.wins+Number(ok)
  txt(!armed&&!ready?'눌러서 전투 재개':q.answer===1?'일찍 방어  ·  피해 절반':done>=2?'파도 전이 확보!':'금빛에 누르기  '+done+'/2',-27,2,20,col,null)
  box(-144,23,234,13,6,ink)
  const w=232*q.t/q.wait
  box(-143,26,w,7,4,cyan)
  box(-143,24,232*reefWindow/q.wait,11,5,ready?gold:'#de8627')
  box(-146+w,18,6,23,2,light)
  withAt(180,0,1,0,action)
 })
 add(x+116*scale,y-54*scale,128*scale,108*scale,act,'parry')
 if(mobile){
  const bx=W-(portrait?78:238),by=B-(portrait?530:383)
  withAt(bx,by,1,0,()=>{
   const lit=ready&&!q.answer
   if(lit)glow(0,0,86,'#fff494bc')
   dot(0,3,57,ink,ink,4)
   dot(0,0,54,grad(-50,50,...(lit?['#fffab8',gold,'#e77732']:['#449ada','#323481','#272042'])),ink,4)
   dot(0,0,47,null,lit?light:'#88f5ff',2)
   let arc=new Path2D();arc.arc(0,0,53,-PI/2,-PI/2+TAU*q.t/q.wait);paint(arc,null,lit?gold:cyan,5)
   if(q.answer||ready)txt(label,0,-8,28,lit?ink:col,null)
   else withAt(0,-9,.92,0,()=>{
    p('M0 -28 Q11 -19 26 -20 Q25 11 0 24 Q-25 11 -26 -20 Q-11 -19 0 -28Z',gold,ink,3)
    p('M0 -20 L19 -14 Q18 3 0 16 Q-18 3 -19 -14Z','#116ea1',ink,2)
    star(0,-5,14)
   })
   txt('받아치기',0,34,20,light,ink,5)
  })
  add(bx-60,by-60,120,120,act,'thumbParry')
 }
}
function reefNotice(){
 const r=G.reefResult
 if(!r||r.until<=G.time)return false
 const y=portrait?min(B*.32,321):159,col=r.win?cyan:'#ffb991'
 frame(W/2-220,y-28,440,56,17,'#201a3bee',col)
 txt('받아치기 '+r.wins+'회  ·  '+(r.win?'파도 갑옷 파괴!':r.phase===1?'다음 호위 때 재도전':'일반 서약'),W/2,y,22,col,null)
 return true
}

// The king rises on two arms. His anchor and targeting point stay at the feet.
function courtLift(q){
 return (135+(quiet?0:7*sin(clock*3)))*(q.index?1:min(1,(q.wait-q.t)*3.6))
}
function reefThrone(q){
 const t=quiet?0:clock*3,lift=courtLift(q)
 el(0,1,91,24,'#17235fbb',cyan,4)
 for(const j of [-1,1])withAt(0,0,j,0,()=>{
  const x=118+13*sin(t*j)
  const d='M9 -3 Q'+x+' -26 63 -'+lift
  p(d,null,ink,43);p(d,null,'#6932a9',35);p(d,null,'#c67ee8',18)
  for(let i=1;i<=6;i++){
   const v=i/7,a=1-v
   dot(9*a*a+2*x*a*v+63*v*v,-52*a*v-lift*v*v,6,light,'#bd4482',2)
  }
  for(let i=0;i<4;i++){
   const a=(t*.3+i*.25)%1
   dot(101+11*sin(t+i),-a*lift,6-3*a,'#3fd9ec6e',light,1.7)
  }
 },1)
 c.translate(0,-lift)
 glow(0,-65,177,'#2351d98c')
 el(0,0,99,23,'#1277ab',ink,4)
 for(let i=-3;i<=3;i++)withAt(i*24,2-i*i*1.4,1,-i*.18,()=>{
  el(0,0,18,13,grad(-13,13,light,'#86dfff','#407eb8'),ink,3)
 })
 jewel(0,3,2.35,'#ff6280')
}
function waveBadge(){
 const owner=livingMember(G.reefId)
 if(!owner)return
 const wait=max(0,(owner.waveReady||0)-G.time)
 const loan=G.waveGuard?.until>G.time
 const n=loan?Object.keys(G.waveGuard.targets).length:0
 withAt(86,71,1,0,()=>{
  dot(0,0,19,loan?'#185f92':'#242546',ink,3)
  dot(0,0,17,null,loan?gold:cyan,2)
  if(n)txt(n,0,1,21,cyan,null)
  else if(wait)txt(Math.ceil(wait),0,1,19,light,null)
  else waveCrest(0,3,.53)
 })
}
