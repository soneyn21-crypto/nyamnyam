// Presentation only. Tier-three showpieces load their own full-body plates on demand.
window.sovereign=(()=>{
 const roles={
  ...globalThis.regalia?.units,
  91:['황소 괴수왕','비프 웰링턴','realm0','#ffa94f'],
  92:['불멸의 불사조','궁중 신선로','realm1','#ffbd52'],
  100:['해룡 황제','황제 해물 짬뽕','sea100','#66edff'],
  // Drawn plates without a jointed rig: the entrance paints the full figure.
  101:['빙수산맥 빙하룡','팥빙수','sea100','#8fe6ff'],
  103:['오골 흑봉황','오골계 삼계탕','realm0','#ffb02e'],
  104:['숯불 뇌룡왕','장어 숯불구이','realm1','#ffd52e'],
  105:['고대빙하 매머드','물냉면','sea100','#9fdcff'],
  106:['갈비성채 현무','갈비찜','realm0','#ff9a3c'],
  107:['깻잎낫 사마귀 황제','쌈밥','realm0','#c9f56a'],
  108:['벌꿀성채 불곰왕','허니브레드','realm1','#ffc93c'],
  109:['심해등불 아귀왕','아귀찜','sea100','#58d8e6'],
  110:['춘장갑옷 고릴라왕','짜장면','realm0','#c68bff'],
  111:['삼두 카레 코브라','카레라이스','realm1','#ffd84a'],
  112:['철판화염 멧돼지왕','제육볶음','realm0','#ff7a3a'],
  113:['굽은뿔 산양 군주','양갈비 구이','realm1','#ffc860'],
  114:['진주갈기 해룡마','전복 버터구이','sea100','#8fd8ff'],
  115:['캐러멜 물범','커스터드 푸딩','sea100','#ffb84a'],
  116:['천년삼 도사','인삼 꿀절임','realm1','#c9f56a'],
  117:['캐비어 창기사','캐비어 카나페','sea100','#58d8e6'],
  118:['화채 해파리','과일 화채','sea100','#ff9ad0'],
  119:['대파검 오리 무사','대파 오리구이','realm0','#ff7a3a'],
  120:['약탕 거북 승려','약선 버섯탕','realm1','#ffd75a'],
  121:['가면의 디바','초코 생크림 케이크','realm0','#ff6a9a']
 }
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
 const tau=2*Math.PI
 function load(path){
  const img=new Image();img.src='art/v53/'+path+'.webp?v=23'
  return img
 }
 function light(c,x,y,r,color,power){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color+'00')
  c.save();c.globalAlpha=power;c.globalCompositeOperation='lighter'
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 }
 function ring(c,x,y,r,ratio,color,alpha,width){
  c.save();c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width
  c.beginPath();c.ellipse(x,y,r,r*ratio,0,0,tau);c.stroke();c.restore()
 }
 function spray(c,k,x,y,t,n,color){
  if(t<0||t>1)return
  c.save();c.globalAlpha=1-t**3;c.fillStyle=color
  for(let j=0;j<n;j++){
   const vx=Math.sin(j*23.8)*(.24+(j%9)*.083),vy=.24+((j*37)%61)*.012
   const dx=vx*t,dy=1.1*t*t-vy*t
   c.save();c.translate(x+dx,y+dy);c.rotate(vx*t*9)
   const r=.004*(1+j%4)
   c.beginPath();c.moveTo(-r,0);c.lineTo(0,-r*(k===92?4:1.5));c.lineTo(r*.65,0);c.lineTo(0,r);c.fill()
   c.restore()
  }
  c.restore()
 }
 // Foreground fragments follow ballistic arcs; the two spray layers straddle the rig.
 function rush(c,no,root,t,front,low){
  if(t<0||t>=1)return
  const sea=no===100,sun=no===92
  c.save();c.translate(root.x,root.y)
  for(let j=0;j<(low?16:45);j++){
   const k=j*79+(front?53:0),a=(k*7%97)/97,z=(k*17%109)/109
   const p=(t-z*.21)*1.28
   if(p<=0||p>=1)continue
   const s=j%2?1:-1,dx=s*(.07+(front?.63:.90)*p*(.41+a)),dy=(1.12*p-1)*p*(front?.48:.92)*(1+z*1.85)
   c.globalAlpha=(1-p*p)*(front?.83:.58)
   c.save();c.translate(dx,dy);c.rotate(j+p*7)
   const w=(front?.008:.004)*(.5+a*1.5)
   c.fillStyle=sea?(j%3?'#b2ffff':'#149bec'):sun?(j%3?'#ffcd3a':'#ff5019'):j%3?'#2b1416':'#ffb448'
   c.beginPath();c.moveTo(-w,0);c.lineTo(0,-w*(sun?5:sea?3:1.2));c.lineTo(w,.1*w);c.lineTo(w*.4,w);c.closePath();c.fill()
   if(!sea&&!sun&&front){c.strokeStyle='#ff8032';c.lineWidth=.001;c.stroke()}
   c.restore()
  }
  c.restore()
 }
 function wake(c,no,x,y,t,front,low){
  if(no===91)return
  const sea=no===100,power=sea?.11:.087,angle=t*.0026
  c.save();c.translate(x,y);c.globalCompositeOperation='lighter'
  for(let j=0;j<(low?3:8);j++){
   const p=angle+j*1.176
   const a=p%tau
   if((a<Math.PI)!==front)continue
   const r=.43+Math.sin(p*1.7)*.056
   c.beginPath()
   for(let i=0;i<17;i++){
    const q=a-i*.038
    c.lineTo(r*Math.cos(q),power*Math.sin(q)+.013*Math.sin(5*q+p)+j*.006)
   }
   c.globalAlpha=.42+.24*Math.cos(p);c.strokeStyle=sea?(j%2?'#37aafa':'#9affff'):j%2?'#ffa120':'#ff5722'
   c.lineWidth=.003+j*.00075;c.stroke()
  }
  c.restore()
 }
 function breath(c,n,p,ms,low){
  if(ms<0||ms>820)return
  const t=ms/820,sea=n===100
  c.save();c.translate(p.x,p.y);c.rotate(.23)
  c.globalCompositeOperation='lighter'
  for(let j=0;j<(low?12:38);j++){
   const q=(t-(j*97%71)/190)*1.6
   if(q<0||q>1)continue
   const s=Math.sin(j*3.74),speed=.58+.42*Math.cos(4.24*j)
   c.globalAlpha=.92*(1-q)
   c.strokeStyle=j%2?'#ffefc1':sea?'#35e6ff':'#ff8612'
   c.lineWidth=.0018+.007*(1-q)*speed
   c.beginPath();c.moveTo(-q*speed,s*q*.37);c.lineTo(-q*speed*.77,s*q*.29);c.stroke()
  }
  c.restore()
 }
 function show(no,grade,cell,short,reduced,done){
  const [title,dish,back,color]=roles[no],tag=String(no).padStart(3,'0')
  const name=window.nyamSys?.byId['r'+tag]?.name||title
  const bg=load(back),still=load(tag+'-3-'+(window.yori53?.[tag]?.static?.[2]||512)),flat=!!globalThis.flat53?.has(no),atlas=short||no>90&&(flat||no>100&&!globalThis.puppet?.has(no))?null:globalThis.crownRig?.load(no)
  const scene=document.createElement('div')
  scene.className='summonScene scRegal sovereign'
  scene.dataset.unit=tag;scene.setAttribute('role','status')
  scene.style.cssText='background:#080914;--light:'+color
  scene.innerHTML='<canvas style="display:block;width:100%;height:100%"></canvas><div class="royalName"><small>'+(no<76?'중상급':no<91?'상급':'최상급')+'　·　★'+grade+'</small><strong>'+name+'</strong><span>'+dish+'</span></div><div class="scSkip">건너뛰기</div>'
  const caption=scene.querySelector('.royalName'),canvas=scene.firstChild,c=canvas.getContext('2d')
  const theatre=!short&&(no===94||no===96||no===98)
  // Keep contact and idle on the same close-up atlas, including power saver.
  const stage=!short&&no>=71&&no<=90?new Image():!short&&!flat&&no>=93&&no<=99?load('stage'+no):null
  if(stage&&no<=90)stage.src='stage28/'+no+'.webp?v='+(flat?'calm2':'g6')
  const effect=theatre&&!reduced&&impactPrefs.sprites?new Image():null
  if(effect)effect.src='art/imperial/'+(no===94?'briar':'eruption')+'.webp?v=21'
  const low=!!globalThis.stdPower?.low
  const dpr=stage?Math.min(low?1.6:2,Math.max(devicePixelRatio,576/innerHeight),1920/innerWidth,1280/innerHeight):Math.min(low?1:2,devicePixelRatio,1600/innerWidth)
  canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr)
  c.imageSmoothingQuality='high'
  const H=canvas.height,W=canvas.width/H,duration=short?850:4000
  const dest=cell?.querySelector('.food .piece')?.getBoundingClientRect()
  const cx=dest?.width?(dest.left+dest.width*.5)/innerHeight:W*.67
  const cy=dest?.width?(dest.top+dest.height*.5)/innerHeight:.51
  const particles=impactPrefs.sprites&&!reduced,shake=impactPrefs.camera
  let raf,timer,closed=false,sound
  function finish(land=true){
   if(closed)return
   closed=true;cancelAnimationFrame(raf);clearTimeout(timer);sound?.pause()
   document.removeEventListener('keydown',skip,true);scene.remove();done(land)
  }
  function skip(e){e.preventDefault();e.stopPropagation();finish()}
  document.addEventListener('keydown',skip,true);scene.addEventListener('pointerdown',skip);scene.addEventListener('click',skip)
  document.body.append(scene)
  const ready=im=>im?.complete&&im.naturalWidth
  function start(){
   if(closed)return
   const startAt=performance.now()
   scene.dataset.start=startAt
   if(!short){
    globalThis.stdMusic?.duck?.(3700,.22)
    if(no<91)globalThis.combatAudio?.accent?.(no===77||no===74?'slice':no===76||no===84?'wave':'area')
    else sound=globalThis.combatAudio?.ui('audio/'+({101:'sovereign100',103:'arrival92',104:'arrival98',105:'sovereign100',106:'arrival97',107:'arrival99',108:'arrival95',109:'arrival93',110:'arrival98',111:'arrival96',112:'arrival97',113:'sovereign91',114:'sovereign100',115:'sovereign100',116:'arrival96',117:'arrival93',118:'sovereign100',119:'arrival97',120:'sovereign91',121:'arrival98'}[no]||(no>=92&&no<=99?'arrival':'sovereign')+no)+'.mp3?v=own1',.94)
   }
   let pulsed=false
   function frame(now){
    const t=Math.max(0,now-startAt)
    if(t>=duration){if(!short&&ready(atlas))crownRig.land(cell,duration*.001);finish();return}
    const ms=short?3000:t,boom=ms-1120,slam=ms-2040
    const pan=short?1:smooth((ms-2150)/640),land=reduced?0:smooth((t-duration*.88)/(duration*.12))
    const alpha=reduced?1:clamp(t/(short?80:180))*clamp((duration-t)/(short?80:190))
    scene.style.opacity=alpha;caption.style.opacity=(theatre?smooth((ms-2660)/335):pan)*(1-land)
    const cam=shake&&!short&&!reduced?Math.sin(ms*.11)*(.012*Math.exp(-Math.abs(boom)/115)+.009*Math.exp(-Math.abs(slam)/92)):0
    const entry=short||no===91||no===92||no===100?null:imperial.arrivalOffset(no,ms)
    const x=(.50+.177*pan)*W*(1-land)+land*cx+(entry?.[0]||0)
    const y=(.509+cam)*(1-land)+land*cy+(entry?.[1]||0)
    let size=Math.min(no===91?.923:.987,.565*W)
    if(no===92)size*=Math.min(.97,W*.555)
    if(no===94||no===95||no===99||no===98||no===96)size*=.937
    if(!short)size*=.91+.086*smooth(ms/785)-.042*smooth((ms-780)/330)+.059*smooth(boom/74)-.018*smooth((ms-1220)/610)
    if(dest?.width)size=size*(1-land)+land*dest.width/innerHeight
    c.setTransform(H,0,0,H,0,0);c.fillStyle='#060912';c.fillRect(0,0,W,1)
    if(ready(bg)){
     const f=Math.max(W/bg.width,1/bg.height)*(short?1:1.12-.085*smooth(ms/2500))
     c.drawImage(bg,(W-bg.width*f)/2,(1-bg.height*f)/2+cam,bg.width*f,bg.height*f)
    }
    const energy=Math.exp(-Math.abs(boom)/420)
    if(particles&&!short){
     light(c,x,.52,.78,color,.24+.72*energy)
     for(let j=0;j<(low?20:68);j++){
      c.fillStyle=j%2?color:'#ffe5ac'
      const a=(j*.477+ms*.00017*(1+j%3))%1
      c.globalAlpha=Math.sin(a*Math.PI)*.68
      c.fillRect(W*((j*.617)%1)+.08*Math.sin(a*6+j),1-a,.003,.006*(j%3+1))
     }
     c.globalAlpha=1
     globalThis.regalia?.entrance(c,no,x,y,size,ms,low)
    }
    if(!reduced&&globalThis.unitMistEnabled!==false){
     c.save();c.translate(x,y);c.scale(size/1000,size/1000)
     imperial.fog(c,no,ms*.001+no,low,false,energy);c.restore()
    }
    if(no!==92){
     c.fillStyle='#0b0509ad';c.beginPath();c.ellipse(x,y+size*.427,size*.405,.038,0,0,tau);c.fill()
    }
    const floor=Math.max(size+.008,Math.min(.992,y+size/2))
    let pose
    if(particles&&!short&&!globalThis.regalia?.units[no]){
     wake(c,no,x,y+size*.32,ms,false,low)
     rush(c,no,{x:no===91?x-.32:x,y:.91},slam/1050,false,low)
    }
    c.save()
    if(!short&&ms<1040)c.globalAlpha=.36+.64*smooth(ms/780)
    // flat53 의 관절 조각은 옛 그림이라, 새 장면 그림이 늦으면 조각 대신 서 있는 그림을 쓴다
    if(ready(atlas)&&(!flat||ready(stage))){
     const motion=crownRig.pose(no,ms*.001,true)
     motion.lite=low;motion.lit=particles;motion.theatre=theatre;motion.stage=stage
     pose=crownRig.paint(c,no,motion,x,y,size)
    }else if(ready(still))c.drawImage(still,x-size/2,floor-size,size,size)
    c.restore()
    if(!reduced&&globalThis.unitMistEnabled!==false){
     c.save();c.translate(x,y);c.scale(size/1000,size/1000)
     imperial.fog(c,no,ms*.001+no,low,true,energy);c.restore()
    }
    if(!short&&boom>=0&&!pulsed){
     pulsed=true
     if(impactPrefs.arrivalHaptic&&navigator.userActivation?.hasBeenActive)navigator.vibrate?.(55)
    }
    if(particles&&!short){
     const mouth=pose?.mouth.x??x-.12,my=pose?.mouth.y??y-.17
     if(pose&&!globalThis.regalia?.units[no]){
      wake(c,no,x,y+size*.32,ms,true,low)
      breath(c,no,pose.mouth,boom,low)
      rush(c,no,{x:no===91?x-.32:x,y:.91},slam/1050,true,low)
     }
     if(pose&&theatre)imperial.theatre(c,no,pose,size,ms,low,W,effect)
     else if(pose&&globalThis.regalia?.units[no])regalia.signature(c,no,pose,size,ms,low)
     if(boom>=0&&boom<960){
      if(impactPrefs.flash)light(c,mouth,my,.27,color,Math.exp(-boom/180))
      if(no===91||no===92||no===100)for(let j=0;j<3;j++){
       const p=(boom-j*127)/615
       if(p>=0&&p<1)ring(c,mouth,my,p*(1.19+.05*j),.77,color,.84*(1-p)**2,.004+.015*(1-p))
      }
      spray(c,no,x,.91,boom/840,low?18:62,color)
     }
     if(!theatre&&no===98&&slam>0&&slam<700){
      const q=slam/700
      light(c,mouth-.21,my+.025,.34,'#ff4500',.84*Math.sin(q*Math.PI))
     }
     if(no===91&&slam>-124&&slam<69){
      c.beginPath();c.arc(x,.48,.404,3.76-clamp((slam+128)/126)*1.42,4.22)
      c.lineWidth=.043;c.strokeStyle='#ffcd5ccd';c.stroke()
     }
     const hx=no===91?x-.31:x
     if(!theatre&&slam>=0&&slam<870){
      spray(c,no,hx,.92,slam/870,low?18:55,no===100?'#cdffff':'#ffc641')
      ring(c,hx,.92,.82*Math.sqrt(slam/870),.11,color,.92*(1-slam/870),.013)
      if(impactPrefs.flash)light(c,hx,.87,.46,color,Math.exp(-slam/123))
     }
    }
    raf=requestAnimationFrame(frame)
   }
   frame(startAt)
  }
  const images=[bg,still,atlas,...(short?[]:globalThis.regalia?.warm(no)||[])].filter(Boolean)
  if(stage)images.push(stage)
  if(effect)images.push(effect)

  Promise.race([Promise.allSettled(images.map(im=>im.decode())),new Promise(resolve=>timer=setTimeout(resolve,theatre?1550:850))]).then(start)
  return {scene,finish}
 }
 // Cast coordinates come from skillRange.tick after the actual damage pulse.
 // Pointed fragments use a hot core with an opaque edge so they survive on grass.
 function splinter(c,x,y,dx,dy,w,col){
  const length=Math.max(.001,Math.hypot(dx,dy)),nx=-dy/length*w,ny=dx/length*w
  c.fillStyle=col;c.beginPath();c.moveTo(x,y)
  c.lineTo(x+dx*.23+nx,y+dy*.23+ny);c.lineTo(x+dx,y+dy)
  c.lineTo(x+dx*.32-nx*.6,y+dy*.32-ny*.6);c.fill()
 }
 function quake(c,t,lite){
  const q=1-(1-t)**5,age=Math.sin(Math.PI*Math.sqrt(t)),fade=clamp((1-t)*2.3)
  c.save();c.scale(1,.64)
  c.globalAlpha=.64*fade;c.fillStyle='#4b081b';c.beginPath();c.arc(0,0,q,0,tau);c.fill()
  ring(c,0,0,q,1,'#ff5614',fade,.095*(1-t));ring(c,0,0,q*1.05,1,'#fff9aa',fade,.025)
  for(let j=0;j<(lite?7:12);j++){
   c.rotate(2.4);const r=(.83+.22*Math.sin(j*25))*q
   c.beginPath();c.moveTo(0,0);c.lineTo(r*.43,.03);c.lineTo(r*.64,-.08);c.lineTo(r*.78,.055);c.lineTo(r,.03)
   for(const [color,w] of [['#390613',.12],['#ff4000',.066],['#fff498',.019]]){
    c.lineWidth=w*(1-t);c.strokeStyle=color;c.globalAlpha=fade;c.stroke()
   }
  }
  c.restore();c.save()
  for(let j=0;j<(lite?7:15);j++){
   const dx=Math.cos(j*17)*(.55+j%3*.29)*age,dy=-(.38+(j%5)*.26)*age
   c.globalAlpha=fade
   splinter(c,0,0,dx,dy,.13*age,'#78091a')
   splinter(c,0,0,dx*.94,dy*.96,.069*age,'#ff5000')
   splinter(c,0,0,dx*.84,dy*.81,.024*age,'#fff59a')
   splinter(c,dx*.95,dy-t*.18,dx*.091,-.12,.036,'#471125')
  }
  c.restore()
  // Obsidian rises after the initial fault, then breaks along its molten seam.
  const rise=smooth(t/.19),split=smooth((t-.28)/.34)
  if(rise>0&&split<1){
   for(const sign of [-1,1,0]){
    const height=(sign?.78:1.19)*rise*(1-.43*split)
    c.save();c.translate(sign*(.36+.21*split),.06-.13*split)
    c.rotate(sign*(.39+.52*split));c.scale(sign===-1?-.82:sign?.82:1,height)
    c.globalAlpha=(1-split)*.96
    c.fillStyle='#381329';c.lineWidth=.034;c.strokeStyle='#f5480b'
    c.beginPath();c.moveTo(-.24,0);c.lineTo(-.18,-.62);c.lineTo(.015,-1)
    c.lineTo(.175,-.71);c.lineTo(.25,-.03);c.closePath();c.fill();c.stroke()
    c.fillStyle='#85332b';c.beginPath();c.moveTo(.015,-1);c.lineTo(-.18,-.62)
    c.lineTo(-.09,-.37);c.lineTo(.04,-.69);c.fill()
    c.beginPath();c.moveTo(-.15,0);c.lineTo(.1,-.34);c.lineTo(-.08,-.56)
    c.lineTo(.016,-.85);c.moveTo(.1,-.34);c.lineTo(.19,-.58)
    c.lineWidth=.065;c.strokeStyle='#ff4812';c.stroke()
    c.lineWidth=.021;c.strokeStyle='#ffe772';c.stroke()
    c.restore()
   }
  }
  light(c,0,0,.62,'#ff6108',fade);light(c,0,-.06,.32,'#fffbaa',fade)
 }
 function sunwing(c,t,lite){
  const q=1-(1-t)**4,fade=clamp((1-t)*2.4),spread=.26+q*.78
  c.save()
  light(c,0,0,1.28,'#ed0716',fade*.94)
  for(const dir of [-1,1]){
   c.save();c.scale(dir,1)
   for(let j=0;j< (lite?4:7);j++){
    const a=j/(lite?4:7),x=(1.45-a*.64)*spread,y=spread*(-1.32+a*1.92+.33*t)
    c.globalAlpha=fade
    c.beginPath();c.moveTo(.04,.1);c.quadraticCurveTo(.34,y*.3,x,y)
    c.bezierCurveTo(x*.87,y+.59*spread,.42,.44,.04,.1)
    c.fillStyle=j%2?'#ff9313':'#ee2110';c.fill()
    c.strokeStyle='#ffd569';c.lineWidth=.022;c.stroke()
   }
   c.restore()
  }
  c.rotate(t*3.1)
  for(let j=0;j<(lite?6:11);j++){
   c.rotate(tau/(lite?6:11))
   c.beginPath();c.moveTo(spread*.62,0)
   c.quadraticCurveTo(spread*1.12,.25,spread*.53,spread*.97)
   c.quadraticCurveTo(spread*.94,.3,spread*.51,0)
   c.fillStyle=j%2?'#fff6a2':'#ff7700';c.globalAlpha=fade;c.fill()
  }
  c.restore()
  ring(c,0,0,spread*.68,1,'#fff8aa',fade,.058*(1-t))
  light(c,0,0,.59,'#fff7b0',fade)
 }
 function tide(c,t,lite,dir){
  // A long S-curve of water resolves into a horned head on the leading crest.
  const age=1-(1-t)**4,fade=clamp((1-t)*2.25)
  c.save();c.scale(dir,1);c.translate(.67*age-.37,-.21*Math.sin(t*Math.PI))
  c.globalAlpha=fade
  for(const [col,w] of [['#122577',.62],['#008bfa',.52],['#15fbfa',.33],['#ceffff',.085]]){
   c.strokeStyle=col;c.lineWidth=w*(1-t*.52)
   c.beginPath();c.moveTo(-2.1,.19);c.bezierCurveTo(-1.56,-.64*age,-.95,1.21*age,-.23,.02)
   c.stroke()
  }
  c.fillStyle='#07388a';c.strokeStyle='#37f9ff';c.lineWidth=.043
  c.beginPath();c.moveTo(-.78,.24);c.lineTo(-1.02,-.34);c.lineTo(-.52,-.21)
  c.lineTo(-.89,-.82);c.lineTo(-.12,-.41);c.lineTo(.17,-.49);c.lineTo(.46,-.23)
  c.lineTo(.9,-.2);c.lineTo(1.04,.02);c.lineTo(.82,.14);c.lineTo(.34,.065)
  c.lineTo(.77,.34);c.lineTo(.43,.41);c.lineTo(-.26,.23);c.closePath();c.fill();c.stroke()
  splinter(c,-.06,-.36,-.66,-.55,.087,'#e7ffff')
  splinter(c,.31,-.16,-.42,-.09,.067,'#fff6ae')
  splinter(c,.82,.07,-.04,.14,.04,'#fff')
  for(let j=0;j<(lite?2:6);j++){
   c.strokeStyle=j%2?'#7cffff':'#23baff';c.lineWidth=.034
   c.beginPath();c.moveTo(-.13,.08-j*.088)
   c.bezierCurveTo(-.62,-.55,-1.12,.54-j*.22,-1.78,-.45+j*.16+.15*Math.sin(t*16+j));c.stroke()
  }
  c.beginPath();c.moveTo(.77,-.1);c.bezierCurveTo(.34,.62,-.44,.79,-1,.41);c.strokeStyle='#eaffff';c.stroke()
  light(c,.93,.05,.55,'#1dfaff',.8*fade);c.restore()
 }
 function cast(c,a,t,W,H,lite){
  if(globalThis.regalia)return regalia.cast(c,a,t,W,H,lite)
  const k=a.sovereign,x=a.cx*W/100,y=a.cy*H/100,r=Math.min(a.w*W,a.h*H)/100
  if(!(r>0))return
  const fire=k===92,fade=clamp((1-t)*2.2),color=k===100?'#58ffff':'#ffcd50'
  c.save();c.translate(x,y);c.scale(r,r)
  if(k===91)quake(c,t,lite)
  else{
   // Light the entire damage row immediately, then leave embers or foam behind.
   const min=-x/r,max=(W-x)/r
   const g=c.createLinearGradient(0,-.52,0,.52)
   g.addColorStop(0,fire?'#ff220000':'#18faff00');g.addColorStop(.53,fire?'#ff4c03':'#006fe8')
   g.addColorStop(1,fire?'#c0062900':'#0a24c400')
   c.globalAlpha=fade*.8;c.fillStyle=g;c.fillRect(min,-.52,max-min,1.04)
   c.globalAlpha=fade
   for(let u=min;u<max;u+=lite?.49:.29){
    const h=.17+.34*(.5+.5*Math.sin(23*u-19*t))
    if(fire){
     splinter(c,u,.15,.24,-h,.075,'#ff6d06')
     splinter(c,u,.1,.12,-h*.65,.026,'#ffe781')
    }else{
     c.beginPath();c.moveTo(u,.15);c.bezierCurveTo(u+.16,-h,u+.6,-h,u+.48,-h*.43)
     c.quadraticCurveTo(u+.36,-.31,u+.31,.17);c.fillStyle='#12defe';c.fill()
     c.lineWidth=.022;c.strokeStyle='#ccffff';c.stroke()
    }
   }
   if(fire)sunwing(c,t,lite)
   else tide(c,t,lite,x<W*.5?1:-1)
  }
  c.save();c.scale(1,.086)
  light(c,0,0,1.85,color,clamp(1-3.1*t))
  c.restore()
  for(const [px,py] of a.hits){
   const u=(px*W/100-x)/r,v=(py*H/100-y)/r
   if(!lite)light(c,u,v,.36,color,.77*fade)
   spray(c,k,u,v,t,lite?3:9,color)
  }
  c.restore()
 }
 function strike(field,k,p,x,y,dx,dy,speed,compact){
  if(globalThis.stdBattleFx?.rigContact?.(k,x,y,Math.max(145,(k===91?335:380)/speed)))return
  const el=document.createElement('canvas'),side=compact?84:132
  el.className='v53Impact';el.width=el.height=side
  el.style.cssText='position:absolute;pointer-events:none;translate:-50% -50%;width:16%;aspect-ratio:1;left:'+x+'%;top:'+y+'%;rotate:'+Math.atan2(dy,dx)+'rad'
  const c=el.getContext('2d');if(!c)return
  field.append(el)
  c.translate(side/2,side/2);c.scale(side/2,side/2)
  const start=performance.now(),duration=Math.max(145,(k===91?335:380)/speed)
  function draw(now){
   const t=(now-start)/duration
   if(t>=1||!el.isConnected){el.remove();return}
   c.clearRect(-1,-1,2,2)
   if(globalThis.regalia){regalia.contact(c,k,t,compact);requestAnimationFrame(draw);return}
   light(c,0,0,.68,'#ffd14d',1-t)
   if(k===91){
    for(const [size,col] of [[.21,'#a0240b'],[.13,'#ff962a'],[.045,'#fffacc']]){
     c.globalAlpha=1-t*t;c.lineWidth=size*(1-t);c.strokeStyle=col;c.beginPath()
     c.arc(-.55,0,.64,-1.6+t*2,Math.min(1.5,.58+t*5));c.stroke()
    }
    spray(c,k,0,0,t,9,'#ffe289')
   }else{
    ring(c,0,0,.19+.54*Math.sqrt(t),.94,'#ff6e09',1-t,.13*(1-t))
    for(let i=0;i<7;i++){
     c.rotate(tau/7);c.beginPath();c.moveTo(.13,0)
     c.quadraticCurveTo(.42,-.21,.34+t*.56,.32);c.quadraticCurveTo(.38,0,.13,0)
     c.fillStyle=i%2?'#ff9400':'#fff0a0';c.globalAlpha=1-t;c.fill()
    }
   }
   requestAnimationFrame(draw)
  }
  draw(start)
 }
 return {roles,show,cast,strike,has:n=>!!roles[n]}
})()
