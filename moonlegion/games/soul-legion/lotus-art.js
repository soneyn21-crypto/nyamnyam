// Canal edges and bridges share their coordinates with canal(). The tile
// paints just the static scenery. Ripples, warning and crest are live.
function drawCanal(X,Y){
 const a=camps[0]
 if(abs(a.x-X-256)>670||abs(a.y-Y-256)>370)return
 withAt(a.x,a.y,1,0,()=>{
  box(-367,-67,734,134,27,'#317b71','#d6ce84',7)
  box(-358,-58,716,116,19,grad(-58,58,'#216896','#269ebb','#3ccfca'),'#7eeae2',4)
  const roll=rng(433)
  for(let i=0;i<57;i++){
   let x=roll()*657-328,y=roll()*96-48
   el(x,y,6+roll()*19,1.6,'#b7ffff80')
   if(i%8===0)el(x,y+7,13,1,'#e9fff9a0')
  }
  for(let j=-8;j<=8;j++){
   const k=j*41
   for(const s of [-1,1]){
    el(k,61*s+2,24,11,'#125459')
    el(k,61*s,24,9,j%3?'#609688':'#73a698')
    el(k-2,61*s-4,16,3,'#a3d8ab')
   }
  }
  for(let s of [-1,1]){
   withAt(s*channelOffset,0,1,0,()=>{
    box(-63,-79,126,158,7,'#6e4142',ink,3)
    for(let i=-4;i<=4;i++){
     box(-59,17*i-7,118,16,3,i%2?'#cf7747':'#e29550','#84463a',2)
     box(-47,17*i-4,56+18*cos(i),2,1,'#ffc678')
    }
    for(let dir of [-1,1]){
     box(dir*57-4,-90,8,168,4,'#cb473a',ink,2)
     for(let j=-1;j<=1;j++){
      box(dir*57-8,j*76-14,16,26,5,'#ac3941',ink,2)
      dot(dir*57,j*76-14,9,gold,ink,2)
      star(dir*57-1,j*76-16,6)
     }
    }
   })
   for(let j=0;j<6;j++){
    let x=s*[30,79,62,258,308,326][j],y=[-40,31,16,41,-33,3][j]
    Lotusfolk.pad(x,y,j===1?.56:.82)
    if(j===0||j===2||j===4)Lotusfolk.lotus(x,y-4,.69)
   }
  }
 })
}
function lotusBridge(a){
 const r=quiet?0:clock
 c.save()
 c.globalAlpha*=clamp((a.until-G.time)*4,.04,.85)
 withAt(a.x,a.y,1,a.dir,()=>{
  box(-160,-90,484,180,6,grad(-90,90,'#36ffc284','#1ee4f03b','#2bffc1a6'),'#b6ffe7',3)
  for(let side of [-1,1])for(let j=0;j<7;j++){
   const x=-134+70*j,y=side*(70+5*sin(j+r*3))
   withAt(x,y,1,-a.dir,()=>{
    Lotusfolk.pad(0,0,1)
    if((j+side)%3===0)Lotusfolk.lotus(0,-4,.96,true)
    else star(3,-14,8+3*sin(r*6+j))
   })
  }
  for(let i=0;i<4;i++)withAt(-121+(i*105+r*100)%420,0,1,0,()=>{
   p('M-11 -17 L12 0 -11 17 -1 0Z','#cffffdaa')
  })
 })
 c.restore()
}
function floodBed(q){
 const x=q.x+q.side*channelOffset
 const t=quiet?0:clock
 box(q.x-465,q.y-400,930,800,10,'#10345d66')
 for(const side of [-1,1]){
  const l=side<0?q.x-465:x+channelHalf,r=side<0?x-channelHalf:q.x+465
  box(l,q.y-400,r-l,800,5,'#f6495d2b','#ff9289',4)
  for(let j=0;j<8;j++)withAt((r+l)/2,q.y-349+j*100,1,q.phase===1?0:PI,()=>{
   p('M-44 -20 L0 -4 44 -20 0 10Z','#ffcbc488')
  })
 }
 box(x-channelHalf,q.y-400,channelHalf*2,800,7,'#1cf6a443','#86ffce',5)
 for(let j=-6;j<=6;j++){
  const y=q.y+60*j
  for(const i of [-1,1]){
   const px=x+i*channelHalf
   Lotusfolk.pad(px,y,.87)
   if(j%2===0)Lotusfolk.lotus(px,y-4+sin(t*4+j)*3,.86)
  }
 }
}
function waveCrest(x,y,s){
 withAt(x,y,s,0,()=>{
  p('M-28 11 Q-20 -22 -3 -22 Q15 -25 15 -9 Q9 -15 5 -9 Q2 -2 26 9 Q7 17 -28 11Z','#318fff','#f8ffff',3)
  p('M-23 9 Q-16 -15 1 -17 Q-13 -9 3 5 L22 9Z','#3fe6ef')
  p('M-17 -11 Q-2 -30 11 -16 Q4 -17 4 -9 Q-3 -14 -9 -6Z',light)
  dot(20,-5,3,light)
 })
}
function surgingWater(q){
 const z=quiet?0:clock,dir=q.phase===1?1:-1
 const safe=q.x+q.side*channelOffset
 const edge=q.y+dir*q.edge
 for(const side of [-1,1]){
  const l=side<0?q.x-465:safe+channelHalf,r=side<0?safe-channelHalf:q.x+465
  withAt(l,edge,1,0,()=>{
   const w=r-l
   box(0,-129,w,144,5,grad(-129,15,'#0a5be000','#1678e889','#43e3ffec'),'#437ee744',1)
   currentRibbon(w,z)
  },dir)
 }
 for(const side of [-1,1]){
  const x=safe+side*channelHalf
  box(x-3,q.y-400,6,800,3,'#adffdaad')
  star(x,edge,21+5*sin(z*8))
 }
 if(q.t>0)for(const side of [-1,1]){
  const x=q.x+side*channelOffset,y=q.y-156
  const ok=side===q.side,ordered=q.order===side
  glow(x,y,77,ok?'#64ffdead':'#f64476a6')
  dot(x,y,41,ok?'#154d54':'#652447',ordered?gold:ok?'#91ffdd':'#ff919c',ordered?6:3)
  if(ok){
   Lotusfolk.pad(x,y+11,1.06);Lotusfolk.lotus(x,y+4,1.1)
  }else waveCrest(x,y,1.04)
  box(x-48,y+31,96,34,11,ink,ordered?gold:ok?cyan:'#f69a91',2)
  txt(ordered?'진군 중':ok?'연잎 길':'해일',x,y+48,21,ok?cyan:'#ffb69b',null)
 }
}
function tideHud(featured){
 const q=G.tide,x=W/2,y=portrait?(featured?201:B<1180?273:300):99
 const s=portrait?(featured?.68:B<1180?.85:1):1
 const sign=q.order===0?light:q.order===q.side?cyan:'#ffac9c'
 const ready=q.t>0
 withAt(x,y,s,0,()=>{
  frame(-248,-54,496,108,21,grad(-54,54,'#1e5168','#16203d'),cyan)
  const title=!ready?(q.hero?'기사 통과':q.passed[0]?'기사 피격':'해일 접근 중'):!q.order?'연잎을 눌러 대피':q.order===q.side?'연잎 길로 진군 중':'위험! 반대쪽으로'
  txt(title,0,-27,23,sign,null)
  const line=ready?'전열 '+q.need+'명 구출  ·  '+(Math.ceil(q.t*10)/10).toFixed(1)+'초':'통과 '+q.saved+'명  ·  목표 '+q.need+'명'
  txt(line,0,4,19,light,null)
  box(-132,26,264,9,4,ink)
  box(-132,26,max(.1,264*(ready?q.t/q.wait:(q.edge+400)/800)),9,4,ready?gold:cyan)
  for(const side of [-1,1]){
   const u=194*side,ok=side===q.side,chosen=side===q.order
   box(u-41,-41,82,82,17,ok?'#15524c':'#482949',chosen?gold:ok?cyan:'#dd8292',chosen?5:2)
   if(ok){Lotusfolk.pad(u,0,.94);Lotusfolk.lotus(u,-5,.92)}
   else waveCrest(u,-9,.96)
   txt((mobile?'':side<0?'1 ':'2 ')+(side<0?'왼쪽':'오른쪽'),u,25,17,light,null)
  }
 })
 const z=cam.zoom*(1+pulse*.034)
 for(const side of [-1,1]){
  const act=()=>floodOrder(side,q)
  add(x+(side*194-51)*s,y-53*s,102*s,106*s,act,'tide'+side)
  if(ready){
   const px=x+(q.x+side*channelOffset-cam.x)*z,py=B/2+(q.y-156-cam.y)*z
   add(px-47,py-43,94,96,act,'ford'+side)
  }
 }
}
function tideNotice(){
 const r=G.tideResult
 if(!r||r.until<=G.time)return false
 const y=portrait?min(B*.32,321):159,col=r.win?cyan:'#ffb991'
 const title=r.win?'연잎 길 개방!':!r.hero?'기사 통과 실패':'전열 구출 실패'
 frame(W/2-220,y-28,440,56,17,'#201a3bee',col)
 txt(title+'   ·   '+r.saved+'명 통과  /  목표 '+r.need+'명',W/2,y,21,col,null)
 return true
}
// The column connects the raised shell to its unchanged hit circle.
function floodLift(q){
 return (quiet?115:122+sin(clock*4)*6)*min(1,(q.wait-q.t)*3.8,(400-q.edge)/146)
}
function floodThrone(q){
 const height=floodLift(q),t=quiet?0:clock
 glow(0,-height*.7,134,'#36ceffb3')
 el(0,0,85,25,'#156da9bd',cyan,4)
 box(-56,-height,112,height+1,1,grad(-height-1,0,'#cfffee','#2abdd0','#288ded5e'))
 for(let j=0;j<5;j++){
  const y=-height*((t*.86+j/5)%1)
  el(sin(t*4+j)*5,y,64+8*cos(t*6+j),13,null,j%2?'#c8ffeac4':'#2ce6ffce',4)
 }
 for(let j=0;j<7;j++)star(79*cos(t*3+j),-height*(j/7),8+5*sin(t*4+j))
 withAt(0,-height,1,0,()=>{
  el(0,0,112,24,'#23788a',ink,4)
  Lotusfolk.pad(0,-2,3.25)
  for(const i of [-1,1])Lotusfolk.lotus(88*i,-6,1.37)
 })
 c.translate(0,-height)
}
function currentRibbon(w,t){
 // Vary both the wavelength and the foam. The collision edge stays at y=0.
 const n=Math.ceil(w/12)
 function ripple(x){return sin(x*.046+t*3)*6+cos(x*.092-t*5)*4}
 for(const [dy,hue] of [[9,'#c4fff9'],[3,'#40c7f3'],[-6,'#307dda'],[-19,'#136ed8']]){
  const path=new Path2D()
  path.moveTo(0,-67)
  for(let i=0;i<=n;i++)path.lineTo(w*i/n,dy+ripple(w*i/n))
  path.lineTo(w,-67);path.closePath()
  paint(path,grad(-67,dy,hue+'00',hue))
 }
 const count=max(1,round(w/101))
 for(let i=0;i<count;i++){
  const x=w*(.5+i)/count,phase=t*4+2.6*i,y=ripple(x),r=w/count/108
  withAt(x,y+3,r,0,()=>{
   p('M-55 -5 Q-27 -10 -20 -35 Q-14 -61 12 -54 Q34 -48 23 -22 Q6 -26 18 -13 L57 -2 Q26 6 -4 0 Q-31 5 -55 -5Z','#1fbadd')
   p('M-56 -3 Q-29 -10 -16 -35 Q0 -62 21 -44 Q31 -33 20 -21 Q19 -34 7 -29 Q1 -17 21 -9 Q-3 -11 -3 -29 Q-16 -16 -30 -9Z','#66f0ec')
   p('M-26 -22 Q-15 -56 5 -57 Q31 -58 30 -34 Q29 -18 15 -21 Q7 -24 14 -30 Q23 -24 21 -36 Q18 -46 6 -42 L-3 -37 1 -46 Q-13 -42 -26 -22Z','#e6fff7')
   for(let j=0;j<4;j++){
    const h=(phase*.25+j*.33)%1
    dot(-33+j*21+6*sin(phase+j),-11-abs(sin(PI*h))*(j%2?57:30),3+cos(j*3+phase),light)
   }
   star(5,-65,8+3*sin(phase),cyan)
  },1+.16*cos(phase))
 }
}
function pathGlow(a){
 const t=quiet?0:clock
 c.save();c.globalAlpha*=clamp((a.until-G.time)*3,0,.9)
 withAt(a.x,a.y,1,a.dir,()=>{
  for(const s of [-1,1]){
   box(-160,s*90-2,484,4,2,'#7fffd8')
   for(let j=0;j<6;j++){
    const x=-131+j*82
    withAt(x,s*90,1,-a.dir,()=>{
     if(j%2===0)Lotusfolk.lotus(0,0,.9,true)
     else star(0,0,12+sin(t*5+j)*4)
    })
   }
  }
 })
 c.restore()
}
function pathHud(){
 const a=G.footpath
 const x=mobile?W-380:W/2+290,y=mobile?B-98:B-166
 withAt(x,y,1,0,()=>{
  box(-58,-33,116,66,17,'#15304aed',cyan,2.6)
  txt('연잎 길',0,-15,18,light,null)
  txt(a.n+'명 가속',0,7,19,cyan,null)
  box(-40,22,max(.1,80*(a.until-G.time)/2.6),4,2,cyan)
 })
}
