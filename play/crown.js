// Third-form actors. Rest plates use a 300-unit skeleton. During forceful
// changes of silhouette the painted keys take over, including the return arc.
globalThis.regalia=(()=>{
 const {PI,sin,cos,exp,min,max}=Math,tau=2*PI
 const sat=v=>min(1,max(0,v)),smooth=v=>sat(v)**2*(3-2*sat(v))
 const units={
  ...imperial.units,
  93:['심해의 연회왕','바다 연회 플래터','sea100','#30efeb',3,'촉수 쇄도'],
  94:['흑장미 폭룡','웨딩 케이크','realm1','#ff3762',4,'홍옥의 포효'],
  95:['황금깃 봉황','로스트 치킨 연회','realm1','#ffc730',5,'황금 깃비'],
  96:['구절룡','구절판','realm1','#79ed3c',6,'아홉 숨결'],
  97:['콰트로 전차왕','콰트로 대왕 피자','realm1','#ffa116',7,'사색 톱날'],
  98:['홍련 마왕','마라 대연회','realm0','#ff3624',8,'마라 겁화'],
  99:['태양 재규어','피에스타 플래터','realm0','#ffb023',9,'태양의 발톱']
 }
 const hues={57:'#ffc46a',58:'#ff9a4a',59:'#ff7a2c',60:'#ffb27a',91:'#ff6b16',92:'#ff4413',100:'#28dfff',101:'#8fe6ff',102:'#9fe070',103:'#ffb02e',104:'#ffd52e',105:'#9fdcff',106:'#ff9a3c',107:'#c9f56a',108:'#ffc93c',109:'#58d8e6',110:'#c68bff',111:'#ffd84a',112:'#ff7a3a',113:'#ffc860',114:'#8fd8ff',115:'#ffb84a',116:'#c9f56a',117:'#58d8e6',118:'#ff9ad0',119:'#ff7a3a',120:'#ffd75a',121:'#ff6a9a'}
 const color=n=>units[n]?.[3]||hues[n]
 const cue={91:0,92:1,100:2,57:0,58:0,59:1,60:1,101:3,102:3,103:1,104:2,105:3,106:0,107:3,108:0,109:3,110:0,111:2,112:1,113:0,114:3,115:3,116:2,117:3,118:3,119:1,120:2,121:0},icon=n=>units[n]?.[4]??cue[n]
 const cache={}
 function tex(name){
  if(!cache[name]){let a=new Image();a.src='art/v53/'+name+'.webp?v=21';cache[name]=a}
  return cache[name]
 }
 const sheet=n=>'0'+n+'-m3',plate=n=>'0'+n+'-3-'+(window.yori53?.['0'+n]?.static?.[2]||512)
 function warm(n){globalThis.finale?.warm(n);
  const files=['sigil']
  if(n===92)files.push('wing')
  if(n===92)files.push('nova')
  if(units[n]){files.push(sheet(n),plate(n));imperial.warm(n)}
  return files.map(tex)
 }
 // Mouth and weapon tracks measured on drawing 0, anticipation, hit and recovery.
 const sockets={
  93:[[204,132],[247,193],[235,207],[267,179],[252,190]],
  94:[[261,76],[261,76],[249,59],[273,86],[266,80]],
  95:[[199,87],[271,42],[260,36],[276,73],[266,58]],
  96:[[213,86],[213,86],[199,77],[220,93],[216,90]],
  97:[[243,124],[260,198],[247,188],[270,209],[259,201]],
  98:[[244,120],[244,120],[235,100],[254,131],[249,124]],
  99:[[220,115],[268,166],[248,142],[277,190],[274,171]]
 }
 // rest frequency, rise, anticipation, recoil, travel, secondary lag
 const beats={93:[2.15,4,6,9,7,.26],94:[2.46,4,8,10,7,.19],
  95:[3.94,11,10,21,13,.17],96:[2.33,3,9,8,8,.4],
  97:[2.72,1.3,3,5,9,.08],98:[2.01,3,7,7,6,.23],99:[3.15,3,14,15,18,.15]}
 // Anticipation, silhouette change, impact hold and recovery vary per attack.
 const timings={
  93:[.094,.19,.28,.445,.61,.74,.83,.954],94:[.11,.23,.34,.462,.588,.71,.87,.952],
  96:[.07,.181,.316,.454,.594,.731,.873,.958],95:[.072,.17,.29,.449,.573,.704,.84,.94],97:[.123,.249,.357,.471,.628,.755,.86,.96],
  98:[.075,.181,.318,.433,.646,.751,.86,.945],99:[.11,.217,.332,.46,.567,.666,.81,.93]}
 function actor(c,n,f){
  if(n<91)return imperial.leader(c,n,f,tex(plate(n)),tex(sheet(n)))
  const {t,draw,hit,load,shout,trail}=f,s=sin(2.7*t),air=n===95
  const hd=f.intro&&(f.stage||cache['stage'+n])?.naturalWidth,z=hd?(f.stage||cache['stage'+n]):tex(sheet(n)),im=tex(plate(n)),a=f.action
  const marks=timings[n]
  const index=a<0?0:marks.reduce((k,v)=>k+(a>=v),0)%8
  const key=z.naturalWidth?index:0
  const [tempo,rise,crouch,liftUp,stride]=beats[n]
  const wave=sin(t*tempo),follow=f.echo*trail
  const dy=rise*(air?1:.5)*wave+load*crouch-liftUp*shout+draw*(air?-7:crouch*.65)
    +hit*(n===99?-10:n===95?12:n===97?1:3)+follow*3
  const dx=stride*(hit-.64*draw-.24*trail)+wave*(n===93?2.8:n===99?2:0)
  const size=1.03+(air?.025:0),lift=(n===99?-4:11)
  c.save();c.translate(500,500);c.scale(-size*10/3,size*10/3);c.translate(-150+dx,-150+dy+lift)
  const [jaw,rest,back,front,after]=sockets[n]
  let p=key===4?front:key===5?after:key&&key<4?back:rest
  if(f.theatre){
   // Keep a single resolution throughout a close-up. Never promote a board
   // strip to full screen on a cache miss or on a slower connection.
   if(hd&&z.naturalWidth===2880){
    const cell=key?12+key:Math.floor((t*tempo/tau%1)*12)
    c.drawImage(z,cell%5*576,Math.floor(cell/5)*576,576,576,0,0,300,300)
   }else if(im.naturalWidth)c.drawImage(im,0,0,300,300)
  }else if(f.intro&&!hd&&im.naturalWidth){
   c.drawImage(im,0,0,300,300)
  }else if(key||!im.naturalWidth){
   if(hd)c.drawImage(z,key%4*384,(key>>2)*384,384,384,0,0,300,300)
   else if(z.naturalWidth)c.drawImage(z,key*192,0,192,192,0,0,300,300)
  }else{
   if(f.intro)c.drawImage(im,0,0,300,300)
   else imperial.rest(c,n,im,t*tempo,300)
  }
  c.restore()
  const pin=([x,y])=>({x:500-(x-150+dx)*size*10/3,y:500+(y-150+dy+lift)*size*10/3})
  if(n===96)return imperial.nine(c,f,pin,key)
  if(f.lit&&n===98){
   c.save();c.translate(500+500*size-dx*size*10/3,500-500*size+(dy+lift)*size*10/3);c.scale(-size,size)
   imperial.furnace(c,f,{x:p[0]*10/3,y:p[1]*10/3});c.restore()
  }
  if(f.lit&&n===97){
   const rim=pin([112,219]);imperial.shine(c,rim.x,rim.y,104,'#ffab1b',.12+.77*draw)
  }
  return {mouth:pin(n===94||n===98?p:jaw),tip:pin(p),upper:pin(key?[241,88]:[192,68]),lower:pin(key?[237,164]:[255,198])}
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
  halo(c,0,0,.99*drive,'#4a240e',.55)
  for(let j=0;j<(lite?5:10);j++){
   const a=j*2.4+seed,reach=drive*(.62+.67*(j%5)/4)
   c.save();c.rotate(a)
   c.beginPath();c.moveTo(0,0);c.lineTo(reach*.36,.05);c.lineTo(reach*.54,-.057);c.lineTo(reach*.77,.03);c.lineTo(reach,0)
   c.strokeStyle='#4a240e';c.lineWidth=.057*(1-.81*t);c.stroke()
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
   c.fillStyle='#5b3017';c.fill()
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
 function crest(c,n,t,lite){
  if(!(n>=91&&n<=100&&t>=0&&t<1))return
  const q=1-(1-t)**3,f=(1-t*t)**2,z=.48+q*1.12
  const theme=window.nyamWardrobe?.active?.mark
  if(theme){stamp(c,theme,0,-q*.18,z*1.15,z,theme===5?q*.84:0,f);return}
  switch(n){
   case 91:stamp(c,0,0,-q*.16,z*1.25,z*.87,0,f);break
   case 92:stamp(c,1,0,-q*.44,z,z,-.33+q*.42,f);break
   case 93:stamp(c,3,0,-q*.12,z,z,q*1.24,f);break
   case 94:stamp(c,4,0,-q*.23,z*.94,z,0,f);break
   case 95:stamp(c,5,.35-q*.59,q*.6-.52,z,z,.52,f);break
   case 96:stamp(c,6,0,-.12,z,z,-q*1.07,f);break
   case 97:stamp(c,7,0,0,z,z,q*2.64,f);break
   case 98:stamp(c,8,.55-q,-.2+.36*q,z*1.32,z*.84,-.38,f);break
   case 99:stamp(c,9,q*.31-.15,.43*q-.22,z,z*.94,-.22,f);break
   case 100:stamp(c,2,q*.4-.2,-.23*q,z*1.4,z,0,f);break
  }
 }
 function contact(c,n,t,lite){
  c.save();c.scale(.75,.75)
  const col=color(n)
  if(n===91||n===99||n===97)fracture(c,t,col,lite,n)
  crest(c,n,t,lite)
  if(n===94||n===95)shard(c,-.78,0,1.58,0,.084*(1-t),'#fff4a3')
  if(n===98)imperial.detonate(c,t,lite)
  if(n===92)nova(c,0,0,1.34,.48+t*.52)
  burst(c,t,col,lite);c.restore()
 }
 // Primary damage has already landed. Retain only the moving wake and
 // short-lived material moving through the contact point, never a tether.
 function trail(c,n,r,t,key,skill){
  if(n<=90||n===96||n===98)return imperial.trail(c,n,r,t,key,skill)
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
  if(n>=91&&n<=100){
   if(t>.14&&t<1.08)crest(c,n,(t-.14)/.94,lite)
   if(t>1.86&&t<2.65){
    c.save();c.translate(0,.3);c.scale(1.15,.66)
    crest(c,n,(t-1.86)/.79,lite);c.restore()
   }
  }
  if(n===92){
   nova(c,0,-.05,1.52,(t-.18)/1.92)
   nova(c,0,.11,1.25,(t-1.6)/.91)
  }else if(n<91||n===96||n===98){
   const u=(t-.72)/1.08
   if(u>0&&u<1){c.save();if(n===98)c.translate(0,.38);c.scale(.64,.61);c.globalAlpha=.66;imperial.badge(c,n,u,lite);c.restore()}
  }else if(units[n]&&n!==94){
   const k=smooth((t-.29)/.76)*(1-smooth((t-1.7)/.8))
   for(const side of [-1,1]){
    const drift=n===95?sin(t*4)*.16:0
    stamp(c,icon(n),side*(.18+.32*k),.31-.48*k+drift,.72*k,.86*k,side*.19,.79*k,'sigil',side<0)
   }
  }
  if(n!==94&&n!==96&&n!==98&&t>=2.04&&t<=2.94){
   c.translate(0,.36);c.scale(.52,.46);fracture(c,(t-2.04)/.9,color(n),lite,n)
  }
  c.restore()
 }
 function signature(c,n,p,size,ms,lite){
  if(n<91||n===96||n===98)return imperial.arrival(c,n,p,size,ms,lite)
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
 const chipBody=new Path2D('M-1 -.1 Q-.9 -.95 -.1 -1.05 Q.85 -.95 1 .05 Q.8 .9 .1 .82 Q-.75 .8 -1 -.1Z')
 const chipFace=new Path2D('M-.74 -.16 Q-.66 -.76 -.08 -.82 Q.62 -.74 .74 0 Q.3 .3 -.2 .22 Q-.6 .16 -.74 -.16Z')
 function rupture(c,n,t,col,lite,angle){
  if(t>=.94)return
  const hot=n===92||n===98||n===103||n===104||n===106||n===112||n===119,ice=n===100||n===93||n===101||n===105||n===109||n===114||n===117||n===118,blade=n===97||n===99
  const u=sat((t-.035)*2.35),r=.14+1.58*(1-(1-u)**4),weight=1-smooth((t-.22)*1.58)
  const edge=ice?'#beffff':hot?'#ffe65c':'#fff3cf'
  c.save()
  if(t<.45){
   c.save();c.scale(1,.43)
   c.globalAlpha=.92*weight
   const start=angle+(blade?.44:0)
   for(let j=0;j<3;j++){
    const a=start+j*2.094+t*.57,b=a+1.53+.16*j
    c.beginPath();c.arc(0,0,r,a,b)
    c.quadraticCurveTo(r*.68*cos((a+b)/2),r*.68*sin((a+b)/2),r*.95*cos(a),r*.95*sin(a));c.closePath()
    c.fillStyle=ice?'rgba(60,160,235,.2)':'rgba(110,60,22,.2)';c.fill()
    c.beginPath();c.arc(0,0,r*.96,a,b-.12)
    c.lineWidth=.084*(1-u)+.012;c.strokeStyle=col;c.stroke()
    c.beginPath();c.arc(0,0,r,a+.19,b-.27)
    c.lineWidth=.037*(1-u)+.01;c.strokeStyle=edge;c.stroke()
   }
   c.restore()
  }
  if(t<.29){
   const f=1-smooth(t/.29),col2=ice?'#2b74c4':hot?'#8a2a10':'#6a3a1a'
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
   c.fillStyle=ice?'#1f6fc0':hot?'#7a2410':'#5b3017';c.fill(chipBody)
   c.fillStyle=j%2?col:edge;c.fill(chipFace)
   if(ice||hot)shard(c,0,-.72,0,1.75,.23,edge)
   c.restore()
  }
  c.restore()
 }
 // Six-star impacts. The victim stays at (0,0); the far lane flips the plume.
 // Use the same prewarmed tiles as the ultimates. No texture filters or new canvases.
 const echoTiles=[2,11,4,0,3,9,10,0,11,3,10,0,4,6,6]
 function elite(c,n,t,dir,lite){
  if(!globalThis.stdBattleFx?.compactArt?.get('crown-sigil')&&!tex('sigil').naturalWidth){
   imperial.badge(c,n,t,lite);return
  }
  const k=1-exp(-11*t),rise=1-(1-sat(t*2.2))**3,tail=1-smooth((t-.36)*1.8)
  const spread=1.22+.91*k
  switch(n){
   case 76: // crest rolls through the target
    stamp(c,2,dir*(1.55*t-.24),-.28*k,spread+.23,spread,-dir*.52*t,1,'sigil',dir<0)
    break
   case 77: // stagger the two crossing white-water cuts
    for(let j=0;j<2;j++){
     const u=sat((t-j*.095)*3.8)
     if(u)stamp(c,11,(u-.63)*.57,(j?1:-1)*(u-.63)*.5,3.1*(.4+.6*u),.89-.3*t,j?.73:-.73,tail)
    }
    break
   case 78:
    stamp(c,4,0,.21-.44*rise,spread,2.31*k,.04*dir)
    break
   case 79: // two flanking impacts followed by a heavy centre strike
    for(let j=0;j<3;j++){
     const u=sat((t-j*.098)*4.4)
     if(!u)continue
     const x=j===2?0:j?.58:-.58
     stamp(c,0,x,.17-.32*u,(j===2?2.26:1.39)*u,(j===2?2.47:1.68)*u,x*.55,1-.42*u*t)
    }
    break
   case 80:
    stamp(c,3,0,-.16,spread,spread,-2.5*t)
    c.save();c.scale(.68,.68);imperial.badge(c,n,t,true);c.restore()
    break
   case 81:
    for(const j of [-1,1])stamp(c,9,j*(1.04-.86*rise),-.12,1.37,1.91,j*(1.36-.64*k),tail,'sigil',j<0)
    stamp(c,0,0,-.1,1.51*rise,1.72*rise)
    break
   case 82:
    for(let j=-2;j<=2;j++){
     const a=j*.64,d=.85*rise+t*.45
     stamp(c,10,sin(a)*d,-cos(a)*d,1.21,.68,a-1.48,.96)
    }
    break
   case 83:
    for(const j of [-1,1])stamp(c,0,j*.52*rise,-.29*k,1.68,2.41*k,j*.53)
    break
   case 84:
    for(let j=-1;j<=1;j++)stamp(c,11,j*.61*rise,-.37*k,j?1.82:2.53,1.03,-1.57+j*.5)
    break
   case 85:
    stamp(c,3,0,0,spread,spread,t*4,.83)
    imperial.badge(c,n,t,lite)
    break
   case 86:
    stamp(c,10,dir*(2.65*t-.46),-.18*t,3.22,.97,-dir*.1,1,'sigil',dir<0)
    stamp(c,5,dir*.2*rise,0,1.41,1.46,-.93*dir,tail,'sigil',dir<0)
    break
   case 87:
    stamp(c,0,0,-.33*rise,spread+.15,2.35*k)
    if(t>.11)stamp(c,9,0,-.59*k,1.11,1.67,-.74,tail)
    break
   case 88:
    for(const j of [-1,1]){
     const v=sat((t-(j>0?.11:0))*5.4)
     if(v)stamp(c,11,j*.44,1.19*v-1.64,2.42,.85,1.57+j*.24,tail)
    }
    stamp(c,4,0,0,1.73*rise,1.42*rise,0,.8)
    break
   case 89:
    stamp(c,6,dir*(1.36*t-.25),-.21,spread+.35,spread-.22,dir*.34,1,'sigil',dir<0)
    break
   case 90:
    for(let j=-1;j<=1;j++){
     const v=sat((t-Math.abs(j)*.08)*4)
     stamp(c,6,j*.61*v,-.24*v,j?1.64*v:2.36*v,1.24,-1.57+.57*j)
    }
    break
  }
 }
 function cast(c,a,t,W,H,lite){
  const n=a.sovereign,col=color(n),x=a.cx*W/100,y=a.cy*H/100,r=min(a.w*W,a.h*H)/100
  if(!(r>0))return
  const k=1-exp(-16*t),fade=1-smooth((t-.49)/.51)
  const dir=x<W*.5?1:-1
  c.save();c.translate(x,y);c.scale(r,r)
  if(a.echo){
   if(n>=76&&n<=90){
    const r=1.07+.65*k
    stamp(c,echoTiles[n-76],0,(y<H*.12?1:-1)*.18*k,r,r,dir*(t-.4)*.6,1-smooth(t))
   }
   else if(n>=91&&n!==96&&n!==98)stamp(c,icon(n),0,0,1.44,1.44,0,1-smooth(t))
   else{c.scale(.74,.74);imperial.badge(c,n,t,true)}
   burst(c,t,col,true);c.restore();return
  }
  const targets=a.contacts??=a.hits.map(([px,py])=>[(px*.01*W-x)/r,(py*.01*H-y)/r])
   .filter(([u,v])=>u*u+v*v>.36).slice(0,lite?3:8)
  // On the upper lane, throw the plume and fragments into the field.
  // Keep the fracture, projectile endpoint and all secondary impacts on their victims.
  const upper=y<r*1.17
  const ground=.17
  c.save();c.translate(0,ground)
  fracture(c,t,col,lite,n)
  c.restore()
  c.save();c.globalAlpha=fade
  if(upper&&n!==97){
   if(n<92||n===95||n===98)c.scale(1,-1)
   else c.translate(0,min(.87,1.25-y/r)*smooth(t*6.4))
  }
  if(n>=76&&n<=90){
   if(n!==86){
    const edge=min(y,H-y)/r
    if(edge<.95)c.translate(0,-min(.39,.95-edge)*smooth(t*8))
   }
   elite(c,n,t,dir,lite)
  }else if(n<91||n===96||n===98){
   c.save();if(n<91)c.scale(.92,.92)
   imperial.badge(c,n,t,lite);c.restore()
  }else if(n===91){
   for(let j=-2;j<=2;j++){
    const q=sat((t-.058*Math.abs(j))*7),h=(j?1.04:1.6)*smooth(q)
    stamp(c,0,j*.47*k,ground-h*.34,.92,h,j*.22)
   }
  }else if(n===92){
   const width=W/r
   for(let j=0;j<(lite?7:15);j++){
    const u=(.21+j*.619+t*.34)%1,z=u*width-x/r
    shard(c,z,.17,z*.1,-(.08+.48*sin(j+t*10)**2)*(1-t),.053,j%2?'#ff3500':'#ffd124')
   }
    for(let j=0;j<(lite?3:6);j++){
     const q=sat((t-.046*j)*2.4),z=dir*(.45+j*.92)
     stamp(c,10,z+.8*(1-q)*dir,-1.65*(1-q),.92,.47,dir*2.05,1-q**4)
     if(q>.64)nova(c,z,.01,.89,(q-.64)/.36*.43+.44)
    }
    stamp(c,1,dir*(.18+3.71*t),-.25*sin(t*6),1.64,1.42,-.74,1-t,'sigil',dir<0)
    nova(c,0,0,2.03,.4+t*.63)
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
  if(n>=93&&n<=99&&n!==96&&n!==98){
   c.save();if(upper)c.translate(0,.76*smooth(t*6.4));c.scale(1.08,1.08);c.globalAlpha=n===94?.36:.72;imperial.badge(c,n,t,lite);c.restore()
  }
  for(const [i,[a,b]] of targets.entries()){
   c.save();c.translate(a,b);c.scale(.62,.62)
   burst(c,t,col,true)
   if(!lite&&i<4&&Math.hypot(a,b)>.84)fracture(c,t,col,true,n+i)
   c.restore()
  }
  if(n>=91){
   c.save();if(upper)c.scale(1,-1)
   rupture(c,n,t,col,lite,Math.atan2((upper?-1:1)*(y-a.y*H*.01),x-a.x*W*.01))
   c.restore()
  }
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
 return {hues,units,actor,plate,tex,warm,trail,signature,entrance,cast,contact,accent,color}
})()
