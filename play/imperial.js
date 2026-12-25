// Third forms. World positions and sockets are in the 200 x 200 painting frame.
// Each joint has a pivot, rest swing, phase lag, preparation, follow-through and contour.
globalThis.imperial=(()=>{
 const {cos,sin,PI,exp,min,max,hypot}=Math, rad=PI/180, tau=PI*2
 const clamp=x=>max(0,min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
 // title, dish, stage, colour, effect, contact, tempo, lift, advance, source and strike points
 const data={
 71:['철벽의 석장','무스비','realm0','#8effbc','quake','바위 주먹',2.38,2,9,[121,79],[182,83],[175,104]],
 72:['홍련 침봉','미고랭','realm1','#ff7521','sting','유성 독침',5.8,7,17,[165,91],[161,130],[193,116]],
 73:['황금 샘의 수호자','치즈 퐁듀','realm1','#ffc52e','melt','황금 범람',3.21,3,5,[112,76],[165,75],[194,108]],
 74:['도산의 투왕','규카츠','realm0','#ff7349','cleave','가위 참격',2.76,2.4,13,[137,82],[110,162],[184,147]],
 75:['홍포 제독','칠리 크랩','sea100','#ff4526','cannon','쌍열 작렬포',3.07,2.1,6,[114,97],[176,104],[193,105]],
 76:['파도 포식자','해물 빠에야','sea100','#22dfee','breaker','해일 분쇄',2.16,3.6,6,[159,98],[162,94],[160,64]],
 77:['백파의 검호','초밥 모둠','sea100','#80deff','cross','쌍검 십자섬',2.85,2.1,11,[133,90],[177,93],[170,134]],
 78:['천겹의 성기사','라자냐','realm1','#ffbd48','bastion','성벽 강타',2.1,1.7,10,[140,90],[70,119],[154,113]],
 79:['철권 대공','트리플 버거 타워','realm0','#ff9233','fist','삼단 철권',2.66,3.2,14,[126,69],[159,115],[186,89]],
 80:['심연의 주술사','오징어 타코야키','sea100','#ce6aff','void','먹물 심연',2.55,6,5,[102,99],[185,105],[185,86]],
 81:['화산갑 장군','시푸드 보일','realm0','#ff5836','pincer','용암 집게',1.96,2,7,[130,111],[101,146],[184,108]],
 82:['적운의 사냥꾼','치킨 바비큐 플래터','realm1','#ff503e','plume','홍익 난무',3.91,5.4,9,[134,77],[174,113],[180,124]],
 83:['용암뿔 거신','스테이크 정식','realm0','#ff7333','horn','산맥 돌파',2.31,2.7,15,[162,99],[152,69],[189,128]],
 84:['해류의 군주','연어 웰링턴','sea100','#34f9ee','fork','삼지창 격류',2.42,2.2,8,[128,82],[173,48],[194,111]],
 85:['자월 시노비','튀김 모둠','realm1','#bc86ff','star','그믐 표창',3.8,2.3,12,[118,95],[164,109],[184,87]],
 86:['황야의 총독','부리또','realm0','#ffba45','shot','일점 관통',2.25,2,4,[103,78],[182,86],[191,97]],
 87:['분화구 파수꾼','돌솥 비빔밥','realm0','#ff5314','lava','용암 세례',2.93,2.7,6,[110,102],[162,92],[162,82]],
 88:['흑철 대장장이','오코노미야키','realm1','#b5a9ff','hammer','쌍철 낙뢰',2.63,2,8,[111,119],[68,70],[173,157]],
 89:['비취 대사','대왕 김밥','realm0','#90ff56','fang','비취 송곳니',2.43,3.1,9,[164,81],[167,85],[192,72]],
 90:['천년의 숲지기','라따뚜이','realm1','#a6ef45','root','가시 숲',1.95,2.2,10,[146,105],[169,80],[179,112]]
 }
 const extra={93:'abyss',94:'rose',95:'sun',96:'nine',97:'wheel',98:'inferno',99:'claws'}
 const units=Object.fromEntries(Object.entries(data).map(([n,v])=>[n,[...v.slice(0,4),0,v[5]]]))
 const sizes=[457,484,509,512,512,512,469,468,512,512,494,512,495,512,512,496,512,512,512,512]

 function tile(w,h=w){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
 // Each summoned unit owns a loop of 24 joint poses. Only deployed IDs fetch these.
 const loops=new Map()
 function warm(n){
  if(n===98||n===87)warmFire()
  let im=loops.get(n)
  if(!im){
   im=new Image();im.decoding='async';im.src='art/imperial/'+n+'.webp?v=21'
   im.decode().catch(()=>{})
  }
  loops.delete(n);loops.set(n,im)
  if(loops.size>12)loops.delete(loops.keys().next().value)
  return im
 }
 function rest(c,n,source,phase,size){
  if(globalThis.puppet?.has(n)&&!puppet.full(n)&&puppet.idle(c,n,phase/2.3,size))return
  const art=loops.get(n)
  if(!art?.naturalWidth){
   if(source.naturalWidth)c.drawImage(source,0,0,size,size)
   return
  }
  const i=Math.floor(((phase/tau%1+1)%1)*24),w=art.naturalWidth/6
  c.drawImage(art,i%6*w,Math.floor(i/6)*w,w,w,0,0,size,size)
 }
 const lum=new Map()
 function shine(c,x,y,r,col,strength,ry=r){
  if(strength<=.01)return
  let src=lum.get(col)
  if(!src){
   src=tile(72);const b=src.getContext('2d'),g=b.createRadialGradient(36,36,0,36,36,36)
   g.addColorStop(0,'#fffbe7');g.addColorStop(.19,col+'ef');g.addColorStop(.47,col+'75');g.addColorStop(1,col+'00')
   b.fillStyle=g;b.fillRect(0,0,72,72);lum.set(col,src)
  }
  c.save();c.globalAlpha*=clamp(strength);c.globalCompositeOperation='lighter';c.drawImage(src,x-r,y-ry,r*2,ry*2);c.restore()
 }
 function leader(c,n,f,im,sheet){
  const d=data[n], [,,,,,,tempo,lift,travel,jaw,hand,end]=d
  const {t,hit,draw,load,shout,trail,action}=f,beat=t*tempo,air=n===72||n===82||n===80
  const y=6+(globalThis.puppet?.has(n)&&!air?0:air?lift:.36*lift)*sin(beat)+load*6-shout*6+(air?-7*draw+6*hit:3*hit)
  const x=travel*(hit-.6*draw-.36*trail)
  const pin=([a,b])=>({x:1000-5*(a+x),y:5*(b+y)})
  c.save();c.translate(1000-5*x,5*y);c.scale(-5,5)
  const key=action<.1?0:action<.22?1:action<.34?2:action<.46?3:action<.59?4:action<.71?5:action<.84?6:action<.94?7:0
  let emitter=hand
  if(f.intro&&f.stage?.naturalWidth===1536){
   const frame=key?8+key:Math.floor((beat/tau%1+1)%1*9)
   c.drawImage(f.stage,frame%4*384,(frame>>2)*384,384,384,0,0,200,200)
   const reach=key===4?.50:key===5?.33:0
   emitter=[hand[0]+reach*(end[0]-hand[0]),hand[1]+reach*(end[1]-hand[1])]
  }else if(f.intro&&im.naturalWidth){
   c.drawImage(im,0,0,200,200)
  }else if(key&&sheet.naturalWidth){
   const w=sheet.naturalHeight
   c.drawImage(sheet,w*key,0,w,w,0,0,200,200)
   const k=key===4?1:key===5?.78:key===3?.34:key===6?.36:0
   emitter=[hand[0]+k*(end[0]-hand[0]),hand[1]+k*(end[1]-hand[1])]
  }else{
   rest(c,n,im,beat,200)
  }
  if(f.lit)shine(c,...emitter,23,d[3],.13+.07*cos(beat)+.6*f.draw+.27*shout)
  c.restore()
  return {mouth:pin(jaw),tip:pin(emitter)}
 }
 // The nine jaws are tracked separately through the painted breath cels.
 const mouths=[[155,128],[120,187],[103,242],[126,290],[461,155],[479,202],[484,257],[473,305],[363,144]]
 const mouthColors=['#87f141','#ffba32','#ff4620','#ff9624','#dc7133','#ffea68','#ace934','#ff8016','#fff5a1']
 function nine(c,f,pin,key){
  const sockets={}
  for(let i=0;i<9;i++){
   const [x,y]=mouths[i],lead=sin(f.t*2.33-.6*i)
   const power=key===4?1:key===3||key===5?.51:0
   const px=x+power*12+lead*3,py=y+power*6+lead*5
   const q=sockets['head'+i]=pin([px*300/512,py*300/512])
   if(f.lit){
    const pulse=clamp(f.draw*1.53-.062*(8-i)+f.shout*.8+f.hit*.6)
    shine(c,q.x,q.y,31+17*pulse,mouthColors[i],pulse)
   }
  }
  return {...sockets,mouth:sockets.head8,tip:sockets.head8,upper:sockets.head3,lower:sockets.head6}
 }
 // Dry ice. A bounded pool of translucent turbulent plumes, sampled in real time.
 // No filters, particles, reads or extra frame callbacks in the board loop.
 let vapor
 function mistTexture(){
  if(vapor)return vapor
  const w=120,h=66
  vapor=tile(w,h);const c=vapor.getContext('2d'),buf=c.createImageData(w,h)
  const grid=new Float32Array(4096)
  let seed=41
  for(let j=0;j<4096;j++){seed=seed*16807%2147483647;grid[j]=seed/2147483647}
  const noise=(x,y)=>{
   const i=(x|0)+64*(y|0),a=smooth(x%1),b=smooth(y%1)
   return (grid[i]*(1-a)+grid[i+1]*a)*(1-b)+(grid[i+64]*(1-a)+grid[i+65]*a)*b
  }
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=i/w,y=j/h,k=4*(i+j*w),u=2.4*x,v=2.6*y
   const p=noise(u+5,v+3),q=noise(u*2+p,v*2-p+3)
   const smoke=clamp(.12+.47*p+.34*q+.31*noise(13*x+1.6*q,12*y+p)+.17*noise(23*x,22*y)-.23)
   const density=smooth(1-((x-.5)*2)**2-((y-.57)*2.33)**2)*smoke
   buf.data[k]=buf.data[k+1]=buf.data[k+2]=255;buf.data[k+3]=255*density
  }
  c.putImageData(buf,0,0);return vapor
 }
 const fogBank=new Map()
 function fog(c,n,t,lite,front,power){
  if(t==null||globalThis.unitMistEnabled===false)return
  const col=regalia.color(n)
  let tex=fogBank.get(col)
  if(!tex){
   tex=tile(120,66);const g=tex.getContext('2d')
   g.drawImage(mistTexture(),0,0);g.globalCompositeOperation='source-in'
   const hue=g.createLinearGradient(0,63,0,3)
   hue.addColorStop(0,'#281537');hue.addColorStop(.28,col);hue.addColorStop(.54,col)
   hue.addColorStop(.78,'#fffaff');hue.addColorStop(1,col)
   g.fillStyle=hue;g.fillRect(0,0,120,66);fogBank.set(col,tex)
  }
  c.save()
  const a=c.globalAlpha*(n<91?.79:1)*(1+power*.12),rate=n===98?.41:n===100?.23:.29
  // Stagger the crest and the floor layer. Fade to zero on both sides of each wrap.
  if(front){
   c.globalAlpha=a*(.56+.09*sin(2*t))
   c.drawImage(tex,-527+44*sin(t*1.6),215,1030,276)
   c.globalAlpha=a*.43
   c.drawImage(mistTexture(),-451+49*cos(1.57*t),254,837,199)
  }else{
   const count=lite?4:8
   for(let j=0;j<count;j++){
    const side=j%2?1:-1,u=(t*rate+Math.floor(j/2)*2/count+(side>0?.29:0))%1
    const x=side*(208+132*u+57*sin(5*u+j*3+t)),h=285+u*469,w=622-116*u+79*sin(j+t)
    c.globalAlpha=a*(lite?.87:.59)*sin(u*PI)**1.42
    c.drawImage(tex,x-w*.5,399-h*.58-u*(n>=91?672:534),w,h)
   }
   c.globalAlpha=a*.79;c.drawImage(tex,-648,39,1296,493)
  }
  c.restore()
 }
 // Directional flame with a sooty edge, red transition and white-hot inner face.
 // Ember filaments move between four separately painted flame fronts.
 const fire={},embers={}
 function warmFire(){
  for(const id of ['flame','impact'])if(!fire[id]){
   const im=fire[id]=new Image();im.decoding='async'
   im.src='art/imperial/'+id+'.webp?v=21'
   im.decode().then(async()=>{
    // Commit the first raster during preparation, before the first line cast.
    const size=id==='impact'?384:512
    const sheet=tile(size);const g=sheet.getContext('2d',{willReadFrequently:true})
    g.imageSmoothingQuality='medium';g.drawImage(im,0,0,size,size)
    embers[id]=sheet
    if(window.createImageBitmap)embers[id]=await createImageBitmap(sheet)
   }).catch(()=>{})
  }
 }
 function paintLight(c,id,t,x,y,w,h){
  const im=globalThis.stdPower?.low&&embers[id]||fire[id]
  if(!im?.width)return
  const scale=im.width/1024
  const looping=id==='flame',frame=looping?(t*11%4+4)%4:3*clamp(t)
  const i=Math.floor(frame),f=smooth(frame-i),base=c.globalAlpha
  const sw=looping?1024:512,sh=looping?256:512
  function layer(k,opacity){
   if(opacity<.01)return
   c.globalAlpha=base*opacity
   c.drawImage(im,looping?0:(k%2)*512*scale,(looping?k*256:(k>>1)*512)*scale,sw*scale,sh*scale,x,y,w,h)
  }
  layer(i,1-f*f);layer((i+1)%4,f);c.globalAlpha=base
 }
 function plume(c,x,y,length,width,t,lite){
  if(length<=0||width<=0)return
  c.save();c.translate(x,y)
  shine(c,length*.31,0,length*.37,'#fa2a04',.61,width*.41)
  paintLight(c,'flame',t,-length*.024,-width*.59,length*1.06,width)
  c.restore()
 }
 function detonate(c,t,lite){
  if(!fire.impact)warmFire()
  const w=(1.35+1.68*(1-exp(-8*t))),fade=1-smooth((t-.55)*2.3)
  c.save();c.globalAlpha*=fade
  shine(c,0,0,w*.58,'#ff2800',.69*fade,w*.25)
  paintLight(c,'impact',t*1.3,-w*.5,.27-w*.84,w,w)
  for(let j=0;j<(lite?5:13);j++){
   const a=PI*(.07+.86*((j*.617)%1)),v=(.74+.5*sin(j*19)**2)*(1-exp(-4*t))
   shine(c,cos(a)*v,.14-sin(a)*v*1.52+t*t,.036,'#ff8925',fade)
  }
  c.restore()
 }
 // Cinder vents, animated at the actual mouth and both palms.
 function furnace(c,f,p){
  const heat=.23+.13*f.breath+.63*f.draw+.51*f.shout
  shine(c,702,626,154,'#ff3807',heat,88)
  const t=f.t
  if(f.draw>.04||f.shout>.05){
   shine(c,p.x,p.y,119,'#ff6100',f.draw+.62*f.shout)
   for(let j=0;j<6;j++){
    const k=(t*1.78+j/6)%1
    shine(c,p.x+145*(1-k),p.y+sin(j*11)*127*(1-k),19,'#ffd444',sin(k*PI)*heat)
   }
  }
 }
 function shard(c,x,y,dx,dy,r,color){
  const k=r/(hypot(dx,dy)||1),a=dy*k,b=-dx*k
  c.fillStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*.23+a,y+dy*.23+b)
  c.lineTo(x+dx,y+dy);c.lineTo(x+dx*.31-a,y+dy*.31-b);c.fill()
 }
 function arc(c,x,y,r,a,span,w,col){
  c.beginPath();c.arc(x,y,r,a,a+span)
  c.quadraticCurveTo(x+cos(a+span*.5)*(r-w)/cos(span*.5),y+sin(a+span*.5)*(r-w)/cos(span*.5),x+r*cos(a),y+r*sin(a))
  c.fillStyle=col;c.fill()
 }
 function bolt(c,x,y,X,Y,col,t,width){
  const dx=X-x,dy=Y-y,k=.135*sin(17*t)
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.51-dy*k,y+dy*.5+dx*k,X,Y)
  c.strokeStyle=col;c.lineWidth=width;c.stroke();c.strokeStyle='#fff8ce';c.lineWidth=width*.3;c.stroke()
 }
 const kind=n=>data[n]?.[4]||extra[n]
 const ice='#eaffff',hot='#fff2aa'
 // All effects use local contact-space units, including the short overlap variant.
 function badge(c,n,t,lite){
  if(t<0||t>=1)return
  const tag=kind(n),col=regalia.color(n),u=1-exp(-7*t),fade=1-smooth((t-.43)/.57)
  const white=n===77||n===84||n===76||n===88?ice:hot
  c.save();c.globalAlpha*=fade
  const base=col,shade=n===98?'#240821':'#34203b'
  switch(tag){
   case 'quake':case 'bastion':case 'fist':case 'pincer':case 'hammer':case 'horn':case 'root':{
    const blades=tag==='pincer'?2:tag==='hammer'?2:tag==='horn'?2:tag==='fist'?3:tag==='root'?7:tag==='bastion'?4:6
    for(let i=0;i<blades;i++){
     const sign=i%2?1:-1,offset=(i-(blades-1)*.5)/blades
     const v=smooth((t-.026*i)*6)
     c.save();c.translate(offset*1.94,.27)
     const a=tag==='pincer'?sign*(1.8-1.19*v):tag==='horn'?sign*.68:tag==='hammer'?sign*.26:offset*.99
     c.rotate(a)
     const h=(.94+.24*cos(i*5))*v,w=blades===2?.19:.12
     if(tag==='hammer'||tag==='fist'){
      c.translate(0,-1.55*(1-v))
      shard(c,0,0,0,-1.47,.14,col);shard(c,0,0,0,-1.2,.05,white)
      c.fillStyle=shade;c.fillRect(-.21,-.29,.42,.24);c.fillStyle=col;c.fillRect(-.22,-.23,.44,.19)
      c.fillStyle=white;c.fillRect(-.18,-.09,.36,.056)
     }else if(tag==='root'||tag==='horn'||tag==='pincer'){
      arc(c,sign*1.15,0,1.21,sign===1?PI:tau-1.13,1.13*v,.44,col)
      arc(c,sign*1.15,0,1.21,sign===1?PI:tau-1.13,1.13*v,.115,white)
     }else{
      shard(c,0,0,0,-h*1.38,w*1.6,shade);shard(c,-w*.58,0,0,-h*1.28,w,col)
      shard(c,-w*.75,0,0,-h*1.15,w*.29,white)

     }
     c.restore()
    }
    if(tag==='hammer')for(let j=0;j<2;j++)bolt(c,j-.5,-1.6,j-.5,.25,base,t,.064)
    break
   }
   case 'cross':case 'cleave':case 'claws':case 'plume':case 'star':case 'wheel':{
    const count=tag==='claws'?3:tag==='plume'?5:tag==='star'?4:tag==='wheel'?6:2
    for(let i=0;i<count;i++){
     const a=tag==='claws'?-.69:tag==='cross'?1.54*i-.77:tag==='cleave'?(i?1:-1)*(.04+1.17*u):tau*i/count+t*3.8
     c.save();c.rotate(a)
     if(tag==='claws')c.translate(0,(i-1)*.27)
     if(tag==='wheel'||tag==='star'||tag==='plume'){
      c.translate(u*.35,0)
      shard(c,-.28,0,1.33*u,-.18,.18,col);shard(c,-.12,0,1.18*u,-.18,.056,white)
      if(tag==='plume')arc(c,0,.63,.76,-1.66,1.44,.18,col)
     }else{
      const k=smooth((t-.044*i)*6)
      arc(c,0,1.72,1.8,-2.42,k*1.7,.34,shade)
      arc(c,0,1.72,1.83,-2.42,k*1.7,.25,col)
      arc(c,0,1.72,1.85,-2.42,k*1.7,.084,white)
     }
     c.restore()
    }
    break
   }
   case 'melt':case 'void':case 'breaker':case 'abyss':case 'rose':{
    const cnt=tag==='rose'?8:tag==='abyss'?5:tag==='breaker'?4:6
    for(let j=0;j<cnt;j++){
     c.save();c.rotate(j*tau/cnt+(tag==='void'?t*4:.52*t))
     if(tag==='rose'){
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.46,-.25,.36,-u,0,-1.14*u);c.bezierCurveTo(-.23,-u,-.28,-.32,0,0);c.fillStyle='#c0154b';c.fill()
      c.strokeStyle='#ffb7bf';c.lineWidth=.05;c.stroke()
     }else{
      const r=(tag==='void'?1.12-.82*t:.86*u)+.14
      arc(c,.11,.01,r,-1.7,1.68,.41,col);arc(c,.11,.01,r,-1.7,1.68,.09,white)
      if(tag==='melt'||tag==='breaker')shine(c,.21,-r,.19,col,1)
      if(tag==='abyss')shard(c,.1,-r,-.4,.32,.08,'#81fff9')
     }
     c.restore()
    }
    if(tag==='void'){c.beginPath();c.arc(0,0,.46*(1-t),0,tau);c.fillStyle='#190932';c.fill()}
    break
   }
   case 'lava':case 'inferno':detonate(c,t,lite);break
   case 'nine':{
    for(let j=0;j<9;j++){
     const a=j*tau/9,r=1.8*(1-smooth((t-j*.018)*3.1))
     current(c,r*cos(a),r*sin(a),0,0,mouthColors[j],t+j,.105)
     shard(c,0,0,cos(a)*u,sin(a)*u,.073,mouthColors[j])
    }
    shine(c,0,0,1,'#ffd036',u);break
   }
   default:{
    const count=tag==='fork'?3:tag==='cannon'?2:tag==='sun'?7:tag==='fang'?2:tag==='shot'?1:5
    c.rotate(tag==='shot'?1.42:tag==='fork'?.52:tag==='sting'?.88:tag==='cannon'?-1.23:0)
    for(let j=0;j<count;j++){
     const v=smooth((t-.026*j)*6),x=(j-(count-1)/2)*.31
     const h=(tag==='sun'||tag==='sting'?1.76:1.31)*(1-v)
     shard(c,x,-h+.27,0,-1.46,.123,col);shard(c,x,-h+.31,0,-1.17,.04,white)
     if(tag==='fork')shard(c,x,-h+.27,0,-.4,.17,white)
     if(tag==='cannon')shine(c,x,-h+.27,.51,col,1)
    }
   }
  }
  c.restore()
 }
 function current(c,x,y,X,Y,color,t,w){
  const dx=X-x,dy=Y-y,b=.24*sin(t*11),a=.15*cos(8*t)
  c.save();c.lineCap='round';c.beginPath();c.moveTo(x,y)
  c.bezierCurveTo(x+.33*dx-b*dy,y+.33*dy+b*dx,X-.32*dx-a*dy,Y-.32*dy+a*dx,X,Y)
  c.lineWidth=w*2.6;c.strokeStyle=color+'55';c.stroke()
  c.lineWidth=w;c.strokeStyle=color;c.stroke()
  c.lineWidth=w*.3;c.strokeStyle='#ffffe6';c.stroke();c.restore()
 }
 function trail(c,n,r,t,key,skill){
  const tag=kind(n),col=regalia.color(n),s=skill?1:.53
  c.save();c.globalAlpha*=1-smooth(t)
  if(n===98){
   plume(c,r*t,-1,r*(1-t),min(78,r*.38)*s,t,globalThis.stdPower?.low)
  }else if(n===96){
   const i=+key.slice(4)||0
   current(c,r*t,0,r,0,mouthColors[i],t*1.3+i*.52,skill?5.7:3.2)
  }else if(['cross','plume','cleave','star','fang','horn'].includes(tag)){
   c.translate(.6*r,0);c.scale(1,.39*s)
   for(let j=0;j<(tag==='cross'?2:1);j++){
    c.scale(1,-1);arc(c,0,-.48*r,.68*r,.84+t,1.42*(1-t),21,col)
    arc(c,0,-.48*r,.69*r,.86+t,1.36*(1-t),7,hot)
   }
  }else{
   const count=tag==='fork'?3:tag==='cannon'||tag==='hammer'?2:1
   for(let j=0;j<count;j++){
    const dy=(j-(count-1)*.5)*11
    bolt(c,r*t,dy,r,0,col,t+.2*j,10*s)
    shard(c,r*.61+t*r*.39,dy,r*.29*(1-t),-dy,6*s,'#fffcd3')
   }
  }
  c.restore()
 }
 // Work in screen-height units. The mouth moves under recoil and camera pan,
 // the scar on the floor must stay planted until the last chip settles.
 function theatre(c,n,p,size,ms,lite,W,atlas){
  const jade=n===96,rose=n===94
  const t=(ms-2040)/1000
  if(t<-.66||t>1.01)return
  const x=W*.19,y=.837,dir=jade?1:-1
  const warm=jade?'#00db99':rose?'#ff2955':'#ff3604',heat=jade?'#eef954':rose?'#ff8a90':'#ffac22'
  const charge=smooth((t+.66)/.54),jet=1-smooth((t-.2)/.19)
  const D=jade?.193:.139,age=t-D
  const fade=1-smooth((age-.21)/.54)
  function plate(impact,x,y,d,opacity,theta=0,h=d){
   if(!atlas?.naturalWidth||opacity<.005||d<=0||h<=0)return
   const s=atlas.naturalWidth/2
   c.save();c.translate(x,y);c.rotate(theta);c.globalAlpha=clamp(opacity)
   c.globalCompositeOperation='screen'
   c.drawImage(atlas,(impact?s:0)+6,(jade?s:0)+8,s-12,s-16,-d/2,impact?(rose?-.845:-.775)*h:-h/2,d,h)
   c.restore()
  }
  c.save()
  const core=p.tip,ox=core.x-.058*size,oy=core.y+.02*size
  if(t<.41){
   if(jade){
    for(let j=0;j<9;j++){
     const q=p['head'+j],a=smooth((t+.62-.038*j)*4.3)*jet
     const m=clamp((t+.5-.034*j)*5)
     const dx=ox-q.x,dy=oy-q.y
     shine(c,q.x,q.y,.064*a,mouthColors[j],a)
     if(a>.01&&m>0){
      c.globalAlpha=.78*a
      current(c,q.x,q.y,q.x+dx*m,q.y+dy*m,mouthColors[j],j+t*1.1,.005*a)
      c.globalAlpha=1
     }
    }
   }
   const power=charge*jet
   for(let j=0;j<(lite?11:25);j++){
    const u=(2.3*t+j*.618+3)%1,r=(1-u)**2*.32*size
    const a=j*8.7+dir*u*1.4
    shine(c,ox+r*cos(a),oy+.61*r*sin(a),(.009+.008*u)*size,j%3?heat:warm,power*sin(PI*u))
   }
   const sphere=power*(.066+.233*charge)*(1-.5*smooth((t+.12)/.126))*size
   shine(c,ox,oy,sphere*.85,warm,power*.87)
   plate(false,ox,oy,sphere,power,dir*t*3)
   if(t>0&&jet>0){
    const dx=x-ox,dy=y-oy,angle=Math.atan2(dy,dx),dist=hypot(dx,dy)
    const v=clamp(t/D),length=v*dist,thick=(.06+.16*v)*jet*size
    c.save();c.translate(ox,oy);c.rotate(angle)
    shine(c,length*.53,0,length*.71,warm,.86*jet,thick*.93)
    if(!jade&&!rose){
     plume(c,0,0,length,thick*1.19,t*1.42,false)
     c.save();c.scale(1,-1);c.globalAlpha=.67*jet;plume(c,0,0,length,thick*.82,t*1.32+.17,false);c.restore()
    }
    for(let j=0;j<(jade?6:rose?4:2);j++){
     const a=j*2.4+t*23,b=sin(a)*thick*.42
     c.beginPath();c.moveTo(0,0)
     c.bezierCurveTo(length*.33,b*.57,length*.7,-b*1.72,length,0)
     c.lineCap='round';c.globalAlpha=jet*.66
     c.strokeStyle=j%2?heat:warm;c.lineWidth=thick*.147;c.stroke()
     c.strokeStyle='#fffadc';c.lineWidth=thick*.042;c.stroke()
    }
    c.restore()
    if(age<.06)plate(false,ox+v*dx,oy+v*dy,.25*size,jet,t*8)
   }
  }
  if(age>0&&fade>0){
   const u=1-exp(-13*age),s=.8*size
   shine(c,x,y,.77*u,warm,.87*fade,.13*u)
   c.save();c.translate(x,y);c.scale(s,s)
   c.globalAlpha=fade
   for(let j=0;j<15;j++){
    const a=j*2.4,d=u*(.27+.34*sin(j*17)**2)
    c.beginPath();c.moveTo(0,0)
    for(let k=1;k<=5;k++)c.lineTo(cos(a+.13*sin(j+k*3))*d*k/5,sin(a)*d*.047*k+.009*cos(k+j))
    c.lineWidth=.01*(1-age);c.strokeStyle='#240c18';c.stroke()
    c.lineWidth=.003*fade;c.strokeStyle=heat;c.stroke()
   }
   c.restore()
   const width=Math.min(W*.46,s*(.27+.86*u))
   plate(true,x,y,width,fade,0,s*(.14+.95*u)*(1-smooth((age-.21)/.62)))
   plate(false,x,y-.083*size,(.19+.46*u)*size,1-smooth(age*3.45),dir*age*3)
   const spark=exp(-age*12)
   if(impactPrefs.flash)shine(c,x,y-.06,.8,'#fff9de',spark,.1)
   for(let j=0;j<(lite?19:39);j++){
    const dt=age-(j%5)*.012
    if(dt<0)continue
    const v=sin(j*1.7),px=x+v*(.16+.67*sin(j*13)**2)*dt*1.6*size
    const py=y+size*(2.68*dt*dt-dt*(.83+1.63*cos(j*17)**2))
    if(py>y+.014)continue
    const r=size*(.005+.022*sin(j*5)**2)*(1-dt)
    if(j%3){
     shine(c,px,py,r*.94,heat,fade)
    }else{
     c.save();c.globalAlpha=fade;c.translate(px,py);c.rotate(j+dt*11);c.scale(r,r)
     c.beginPath();c.moveTo(-1,-.24);c.lineTo(-.21,-1.1);c.lineTo(1,-.55);c.lineTo(.5,.82);c.lineTo(-.4,.93);c.closePath()
     c.fillStyle=jade?'#082e28':'#280e1a';c.fill()
     c.strokeStyle=heat;c.lineWidth=.1;c.stroke();c.restore()
    }
   }
  }
  c.restore()
 }
 function arrival(c,n,p,size,ms,lite){
  const t=(ms-2040)/750,charge=clamp((ms-1500)/530),col=regalia.color(n)
  if(ms<1500||t>=1)return
  c.save();c.translate(p.tip.x,p.tip.y);c.scale(size,size)
  if(t<0){
   if(n===96){
    for(let j=0;j<9;j++){
     const q=p['head'+j],v=smooth(charge*2-j*.121)
     shine(c,(q.x-p.tip.x)/size,(q.y-p.tip.y)/size,.076*v,mouthColors[j],v*.89)
    }
   }else shine(c,0,0,.19*charge,col,charge)
  }else if(n===98){
   // Furnace pressure builds from the jaw, then breaks into tongues and embers.
   const reach=.945*(1-exp(-18*t)),heat=sin(PI*t)**.65
   c.rotate(PI-.13)
   shine(c,.38,0,.59,'#ff3305',heat*.83,.38)
   plume(c,0,0,reach,(.32+.17*t)*heat,t,lite)
   for(let j=0;j<(lite?9:24);j++){
    const u=(j*.618+t*2.1)%1,x=u*reach,y=(j%2?1:-1)*(.04+.32*u)*heat*(.75+.25*sin(j*11+t*18))
    shard(c,x,y,.09*heat,y*.31,.009*heat,j%3?'#ffad26':'#ff4117')
   }
   c.globalAlpha*=heat
   shine(c,.037,0,.08,'#ffefac',heat,.036)
  }else if(n===96){
   const endX=-.53,endY=.28
   for(let j=0;j<9;j++){
    const q=p['head'+j],k=smooth(t*5-j*.082)
    const x=(q.x-p.tip.x)/size,y=(q.y-p.tip.y)/size
    const X=x+(endX-x)*k,Y=y+(endY-y)*k
    c.globalAlpha=1-smooth((t-.44)/.33)
    if(k>0){
     current(c,x,y,X,Y,mouthColors[j],t+j,.011)
     shine(c,X,Y,.058,mouthColors[j],1)
    }
   }
   c.translate(endX,endY)
   const pulse=clamp((t-.16)*6)*(1-smooth((t-.54)*2.2))
   c.globalAlpha=pulse
   shine(c,0,0,.38,'#ddff40',pulse)
   for(let j=0;j<9;j++){
    const a=j*tau/9+.19,r=(.14+.21*smooth((t-.27)*2.2))*(j%2?.7:1)
    shard(c,0,0,r*cos(a),r*sin(a),.019*pulse,mouthColors[j])
   }
   c.scale(.18,.18);badge(c,n,clamp((t-.2)*1.25),lite)
  }else{
   c.translate(-.16*(1-exp(-11*t)),.065*t);c.scale(.28,.28);badge(c,n,t,lite)
  }
  c.restore()
 }
 // Stage blocking follows the animal's locomotion. End the reveal at the same
 // coordinates as the handoff to the board. No offsets during quick/reduced mode.
 function arrivalOffset(n,t){
  const u=smooth(t/1040),land=1-u,rise=sin(u*PI),q=1-smooth((t-1860)/190)
  switch(kind(n)){
   case 'plume':case 'sun':case 'sting':return [.48*land,-.45*land+.13*rise-.081*rise*q]
   case 'abyss':case 'breaker':case 'void':return [.12*land,.47*land-.095*rise]
   case 'claws':case 'fang':case 'horn':case 'cross':return [.69*land-.09*rise,-.11*rise]
   case 'shot':case 'wheel':case 'cannon':return [.71*land-.031*sin(2*PI*u),.012*sin(u*5*PI)]
   case 'quake':case 'hammer':case 'fist':case 'pincer':return [0,-.51*land+.098*rise]
   case 'rose':case 'nine':case 'root':return [0,.29*land]
   case 'inferno':return [0,.16*land-.068*rise]
   default:return [.24*land,.15*land-.042*rise]
  }
 }
 function crest(c,n,f){
  if(!f.lit)return
  const t=f.t,spread=.55+.08*f.breath+.19*f.draw+.32*f.shout+.19*f.hit
  const col=regalia.color(n),lite=f.lite
  if(n===98){
   // Two banks of living coals open behind the pauldrons like a furnace door.
   for(let side of [-1,1]){
    c.save();c.translate(500+side*178,546);c.scale(side,1)
    for(let j=0;j<(lite?3:5);j++){
     const angle=-1.34+j*.316+.09*sin(t*2.65-.61*j)-spread*.18
     c.save();c.rotate(angle)
     const reach=(391-j*18)*(spread+.26+.047*cos(5*t-j))
     const sweep=32*sin(t*4.3-j*.8)
     for(let k=0;k<3;k++){
      c.fillStyle=['#3a1022','#c73818','#ffaf22'][k]
      c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(84,-123+k*23,reach*.69,-12+k*5,reach-k*27,-79+sweep+k*17)
      c.bezierCurveTo(reach*.61,56+sweep-k*29,82,-17,0,68-k*16);c.fill()
     }
     shine(c,reach*.87,-43+sweep,36,'#ff4810',.68+.22*sin(t*3+j))
     c.restore()
    }
    c.restore()
   }
  }else if(n===96){
   // Radiant backlight aligned with the nine separate crests.
   for(let i=0;i<9;i++){
    const a=PI*(1.035+.119*i),r=(367+51*cos(i*5+t*2.1))*spread
    shine(c,500+r*cos(a),584+r*sin(a),168,mouthColors[i],.27+.36*f.draw)
   }
  }else if(n===95||n===82){
   for(let side of [-1,1]){
    c.save();c.translate(500,533);c.scale(side,1)
    for(let j=0;j<6;j++){
     c.save();c.rotate(-1.18+j*.196-.19*sin(3.5*t-j*.17))
     const reach=(426+j*12)*spread
     shard(c,102,0,reach,42,71,'#973113');shard(c,91,0,reach,37,55,col)
     shard(c,120,0,reach-12,27,23,hot);c.restore()
    }
    c.restore()
   }
  }else if(n===93){
   for(let j=0;j<3;j++){
    const a=.5*sin(t*1.87+j),x=780-148*j,y=252+j*69
    c.beginPath();c.moveTo(562,737)
    c.bezierCurveTo(950,681,1070-j*60,224,x+151*a,y)
    c.bezierCurveTo(x-127,y-23,x-54+83*a,y+142,x,y+92)
    for(const [width,ink] of [[48,'#2d1434'],[41,'#a03a5b'],[21,'#ff948b'],[10,'#ffe4bc']]){
     c.lineWidth=width;c.strokeStyle=ink;c.lineCap='round';c.stroke()
    }
   }
  }else if(n===94||n===99){
   // A scalloped mantle of rose petals or sun kernels. Fade behind the shoulders.
   const rose=n===94
   c.save();c.translate(rose?462:619,rose?486:499)
   for(let j=0;j<11;j++){
    const a=(j-5)*.292,r=(j%2?429:472)*spread*(1+.042*sin(4*t-j))
    c.save();c.rotate(a)
    for(let k=0;k<3;k++){
     const h=r-k*18,w=(rose?93:74)-k*15
     c.fillStyle=(rose?['#9d3153','#f88895','#ffdfb3']:['#ab4a1e','#ffad22','#fff4a0'])[k]
     c.beginPath();c.moveTo(0,-95)
     c.bezierCurveTo(-w,-h*.66,-w,-h*.88,0,-h)
     c.bezierCurveTo(w,-h*.89,w,-h*.62,0,-95);c.fill()
    }
    c.restore()
   }
   c.restore()
  }
 }
 return {warmFire,theatre,detonate,arrivalOffset,crest,units,sizes,warm,rest,leader,nine,furnace,fog,shine,badge,trail,arrival,mistTexture}
})()
