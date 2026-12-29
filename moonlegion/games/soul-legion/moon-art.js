// The projections are never units. Their touch regions stay still even during hit stop.
function mirageHud(featured){
 const m=G.mirage,x=W/2
 const s=portrait?(featured?.68:1):.94
 const y=portrait?(featured?200:min(380,B*.357)):featured?98:196
 const co='#ffe7a1',time=quiet?0:clock
 withAt(x,y,s,0,()=>{
  frame(-262,-95,524,190,23,grad(-95,95,'#39356a','#171a39'),gold)
  Moonfolk.crescent(-227,-68,1.25)
  txt(mobile?'꼬리 셋인 본체를 터치!':'꼬리 셋인 본체를 선택!   1 · 2 · 3',-198,-68,22,light,null,0,'left')
  txt((Math.ceil(m.t*10)/10).toFixed(1)+'초',219,-68,21,m.t<1?'#ff9c99':co,null,0,'right')
  for(let i=0;i<3;i++)withAt((i-1)*166,12,1,0,()=>{
   box(-79,-56,158,115,15,grad(-56,58,'#161a3d','#5951a0'),ink,3)
   box(-78,-55,156,113,14,null,'#a695ed',1.6)
   el(0,43,49,9,'#151236ba','#d9adff',2)
   glow(0,-10,53,'#a861e98f')
   for(let j=0;j<4;j++)star((j%2?1:-1)*(52+6*sin(i+j*41)),-42+22*j,3+sin(time*3+i+j))
   withAt(0,45+sin(time*4+i)*1.6,.89,0,()=>{
    Moonfolk.tails(m.tails[i],false,time+i)
    sprite('mirrorFace',0,0,80,81,74,()=>Moonfolk.body(8,false,true),2)
    jewel(0,-12,.77)
   })
   if(!mobile)keycap(-58,36,String(i+1))
  })
  box(-236,78,472,7,3,ink)
  box(-236,78,472*clamp(m.t/m.s,0,1),7,3,m.t<1?'#ff8680':co)
 })
 for(let i=0;i<3;i++){
  add(x+((i-1)*166-79)*s,y-44*s,158*s,115*s,()=>decideMirage(i,m),'moon'+i)
 }
}
function moonResult(){
 const a=G.moonResult
 if(!a||a.until<=G.time)return false
 const x=W/2,y=portrait?min(B*.32,328):162
 const co=a.win?cyan:'#ffbc88'
 withAt(x,y,1,0,()=>{
  frame(-224,-28,448,56,16,grad(-28,28,'#433860','#1a1436'),co)
  Moonfolk.crescent(-192,0,1.1,co)
  txt(a.win?'간파!  족장 영입 시 달빛 추격 획득':(a.index+1)+'번째가 본체!  세 갈래 공격 회피',12,1,21,co,null)
 })
 return true
}
function moonSeal(u){
 const time=quiet?0:clock
 el(0,-3,63,27,'#534187a9','#fff2b2',2.8)
 for(let i=0;i<3;i++){
  const a=i*TAU/3+time*1.8
  withAt(62*cos(a),27*sin(a)-8,1,0,()=>{
   glow(0,0,26,'#e397ffaa');Moonfolk.crescent(0,-4,.92,light)
  })
 }
}
function moonFlash(f,t){
 const r=f.r*(.43+.64*t)
 if(f.r<60){
  withAt(0,-t*26,1.32,0,()=>{
   glow(0,0,51,'#1651ecdb')
   Moonfolk.crescent(0,0,1.6,light)
   star(10,-8,12,cyan)
  })
  return
 }
 for(let i=0;i<3;i++)withAt(0,0,r/100,TAU*i/3+(quiet?0:t*1.3),()=>{
  p('M-1 -100 Q72 -95 95 14 L74 -10 Q60 -67 -1 -100Z',f.co,ink,2)
  star(55,-54,10)
 })
 glow(0,0,r,'#bbfaff52')
}
function foxArrow(b){
 const size=1.36,side=cos(b.a)<0?-1:1
 withAt(b.x,b.y-32,size,b.a,()=>{
  glow(-9,0,44,'#2241ecdd')
  p('M20 1 Q-21 -32 -97 -8 Q-19 -15 4 12Z','#58d9ffb0')
  p('M9 4 Q-21 13 -63 10 Q-9 28 10 13Z','#9a92ffda')
  p('M-8 10 L-22 3 -12 -1 -21 -21 -3 -13 10 -11 15 -17 17 -6 26 0 12 12Z','#a6fff7',ink,2.6)
  p('M-17 -16 L-5 -10 -10 -7Z M-15 4 Q1 0 22 0 L10 10 -6 9Z',light)
  p('M-7 -7 Q-1 -13 9 -8 L2 -7 5 -4Z','#5082f3')
  p('M1 -6 L12 0 2 1Z',ink)
  star(-19,5,6)
 },size*side)
}
