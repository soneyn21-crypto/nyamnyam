// Gilded wind vanes and feather inlays baked into the ground tile.
function skyNest(X,Y){
 const a=camps[2]
 if(abs(a.x-X-256)>730||abs(a.y-Y-256)>640)return
 withAt(a.x,a.y,1,0,()=>{
  for(const [r,col] of [[371,'#886659'],[361,'#ffeaa7'],[354,'#67b5c5'],[320,'#d5a269'],[311,'#ffeaab']])el(0,0,r,r*.79,col)
  withAt(0,0,1,0,()=>{
   for(let i=0;i<32;i++)withAt(0,0,1,i*TAU/32,()=>{
    p('M-20 -346 L-2 -335 20 -347 1 -324Z',light,'#468497',2)
    if(i%4===0){
     p('M0 -288 L26 -94 0 -32 -26 -94Z','#daab67')
     p('M0 -285 L0 -58 -18 -97Z','#fff7d0')
    }
   })
  },.79)
  for(const i of [-1,1])for(const j of [-1,1])withAt(i*318,j*137,.96,0,()=>{
   el(0,0,50,17,'#2a546267')
   box(-16,-91,32,89,6,'#d9e6e5','#45567c',4)
   for(const y of [-85,-18])box(-23,y,46,8,4,gold,ink,3)
   for(const s of [-1,1])withAt(0,-91,s,0,()=>{
    p('M0 -3 Q32 -9 56 -38 Q51 -8 37 -9 L45 -7 Q38 4 28 4 L32 7 Q20 15 0 9Z',snowSky,ink,3)
    p('M7 0 L39 -16 26 -5 32 -4 12 6Z','#83d2e2')
   },1)
   jewel(0,-88,2.5)
  })
 })
}
const snowSky='#eaffff'
function windFeather(x,y,s,dir,col){
 withAt(x,y,s,dir,()=>{
  p('M0 3 Q-16 -10 -2 -31 Q12 -20 8 -11 L4 -9 7 -9 Q6 -2 0 3Z',col,ink,1.8)
  p('M0 8 L-1 -22',null,'#44729b',1.8)
 })
}
function updraft(t,r,col){
 for(let i=0;i<3;i++){
  const f=(t+i/3)%1,w=r*(.66+f*.5),y=4-r*f*1.5
  const a=quiet?i:clock*4+i*2
  const arc=new Path2D()
  arc.ellipse(0,y,w,w*.28,-.19,a,a+4.4)
  paint(arc,null,'#1e77a78c',5);paint(arc,null,col,2.5)
  if(r>55||i===0)windFeather(w*cos(a),y+w*.26*sin(a),r/84,a+1,light)
 }
}
function skyFloor(q){
 const ready=q.step===2,co=ready?cyan:'#fd6258'
 if(!q.step)dot(q.x,q.y,160,'#ed413b40','#ff775d',5)
 if(!ready)withAt(q.tx,q.ty,1,q.a,()=>{
  box(-362,-86,724,172,0,'#ff373e46','#fff5c2',7)
  box(-362,-86,724,172,0,null,co,4)
  for(let x=-312;x<360;x+=80)p('M'+x+' -34 l34 34 -34 34 13 -34Z','#ffead29e')
 })
}
function skyLift(q){
 return (159+(quiet?0:sin(clock*4)*9))*(q.i?1:clamp((q.wait-q.t)*2.85,0,1))
}
function skyThrone(q){
 const h=skyLift(q),t=quiet?0:clock
 el(0,0,95,23,'#2852928e',cyan,3)
 glow(0,-h,197,'#5da5ffd9')
 updraft((t*.62)%1,106,snowSky)
 c.translate(0,-h)
 withAt(0,-72,1,t*.24,()=>{
  dot(0,0,113,'#25326b87','#fff7b2',4)
  dot(0,0,103,null,gold,2)
  for(let j=0;j<12;j++)withAt(0,0,1,j*PI/6,()=>{
   p('M-10 -112 L0 -131 10 -112 0 -103Z',j%3?light:gold,ink,2)
  })
 })
}
function skyMark(q,side){
 const pos=skyPoint(q,side),high=side===q.high,lit=high?q.step===0:q.step===1
 const done=high?q.step>0:q.step===2,co=done?'#98ffb0':high?cyan:gold
 const t=quiet?0:clock
 withAt(pos.x,pos.y,1,0,()=>{
  glow(0,0,106,co+'a0')
  dot(0,0,63,done?'#104053ef':'#152454eb',ink,6)
  dot(0,0,60,null,co,lit?6:3)
  if(lit){
   dot(0,0,70+4*sin(t*6),null,snowSky,3)
   for(let i=0;i<4;i++)withAt(0,0,1,t*1.4+i*PI/2,()=>star(0,-71,13,light))
  }
  if(!done){
   withAt(0,31+sin(t*5)*4,1.03,0,()=>minion(high?49:51,false,false,0,0,0))
   for(const i of [-1,1])withAt(56*i,13+7*sin(i+t*6),.58,0,()=>minion(high?50:55,false,false,0,0,0))
  }else{
   p('M-23 -3 L-6 15 24 -19',null,ink,15)
   p('M-23 -3 L-6 15 24 -19',null,co,9)
  }
  box(-60,39,120,40,14,ink,co,2)
  txt(done?high?'격추':'격파':high?'① 사격':'② 돌격',0,59,23,co,null)
 })
}
function skyFlight(q){
 const src=skyPoint(q,q.high),end=skyPoint(q,-q.high)
 const dx=end.x-src.x,dy=end.y-src.y
 const t=quiet?0:clock
 // Dashed wind trail with moving arrows behind the selected markers.
 for(let j=0;j<10;j++){
  const f=.14+.72*((j/10+t*.36)%1)
  const x=src.x+dx*f,y=src.y+dy*f+127*sin(PI*f)
  withAt(x,y,1,atan2(dy+127*PI*cos(PI*f),dx),()=>{
   p('M-12 -10 L12 0 -12 10 -5 0Z',q.step?gold:cyan,ink,2)
  })
 }
 skyMark(q,-1);skyMark(q,1)
}
function wingOrder(f,t){
 const x=(f.to.x-f.x)*t,y=(f.to.y-f.y)*t-95*sin(t*PI)
 withAt(x,y,1,atan2(f.to.y-f.y-95*PI*cos(t*PI),f.to.x-f.x),()=>{
  p('M-113 0 L-9 -11 22 0 -9 11Z',f.co+'8a')
  p('M-62 0 L-9 -6 21 0 -9 6Z',light)
  star(7,0,14)
 })
 if(!f.high&&f.k>=0)withAt(x,y,.89,0,()=>minion(f.k,true,false,1,.4,t))
}
function skyExplosion(f,t){
 const r=f.r
 if(f.kind==='skyRush'){
  withAt(0,0,1,f.dir,()=>{
   box(-362,-86,724,172,0,grad(-86,86,'#ffe6a3','#fa6a4a66','#ffc260'),light,4)
   for(let i=-1;i<=1;i++)withAt(-345+680*t-abs(i)*49,i*57,1,-f.dir,()=>minion(51,false,false,0,0,1))
  })
  return
 }
 const co=f.co
 glow(0,0,r,co+'bd')
 el(0,0,r*t,r*.68*t,null,light,6)
 for(let side of [-1,1])withAt(0,0,r/178*side,0,()=>{
  p('M0 0 L24 -71 5 -63 69 -215 46 -99 64 -105Z',light,co,6)
  for(let j=0;j<6;j++){
   const a=j*.48-1.23,d=40+159*t
   windFeather(d*cos(a),d*sin(a)*.72-29,1.23-t*.54,a+t*4,j%2?co:light)
  }
 },r/178)
 star(0,0,64*(1-t),light)
}
function falconDive(a){
 const f=1-a.t/.38
 withAt(a.x,a.y,1,0,()=>{
  el(0,0,126,75,'#36e9ff3d',cyan,3)
  if(!quiet){
   const x=170*(1-f),y=-315*(1-f)
   withAt(x,y,1.38,.46,()=>{
    p('M-23 -18 L73 -165 20 0Z','#88ffffc9')
    minion(48,true,true,1,0,f)
   })
  }else windFeather(0,-55,1.7,.6,gold)
 })
}
function skyHud(featured){
 const q=G.sky,i=q.i,duo=featured&&!portrait&&W>=1540
 const x=W/2-(duo?254:0),y=portrait?(featured||B<1180?201:285):100
 const s=duo?.91:portrait&&(featured||B<1180)?.68:1
 const done=q.step===2,co=done?'#80ffb9':q.step?gold:cyan
 withAt(x,y,s,0,()=>{
  frame(-254,-56,508,112,21,grad(-56,56,'#304c7a','#1e1935'),co)
  if(portrait&&!featured&&B>=1180){
   box(-153,-111,306,48,14,'#182b49f2',gold,2)
   txt('하늘 둥지  ·  두 편대를 격파하세요',0,-86,20,light,null)
  }
  txt(done?'편대 격파!':(i+1)+'/2  '+(q.error?'사격 먼저!':q.step?'돌격을 누르세요':'사격 → 돌격'),0,-28,22,q.error?'#ffb790':co,null)
  const troop=n=>n?n+'명':'기사'
  const hint=done?'사격 '+troop(q.archers.length)+' · 돌격 '+troop(q.blades.length):q.step?'사격 '+troop(q.archers.length)+'  ·  돌격 대기':'이어 긋거나 차례로 누르기'
  txt(hint,0,3,18,light,null)
  box(-106,23,212,11,5,ink)
  box(-105,24,210*(done?1:q.t/q.wait),9,5,q.t<1&&!done?'#ff8059':co)
  for(let side of [-1,1]){
   const high=side===q.high,taken=high?q.step>0:done,lit=!taken&&(high||q.step===1)
   const hue=taken?'#91ffae':high?cyan:gold
   withAt(side*187,0,1,0,()=>{
    box(-53,-43,106,86,16,lit?grad(-43,43,light,hue):'#172136',hue,lit?4:2)
    const color=lit?ink:hue
    if(taken)p('M-15 -14 L-4 -4 16 -26',null,hue,6)
    else if(high)p('M-15 -32 Q18 -22 7 4 M-15 -32 L7 4 M-19 -4 L17 -30 10 -20 M17 -30 L6 -29',null,color,3)
    else p('M-8 2 L-14 -4 11 -31 19 -33 17 -24Z M-20 -9 L-3 7 M-10 -2 L-18 7',color,color,3)
    txt((mobile?'':side<0?'1 ':'2 ')+(high?'사격':'돌격'),0,22,22,color,null)
   })
  }
 })
 if(wingDrag?.q===q&&q.step===1){
  const a=wingDrag
  const line=new Path2D()
  line.moveTo(a.startX,a.startY);line.lineTo(a.x,a.y)
  paint(line,null,ink,8);paint(line,null,gold,4)
  star(a.x,a.y,14)
 }
 const z=cam.zoom*(1+pulse*.034)
 for(const side of [-1,1]){
  const mark=skyPoint(q,side),act=()=>linkWing(side,q,i)
  const ax=x+side*187*s,px=W/2+(mark.x-cam.x)*z,py=B/2+(mark.y-cam.y)*z
  targets.push({x:ax-61*s,y:y-54*s,w:122*s,h:108*s,act,id:'wing'+side,wing:side})
  targets.push({x:px-52,y:py-50,w:104,h:100,act,id:'flight'+side,wing:side})
 }
}
function skyNotice(){
 const r=G.skyResult
 if(!r||r.until<=G.time)return false
 const y=portrait?min(B*.32,321):159,col=r.win?cyan:'#ffb991'
 frame(W/2-220,y-28,440,56,17,'#201a3bee',col)
 txt('편대 격파 '+r.n+'/2  ·  '+(r.win?'천둥 강하 획득 조건 달성':r.phase===1?'다음 호위 때 재도전':'일반 서약'),W/2,y,21,col,null)
 return true
}
