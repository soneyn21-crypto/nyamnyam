// 관절 요리몬. 합격한 그림을 머리·턱·팔·다리·날개·꼬리로 나눈 부품판을 뼈대로 조립한다.
// 부품은 부모의 자세를 물려받고, 발은 땅에 붙어 있으며, 늦게 따라오는 부위가 무게를 만든다.
// 새로 그린 동작 그림으로 싸우는 요리몬. 옛 그림을 조각낸 부품판은 쓰지 않는다(actors.js, sovereign.js 도 이 목록을 본다)
globalThis.flat53=new Set([60,72,75,77,81,112])
for(const n of flat53)if(globalThis.puppetData)delete puppetData[n]
globalThis.puppet=(()=>{
 const D=Math.PI/180,{sin,cos,atan2,hypot,max,min}=Math,bank={},data=globalThis.puppetData||{}
 // 종마다 다른 버릇: 빠르기, 숨, 뒤로 당김, 앞으로 내지름, 앞으로 숙임, 뛰어오름, 앞발 들기
 const base={tempo:2.4,breath:7,back:26,lunge:46,tilt:4,hop:0,step:62,head:9,wing:17,arm:30,nod:3.2,tail:1}
 const ways={
  101:{tempo:1.9,breath:8,lunge:34,step:78,tilt:3},102:{tempo:2.3,step:70,head:12,lunge:52},
  103:{tempo:3.5,breath:12,hop:46,wing:24,lunge:58,tilt:7,step:30},104:{tempo:2.1,breath:9,lunge:30,arm:19,head:6,tilt:2,nod:5},
  105:{tempo:1.7,breath:6,lunge:40,step:58,head:13,tilt:3},106:{tempo:1.75,breath:6,lunge:32,step:64,head:11,tilt:3},
  107:{tempo:3.1,breath:8,lunge:50,arm:34,tilt:6,step:18,nod:4},108:{tempo:2.05,breath:9,lunge:44,arm:44,tilt:6,step:24},
  109:{tempo:2.3,breath:9,lunge:48,step:50,head:11,wing:20,tilt:4},110:{tempo:2.5,breath:9,lunge:42,step:96,tilt:5},
  111:{tempo:2.2,breath:7,back:10,lunge:16,head:13,tilt:1.5,nod:6},112:{tempo:2.35,breath:8,lunge:48,arm:38,tilt:6,step:20},
  57:{tempo:2.2,wing:15},58:{tempo:2.1,arm:22},59:{tempo:2.6},60:{tempo:2.3},
  76:{tempo:2.2,breath:5},77:{tempo:2.3,breath:6},80:{tempo:2.5,breath:10},81:{tempo:2.1,breath:6},82:{tempo:3,breath:8,wing:21},83:{tempo:2,breath:6},
  84:{tempo:2.2,breath:6},85:{tempo:2.6,breath:7},87:{tempo:1.9,breath:5},88:{tempo:2,breath:6},89:{tempo:2.1,breath:6,nod:5},
  93:{tempo:2.2,breath:7,lunge:40,arm:24,step:40,head:9},94:{tempo:2.1,breath:8,lunge:40,step:84,head:11,wing:19},95:{tempo:2.9,breath:9,lunge:54,step:60,arm:22,wing:20,hop:18},
  96:{tempo:2.1,breath:7,lunge:30,step:56,head:9,nod:4},97:{tempo:2.7,breath:4,back:40,lunge:78,arm:11,head:9,tilt:3},98:{tempo:2,breath:8,lunge:44,step:80,head:12},
  99:{tempo:2.9,breath:8,back:34,lunge:64,step:52,arm:38,head:12,tilt:6},
  113:{tempo:2.2,breath:7,back:36,lunge:60,step:64,head:15,tilt:5},114:{tempo:2.7,breath:9,lunge:50,step:60,wing:15,head:11,tilt:5,tail:.38},
  120:{tempo:1.9,breath:6,lunge:34,step:40,head:8,tilt:3},121:{tempo:2.4,breath:8,lunge:26,step:20,head:10,tilt:4,tail:.3}
 }
 // 공격 그림이 따로 그려져 있는 종은 공격할 때 그 그림을 쓴다. 숫자는 쉬는 자세와 크기를 맞추는 값.
 const strip={57: [1.3, -150.0, -265.0], 58: [1.134, -68.0, -108.0], 59: [1.149, -75.0, -292.0], 60: [0.989, 6.0, -149.0]}
 const has=n=>!!data[n],full=n=>has(n)&&(n>=93||n<=60)
 // 스킨: 같은 부위와 축에 그림만 갈아 끼운다
 const own={}
 function dress(n,on){
  own[n]=own[n]||data[n];data[n]=on&&data[n+'s']||own[n]
  delete bank[n];delete frames[n];small.delete(n)
  if(on){const im=new Image();im.decoding='async';im.src='art/v53/rig'+n+'s.webp?v=g2';bank[n]=im}
 }
 function tex(n){if(!bank[n]){const im=new Image();im.decoding='async';im.src='art/v53/rig'+n+'.webp?v=g2';bank[n]=im}return bank[n]}
 // 전투 중에는 새 메모리를 잡지 않는다. 종마다 관절 행렬을 한 번 만들어 두고 계속 고쳐 쓴다.
 const frames={},R=[0,0,0,1,1]
 // (x,y)를 축으로 돌리고 늘린 뒤 옮긴다. 부모 P가 있으면 그 자세를 물려받는다.
 function turn(o,P,x,y,deg,dx,dy,sx,sy){
  const s=sin(deg*D),c=cos(deg*D),a=c*sx,b=s*sx,e=-s*sy,d=c*sy,p=x+dx-a*x-e*y,q=y+dy-b*x-d*y
  if(!P){o[0]=a;o[1]=b;o[2]=e;o[3]=d;o[4]=p;o[5]=q;return}
  o[0]=P[0]*a+P[2]*b;o[1]=P[1]*a+P[3]*b;o[2]=P[0]*e+P[2]*d;o[3]=P[1]*e+P[3]*d;o[4]=P[0]*p+P[2]*q+P[4];o[5]=P[1]*p+P[3]*q+P[5]
 }
 // 엉덩이는 몸을 따라가고 발은 땅에 둔다. 길이가 바뀐 만큼만 다리가 접히거나 펴진다.
 function plant(o,P,hx,hy,fx,fy,tx,ty){
  const X=P[0]*hx+P[2]*hy+P[4],Y=P[1]*hx+P[3]*hy+P[5],ox=fx-hx,oy=fy-hy,nx=tx-X,ny=ty-Y,L=hypot(ox,oy)||1,q=hypot(nx,ny)/L-1
  const a=atan2(ny,nx)-atan2(oy,ox),s=sin(a),c=cos(a),ux=ox/L,uy=oy/L,A=1+q*ux*ux,B=q*ux*uy,C=1+q*uy*uy
  o[0]=c*A-s*B;o[1]=s*A+c*B;o[2]=c*B-s*C;o[3]=s*B+c*C;o[4]=X-o[0]*hx-o[2]*hy;o[5]=Y-o[1]*hx-o[3]*hy
 }
 const set=(r,x=0,y=0,sx=1,sy=1)=>{R[0]=r;R[1]=x;R[2]=y;R[3]=sx;R[4]=sy}
 // 부위마다 돌고 옮기는 양. w=그 종의 버릇, f=지금 자세, T=흐른 박자
 function role(n,k,w,f,T){
  const {t,draw,hit,load,shout,trail,reach,echo}=f,wave=sin
  switch(k){
   case 'head':return set(w.nod*wave(T-.75)-w.head*draw+w.head*1.2*hit-5*shout+2.5*load+2.4*echo,7*hit-5*draw,-3*wave(T-.9))
   case 'headB':return set(4.6*sin(T*.92+1.9)-8*draw+15*reach+3*echo,16*reach-6*draw,-4*sin(T*.92+1))
   case 'headC':return set(4.9*sin(T*1.06+3.4)-7*draw+14*trail+3*echo,14*trail,-4*sin(T*1.06+2.6))
   case 'jaw':return set(-(n===109?9:12)*(1-min(1,.52+.16*wave(T-1.4)+.5*draw+.6*hit+.7*shout)))
   case 'arm':return set(2.8*wave(T-1.05)+w.arm*draw-w.arm*.72*hit-7*load+3*echo)
   case 'armA':return set(3.6*wave(T-.9)+w.arm*draw-w.arm*1.05*hit+3*echo,8*hit)
   case 'armB':return set(3*wave(T-1.9)+w.arm*.62*draw-w.arm*.8*reach+3*echo,6*reach)
   case 'armC':return set(-3*wave(T-2.4)-w.arm*.62*draw+w.arm*.62*reach-3*echo,10*reach)
   case 'armD':return set(-3.6*wave(T-1.3)-w.arm*.8*draw+w.arm*.78*hit-3*echo,12*hit)
   case 'wing':return set(w.wing*(.42*wave(T-.6)+.95*draw-.85*hit+.45*shout)+3*echo,0,0,1-.07*wave(T)-.1*hit)
   case 'wingF':return set(-w.wing*(.4*wave(T-.75)+.85*draw-.75*hit+.45*shout)-3*echo,0,0,1-.07*wave(T-.15)-.1*hit)
   case 'tail':return set(w.tail*(5.2*wave(T-1.7)+7*draw-11*trail+5*echo))
   case 'fin':return set(w.tail*(8*wave(T-2.7)+9*draw-15*trail+7*echo))
   case 'hang':return set(4.2*wave(T-2.1)+7*draw-13*trail+8*echo)
   case 'saw':return set(t*150+(f.action>0?1080*f.action**2:0))
   case 'wheel':return set(1.4*wave(T-1.3)-3*draw+5*hit,0,1.6*wave(T-.4))
   case 'lure':return set(6.5*wave(T-2.2)+9*draw-14*trail+8*echo)
   default:return set(1.3*wave(T-1)-3.5*draw+4*trail,0,-3.4*wave(T-1.15)-5*draw+4*trail)
  }
 }
 // 한 번만 하는 준비: 부모가 먼저 오는 순서, 발의 종류, 자주 찾는 부위
 function ready(n){
  if(frames[n])return frames[n]
  const parts=data[n],root=parts.findIndex(p=>p[1]==='body'),order=[],seen=new Set([root]),up=p=>p[2]<0?root:p[2],by=k=>parts.findIndex(p=>p[1]===k)
  const visit=i=>{if(seen.has(i))return;visit(up(parts[i]));seen.add(i);order.push(i)};parts.forEach((p,i)=>visit(i))
  const heads=[];parts.forEach((p,i)=>{if(p[1]==='headB'||p[1]==='headC')heads.push(i)})
  return frames[n]={root,order,up:parts.map(up),out:parts.map(()=>[1,0,0,1,0,0]),w:{...base,...ways[n]},foot:parts.map(p=>p[1]!=='leg'?0:/^(fore|leg)$/.test(p[0])?1:p[0]==='ffore'?2:3),
   head:by('head')<0?root:by('head'),jaw:by('jaw'),heads,strike:n===97?by('saw'):n===99?by('armC'):n>100?max(by('arm'),by('armA')):-1}
 }
 // 돌려주는 행렬은 다음 호출에서 다시 쓰인다
 function joints(n,f){
  const F=ready(n),{w,out,root}=F,{t,draw,hit,load,shout,trail,echo}=f,T=t*w.tempo,parts=data[n],b=parts[root]
  const swell=1+.011*sin(T)+.014*shout-.03*load,rise=w.breath*sin(T)-22*load+12*shout+w.hop*(draw*1.1-.35*hit)
  turn(out[root],null,b[3],b[4],.7*sin(T-.5)-w.tilt*draw+w.tilt*1.15*hit+.9*echo,w.lunge*hit-w.back*draw-10*trail,-rise,1+(1-swell)*.55,swell)
  for(let k=0;k<F.order.length;k++){
   const i=F.order[k],p=parts[i],P=out[F.up[i]],foot=F.foot[i]
   if(foot){
    // 앞발은 치켜들었다가 내리찍고, 나머지 발은 버틴다
    const lift=foot===1?draw:foot===2?.55*trail*(1-hit):0,go=foot===1?w.lunge*.9*hit+14*draw:foot===2?w.lunge*.5*hit:0
    plant(out[i],P,p[3],p[4],p[5],p[6],p[5]+go,p[6]-min(w.step,.3*hypot(p[5]-p[3],p[6]-p[4]))*lift)
   }else{
    role(n,p[1],w,f,T)
    turn(out[i],P,p[3],p[4],p[0]==='farm'&&p[1]==='arm'?-R[0]*.45:R[0],R[1],R[2],R[3],R[4])
   }
  }
  return out
 }
 const still={t:0,draw:0,hit:0,load:0,shout:0,trail:0,reach:0,echo:0}
 // 전장에서는 화면에 보이는 크기로 한 번만 떠 둔 부품을 쓴다. 큰 원본을 매번 줄이지 않아 가볍고, 가장자리도 매끈하다.
 const small=new Map(),BOARD=.34
 function pieces(n){
  let list=small.get(n);if(list)return list
  const im=tex(n);if(!im.complete||!im.naturalWidth)return null
  list=data[n].map(p=>{
   const w=max(1,Math.ceil(p[9]*BOARD)),h=max(1,Math.ceil(p[10]*BOARD)),o=typeof OffscreenCanvas!=='undefined'&&OffscreenCanvas.prototype.transferToImageBitmap?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h})
   const c=o.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(im,p[11],p[12],p[13],p[14],0,0,w,h)
   return o.transferToImageBitmap?o.transferToImageBitmap():o
  })
  small.set(n,list);return list
 }
 // 오른쪽을 보는 원화 그대로 1000칸 자리에 조립한다
 function assemble(c,n,pose,big){
  const im=tex(n),parts=data[n],list=big?null:pieces(n)
  for(let i=0;i<parts.length;i++){
   const p=parts[i]
   const m=pose[i]
   c.save();c.transform(m[0],m[1],m[2],m[3],m[4],m[5])
   if(list)c.drawImage(c.boardParts?battleScene.part(list[i],0,0,list[i].width,list[i].height):list[i],p[7],p[8],p[9],p[10])
   else c.drawImage(im,p[11],p[12],p[13],p[14],p[7],p[8],p[9],p[10])
   c.restore()
  }
 }
 // 쉬는 동작만 맡는 종(76~89번): 정해진 크기의 네모 안에 그린다
 function idle(c,n,t,size){
  if(!tex(n).complete||!tex(n).naturalWidth)return false
  c.save();c.scale(size/1000,size/1000);still.t=t;assemble(c,n,joints(n,still));c.restore();return true
 }
 function paint(c,n,f){
  const parts=data[n],pose=joints(n,f),s=strip[n],a=f.action
  const key=!s||!(a>=.1)?0:a<.22?1:a<.34?2:a<.46?3:a<.59?4:a<.71?5:a<.84?6:a<.94?7:0
  c.save();c.translate(1000,0);c.scale(-1,1)
  const film=key?regalia.tex('0'+n+'-m3'):null
  if(film?.naturalWidth){const h=film.naturalHeight;c.drawImage(film,key*h,0,h,h,s[1],s[2],1000*s[0],1000*s[0])}
  else assemble(c,n,pose,f.intro)
  c.restore()
  const F=ready(n),mark=(i,x,y)=>{const m=pose[i];return {x:1000-(m[0]*x+m[2]*y+m[4]),y:m[1]*x+m[3]*y+m[5],a:0}}
  const h=F.head,j=F.jaw,J=j<0?parts[h]:parts[j],mouth=mark(h,J[7]+J[9]*.8,J[8]+J[10]*(j<0?.6:.25)),out={mouth,tip:{...mouth}},w=F.strike
  if(w>=0){const p=parts[w];out.tip=n===97?mark(w,p[3],p[4]):mark(w,p[5]||p[7]+p[9]*(n===99?.85:.2),p[6]||p[8]+p[10]*.6)}
  if(n===96){for(let k=0;k<F.heads.length;k++){const p=parts[F.heads[k]];out['head'+k]=mark(F.heads[k],p[7]+p[9]*.95,p[8]+p[10]*.55)}
   out.head8={...mouth};out.upper={...out.head3};out.lower={...out.head6}}
  return out
 }
 return {has,full,tex,dress,paint,idle,joints,data}
})()
