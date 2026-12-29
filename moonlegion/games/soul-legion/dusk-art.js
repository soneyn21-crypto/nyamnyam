// Lanterns stay in world space. The matching controls are fixed on the HUD,
// so a lamp can still be reached after a long dodge or a camera shake.
function nightSky(X,Y,w,h){
 const q=G.eclipse
 c.fillStyle='#24154952'
 c.fillRect(X,Y,w,h)
 for(let a of q.lamps){
  dot(a.x,a.y,64,a.lit?'#36e6ff53':'#fcba3a54',a.lit?cyan:gold,5)
  dot(a.x,a.y,53,null,light,1.7)
 }
}
function nightChains(q,u){
 const t=quiet?0:clock
 if(u){
  const x=u.x,y=u.y-85
  glow(x,y,173,'#8c3cffc2')
  for(const a of q.lamps)if(!a.lit){
   const dx=a.x-x,dy=a.y-56-y,n=min(40,max(4,round(hypot(dx,dy)/18)))
   for(let j=0;j<n;j++){
    let k=j/n
    withAt(x+k*dx,y+k*dy+36*sin(k*PI),1,atan2(dy+113*cos(PI*k),dx),()=>{
     el(0,0,13,j%2?4:7,null,ink,7)
     el(0,0,13,j%2?4:7,null,j%2?'#dfb8ff':'#995cf4',3)
    })
   }
   let v=(t*.76)%1
   star(x+v*dx,y+v*dy+36*sin(PI*v),13)
  }
 }
 for(const [i,a] of q.lamps.entries()){
  let march=G.march?.lamp===i,col=a.lit?cyan:march?light:gold
  withAt(a.x,a.y,1,0,()=>{
   el(0,0,61,23,a.lit?'#2ae6ff81':'#48274fc9',ink,7)
   el(0,0,61,23,null,col,4)
   p('M-49 1 L-24 -154 H24 L49 1Z',grad(-154,0,col+'00',col+'4c'))
   if(march)for(let j=0;j<4;j++){
    let angle=t*2+j*PI/2
    star(61*cos(angle),23*sin(angle),12)
   }
   const y=-52+sin(4*t+i)*5
   glow(0,y,97,col+'dc')
   Duskfolk.lamp(0,y,a.lit?1.46:2.02,a.lit,true)
   if(a.lit)withAt(0,y,1.4,0,()=>{
    p('M-13 0 L-4 9 14 -12',null,ink,10)
    p('M-13 0 L-4 9 14 -12',null,light,6)
   })
   else{
    box(-42,-136,84,36,15,ink,col,2)
    txt(march?'이동 중':mobile?'터치':(i+1)+'번',0,-118,22,col,null)
   }
  })
 }
}
function lampHud(featured){
 const q=G.eclipse,x=W/2
 const y=portrait?(featured?201:B<1180?273:300):99
 const s=portrait?(featured?.68:B<1180?.85:1):1
 const n=q.lamps.filter(a=>a.lit).length
 withAt(x,y,s,0,()=>{
  frame(-248,-54,496,108,21,grad(-54,54,'#533361','#171531'),gold)
  txt('혼등을 밟아 사슬 끊기',0,-29,24,light,null)
  txt((mobile?'터치로 이동':'1 · 2 키로 이동')+'   '+n+'/2    '+(Math.ceil(q.t*10)/10).toFixed(1)+'초',0,3,20,q.t<1.2?'#ff9e91':cyan,null)
  box(-137,27,274,8,4,ink)
  box(-137,27,max(.1,274*q.t/q.s),8,4,q.t<1.2?'#ff9369':gold)
  for(const [i,a] of q.lamps.entries()){
   const u=i?194:-194,co=a.lit?cyan:G.march?.lamp===i?light:gold
   box(u-41,-41,82,82,17,'#2a2041',co,3)
   Duskfolk.lamp(u,-9,1.03,a.lit,true)
   txt(a.lit?'완료':i?'오른쪽':'왼쪽',u,25,18,co,null)
  }
 })
 const z=cam.zoom*(1+pulse*.034)
 for(const [i,a] of q.lamps.entries()){
  if(a.lit)continue
  const act=()=>goLamp(i,q)
  add(x+((i?194:-194)-51)*s,y-53*s,102*s,106*s,act,'wayLamp'+i)
  const lx=x+(a.x-cam.x)*z,ly=B/2+(a.y-cam.y)*z,r=max(51,60*z)
  add(lx-r,ly-140*z,2*r,140*z+25,act,'lamp'+i)
 }
}
function chainNotice(){
 const r=G.duskResult
 if(!r||r.until<=G.time)return false
 const y=portrait?min(B*.32,321):159,col=r.win?cyan:'#ffab89'
 frame(W/2-217,y-28,434,56,17,'#201a3bee',col)
 txt(r.win?'사슬 해방!  족장 영입 시 밤의 행진 획득':'혼등 폭발!  붉은 원을 피해요',W/2,y,21,col,null)
 return true
}
function nightFlash(f,t){
 if(f.kind==='duskCut'){
  withAt(0,0,f.r/128,f.dir,()=>{
   p('M-17 3 Q56 -24 149 -5 Q68 -10 -17 3',f.co,ink,2)
   p('M-12 0 L147 -6 43 0Z',light)
   star(135*t,-7,24)
  })
  return
 }
 let r=f.r*(.47+.55*t)
 glow(0,0,r,f.co+'bd')
 for(let i=0;i<8;i++)withAt(0,0,1,i*PI/4,()=>{
  p('M0 -'+r+' L-8 -32 0 -14 9 -44Z',f.co+'b3')
  star(0,-r,12)
  withAt(0,-r*.84,1,t*3,()=>el(0,0,12,6,null,light,4))
 })
 star(0,0,(1-t)*75)
}
// The spectral mounts use alternating leg pairs. Their orientation is always
// upright, including when the line advances north or south.
function nightCavalry(b){
 const dx=cos(b.dir),dy=sin(b.dir),t=quiet?0:(b.d+164)/36
 const face=dx>=0?1:-1
 c.save();c.globalAlpha=clamp(min((164+b.d)/55,(630-b.d)/84),.1,1)
 for(let j=-1;j<=1;j++){
  const side=j*100*face
  let x=b.x+dx*b.d-dy*side,y=b.y+dy*b.d+dx*side
  withAt(x,y-20,1,b.dir,()=>{
   p('M12 -33 Q-105 -35 -168 -1 L21 33Z','#459cff8e')
   p('M0 13 L-145 9 -24 4 M-6 -17 L-161 -21 -4 -27Z','#a5fff8d9')
  })
  const a=t+j*1.75
  withAt(x,y,face,0,()=>{
   el(0,0,45,11,'#25215588')
   glow(0,-35,89,'#4286ffe5')
   for(let k of [-1,1])for(let d of [-1,1]){
    withAt(20*k,-25+sin(a*2)*3,1,.52*sin(a+k*1.4+d*1.4),()=>{
     p('M-7 0 L-6 14 3 25 12 25 6 16 5 0Z',d<0?'#5056af':'#8fe6ff',ink,2.6)
    })
   }
   withAt(0,-6+sin(2*a)*4,1,0,()=>{
    p('M-18 -34 Q-53 -45 -68 -12 L-49 -19 -62 -5 -35 -14Z',cyan,ink,2.2)
    p('M-33 -13 Q-51 -43 -13 -41 L10 -38 25 -67 42 -64 54 -40 40 -34 31 -43 26 -14Z','#77c7fc',ink,3.3)
    p('M12 -39 L4 -51 20 -70 19 -80 35 -66 20 -58Z',cyan,ink,2.6)
    p('M26 -66 L41 -70 52 -59 39 -49 27 -52Z','#34386d',gold,2.4)
    p('M34 -62 L44 -59 37 -56Z',light)
    p('M-23 -42 L6 -43 2 -20 -15 -25Z','#574aa4',gold,2)
    withAt(-7,-35,.75,0,()=>minion(28,true,false,2,0,.86))
    star(46,-62,10)
   })
  },1)
 }
 c.restore()
}
