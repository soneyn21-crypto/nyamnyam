// Running out the six-second clock keeps the current destination and consumes no hunt.
function scoutCard(x,y,s){
 const lead=G.hunt.lead,co=gradeColors[lead.grade],left=clamp(lead.until-G.time,0,6)
 const f=riteFamily(lead),dt=G.time-lead.at
 withAt(x,y,s,0,()=>{
  frame(-269,-50,538,100,20,grad(-50,50,'#443259','#191935'),co)
  glow(-215,0,56,co+'a0')
  withAt(-213,30,.94,0,()=>{
   withAt(0,-17,.50,0,()=>regaliaSprite(f,2))
   minion(lead.k,true,false,0,quiet?0:clock*6,0)
  })
  for(let i=0;i<=lead.grade;i++)star(-256+11*i,22,7,co)
  previewLabel(-214,28)
  txt(rareTitle(lead),-157,-23,22,co,null,0,'left')
  txt('출격  ·  '+riteNames[f],-157,4,18,cream,null,0,'left')
  txt('봉인 '+(lead.grade+1)+'개   ·   '+Math.ceil(left)+'초',-157,27,17,trim,null,0,'left')
  for(let i=0;i<2;i++){
   const a=i?211:110
   box(a-46,-32,92,64,13,i?grad(-32,32,'#fff3ad','#f3ac42'):'#403956',i?trim:'#907d9d',2)
   txt(i?'추적':'통과',a,1,23,i?ink:cream,null)
  }
  box(-243,40,486,4,2,'#221833')
  box(-243,40,left*81,4,2,co)
  if(!quiet&&dt<.6)star(243,-30,12*sin(dt*PI/.6),light)
 })
 add(x+60*s,y-41*s,100*s,82*s,()=>{ignoreScout();if(mode==='command')command(-1)})
 add(x+161*s,y-41*s,102*s,82*s,takeScout)
}
function previewLabel(x,y){
 box(x-43,y-11,86,22,9,'#123953',cyan,1.7)
 txt('영입 모습',x,y+1,16,light,null)
}
function soulPreview(u){
 return !!(u&&!u.good&&u.hp>0&&!u.seals&&u.hp<=u.max*.2&&!channel(u))
}
function huntHud(){
 let u=rareEnemy(),prize=G.prize,banner=prize&&G.time-prize.at<3.1
 let y=portrait?min(344,B*.322):(G.mirage||G.ore||G.eclipse||G.tide||G.reef||G.sky)?244:G.camps[targetCamp()].awake?163:137,x=W/2
 if((G.reef||G.sky)&&!portrait&&W>=1540){x+=242;y=100}
 // Keep the central crown clear, without chasing a moving target with a button.
 else if(!portrait&&y===244&&B<880)x+=264
 else if(!portrait&&W>=1640&&u&&!G.hunt.lead&&y<190)x-=264
 if(G.hunt.lead){scoutCard(x,y,portrait?.98:.95);return}
 if(!u&&!banner){let t=trailPrompt();if(t)retryHud(t,x,y,portrait?.97:.92);return}
 const preview=soulPreview(u)
 let a=u||prize,co=gradeColors[a.grade],s=portrait?.97:.92
 withAt(x,y,s,0,()=>{
  frame(-246,-44,492,92,21,grad(-45,45,'#462f57','#201c37'),co)
  glow(-198,2,54,co+'78')
  withAt(-195,30,.89,0,()=>{
   withAt(0,-17,.43,0,()=>regaliaSprite(riteFamily(a),a.grade))
   minion(a.k,!u||preview,false,0,0,0)
  })
  if(u){
   if(u.myth!=null)txt(myths[u.myth].title,24,-20,17,trim,null,0,'left')
   if(preview)previewLabel(-195,30)
   txt((u.retry?'재전  ':'')+rareTitle(u),-138,-20,u.retry?21:23,co,null,0,'left')
   if(u.retry)txt(u.plan===0?'덫 +4초':active(H,'방벽')?'방벽 '+Math.ceil(H.status.방벽-G.time)+'초':'방벽 종료',146,-20,17,trim,null,0,'right')
   txt(Math.ceil(u.escape)+'초',222,-18,25,u.escape<7?'#ff878d':cream,null,0,'right')
   meter(-140,0,278,13,u.hp/u.max,co,'#ffffbf')
   box(152,-2,78,37,10,G.hunt.tracking?cyan:gold)
   txt(G.hunt.tracking?(G.hunt.returnTo?'복귀':'해제'):'추적',191,19,20,ink,null)
   for(let i=0;i<u.seals;i++)jewel(-140+278*(i+1)/(u.grade+2),6,.9,co)
   let line=u.open>G.time?'약점 '+(u.open-G.time).toFixed(1)+'초  ·  '+(u.seals?'봉인 '+u.seals+'개 남음':'봉인 해제! 총공격'):u.seals?'봉인 '+u.seals+'개  ·  돌진으로 뚫으세요!':u.escape<6?'도주 중!  돌진으로 따라붙으세요':'봉인 해제  ·  처치 시 합류'
   const risk=sealRisk(u)
   if(risk)line=(G.time-u.reboundAt<1.1?'봉인 +1  ·  잠시 대기':'돌진 시 재봉인  ·  검격')+'  '+(u.open-G.time).toFixed(1)+'초'
   if(!armed&&G.time>0&&mode==='play')line='이동하거나 추적을 눌러 전투 재개'
   txt(line,-137,29,18,risk?'#ffb6a7':u.open>G.time?cyan:cream,null,0,'left')
  }else{
   txt(rareTitle(a)+' 합류!',-138,-12,26,co,null,0,'left')
   txt(('출격 '+riteNames[riteFamily(a)])+'   ·   제련석 +'+prize.ore+(prize.learned?duelBlock(riteFamily(prize))?'   ·   수집록 ›':'   ·   전설 지명 ›':'   ·   각인 보기 ›'),-138,21,19,cream,null,0,'left')
  }
 })
 add(x-s*245,y-s*44,490*s,92*s,()=>{
  if(u)followRare()
  else if(prize.learned){
   const f=riteFamily(prize)
   if(duelBlock(f)){guideIndex=rangeOrder.indexOf(f);guideGrade=2;guideProbe=null;command(10)}
   else showFamily(f)
  }
  else command(4)
 },u?'quarry':'trophy')
 if(u){
  castLabel(u,x,y,s)
  let ax=(u.x-cam.x)*cam.zoom,ay=(u.y-cam.y)*cam.zoom
  let f=min((W/2-41)/abs(ax),(B/2-115)/abs(ay))
  if(f<1){
   let px=W/2+ax*f,py=clamp(B/2+ay*f,y+91,B-(mobile?304:152))
   dot(px,py,27,ink,co,3);star(px,py,20,co)
   withAt(px,py,1,atan2(ay,ax),()=>p('M25 -8 L43 0 25 8Z',co,ink,2))
   add(px-38,py-38,76,76,followRare,'quarryArrow')
  }
 }
}
function denArt(){
 for(let a of G.fields){
  if(a.i>G.hunt.tier||dist(a,H)>1690)continue
  let [family,name,,,,stone,tone]=ranges[a.r]
  withAt(a.x,a.y,1,0,()=>{
   sprite('den'+a.r,0,0,790,735,410,()=>{
    glow(0,0,385,stone+'ef')
    for(let i=0;i<3;i++)el(0,0,291-i*8,224-i*8,stone+'50',i===1?tone+'af':stone,3)
    let random=rng(936+a.r)
    for(let j=0;j<108;j++){
     let angle=j*2.4,mag=sqrt(random())*281
     el(cos(angle)*mag,sin(angle)*mag*.75,3+random()*12,3+random()*4,j%6?'#22133218':tone+'64')
    }
    for(let i=0;i<12;i++){
     let b=(i+.5)*TAU/12
     withAt(290*cos(b),219*sin(b),.75+random()*.55,0,()=>{
      el(0,1,34,10,'#18142863')
      if([0,1,3,4,8,15].includes(a.r)){
       for(let j=-1;j<=1;j++)withAt(13*j,0,j?.54:1,j*.44,()=>{
        p('M-14 0 L-19 -47 0 -83 16 -56 12 1Z',grad(-80,0,tone,stone),ink,3)
        p('M0 -81 L-4 -41 8 -8 15 -56Z','#fff6df87');star(-9,-54,7)
       })
      }else if([7,6,9,12].includes(a.r)){
       for(let j=-2;j<=2;j++)withAt(0,0,1,j*.6,()=>{
        p('M0 0 Q-28 -31 0 -62 Q25 -37 0 0Z',grad(-60,0,tone,stone),ink,3)
        p('M0 0 L-2 -47',null,stone,2)
       })
       flower(0,-28,10,tone)
      }else{
       box(-24,-46,48,47,5,'#985e42',ink,4)
       p('M-18 -41 L18 -5 M-18 -5 L18 -41',null,'#e3a365',6)
       box(-25,-46,50,9,4,stone,ink,2)
       jewel(0,-24,1.32,tone)
      }
     })
    }
    for(let j of [-1,1])withAt(j*115,-203,j,0,()=>{
     p('M-32 7 L-21 -105 0 -148 24 -106 30 7Z',grad(-143,3,tone,stone,ink),ink,4)
     jewel(0,-89,1.88,tone)
    },1)
   },.95)
   if(!G.hunt.id||dist(a,H)>455){
    frame(-127,-299,254,52,14,'#29223c',tone)
    txt(name,0,-271,26,cream,null)
    for(let i of [-1,1])flame(i*115,-341+3*sin(clock*5),1.4,tone)
   }
   if(dist(a,H)<350&&!G.hunt.id){
    let n=G.units.filter(u=>!u.good&&u.den===a.i&&u.hp>0).length
    txt(n?family+'  '+n+'명':G.hunt.visits.includes(a.i)?'사냥터 소탕':'우두머리 소환 지점',0,-214,24,light)
   }
  })
 }
 for(let a of G.mines){
  if(a.rite!=null){riteGround(a);continue}
  let col=a.good?cyan:'#ff4350'
  dot(a.x,a.y,a.r,col+'38',col,4)
  dot(a.x,a.y,a.r*(1-a.t/a.s),col+'4b',cream,2)
  withAt(a.x,a.y,1,clock*4,()=>p('M-28 0 H28 M0 -28 V28',null,col,5))
 }
}
// A legend arrives under a falling crown. The rays and shards stay behind
// the creature and use its saved encounter clock, never the combat RNG.
function legendGate(u){
 const t=(G.time-G.hunt.seen)/1.35
 if(t<0||t>=1||quiet)return
 const fade=min(1,(1-t)*2.4),tone=ranges[riteFamily(u)][6]
 c.save()
 c.globalAlpha*=fade
 const lens=grad(-330,0,'#fff8dc00','#ffbb4e63','#fff7b495')
 for(let j=-2;j<=2;j++){
  withAt(j*27,0,1,j*(.13+.18*t),()=>p('M-4 5 L-22 -330 22 -330 4 5Z',lens))
 }
 const y=-90-80*t
 withAt(0,y,1,t*.85,()=>{
  const r=112+38*t
  dot(0,0,r,null,'#422140',7)
  dot(0,0,r,null,gold,4)
  dot(0,0,r-8,null,cream,2)
  for(let j=0;j<12;j++)withAt(0,0,1,TAU*j/12,()=>{
   jewel(0,-r,1.3,tone)
   star(0,-r-24-t*43,8+4*sin(t*13+j),light)
  })
 })
 for(let i=0;i<3;i++){
  const a=(t+i/3)%1
  c.globalAlpha=fade*(1-a)
  el(0,0,120+a*133,46+a*52,null,gold,6)
 }
 c.restore()
}
function alphaAura(u){
 const co=gradeColors[u.grade],r=u.good?53:93+u.grade*9
 if(!u.good&&(u.grade===2||u.myth!=null))legendGate(u)
 glow(0,-r*.58,r*1.26,co+'a2')
 el(0,0,r,r*.36,'#41235e85',ink,6);el(0,0,r,r*.36,null,co,3)
 for(let j=0;j<6;j++){
  let a=clock*1.3+TAU*j/6,x=cos(a)*r,y=sin(a)*r*.36
  jewel(x,y,1,co)
  if(!u.good)flame(x,y-10,1.22+.28*sin(clock*5+j),co)
 }
 if(!u.good)for(let side of [-1,1])withAt(0,-40,side*(1+.12*u.grade),0,()=>{
  regalia(riteFamily(u),u.grade,co)
 },1)
 else{
  // One small cached regalia sprite per family and rank, even in large formations.
  const f=riteFamily(u),s=G.echoId===u.id?.61:.47
  withAt(0,-23,s,0,()=>regaliaSprite(f,u.grade))
 }
}
function regaliaSprite(f,grade){
 sprite('regalia'+f+'-'+grade,0,0,318,224,158,()=>{
  for(let sign of [-1,1])withAt(0,0,sign,0,()=>regalia(f,grade,gradeColors[grade]),1)
 },1)
}
function alphaCrown(u){
 let color=gradeColors[u.grade],y=u.good?-95:-162-12*u.grade
 if(u.good&&u.secret)withAt(0,y-6,1,0,()=>{el(0,0,32,9,null,ink,5);el(0,0,32,9,null,cyan,3);star(28,4,8)})
 if(u.good&&G.echoId!==u.id){jewel(0,y,1.42,color);return}
 withAt(0,y+sin(clock*4)*5,u.good?.66:1.2,0,()=>{
  p('M-20 0 L-28 -22 -11 -14 0 -31 12 -14 27 -22 20 0Z',gold,ink,3)
  jewel(0,-10,1.33,color);star(-20,-19,6)
 })
 if(!u.good){
  if(u.seals&&!(u.open>G.time)){
   let rad=88+u.grade*10
   el(0,-62,rad,rad,'#7ca7fc1e',color,3)
   for(let j=0;j<u.seals;j++){
    let a=clock*2+j*TAU/u.seals
    jewel(cos(a)*rad,-62+sin(a)*rad,1.95,color)
   }
  }
  if(sealRisk(u)){
   const t=quiet?0:clock
   for(const side of [-1,1])withAt(0,-57,side,0,()=>{
    p('M41 -48 Q85 -36 82 5 Q79 37 43 54 L60 33 45 33 Q86 -2 41 -48Z','#ff708e',ink,3)
    jewel(71+3*sin(6*t),0,1.4,'#ff8c9a')
   },1)
   txt(G.time-u.reboundAt<1.1?'봉인 복구!':'돌진 반격',0,y-52,21,'#ffb398')
   return
  }
  txt(channel(u)?riteNames[riteFamily(u)]:G.time-u.brokenAt<.85?'봉인 파괴!':u.open>G.time?'약점 노출':u.seals?'돌진으로 봉인 파괴':u.rage?'폭주':gifts[(u.k-128)>>3],0,y-52,21,color)
 }
}
function breath(f,t,a){
 c.rotate(f.dir)
 for(let j=-3;j<=3;j++)withAt(0,0,1,j*.198,()=>{
  let r=f.r*(1-a**3)
  p('M0 0 L'+r+' -28 L'+(r-21)+' 0 L'+r+' 28Z','#ff663597')
  withAt(r,0,1.2+a,-PI/2,()=>flame(0,0,1.55,'#ff6a28','#ffee65'))
 })
}

// Read a champion's origin from its silhouette, even when the battle gets dense.
function regalia(r,t,co){
 const stage=1+t*.09,edge='#423056'
 const outer=(d,fill)=>p(d,fill,ink,3)
 const streak=(d,w,col)=>p(d,null,col,w)
 const shaft=(d,w,col)=>{streak(d,w+5,ink);streak(d,w,col)}
 const medallion=(x,y)=>{dot(x,y,11,gold,ink,2);jewel(x,y,1.15,co)}
 if(r===2||r===5){
  // Blasting pennants or corsair sails.
  shaft('M19 26 L66 -102',7,'#844a33')
  outer(r===2?'M64 -96 Q79 -104 98 -89 L108 -93 102 -70 114 -51 82 -58 53 -60Z':'M64 -96 Q91 -89 106 -52 L75 -58 58 -64Z',r===2?'#d73852':edge)
  streak('M63 -90 L87 -87 98 -80',3,gold)
  if(r===2)withAt(78,-75,.43,.32,()=>{p('M-24 15 L6 -14',null,cream,9);p('M-14 -26 Q10 -24 19 4',null,cream,9)})
  else skull(78,-74,.74,cream)
  medallion(66,-103)
 }else if(r===9){
  for(let j=0;j<3;j++)withAt(53+j*19,-15+j*7,1,j*.19,()=>{
   outer('M-16 2 L-11 -47 0 -91 15 -39 12 -5Z',grad(-88,2,'#fff3cc','#ecb151','#8d443c'))
   streak('M-7 -20 L8 -33 M-7 -32 L8 -45',3,edge)
   star(0,-61,7,co)
  })
 }else if(r===7){
  for(let j=0;j<3;j++)withAt(29,-7,stage,-.48+.5*j+.065*sin(clock*4+j),()=>{
   outer('M0 -7 L56 -44 74 -46 94 -3 63 -26 21 7Z',grad(-42,8,co,'#633399','#271c45'))
   streak('M16 -7 L60 -37',3,light)
   jewel(66,-36,.91,co)
  })
 }else if(r===4){
  for(let j=0;j<2;j++)withAt(1,j*26,1,.31*j,()=>{
   let d='M21 0 Q97 22 96 -58 Q90 '+(-109+12*sin(clock*3))+' 67 -62'
   shaft(d,14,co)
   for(let n=0;n<4;n++)dot(88-n*2,-49+10*n,4,cream,ink,2)
  })
 }else if(r===10){
  for(let j=0;j<4;j++)withAt(68+24*sin(j*1.4+clock),-13-19*j,1,.6*sin(clock+j),()=>{
   el(0,0,9,14,gold,ink,3);el(0,0,5,10,'#ffe49d','#b76421',2)
   star(1,-7,6)
  })
 }else if(r===11){
  withAt(66,-35+sin(clock*5)*6,1,clock*.29,()=>{
   for(let n=0;n<8;n++)withAt(0,0,1,n*PI/4,()=>box(-9,-42,18,23,3,gold,ink,3))
   dot(0,0,32,edge,ink,4);dot(0,0,24,null,co,5);medallion(0,0)
  })
 }else if(r===14){
  shaft('M20 28 L102 -67 M11 -62 L88 26',10,cream)
  for(let [x,y] of [[102,-67],[88,26]]){
   dot(x-5,y-6,10,cream,ink,3);dot(x+5,y+6,10,cream,ink,3)
  }
  medallion(60,-14)
 }else if(r===13){
  for(let j=0;j<3;j++)withAt(52+j*18,-10-25*(j%2),1.75,.22*j,()=>flame(0,sin(clock*4+j)*7,1.8,'#ff512d',co))
  shaft('M24 7 L82 -82',5,gold)
  outer('M61 -66 L54 -105 95 -73 77 -30Z',grad(-106,-40,'#ff6933','#6f2247'))
  medallion(77,-70)
 }else if(r===0){
  outer('M23 18 Q124 4 114 -89 L94 -62 91 -76 69 -38 59 -42 36 -6Z',grad(-86,4,'#fff5bb','#faad64','#7c4055'))
  streak('M40 1 Q96 -23 108 -71',4,cream)
  shaft('M71 -7 L56 -34 M91 -28 L76 -48',6,'#5c4265')
  medallion(63,-18)
 }else if(r===8){
  for(let j=0;j<3;j++)withAt(12+j*15,-18,1,.28+j*.45,()=>{
   outer('M-15 0 L-15 -42 0 -98 16 -40 14 0Z',grad(-80,2,light,co,'#493478'))
   outer('M0 -98 L16 -40 14 0 0 -12Z',r===8?'#6db2eb':'#b16b54')
   streak('M-9 -31 L10 -37',3,gold)
  })
 }else if(r===15){
  // Spectral heads on opposite sides of a star map.
  withAt(0,-20,1,.44+sin(clock)*.09,()=>el(0,0,133,29,null,co,4))
  const bob=sin(clock*3)*6
  shaft('M29 18 Q105 32 85 -44 T105 -83',24,'#6552ad')
  streak('M38 16 Q100 22 83 -32',5,'#9de9ff')
  withAt(94,-77+bob,1,.24,()=>{
   outer('M-24 5 Q-30 -3 -38 -35 L-18 -19 -7 -42 2 -23 19 -30 15 -14 Q41 -12 33 7 L18 12 13 23 8 16 -14 16Z',grad(-42,20,'#f3c5ff','#8875ea','#413491'))
   p('M-7 -11 L11 -3 2 3Z',light,ink,2)
   jewel(-17,-19,.89,co);star(24,-3,6)
  })
  for(let j=0;j<3;j++)star(81+cos(clock+j*1.9)*42,-23+sin(clock+j*1.9)*33,10)
 }else if(r===6){
  for(let j=0;j<4;j++)withAt(18,-12,1,.45+j*.41,()=>{
   outer('M0 11 Q-32 -37 1 -85 Q26 -45 0 11Z',grad(-83,10,co,'#62bd80',edge))
   streak('M1 0 L-1 -62',3,cream)
  })
 }else if(r===1){
  for(let j=0;j<3;j++)withAt(22,-2,1,.42*j+sin(clock*6)*.09,()=>{
   outer('M0 4 Q17 -42 33 -51 L96 -99 87 -53 58 -46 72 -40 45 -26 49 -20Z',grad(-90,2,light,'#65e2ff','#5549ad'))
   streak('M9 -7 L42 -42 49 -36 86 -81',3,cream)
  })
  medallion(55,-19)
 }else if(r===12){
  outer('M17 16 L37 -61 102 -106 85 -62 127 -75 104 -37 122 -35 92 -8 Q78 -33 65 1 Q54 -14 36 28Z',grad(-99,19,'#fa557c','#873762','#341638'))
  streak('M35 8 L59 -60 98 -100 M59 -60 L92 -9 M59 -60 L66 -3',3,'#ffb5bc')
  for(let i=0;i<5;i++)withAt(61,-52,1,i*TAU/5,()=>el(0,-11,8,12,'#e63569',ink,2))
  medallion(61,-52)
 }else for(let j=0;j<=t;j++)withAt(39,1,1,.39*j+.07*sin(clock*4),()=>{
   outer('M0 0 Q32 -26 39 -92 L46 -41 62 -52 Q52 -7 0 16Z',grad(-87,12,co,r===3?'#c14532':r===12?'#ae396e':'#69489d','#321b53'))
   p('M7 0 Q37 -32 38 -65 L38 -30 49 -36Z',co)
 })
}

function spoorIcon(x,y,s,co,dir=0){
 withAt(x,y,s,dir,()=>{
  p('M-10 7 Q-13 1 -4 -5 Q0 -10 5 -4 Q15 4 10 9 Q8 12 0 9 Q-9 13 -10 7Z',co,ink,2)
  for(let j of [-1,1]){
   el(j*5,-12,3.8,5.4,co,ink,1.5);el(j*13,-5,3.3,4.3,co,ink,1.5)
  }
 })
}
function trailBoard(){
 const h=G.hunt,t=activeTrail()
 if(!t||rareEnemy()){huntScreen();return}
 const field=G.fields[t.i],co=gradeColors[t.grade],num=h.scents.length
 const switchTo=delta=>{
  h.focus=h.scents[(h.scents.indexOf(t)+delta+num)%num].id
 }
 box(-274,-284,548,111,18,'#221c38',co,2.5)
 withAt(-159,-192,1.26,0,()=>minion(t.k,false,false,0,0,0))
 txt(rareTitle(t),44,-251,26,co,null)
 txt(getFieldName(field.r)+'  ·  봉인 '+(t.grade+1)+'개',44,-218,19,light,null)
 txt((h.scents.indexOf(t)+1)+' / '+num,44,-190,16,trim,null)
 if(num>1){
  smallBox(-238,-229,52,84,'‹',()=>switchTo(-1),false,36)
  smallBox(238,-229,52,84,'›',()=>switchTo(1),false,36)
 }
 const m=.049,top=-18
 box(-274,-160,548,288,15,'#24243c','#786589',2)
 withAt(0,top,m,0,mapArt)
 for(let [j,a] of camps.entries())flagIcon(m*a.x,top+m*a.y,G.camps[j].won?cyan:a.flag,.87)
 const nodes=[H,cluePoint(t,0),cluePoint(t,1),cluePoint(t,2)]
 let line=new Path2D()
 for(let [i,v] of nodes.entries()){
  if(i>0&&i<=t.step)continue
  line.lineTo(v.x*m,top+v.y*m)
 }
 paint(line,null,ink,5)
 c.setLineDash([6,5]);paint(line,null,cream,3);c.setLineDash([])
 for(let [j,a] of nodes.slice(1).entries()){
  let x=a.x*m,y=top+a.y*m
  dot(x,y,13,ink,j<t.step?cyan:co,2)
  if(j===2)skull(x,y,.82,co)
  else txt(j<t.step?'✓':String(j+1),x,y+2,17,j<t.step?cyan:light,null)
 }
 const px=m*H.x,py=top+m*H.y
 dot(px,py,8,cyan,ink,2.5);dot(px,py,3,light)
 withAt(-233,-72,1,0,()=>{dot(0,0,8,cyan,ink,2);txt('내 위치',0,22,16)})
 withAt(-233,14,1,0,()=>{spoorIcon(0,0,.86,co);txt('단서',0,23,16)})
 withAt(233,-72,1,0,()=>{skull(0,0,.88,co);txt('은신처',0,22,16)})
 txt(t.step+' / 2',232,27,19,co)
 const label=t.step<2?'발자국 '+(t.step+1):'은신처'
 txt(label+'까지 '+round(dist(H,cluePoint(t))/10)+' m  ·  '+(t.step<2?'돌진으로 통과 시 천검 +20% · 돌진 초기화':'은신처 도착 즉시 재전 시작'),0,154,18,cream,null)
 for(let i=0;i<2;i++){
  let on=t.plan===i,x=i?137:-137
  box(x-132,180,264,89,14,on?'#654585':'#25203b',on?gold:'#635777',on?3:2)
  withAt(x-94,224,.73,0,()=>icon(i?4:7,0,0,1))
  txt(i?'수호 횃불':'덫 놓기',x+22,207,22,on?trim:light,null)
  txt(i?'전열·기사 12초 방벽':'사냥 시간 +4초',x+22,243,18,on?cyan:cream,null)
  add(x-132,180,264,89,()=>{t.plan=i})
 }
 txt('체력과 봉인이 복구됩니다. 이번에도 놓치면 추적이 끝납니다.',0,302,18,trim,null)
 const walking=walkingTrail()===t
 smallBox(-186,361,163,66,'사냥 일지',()=>command(4),false,21)
 smallBox(87,361,360,66,walking?'추적 멈추기':t.step?'추적 이어가기':'발자국 따라가기',()=>{
  if(walking){G.march=null;command(-1)}
  else beginTrail(t)
 },true,23)
 txt('이번 장에서 최근 놓친 세 마리의 흔적만 남습니다.',0,421,18,'#c7c0d8',null)
}
function trailPrompt(){
 if(touring()||G.hunt.pursuit||rareEnemy()||G.prize&&G.time-G.prize.at<3.1)return null
 const h=G.hunt,now=walkingTrail(),latest=h.scents?.[0]
 if(now)return now
 return latest&&G.time-latest.at<4.8&&!latest.read?latest:null
}
function retryHud(t,x,y,s){
 let co=gradeColors[t.grade],walking=walkingTrail(),a=cluePoint(t)
 withAt(x,y,s,0,()=>{
  frame(-237,-40,474,80,19,grad(-40,40,'#43305c','#20192f'),co)
  spoorIcon(-198,0,1.39,co)
  txt(types[t.k]+(walking?' 재추적 중':' 도주!'),-156,-14,23,co,null,0,'left')
  const ready=walking&&t.step<2&&dist(a,H)<275&&G.cd[1]===0
  const hint=walking?(t.step===2?'은신처':'발자국 '+(t.step+1)+'/2')+'까지 '+round(dist(a,H)/10)+' m':'발자국을 따라 한 번 더 도전하세요'
  txt(ready?'지금 돌진!  ·  천검 +20%':hint,-156,16,18,ready?gold:light,null,0,'left')
  box(112,-24,106,48,12,gold)
  txt(walking?'경로':'재추적',165,2,21,ink,null)
 })
 add(x-237*s,y-40*s,474*s,80*s,()=>{G.hunt.focus=t.id;t.read=true;command(7)})
}
function trailArt(){
 const t=walkingTrail()
 if(!t)return
 const a=cluePoint(t),d=dist(H,a),dir=ang(H,a),co=gradeColors[t.grade]
 const final=t.step===2
 if(d<1000){
  withAt(a.x,a.y,1,0,()=>{
   glow(0,-17,116,co+'7d')
   el(0,0,85,49,'#1b123a9a',co,3)
   el(0,0,64+6*sin(clock*4),34,null,light,2)
   for(let j=0;j<6;j++){
    let b=j*PI/3+clock*.68
    jewel(73*cos(b),39*sin(b),1.05,co)
   }
   const y=-44+sin(clock*4)*5
   if(final)withAt(0,y,1.47,0,()=>minion(t.k,false,false,0,0,0))
   else spoorIcon(0,y,1.87,co)
   txt(final?'은신처':(t.step?'두 번째 발자국':'첫 번째 발자국'),0,final?-161:-108,24,cream,ink,5)
  })
 }
 for(let i=0;i<8;i++){
  const r=70+i*62+(clock*50)%62,st=(i%2?1:-1)*11
  if(r>d-75)break
  spoorIcon(H.x+cos(dir)*r-sin(dir)*st,H.y+sin(dir)*r+cos(dir)*st,.68,co,dir+PI*.5)
 }
}
