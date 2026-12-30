// Running out the six-second clock keeps the current destination and consumes no hunt.
function scoutCard(x,y,s){
 const lead=G.hunt.lead,co=gradeColors[lead.grade],left=clamp(lead.until-G.time,0,6)
 const f=riteFamily(lead),dt=G.time-lead.at
 withAt(x,y,s,0,()=>{
  frame(-269,-50,538,100,20,grad(-50,50,'#443259','#191935'),co)
  glow(-215,0,56,co+'a0')
  withAt(-213,30,.94,0,()=>{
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
function alphaAura(u){
 if(u.good)return
 const co=gradeColors[u.grade],r=73+u.grade*9
 el(0,0,r,r*.32,'#41235e55',ink,5)
 el(0,0,r,r*.32,null,co,3)
}
function alphaCrown(u){
 const color=gradeColors[u.grade],y=-161-13*u.grade
 if(u.good)return
 withAt(0,y+sin(clock*4)*3,1,0,()=>{
  p('M-13 -11 L0 -6 13 -11 0 3Z',color,ink,3)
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
