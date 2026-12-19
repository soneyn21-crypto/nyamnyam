// Third-form actors. Rest plates use a 300-unit skeleton. During forceful
// changes of silhouette the painted keys take over, including the return arc.
globalThis.regalia=(()=>{
 const {PI,sin,cos,exp,min,max}=Math,tau=2*PI
 const sat=v=>min(1,max(0,v)),smooth=v=>sat(v)**2*(3-2*sat(v))
 const units={
  93:['심해의 연회왕','바다 연회 플래터','sea100','#30efeb',3,'촉수 쇄도'],
  94:['장미 성채의 군주','웨딩 케이크','realm1','#ff82bc',4,'왕관 결계'],
  95:['황금깃 봉황','로스트 치킨 연회','realm1','#ffc730',5,'황금 깃비'],
  96:['구절룡','구절판','realm0','#79ed3c',6,'아홉 숨결'],
  97:['콰트로 전차왕','콰트로 대왕 피자','realm1','#ffa116',7,'사색 톱날'],
  98:['홍련 마왕','마라 대연회','realm0','#ff3624',8,'마라 겁화'],
  99:['태양 재규어','피에스타 플래터','realm0','#ffb023',9,'태양의 발톱']
 }
 const hues={91:'#ff6b16',92:'#ff4413',100:'#28dfff'}
 const color=n=>units[n]?.[3]||hues[n]
 const cue={91:0,92:1,100:2},icon=n=>units[n]?.[4]??cue[n]
 const cache={}
 function tex(name){
  if(!cache[name]){let a=new Image();a.src='art/v53/'+name+'.webp';cache[name]=a}
  return cache[name]
 }
 const sheet=n=>'0'+n+'-m3',plate=n=>'0'+n+'-3-'+(n===99?462:512)
 function warm(n){
  const files=['sigil']
  if(n===92)files.push('wing')
  if(n===92||n===98)files.push('nova')
  if(units[n])files.push(sheet(n),plate(n))
  return files.map(tex)
 }
 // pivot x/y, signed arc, delay, contour. Rigid attachments are composited
 // outside-in so joints disappear behind the collar, shield or shoulder.
 const bones={
  93:[[112,189,11,1,[0,157,39,173,70,173,113,189,99,211,66,261,0,262]],
      [137,194,-7,.3,[101,209,108,186,146,168,171,180,216,226,200,260,127,259]],
      [249,193,8,.6,[236,206,248,180,291,170,300,252,252,251]],
      [191,137,-4,0,[155,80,206,43,300,39,300,173,262,182,234,167,210,191,178,154,155,130]]],
  94:[[239,169,6,.18,[209,5,300,5,300,151,268,182,253,238,229,236,231,192,212,186,212,137,229,132]],
      [106,162,-4,.85,[0,130,80,99,137,144,112,197,48,257,0,266]],
      [155,131,-3,.5,[115,43,151,22,186,26,191,117,180,133,134,119]]],
  95:[[121,139,14,.21,[0,5,111,5,126,66,109,87,133,134,111,158,37,172,0,144]],
      [126,179,-9,1,[0,173,72,160,109,167,132,189,82,266,0,258]],
      [166,131,-5,.48,[116,13,228,27,215,114,174,141,139,117]],
      [217,164,-6,.2,[189,138,296,30,300,126,229,178,206,182]]],
  96:[[86,171,6,.2,[24,86,99,74,139,105,108,139,81,145,51,130]],
      [94,176,-5,.7,[10,104,63,115,96,159,117,186,58,180,14,156]],
      [155,128,-6,1.4,[124,93,130,43,219,37,205,85,158,104]],
      [152,150,5,.49,[125,95,153,82,197,100,184,135,174,149,133,148]],
      [187,166,6,1.9,[188,102,230,73,264,89,251,124,217,128,197,159]],
      [203,173,-5,2.4,[219,138,255,111,292,126,289,159,241,155,220,168]],
      [199,187,6,1.3,[200,166,231,148,269,160,264,189,213,200]],
      [235,211,6,.3,[229,197,260,182,300,192,300,245,264,234]],
      [116,190,-4,2.7,[52,158,110,150,124,180,89,199,62,198]]],
  97:[[111,124,-4,.7,[25,36,190,36,163,119,119,107,65,129]],
      [237,134,9,.2,[178,119,178,76,300,66,300,194,202,194,186,166]],
      [123,159,3,.3,[64,119,128,102,190,132,179,167,125,158,96,165]]],
  98:[[92,142,8,.2,[0,12,98,36,91,100,58,153,0,169]],
      [211,143,-8,.4,[210,29,299,20,299,175,250,160,213,108]],
      [114,143,7,1,[60,143,100,121,129,136,98,176,52,192,47,164]],
      [220,142,-7,1.1,[210,121,251,147,282,138,296,182,224,179]],
      [160,124,-6,.6,[96,34,199,39,218,121,177,135,131,116]]],
  99:[[115,130,4,1.2,[31,119,79,38,162,16,222,72,179,102,141,128,95,167,47,164]],
      [72,219,-12,.8,[1,123,75,144,61,204,81,229,43,245,0,227]],
      [201,142,-6,.1,[139,85,165,62,287,69,297,163,240,165,180,126]],
      [173,201,5,.9,[167,165,226,170,215,217,213,278,151,277,154,218]]]
 }
 const layers=new Map()
 function split(n,img){
  if(layers.has(n))return layers.get(n)
  const dim=img.width,k=dim/300
  function surface(){let a=document.createElement('canvas');a.width=a.height=dim;let g=a.getContext('2d');g.scale(k,k);return g}
  const base=surface();base.drawImage(img,0,0,300,300)
  const parts=bones[n].map(([x,y,angle,lag,points])=>{
   const mask=new Path2D();for(let i=0;i<points.length;i+=2)mask.lineTo(points[i],points[i+1]);mask.closePath()
   const g=surface();g.clip(mask);g.drawImage(base.canvas,0,0,300,300)
   base.save();base.globalCompositeOperation='destination-out';base.fill(mask);base.restore()
   return {x,y,angle,lag,tile:g.canvas}
  })
  // Bleed the joint edges under their pivots to keep transparent seams out.
  const seam=surface();seam.drawImage(base.canvas,0,0,300,300)
  for(const {x,y,tile} of parts){
   seam.save();seam.beginPath();seam.arc(x,y,18,0,tau);seam.clip()
   seam.drawImage(tile,0,0,300,300);seam.restore()
  }
  const rig={base:seam.canvas,parts};layers.set(n,rig);return rig
 }
 // Mouth and weapon tracks measured on drawing 0, anticipation, hit and recovery.
 const sockets={
  93:[[247,131],[177,219],[157,218],[271,172],[221,198]],
  94:[[174,105],[250,85],[227,119],[226,63],[239,78]],
  95:[[202,96],[81,93],[111,130],[238,146],[140,110]],
  96:[[190,115],[190,115],[171,139],[247,127],[202,120]],
  97:[[148,133],[239,136],[222,93],[239,141],[220,130]],
  98:[[177,108],[177,108],[159,79],[186,115],[167,110]],
  99:[[261,132],[185,216],[139,114],[272,117],[220,163]]
 }
 // rest frequency, rise, anticipation, recoil, travel, secondary lag
 const beats={93:[2.15,4,6,9,7,.26],94:[1.82,2,5,4,3,.12],
  95:[3.94,11,10,21,13,.17],96:[2.33,3,9,8,8,.4],
  97:[2.72,1.3,3,5,9,.08],98:[2.01,3,7,7,6,.23],99:[3.15,3,14,15,18,.15]}
 function actor(c,n,f){
  const {t,draw,hit,load,shout,trail}=f,s=sin(2.7*t),air=n===95
  const hd=f.intro&&cache['stage'+n]?.naturalWidth,z=hd?cache['stage'+n]:tex(sheet(n)),im=tex(plate(n)),a=f.action
  const index=a<0?0:a<.115?0:a<.225?1:a<.35?2:a<.47?3:a<.60?4:a<.72?5:a<.85?6:a<.94?7:0
  const key=z.naturalWidth?index:0
  const [tempo,rise,crouch,liftUp,stride,lagStep]=beats[n]
  const wave=sin(t*tempo),follow=f.echo*trail
  const dy=rise*wave+load*crouch-liftUp*shout+draw*(air?-7:crouch*.65)
    +hit*(n===99?-10:n===95?12:n===97?1:3)+follow*3
  const dx=stride*(hit-.64*draw-.24*trail)+wave*(n===93?2.8:n===99?2:0)
  const size=1.03+(air?.025:0),lift=(n===99?-4:11)
  c.save();c.translate(500,500);c.scale(-size*10/3,size*10/3);c.translate(-150+dx,-150+dy+lift)
  const [jaw,rest,back,front,after]=sockets[n]
  let p=key===4?front:key===5?after:key&&key<4?back:rest
  if(key||!im.naturalWidth){
   if(hd)c.drawImage(z,key%4*384,(key>>2)*384,384,384,0,0,300,300)
   else if(z.naturalWidth)c.drawImage(z,key*192,0,192,192,0,0,300,300)
  }else{
   const {base,parts}=split(n,im)
   c.drawImage(base,0,0,300,300)
   for(let i=parts.length-1;i>=0;i--){
    const {x,y,angle,lag,tile}=parts[i]
    const u=sin(t*tempo-lag-i*lagStep)+.2*cos(2*t*tempo-lag)
    const rotation=angle*(.66*u+.68*load-.92*shout+draw*.32+.17*follow)*PI/180
    c.save();c.translate(x,y);c.rotate(rotation);c.drawImage(tile,-x,-y,300,300);c.restore()
    if(i==={93:1,94:0,95:0,96:3,97:1,98:4,99:3}[n]){
     const vx=rest[0]-x,vy=rest[1]-y
     p=[x+vx*cos(rotation)-vy*sin(rotation),y+vx*sin(rotation)+vy*cos(rotation)]
    }
   }
  }
  c.restore()
  const pin=([x,y])=>({x:500-(x-150+dx)*size*10/3,y:500+(y-150+dy+lift)*size*10/3})
  if(f.silkTime!==undefined)f.mantle=pin([150,150])
  return {mouth:pin(jaw),tip:pin(p),upper:pin(key?[241,88]:[192,68]),lower:pin(key?[237,164]:[255,198])}
 }
 function stamp(c,id,x,y,w,h=w,angle=0,alpha=1,name='sigil',reverse=false){
  const tile=globalThis.stdPower?.low&&globalThis.stdBattleFx?.compactArt?.get('crown-'+name)
  const im=tile||tex(name)
  if(!tile&&!im.naturalWidth||alpha<=0||w<.0001||h<.0001)return
  c.save();c.globalAlpha*=sat(alpha);c.translate(x,y);c.rotate(angle);if(reverse)c.scale(-1,1)
  const side=tile?tile.width/4:256
  c.drawImage(im,id%4*side,Math.floor(id/4)*side,side,side,-w/2,-h/2,w,h)
  c.restore()
 }
 function halo(c,x,y,r,hue,alpha){
  if(r<.001||alpha<=0)return
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,hue);g.addColorStop(1,hue+'00')
  c.save();c.globalAlpha*=sat(alpha);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function nova(c,x,y,w,t){
  if(t<0||t>=1)return
  const frame=7.99*t,i=Math.floor(frame),scale=w*(.77+.31*smooth(t*2))
  stamp(c,i,x,y,scale,scale,0,1-smooth((t-.8)*5),'nova')
  if(i<7)stamp(c,i+1,x,y,scale,scale,0,smooth(frame-i),'nova')
 }
 function shard(c,x,y,dx,dy,w,col){
  const d=Math.hypot(dx,dy)||1,nx=w*dy/d,ny=-w*dx/d
  c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(x+.25*dx+nx,y+.25*dy+ny);c.lineTo(x+dx,y+dy);c.lineTo(x+.38*dx-nx,y+.38*dy-ny);c.fill()
 }
 // Compression -> crack propagation -> ejection -> ballistic fall. The scar
 // stays at contact, even when the target recoils or is killed on that tick.
 function fracture(c,t,col,lite,seed=0){
  const drive=1-exp(-17*t),fade=1-smooth((t-.38)/.62)
  c.save();c.globalAlpha*=fade
  c.save();c.scale(1,.44)
  halo(c,0,0,.99*drive,'#1b0918',.92)
  for(let j=0;j<(lite?5:10);j++){
   const a=j*2.4+seed,reach=drive*(.62+.67*(j%5)/4)
   c.save();c.rotate(a)
   c.beginPath();c.moveTo(0,0);c.lineTo(reach*.36,.05);c.lineTo(reach*.54,-.057);c.lineTo(reach*.77,.03);c.lineTo(reach,0)
   c.strokeStyle='#23101a';c.lineWidth=.057*(1-.81*t);c.stroke()
   c.strokeStyle=col;c.lineWidth=.022*(1-t);c.stroke()
   c.restore()
  }
  c.restore()
  for(let j=0;j<(lite?7:18);j++){
   const a=j*2.399+seed,vel=1.18+(j%4)*.39,life=.68+.08*(j%5)
   const u=sat((t-.019*(j%3))/life)
   if(u<=0||u>=1)continue
   const x=(cos(a)*vel+.16)*u,y=.31*sin(a)*u-vel*1.5*u*(1-u)
   const r=(.033+.015*(j%5))*(1-u*u)
   c.save();c.translate(x,y);c.rotate(a+u*(j%2?7:-5))
   c.beginPath();c.moveTo(-r,-r);c.lineTo(.56*r,-1.31*r);c.lineTo(1.2*r,.23*r);c.lineTo(.15*r,1.3*r);c.lineTo(-r,.46*r);c.closePath()
   c.fillStyle='#241328';c.fill()
   shard(c,-r,-r,r*2,r*.7,r*.48,j%3?col:'#ffefbf')
   c.restore()
  }
  c.restore()
 }
 function burst(c,t,col,lite){
  if(t<0||t>=1)return
  const r=1-exp(-8*t)
  c.save();c.globalAlpha*=1-t*t
  if(typeof impactPrefs==='undefined'||impactPrefs.flash)halo(c,0,0,.85,col,exp(-8*t))
  for(let i=0;i<(lite?7:16);i++){
   const a=2.401*i,k=.52+.18*(i%5),x=cos(a)*k,y=sin(a)*k
   shard(c,x*r*r,y*r*r,x*(.24+r-r*r),y*(.24+r-r*r),.062*(1-t)**2,i%3?col:'#ffffde')
  }
  if(t<.34){
   const f=(1-t/.34)**2
   for(let j=0;j<6;j++)shard(c,0,0,cos(j*PI/3)*f,sin(j*PI/3)*f,.085*f,'#fff8d6')
  }
  c.restore()
 }
 function contact(c,n,t,lite){
  c.save();c.scale(.75,.75)
  const col=color(n)
  if(n===91||n===99||n===97)fracture(c,t,col,lite,n)
  if(n===99)stamp(c,9,0,0,1.37,1.02,-.22,1-t)
  if(n===94||n===95)shard(c,-.78,0,1.58,0,.084*(1-t),'#fff4a3')
  if(n===92||n===98)nova(c,0,0,1.34,.48+t*.52)
  burst(c,t,col,lite);c.restore()
 }
 // Primary damage has already landed. Retain only the moving wake and
 // short-lived material moving through the contact point, never a tether.
 function trail(c,n,r,t,key,skill){
  const col=color(n),fade=1-smooth(t),dir=key==='left'||key==='upper'?-1:key==='tip'?0:1
  const h=min(48,r*.29)*(skill?1.15:.73)
  c.save();c.globalAlpha=fade
  if(n===91||n===99){
   const x=r*(.45+.55*t)
   c.beginPath();c.moveTo(x,6);c.quadraticCurveTo(r*.77,-h*.75,r+14,1);c.quadraticCurveTo(.82*r,-h*.36,x,6)
   c.fillStyle=col;c.fill()
   shard(c,r-28,-3,42,6,3*fade,'#fff8a6')
  }else if(n===98||n===100){
   const p=r*smooth(t),w=r-p
   stamp(c,n===100?11:8,p+w*.5,0,w+6,h*(1.25+.24*sin(20*t)))
   for(let i=0;i<12;i++){
    const q=(i*.31+t*.9)%1
    shard(c,p+q*w,sin(4*i+t*8)*h*(.26+t*.46),11+14*q,cos(i)*9,1.6*fade,i%2?col:'#fffbe0')
   }
  }else{
   let count=n===92?3:n===95?2:1
   for(let j=0;j<count;j++){
    const u=sat(.52+.48*t+j*.14),y=sin(u*PI)*h*(dir||1)*(j%2?.9:.57)
    const x=r*u,theta=-y/(r-x+5)
    if(n===94){shard(c,x,y,r-x,-y,4,col);shard(c,x,y,r-x,-y,1.6,'#ffffff')}
    else if(n===93){
     for(let i=0;i<10;i++){
      const u=i/10
      c.fillStyle=i%2?'#55eded':'#44217f';c.beginPath();c.arc(x+(r-x)*u,11*sin(PI*u)*cos(t*8),max(.3,5*(1-u)),0,tau);c.fill()
     }
    }else{
     stamp(c,n===92?10:icon(n),x,y,h*(n===92?1.76:1.35),h,theta-(n===95?.72:0))
    }
   }
  }
  c.restore()
 }
 function entrance(c,n,x,y,size,ms,lite){
  c.save();c.translate(x,y);c.scale(size,size)
  const t=ms/1000
  if(n===92||n===98){
   nova(c,0,-.05,1.52,(t-.18)/1.92)
   nova(c,0,.11,1.25,(t-1.6)/.91)
  }else if(units[n]){
   const k=smooth((t-.29)/.76)*(1-smooth((t-1.7)/.8))
   for(const side of [-1,1]){
    const drift=n===95?sin(t*4)*.16:0
    stamp(c,icon(n),side*(.18+.32*k),.31-.48*k+drift,.72*k,.86*k,side*.19,.79*k,'sigil',side<0)
   }
  }
  if(t>=2.04&&t<=2.94){
   c.translate(0,.36);c.scale(.52,.46);fracture(c,(t-2.04)/.9,color(n),lite,n)
  }
  c.restore()
 }
 function signature(c,n,p,size,ms,lite){
  const t=(ms-2040)/670,u=sat((ms-1630)/410)
  const {x,y}=p.tip
  if(ms<1630||t>1)return
  c.save();c.translate(x,y);c.scale(size,size)
  const col=color(n)
  if(t<0)halo(c,0,0,.17*u,col,.77*u)
  else{
   const d=1-exp(-7*t)
   if(n===94){
    for(let i=-2;i<=2;i++)shard(c,.07*i,.28,.023*i,-.4*d,.035*(1-t),i%2?col:'#fff6ed')
   }else if(n===98)nova(c,-.19,0,.57,.45+.55*t)
   else stamp(c,icon(n),-.23*d,.065*d,.42,.42,-.27,1-t,'sigil',true)
   c.scale(.3,.3);burst(c,t,col,lite)
  }
  c.restore()
 }
 // A short, dark pressure front gives the hot edge contrast even on grass.
 // Its far side runs up the lane, then the heavy chips overtake the rim.
 const fault=new Path2D('M0 0 L.21 -.054 .34 .012 .57 -.065 .76 -.031 .98 .072 .73 .003 .56 .027 .35 .085 .23 .042Z')
 const chipBody=new Path2D('M-.93 -.53 L-.22 -1.16 .83 -.53 1 .46 .13 .92 -.79 .49Z')
 const chipFace=new Path2D('M-.93 -.53 L-.22 -1.16 .83 -.53 .11 .02Z')
 function rupture(c,n,t,col,lite,angle){
  if(t>=.94)return
  const hot=n===92||n===98,ice=n===100||n===93,blade=n===97||n===99
  const u=sat((t-.035)*2.35),r=.14+1.58*(1-(1-u)**4),weight=1-smooth((t-.22)*1.58)
  const edge=ice?'#beffff':hot?'#ffe65c':'#fff3cf'
  c.save()
  if(t<.45){
   c.save();c.scale(1,.43)
   c.globalAlpha=.92*weight
   const start=angle+(blade?.44:0)
   for(let j=0;j<3;j++){
    const a=start+j*2.094+t*.57,b=a+1.53+.16*j
    c.beginPath();c.arc(0,0,r,a,b);c.arc(0,0,r*(.61+.24*u),b,a,true);c.closePath()
    c.fillStyle=ice?'#071948':'#290e22';c.fill()
    c.beginPath();c.arc(0,0,r*.96,a,b-.12)
    c.lineWidth=.084*(1-u)+.012;c.strokeStyle=col;c.stroke()
    c.beginPath();c.arc(0,0,r,a+.19,b-.27)
    c.lineWidth=.037*(1-u)+.01;c.strokeStyle=edge;c.stroke()
   }
   c.restore()
  }
  if(t<.29){
   const f=1-smooth(t/.29),col2=ice?'#122778':hot?'#740323':'#250c27'
   c.save();c.rotate(angle)
   c.globalAlpha=f
   c.scale(.61+.71*(1-f),.39+.65*(1-f))
   for(let j=0;j<8;j++){
    c.rotate(PI*.25);c.save()
    c.scale((j%3===1?1.45:.78)*(blade&&j%2?.62:1),1)
    c.fillStyle=col2;c.fill(fault);c.scale(.9,.62);c.fillStyle=col;c.fill(fault)
    c.restore()
   }
   if(impactPrefs.flash){
    shard(c,-.66,0,2.38,0,.14*f,edge)
    shard(c,0,-.73,0,1.46,.09*f,'#fff')
   }
   c.restore()
  }
  // Choose the material and fan direction by the attacker's element.
  for(let j=0;j<(lite?6:10);j++){
   const v=(t-.025*(j%4))*(1.24+.08*(j%3))
   if(v<=0||v>=1)continue
   const a=n+j*2.4,dx=cos(a)*1.54+.47*cos(angle)
   const dy=.54*sin(a)+.33*sin(angle),h=.68+.26*(j%4)
   const x=dx*v,y=dy*v-h*4*v*(1-v)
   const s=(.056+.019*(j%4))*(1-v*v)
   c.save();c.translate(x,y);c.rotate(ice||hot?Math.atan2(dy+4*h*(v*2-1),dx)+PI/2:a+v*8)
   c.scale(s,s*(ice?2.25:hot?1.75:1))
   c.globalAlpha=1-smooth((v-.66)*3)
   c.fillStyle=ice?'#08399d':hot?'#670421':'#221321';c.fill(chipBody)
   c.fillStyle=j%2?col:edge;c.fill(chipFace)
   if(ice||hot)shard(c,0,-.72,0,1.75,.23,edge)
   c.restore()
  }
  c.restore()
 }
 function cast(c,a,t,W,H,lite){
  const n=a.sovereign,col=color(n),x=a.cx*W/100,y=a.cy*H/100,r=min(a.w*W,a.h*H)/100
  if(!(r>0))return
  const k=1-exp(-16*t),fade=1-smooth((t-.49)/.51)
  const dir=x<W*.5?1:-1
  c.save();c.translate(x,y);c.scale(r,r)
  if(a.echo){
   c.save();c.translate(x,y);c.scale(r,r)
   stamp(c,icon(n),0,0,1.44,1.44,0,1-smooth(t))
   burst(c,t,col,true);c.restore();return
  }
  const targets=a.contacts??=a.hits.map(([px,py])=>[(px*.01*W-x)/r,(py*.01*H-y)/r])
   .filter(([u,v])=>u*u+v*v>.36).slice(0,lite?3:8)
  const ground=.17
  c.save();c.translate(0,ground)
  fracture(c,t,col,lite,n)
  c.restore()
  c.save();c.globalAlpha=fade
  if(n===91){
   for(let j=-2;j<=2;j++){
    const q=sat((t-.058*Math.abs(j))*7),h=(j?1.04:1.6)*smooth(q)
    stamp(c,0,j*.47*k,ground-h*.34,.92,h,j*.22)
   }
  }else if(n===92||n===98){
   const width=W/r
   for(let j=0;j<(lite?7:15);j++){
    const u=(.21+j*.619+t*.34)%1,z=u*width-x/r
    shard(c,z,.17,z*.1,-(.08+.48*sin(j+t*10)**2)*(1-t),.053,j%2?'#ff3500':'#ffd124')
   }
   if(n===92){
    for(let j=0;j<(lite?3:6);j++){
     const q=sat((t-.046*j)*2.4),z=dir*(.45+j*.92)
     stamp(c,10,z+.8*(1-q)*dir,-1.65*(1-q),.92,.47,dir*2.05,1-q**4)
     if(q>.64)nova(c,z,.01,.89,(q-.64)/.36*.43+.44)
    }
    stamp(c,1,dir*(.18+3.71*t),-.25*sin(t*6),1.64,1.42,-.74,1-t,'sigil',dir<0)
    nova(c,0,0,2.03,.4+t*.63)
   }else{
    const reach=dir>0?(W-x)/r:x/r
    stamp(c,8,dir*reach*.5,0,reach,1.32+.21*sin(t*31),0,.88,'sigil',dir<0)
    for(let j=0;j<3;j++)nova(c,dir*j*.84,0,1.64,.46+t*.62-j*.093)
   }
  }else if(n===93){
   const points=[[0,0]]
   for(const pt of targets)if(points.length<(lite?3:6)&&points.every(p=>Math.hypot(p[0]-pt[0],p[1]-pt[1])>1.1))points.push(pt)
   for(const [j,[a,b]] of points.entries()){
    const u=smooth((t-j*.025)*6)*(1-.85*smooth((t-.48)*2))
    stamp(c,3,a,b+.29-.48*u,1.52-.28*u,1.84*u,.13*sin(j+t*7))
   }
  }else if(n===94){
   for(let i=-3;i<=3;i++){
    const h=(i%2?.66:1.38)*k
    shard(c,i*.25,.12,i*.04,-h,.063,'#d52866')
    shard(c,i*.25,.12,i*.04,-h,.028,'#ffe7c0')
   }
   stamp(c,4,0,.31-.53*k,1.57,1.69*k)
  }else if(n===95){
   for(let i=0;i<(lite?4:9);i++){
    const q=(t*1.47+i*.342)%1,u=cos(i*2.4)*1.5
    stamp(c,5,u-(1-q)*.8,-1.15*(1-q),.97,.97,.18,sin(q*PI))
    if(q>.72)shard(c,u,.11,-.41,-.65,(1-q)*.34,'#fff3a7')
   }
  }else if(n===96){
   for(let j=0;j<3;j++){
    const u=sat(t*1.52-j*.103),dx=dir*(.48+u*4.6)
    stamp(c,6,dx-.43*dir,.24*sin(u*9+j),1.6,1.12,j*.14-.14,1-u*u,'sigil',dir<0)
    for(let i=0;i<4;i++)shard(c,dx-dir*i*.23,.26*sin(12*u+i),-.26*dir,.04,.052,'#bcff21')
   }
  }else if(n===97){
   const ox=(a.x*W*.01-x)/r,oy=(a.y*H*.01-y)/r
   for(let j=-1;j<=1;j++){
    const a0=Math.atan2(-oy,-ox)+j*.37,d=Math.hypot(ox,oy)*(.86+.39*t)
    stamp(c,7,ox+cos(a0)*d,oy+sin(a0)*d,1.19,.94,a0)
   }
  }else if(n===99){
   for(let j=0;j<3;j++){
    const u=sat((t-j*.06)*4)
    shard(c,.58+.16*j,-.58,-u*1.4,u*1.38,.081*(1-t),'#180919')
   }
   stamp(c,9,0,0,1.58,1.72,-.14,1-t)
  }else if(n===100){
   const z=dir*(.08+4*t)
   stamp(c,2,z,-.54*sin(t*PI),2.36,1.8+.23*sin(t*11),-.13*dir,1-t*t,'sigil',dir<0)
   for(let j=0;j<(lite?8:24);j++){
    const q=(j*.37+t)%1,dx=z-dir*q*2
    shard(c,dx,.09-.51*sin(q*PI),-.16*dir,-cos(j)*.33,.042,j%2?'#1555aa':'#bafaff')
   }
  }
  c.restore()
  for(const [i,[a,b]] of targets.entries()){
   c.save();c.translate(a,b);c.scale(.62,.62)
   burst(c,t,col,true)
   if(!lite&&i<4&&Math.hypot(a,b)>.84)fracture(c,t,col,true,n+i)
   c.restore()
  }
  rupture(c,n,t,col,lite,Math.atan2(y-a.y*H*.01,x-a.x*W*.01))
  c.scale(1.09,1.09);burst(c,t,col,lite);c.restore()
 }
 let last=-Infinity
 function accent(n){
  const now=performance.now()
  if(now-last<220)return
  last=now
  // Voice-stealing and volume are handled by the combat mix.
  globalThis.combatAudio?.accent?.(n===99?'slice':n===94?'magic':n===100?'wave':n===97?'jab':'area')
 }
 return {units,actor,plate,tex,warm,trail,signature,entrance,cast,contact,accent,color}
})()
