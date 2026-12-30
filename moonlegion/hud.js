const panel='#27243f',trim='#ffdc88',cream='#fff3d3'
let targets=[],mobile=false,portrait=false,stick=null
function meter(x,y,w,h,pct,co,hi){
 box(x,y,w,h,h/2,'#31263e','#251d35',2)
 if(pct<=0)return
 let b=max(h-3,(w-3)*clamp(pct,0,1))
 box(x+1.5,y+1.5,b,h-3,h/2,grad(y,y+h,hi,co))
 box(x+3,y+1.8,max(1,b-4),max(1,h*.18),h/2,'#ffffff55')
}
function ghost(x,y,s,col=cyan){
 withAt(x,y,s,0,()=>{
  p('M-13 12 Q-18 -4 -10 -12 Q-4 -19 6 -15 Q15 -12 14 -1 Q12 6 19 9 Q15 14 7 10 Q3 18 -3 11 Q-7 15 -13 12Z',col,ink,2.8)
  el(-5,-3,2.2,4,ink);el(4,-3,2.2,4,ink)
  p('M-10 -8 Q-8 -13 -2 -13',null,'#ffffffdd',2.5)
 })
}
function skull(x,y,s,co){
 withAt(x,y,s,0,()=>{p('M-8 14 L-9 8 Q-20 5 -13 -8 Q-6 -19 7 -13 Q17 -9 15 3 L9 9 8 14Z',co,ink,2.5);for(let i of [-1,1]){el(i*6,-1,4,4.6,ink);box(i*3-1,9,2,6,1,ink)}})
}
function heart(x,y,s){withAt(x,y,s,0,()=>{p('M0 13 C-33 -8 -8 -23 0 -10 C9 -23 32 -8 0 13','#ff5974',ink,2.5);el(-7,-7,3,2,'#ffc7b5')})}
function frame(x,y,w,h,r=18,fill=panel,border=trim){
 box(x,y+4,w,h,r,'#18172974',ink,4)
 box(x,y,w,h,r,fill,ink,5)
 box(x+2,y+2,w-4,h-4,r-2,null,border,2.5)
 box(x+6,y+6,w-12,h-12,r-5,null,'#ffffff15',1.6)
}
function icon(i,x,y,s){
 withAt(x,y,s,0,()=>{
  if(i===0){
   p('M-28 12 Q4 15 23 -21 Q14 13 -28 20Z','#87ecff')
   withAt(-9,10,.77,.75,()=>blade(0))
   star(-14,-15,6);star(18,10,5)
  }else if(i===1){
   for(let j=0;j<3;j++)withAt(-13+j*13,0,1,0,()=>{
     p('M-10 -17 L10 0 -10 17 -3 0Z',['#5085ec','#69efff',light][j],j===2?ink:null,2)
   })
   p('M-24 -21 H2 L6 -17Z M-22 20 H7 L12 15Z','#b6fbff')
  }else if(i===2){
   for(let i=0;i<3;i++)withAt(0,0,1,i*2.094,()=>p('M-24 5 Q-30 -20 1 -24 C-13 -18 -24 0 -6 11 Q-17 10 -18 0Z','#e5c5ff','#6d29be',1.5))
   ghost(1,0,.9,light);star(17,-15,6,cyan)
  }else if(i===3){
   for(let j of [-1,1])withAt(0,0,j,0,()=>p('M4 -10 Q18 -9 26 -19 Q25 -9 19 -6 L26 -8 Q22 8 6 9Z','#a2ffcd',ink,2),1)
   heart(0,6,1.04);star(0,-12,9,light)
  }else if(i===4){
   p('M0 -22 Q9 -14 20 -16 Q21 13 0 23 Q-22 10 -20 -16 Q-9 -14 0 -22',gold,ink,3);jewel(0,0,1.4)
  }else if(i===5){ghost(-10,5,.76);ghost(8,-6,.86)}
  else if(i===6){heart(0,0,1.38);star(-4,-5,8)}
  else{p('M2 -24 L-19 4 -5 4 -11 25 20 -8 6 -7 15 -24Z',gold,ink,3)}
 })
}
function add(x,y,w,h,act,id){targets.push({x,y,w,h,act,id})}
function keycap(x,y,label,size=15){
 let w=max(23,label.length*size*.57+12)
 box(x-w/2,y-11,w,23,6,'#c49774',ink,2.7)
 box(x-w/2,y-12,w,21,6,'#fff1cd',ink,2.5)
 txt(label,x,y-1,size,'#332639',null)
}
// Attached to the existing control so the alarm never takes a touch target.
function rallySignal(y,patient){
 const active=G.recall>0,waiting=G.cd[3]>.001&&!active
 if(active)patient=null
 if(waiting&&!patient)return
 const n=active?0:dangerCount()
 if(!n&&!active&&!patient)return
 const co=active?'#96fff2':'#ffe086'
 const title=active?'엄호 중':patient?'전우 위기'+(n?' · 위험 '+n:''):'위험 '+n
 const w=patient&&n?162:108
 withAt(0,y,mobile?1:.87,0,()=>{
  if(!quiet&&!waiting)glow(0,0,39,(active?'#68fff6':'#ff4937')+'8f')
  box(-w/2,-16,w,32,13,active?'#133856':'#a52844',ink,4)
  box(-w/2+1,-15,w-2,30,12,null,co,2)
  txt(title,0,1,patient?17:19,light,ink,2)
 })
}
function skill(i,x,y,s=1,patient){
 let [name,key]=ability[i],left=G.cd[i],co=['#74caff','#5cf4ff','#da8aff','#65ffc1'][i]
 withAt(x,y,s,0,()=>{
  sprite('ability'+i,0,0,100,96,46,()=>{
   frame(-37,-37,74,74,17,grad(-37,37,'#494863','#232037'),trim)
   box(-30,-30,60,60,12,grad(-29,29,['#284987','#124284','#592094','#13705a'][i],['#43b9ff','#229ce6','#a454ff','#2ec791'][i]),ink,2)
   glow(0,2,33,co+'8a')
   icon(i,0,0,1.02)
   box(-29,-29,58,58,11,null,'#ffffff47',2)
  },2)
  if(left>.05){
   let path=new Path2D();path.roundRect(-33,-33,66,66,13);c.save();c.clip(path);c.beginPath();c.moveTo(0,0);c.arc(0,0,60,-PI/2,-PI/2+TAU*left/G.cool[i]);c.closePath();c.fillStyle='#15142fce';c.fill();c.restore()
   if(i)txt(left<1?left.toFixed(1):Math.ceil(left),0,1,29)
  }
  if(i===3)rallySignal(-49,patient)
  if(!mobile)keycap(0,35,key,i===1?13:16)
  txt(name,0,mobile?55:63,18,light,ink,4.5)
 })
 if(i===3)add(x-44*s,y-64*s,88*s,122*s,()=>use(i),i)
 else add(x-41*s,y-41*s,82*s,99*s,()=>use(i),i)
}
function hudLeft(x,y,s){
 const score=BattleRating.read()
 withAt(x,y,s,0,()=>{
  box(8,4,278,82,24,'#10152bee','#16142a',4)
  box(11,7,272,76,21,null,'#b29770',1.8)
  dot(43,44,47,'#241b39',ink,3)
  dot(43,43,44,grad(0,90,'#faf4bf','#e29a45'),ink,2)
  dot(43,43,39,grad(2,86,'#a67bff','#5540a5','#222349'),ink,3)
  c.save();c.beginPath();c.arc(43,43,38,0,TAU);c.clip()
  withAt(42,54,1.06,-.09,()=>{flame(-4,-28,1.2);hood(tier());jewel(4,23,.79)})
  c.restore()
  box(8,69,70,26,10,'#292340',trim,1.8)
  txt('Lv. '+G.level,43,83,19,trim,null)
  txt('전투력',98,23,19,trim,null,0,'left')
  const value=BattleRating.number(score.total)
  txt(value,158,23,value.length>6?19:23,'#fff5c6',null,0,'left')
  hallGlyph('camp',258,22,.53)
  txt('›',276,23,18,trim,null)
  meter(100,38,166,22,H.hp/H.max,'#db385e','#ff7a81')
  txt(Math.ceil(H.hp)+' / '+H.max,183,50,17,'white','#781c44',2.3)
  meter(100,65,166,10,G.level>=33?1:G.xp/need(),'#3589e7','#6df8ff')
  if(G.reefId)waveBadge()
  const line=score.count,cap=commandLimit(),commander=livingMember(G.standardId)
  const tint=lossFlash>0?'#ff9e98':aqua
  box(0,104,187,52,20,'#141c35f3',ink,3)
  box(2,106,183,48,18,null,'#77b6ca',1.8)
  if(commander)flagIcon(23,131,summonColors[summonGrade(commander)],1)
  else ghost(23,130,.79,tint)
  txt('군단',61,131,19,pearl,null)
  txt(line+'/'+cap,123,131,cap>=100?19:22,tint,null)
  txt('›',170,131,27,trim,null)
 })
 if(careerReady())dot(x+79*s,y+9*s,8,'#ff643e',light,2)
 add(x,y+100*s,187*s,63*s,openSquad,'roster')
 const points=sparePoints()
 if(points){
  box(x+51*s,y-2*s,48*s,27*s,11*s,trim,ink,2)
  txt('+'+points,x+75*s,y+12*s,18*s,ink,null)
 }
 add(x,y,93*s,98*s,()=>command(15),'stats')
 add(x+93*s,y,147*s,36*s,()=>command(15),'power')
 add(x+240*s,y,47*s,36*s,()=>command(11),'campIcon')
 add(x+93*s,y+36*s,194*s,62*s,()=>command(11),'camp')
}
function flagIcon(x,y,co,s=1){
 withAt(x,y,s,0,()=>{p('M-7 12 V-13',null,ink,5);p('M-7 12 V-13',null,light,2);p('M-6 -12 L12 -8 -6 2Z',co,ink,2.4);dot(-7,-14,2.8,gold,ink,1.6)})
}
function objective(x,y,s){
 if(G.realm)return portalTrack(x,y,s)
 if(G.raid)return trialObjective(x,y,s)
 const nearby=!touring()&&G.camps.some((v,i)=>v.awake&&!v.won&&dist(H,camps[i])<620)
 if(!nearby&&!G.flank&&(G.hunt.pursuit||!G.march&&!G.hunt.id&&mythCount()<4))return mythObjective(x,y,s)
 if(touring()||G.march?.trip)return journeyObjective(x,y,s)
 let id=G.march?.fort??targetCamp(),active=G.camps[id].awake&&dist(H,camps[id])<600,a=camps[id],n=G.camps.filter(o=>o.won).length
 let guards=G.units.filter(v=>v.guard&&v.home===id&&v.hp>0).length
 withAt(x,y,s,0,()=>{
  if(!portrait)for(let i of [-1,1])withAt(0,0,i,0,()=>{
   p('M100 16 L168 10 154 32 168 52 105 53Z','#543877',ink,3)
   p('M129 19 L159 15 M132 46 L158 47',null,trim,2)
  },1)
  box(-136,0,272,57,19,'#191c36ee',ink,4);box(-134,2,268,53,17,null,'#d6ae75',2)
  flagIcon(-108,29,a.flag,1.02)
  const cap=id===0&&active&&growingCap()
  txt(cap?'포자  '+(Math.ceil(cap.t*10)/10).toFixed(1)+'초':active?(guards?'호위병 처치 '+guards:'족장 처치'):a.name+' 점령',-86,30,22,'#ffefc9',null,0,'left')
  if(cap)txt('돌진 차단',81,29,19,cyan,null)
  else if(id===3)txt('최종전',93,29,18,gold,null)
  else for(let i=0;i<3;i++)jewel(71+18*i,29,.97,i<n?cyan:'#504365')
  if(active){
   let b=G.units.find(u=>!u.good&&u.home===id&&u.boss)
   if(b){meter(-126,64,252,16,b.hp/b.max,'#fe4063','#fb8b58');txt('방어 '+round(fortArmor(id)*100)+'%  ·  포대 '+(2-batteriesDown(G.camps[id]))+'/2',0,94,18)}
  }
 })
 add(x-134*s,y,268*s,57*s,()=>command(0),'objective')
 if(mode!=='play'||rareEnemy())return
 let dx=(a.x-cam.x)*cam.zoom,dy=(a.y-cam.y)*cam.zoom
 if(abs(dx)>W/2+34||abs(dy)>B/2+34||dx>W/2-191&&dy<190-B/2&&armed){
  let t=min((W/2-55)/abs(dx),(B/2-72)/abs(dy)),px=W/2+dx*t,py=B/2+dy*t
  py=clamp(py,portrait?225:px>W-235||px<440?222:146,B-(mobile?210:130))
  withAt(px,py,.95,0,()=>{
   dot(0,0,22,'#30243eee',ink,3);dot(0,0,19,null,trim,2)
   flagIcon(-2,2,a.flag)
   withAt(0,0,1,atan2(dy,dx),()=>p('M24 -8 L36 0 24 8Z',gold,ink,2.5))
  })
 }
}
function mapArt(){
 sprite('map'+chapter,0,0,8020,5880,2940,()=>{
  box(-boundX,-boundY,boundX*2,boundY*2,150,colorSets[chapter][0])
  for(let o of objects)if(o.k==='tree')dot(o.x,o.y,82,['#448553','#329c90','#ac5937','#564786'][chapter])
  for(let [x,y,w,h] of lakes)el(x,y,w,h,'#4bd3e1','#c1ed9c',22)
  for(let [x,y,w] of pathLines)dot(x,y,w*.83,'#e6d390')
 },.103)
}
function miniMap(x,y,s){
 if(G.realm)return portalMap(x,y,s)
 withAt(x,y,s,0,()=>{
  dot(0,4,79,'#201b37b0',ink,3);dot(0,0,79,'#d49451',ink,4);dot(0,0,75,'#2c2340',trim,3)
  c.save();c.beginPath();c.arc(0,0,69,0,TAU);c.clip()
  c.fillStyle='#255c53';c.fillRect(-70,-70,140,140)
  let scale=.035
  c.scale(scale,scale);c.translate(-H.x,-H.y)
  mapArt()
  for(let u of G.units)if(!u.good&&!u.boss&&dist(H,u)<1250)dot(u.x,u.y,36,'#ee483c','#a63233',12)
  c.restore()
  if(walkingTrail()){let a=cluePoint(walkingTrail()),s=min(scale,57/max(1,dist(H,a)));spoorIcon((a.x-H.x)*s,(a.y-H.y)*s,.64,gold)}
  for(let a of openSites())if(dist(H,a)*scale<63){let x=(a.x-H.x)*scale,y=(a.y-H.y)*scale;dot(x,y,8,ink);star(x,y,8,G.travel.seen[a.key]?cyan:light)}
  if(!touring())for(let a of G.fields)if(a.i<=G.hunt.tier&&dist(a,H)*scale<64){let xx=(a.x-H.x)*scale,yy=(a.y-H.y)*scale;dot(xx,yy,7,ink);star(xx,yy,6,gold)}
  for(let p of G.posts)if(dist(p,H)*scale<64)box((p.x-H.x)*scale-4,(p.y-H.y)*scale-4,8,8,1,p.ours?cyan:gold,ink,1)
  for(let b of G.bands)if(dist(b,H)*scale<64)skull((b.x-H.x)*scale,(b.y-H.y)*scale,.52,'#ff6855')
  for(let [i,a] of camps.entries()){
   let r=min(scale,58/dist(a,H)),dx=(a.x-H.x)*r,dy=(a.y-H.y)*r
   if(G.camps[i].won)txt('✓',dx,dy,18,cyan)
   else if(i===(G.march?.fort??targetCamp())||dist(H,a)*scale<63)flagIcon(dx,dy,a.flag,.79)
  }
  if(G.hunt.pursuit){
   const q=G.hunt.pursuit,a=rareEnemy()||mythGoal(q),r=min(scale,55/max(1,dist(H,a)))
   spoorIcon((a.x-H.x)*r,(a.y-H.y)*r,.8,myths[q.n].color)
  }
  withAt(0,0,1,H.face*.6,()=>p('M0 -12 L9 9 0 5 -9 9Z','white',ink,3))
  txt('N',0,-73,18,light,ink,4)
 })
 add(x-77*s,y-77*s,154*s,154*s,()=>command(0),'map')
}
function utility(x,y,s,type){
 withAt(x,y,s,0,()=>{
  dot(0,3,23,ink,ink);dot(0,0,23,panel,ink,3);dot(0,0,20,null,trim,2)
  if(type===0){box(-9,-10,6,20,2,cream);box(3,-10,6,20,2,cream)}
  else{
   p('M-13 -4 L-8 -4 -1 -11 -1 11 -8 4 -13 4Z',cream)
   p(muted?'M4 -5 L12 5 M4 5 L12 -5':'M4 -5 Q9 0 4 5 M9 -9 Q17 0 9 9',null,cream,2.6)
   if(!muted&&(soundError||audioCtx&&audioCtx.state!=='running'))txt('!',15,-14,18,gold)
  }
 })
 add(x-s*25,y-s*25,s*50,s*50,()=>type?toggleSound():pause(),type?'speaker':'pause')
}
let paintedMode,paintedRoster
function drawRecovery(){
 paintedMode=mode='recovery';paintedRoster=rosterAfter;targets=[]
 const x=W/2,y=B/2,bad=recovery.reason==='damaged',busy=recovery.reason==='busy',other=busy||recovery.reason==='changed'
 c.fillStyle=grad(0,B,'#17182e','#363158');c.fillRect(0,0,W,B)
 frame(x-275,y-185,550,370,25)
 ghost(x,y-127,1.36)
 txt(busy?'다른 탭에서 원정 중이에요':other?'다른 탭에서 원정이 바뀌었어요':'원정 기록을 보호하고 있어요',x,y-68,30,trim)
 txt(other?'이 탭의 저장을 멈췄어요.':bad?'원본과 백업을 불러올 수 없어요.':'저장 공간에 접근할 수 없어요.',x,y-17,22,cream)
 txt(recovery.full?'보관할 공간이 부족해요. 원본은 그대로예요.':bad?'새로 시작해도 손상된 기록은 따로 보관해요.':other?'다른 탭을 닫고 최신 기록을 불러오세요.':'브라우저 저장 권한과 남은 공간을 확인하세요.',x,y+17,20,cyan)
 button(x,y+76,348,'다시 불러오기',()=>location.reload())
 if(bad)button(x,y+140,348,'원본 보관 후 새 원정',newAfterArchive,true)
}
function drawHud(patient=veteranCrisis()){
 paintedMode=mode;paintedRoster=rosterAfter
 targets=[]
 if(mode!=='play'){overlay();return}
 let z=portrait?1:mobile?.89:1
 hudLeft(16*z,12*z,z)
 entryPoints(z);if(!G.realm)travelNotice()
 portalButton(z)
 if(!portrait&&combat<=0&&!dispatchNow())arrivals.forEach(({k,plus,t},i)=>{
  const note=dispatchNow()
  if(t<=0||!plus&&note?.kind==='fallen'&&G.comrades[note.id]?.k===k)return
  c.globalAlpha=min(1,t*3);let y=mobile?194+29*i:(247+33*i)*z
  txt(types[k]+(plus?' 합류':' 전사')+'  ·  '+atlas[k].kin,37*z,y,19*z,plus?cyan:'#ffbab6',ink,4,'left');c.globalAlpha=1
 })
 const news=mode==='play'&&sortieNews()
 const signal=G.realm?null:mythSignal()
 let featured=G.realm?portalSignal():signal||G.hunt.lead||rareEnemy()||!news&&trailPrompt()||G.prize&&G.time-G.prize.at<3.1
 if(!(G.sky||G.reef||G.mirage&&featured||(G.ore||G.eclipse||G.tide)&&(featured||!portrait||B<1180)))objective(portrait?W/2+24:W/2,portrait?115:22*z,portrait?.88:z)
 miniMap(W-(portrait?78:102*z),portrait?78:100*z,portrait?.81:z)
 if(portrait){utility(W-117,184,1.24,0);utility(W-46,184,1.24,1)}else{utility(W-225*z,47*z,z,0);utility(W-224*z,105*z,z,1)}
 if(!mobile){
  for(let i=0;i<4;i++)skill(i,W/2+(i-1.5)*97,B-97,1,patient)
  if(G.guide){
   withAt(32,B-51,1,0,()=>{
    box(-8,-24,306,47,14,'#231f36ca')
    for(let i=0;i<4;i++)keycap(15+i*25,0,'WASD'[i])
    txt('이동',128,2,18)
    box(160,-12,16,24,7,cream,ink,2);box(161,-11,7,10,4,gold);box(160,-2,16,2,1,ink)
    txt('클릭 유지로 공격',238,2,17)
   })
  }
 }else{
  touchHud(patient)
 }
 if(mode==='play')formationControl()
 const special=G.sky||G.reef||G.tide||G.eclipse||G.ore||G.mirage||(!featured&&(skyNotice()||reefNotice()||tideNotice()||chainNotice()||oreNotice()||moonResult()))
 if(!featured&&!news&&!special&&!armed&&mode==='play'&&G.time>0&&!G.guide){
  txt(mobile?'이동하거나 검격을 눌러 전투 재개':'이동하거나 J 키로 전투 재개',W/2,portrait?293:158,23,cream,ink,6)
 }else if(!featured&&!news&&!special&&G.bloomNotice>G.time){
  const y=portrait?min(B*.324,339):199
  box(W/2-187,y-23,374,46,14,'#21203bee',cyan,2)
  txt('포자 차단!   족장 영입 시 포자 우산 획득',W/2,y+1,20,cyan,null)
 }else if(!featured&&!news&&!special&&toast&&toast.t>0&&!growingCap()&&!((G.pact?.k===8||G.pact?.k===16||G.pact?.k===32||G.pact?.k===40||G.pact?.k===48)&&G.time-G.pact.at<2.6)){
  let y=portrait?299:155
  c.globalAlpha=min(1,toast.t*4)
  txt(toast.s,W/2,y,24,toast.col,ink,6);c.globalAlpha=1
 }
 if(mode==='play'&&!G.orderSeen&&!featured&&!special&&!siegeLead()&&!dispatchNow()&&G.time<14&&!(toast?.t>0)){
  if(mobile&&armed&&G.time>2){
   const y=B-323
   box(17,y-21,267,44,16,'#231f36ee',trim,2)
   txt('진형을 눌러 전술 변경',151,y+1,18,cream,null)
  }else if(!mobile)txt('Q  진형 전환  ·  돌격 / 호위 / 산개',29,B-164,18,cream,ink,4,'left')
 }
 if(mobile&&G.guide&&!armed&&mode==='play'&&!featured&&!special)firstControls()
 if(!mobile&&!G.guide&&G.time<32&&mode==='play'){
  let prompt=G.time<10?'적 처치 시 영입  ·  동료 전사 시 영구 소멸':G.time<19?'L  집결로 동료를 부르고 체력을 회복하세요':'B  도감에서 보호할 계통을 선택하세요'
  txt(prompt,28,B-48,18,cream,ink,4,'left')
 }
 if(G.realm&&featured)portalBanner(featured)
 else if(signal)mythHud(signal)
 else if(featured)huntHud()
 if(mode==='play'){
  sortieButton()
  if(news&&!featured&&(!special||G.flank))sortieCard(news)
 }
 if(mode==='play'&&!special&&!featured&&!news&&!G.raid)giftChip()
 if(mode==='play'&&!special&&(G.realm||!touring())&&combat<=0){
  const a=G.realm?Realm.current().gate:Realm.home,z=cam.zoom
  const x=W/2+(a.x-cam.x-(G.realm?151:0))*z,y=B/2+(a.y-cam.y-(G.realm?118:58))*z
  if(x>57*z&&x<W-57*z&&y>80*z&&y<B-80*z&&dist(H,a)<450)
   add(x-57*z,y-70*z,114*z,140*z,()=>command(14),'gateArt')
 }
 if(mode==='play'){comradeHud();siegeHud();if(G.bastion)stoneHud();if(G.footpath)pathHud();if(G.mirage)mirageHud(featured);else if(G.ore)oreHud(featured);else if(G.eclipse)lampHud(featured);else if(G.tide)tideHud(featured);else if(G.reef)reefHud(featured);else if(G.sky)skyHud(featured)}

}
function button(x,y,w,title,act,alt=false){
 frame(x-w/2,y-24,w,48,13,alt?'#474063':grad(y-24,y+24,'#ffe99d','#f5a73a'),alt?'#9087a1':'#fff0b8')
 txt(title,x,y+1,21,alt?cream:'#402440',null)
 add(x-w/2,y-34,w,68,act)
}
function overlay(){
 targets=[];c.fillStyle='#17142cad';c.fillRect(0,0,W,B)
 if(mode==='book'){portrait?fieldGuide():codexScreen();return}
 if(portrait&&(mode==='pause'||mode==='confirm')){fieldPause();return}
 if(mode==='command'||rosterAfter){commandScreen();return}
 if(mode==='level'){talentScreen();return}
 if(mode==='report'){reportScreen();return}
 let z=min(1,W/(mode==='pass'?678:mode==='victory'||mode==='nextCycle'||mode==='defeat'?622:820),(B-40)/558),x=W/2,y=B/2
 let prior=targets
 withAt(x,y,z,0,()=>{
  if(mode==='pause'||mode==='confirm'){
   frame(-368,-263,736,526,26,grad(-263,263,'#433761','#211f35'))
   txt('영혼 기사단  ·  '+(chapter+1)+'장 '+regions[chapter],0,-211,37,trim)
   txt('쓰러뜨린 적은 동료가 되고, 전사한 동료는 영원히 사라집니다.',0,-165,20)
   txt('세 족장을 쓰러뜨려 '+camps[3].name+'의 결계를 해제하세요.',0,-134,21,cyan)
   for(let i=0;i<4;i++){
    let u=-240+160*i;flagIcon(u,-83,G.camps[i].won?cyan:camps[i].flag)
    txt(camps[i].name,u,-51,20)
    txt(G.camps[i].won?'점령':i===3&&targetCamp()!==3?'봉인':Math.round(dist(H,camps[i])/10)+' m',u,-23,18,G.camps[i].won?cyan:gold)
   }
   txt('동행 '+marching().length+'/'+commandLimit()+'   ·   야영지 '+(friends().length-marching().length)+'   ·   전사 '+G.lost+'   ·   '+G.cycle+'회차',0,24,22,trim)
   txt(mobile?'왼쪽을 끌어 이동하고 검격을 길게 눌러 연속 공격하세요.':'WASD / 방향키 이동    ·    J 자동 조준 검격    ·    마우스 누르기 방향 검격',0,72,19)
   txt(mobile?'돌진으로 회피하고 집결로 동료를 불러들여 회복하세요.':'Space 돌진     K 영혼 폭풍     L 집결 및 회복     Esc 일시정지',0,104,19)
   txt(mode==='confirm'?'지금까지의 전장을 새로 열까요?':mobile?'세 번째 검격은 회전 공격  ·  도감에서 수호 깃발 지정':'F 천검   M 전황   E 진화   R 연계   I 장비   B 도감   N 소리',0,150,20,mode==='confirm'?'#ff9999':cyan)
   if(saveFailed)txt('저장 실패  ·  브라우저 저장 공간을 확인하세요.',0,249,17,'#ffaaa3',null)
   button(-118,204,202,mode==='confirm'?'취소':G.legendEnd?'다음 난이도':'야영지',()=>mode==='confirm'?pause():G.legendEnd?mode='nextCycle':command(11),true)
   button(118,204,202,mode==='confirm'?G.travel.complete?'다음 원정':'다시 시작':'계속하기',()=>mode==='confirm'?restartExpedition():pause())
  }else if(mode==='pass'){
   frame(-325,-274,650,548,25,grad(-274,274,'#453866','#221e39'))
   vistaPanel(chapter+1,320,268,87)
   txt((chapter+1)+'장  ·  '+regions[chapter]+' 해방!',0,-231,37,trim,ink,6)
   const chief=friends().find(u=>u.k===camps[3].boss&&u.boss)
   box(-289,-195,578,119,20,'#201a39ef',trim,2.5)
   if(chief){
    glow(-218,-137,72,'#635fffbe')
    withAt(-218,-93,1.07,0,()=>minion(chief.k,true,true,2,0,0))
    txt(types[chief.k]+' 족장 합류',56,-164,26,light,null)
    txt(chief.nightGift?'밤의 행진  ·  천검에 유령 기병 셋 참전':'생존 중 천검 위력 +5%',56,-132,20,cyan,null)
   }else txt('성채 점령',0,-151,26,light,null)
   txt('생존 '+friends().length+'명   ·   다음 지역에서 전원 회복',chief?56:0,-101,19,cream,null)
   for(let j=0;j<4;j++){
    let f=4*(chapter+1)+j
    withAt(-210+j*140,43,1.18,0,()=>minion(f*8,false,true,0,0,0))
    txt(lineages[f][0],-210+j*140,72,21,cream)
   }
   if(G.loot)txt(G.loot.text,0,124,22,cyan)
   button(0,200,343,(chapter+2)+'장  '+regions[chapter+1]+' 출정',voyage)
  }else if(mode==='nextCycle'){
   frame(-290,-186,580,372,28,grad(-186,186,'#503664','#241b3b'))
   txt((G.cycle+1)+'회차 원정을 시작할까요?',0,-125,34,trim)
   txt('현재 군단 '+friends().length+'명과 전우록을 이어갑니다.',0,-51,23,light,null)
   txt('기사 성장도 유지되고 16개 거점에 더 강한 적이 옵니다.',0,-7,21,cyan,null)
   txt('이 군단과 더 여행하려면 돌아가기를 누르세요.',0,36,20,cream,null)
   button(-131,111,228,'다음 원정 시작',restartExpedition,true)
   button(131,111,228,'돌아가기',()=>mode='pause')
  }else{
   let won=mode==='victory'
   frame(-295,-220,590,485,28,grad(-220,220,'#503664','#24203a'))
   vistaPanel(chapter,290,214,-33)
   withAt(0,-111,1.13,0,()=>hero(tier(),0,0,1))
   txt(won?'1부  ·  대륙 해방':'기사 전투 불능',0,-61,45,trim)
   txt(won?'해방한 명소에서 수호자 넷을 찾아내세요.':'레벨과 점령지는 유지되고 전사자는 돌아오지 않습니다.',0,-10,24)
   txt('점령 '+(4*chapter+G.camps.filter(o=>o.won).length)+' / 16    처치 '+G.kills+'    생존 '+friends().length+'    전사 '+G.lost,0,45,22,cyan)
   txt(G.cycle+'회차   ·   Lv. '+G.level+'   ·   '+floor(G.time/60)+'분 '+floor(G.time%60)+'초',0,84,20)
   txt('최대 병력 '+G.peak+'명   ·   격퇴한 부대 '+G.fragments+'   ·   제련석 '+legacy.ore,0,126,21,trim)
   smallBox(-204,-159,126,52,'전우록',()=>openComrades(),false,21)
   if(won)button(-138,193,225,'자유 여행',()=>{if(uiTime>.44)changeProvince(3,true)},true)
   button(won?125:0,193,263,won?'2부  ·  별의 원정':'부대와 거점 복귀',()=>{
    if(uiTime>.44&&mode==='victory'){if(changeProvince(3,true))command(11,2)}
    else if(uiTime>.44&&mode==='defeat')restartExpedition()
   })
   if(won)txt(saveFailed?'저장 실패  ·  저장 공간을 확인하세요':'다시 접속해도 이 군단과 자유 여행을 할 수 있어요.',0,239,17,saveFailed?'#ffaaa3':cream,null)
  }
 })
 for(let a of prior){a.x=x+z*a.x;a.y=y+z*a.y;a.w*=z;a.h*=z}
}

// A single touch slot travels with the currently deployed companion. Keep the
// centre of the field free and never replace a seal timer or boss instruction.
function sortieButton(){
 const u=sortieLeader()
 if(!u)return
 const x=mobile?(portrait?279:W-361):W/2+(W<828?248:356)
 const y=B-(mobile?177:W<828?238:97)
 const wait=max(0,(G.sortieReady||0)-G.time),fresh=G.welcome?.id===u.id&&G.time-G.welcome.at<9
 const color=wait?'#b9a9cf':fresh?gold:cyan,glint=quiet?1:1+.05*sin(clock*6)
 withAt(x,y,mobile?1:.91,0,()=>{
  if(!wait)glow(0,0,65*glint,color+'d6')
  dot(0,0,46,'#241e42',ink,5)
  dot(0,0,43,grad(-44,44,'#201846','#246685','#66e2f9'),color,3)
  c.save();c.beginPath();c.arc(0,0,39,0,TAU);c.clip()
  glow(0,7,36,'#a6feffde')
  withAt(0,u.boss?26:24,.76,0,()=>u.crown?royalBody(u.crown-1,true):minion(u.k,true,false,u.t,0,0))
  if(wait)dot(0,0,42,'#18122bc7')
  c.restore()
  if(wait)txt(wait>1?Math.ceil(wait):wait.toFixed(1),0,-3,29,light)
  else{
   star(-32,-28,10*glint,light);star(31,-24,6,light)
   p('M-16 -44L-17 -55 -6 -50 0 -61 6 -50 17 -55 16 -44Z',color,ink,2.5)
  }
  box(-36,24,72,28,11,'#241b40',color,2)
  txt('출격',0,39,21,color,null)
  if(!mobile)keycap(34,26,'Y')
  const squad=newBlood(u)
  if(squad.length){
   squad.forEach((a,i)=>{
    const xx=(i-(squad.length-1)/2)*26,yy=-77+abs(xx)*.18
    dot(xx,yy,15,'#183455',ink,4);dot(xx,yy,14,null,cyan,2)
    withAt(xx,yy+10,.305,0,()=>a.crown?royalBody(a.crown-1,true):minion(a.k,true,false,0,0,0))
   })
  }
 })
 add(x-47,y-51,94,106,launchSortie,'sortie')
}
function sortieNews(){
 if(G.flank)return 'threat'
 if(G.strikeBanner&&G.time-G.strikeBanner.at<1.3)return 'strike'
 if(G.welcome&&G.time-G.welcome.at<3.45&&livingMember(G.welcome.id))return 'join'
 if(G.flankResult&&G.time-G.flankResult.at<2.35)return 'result'
}
function sortieCard(kind){
 const x=W/2,y=portrait?(G.raid?333:308):G.raid?174:156
 const danger=kind==='threat',join=kind==='join',action=kind==='strike'
 const data=danger?G.flank:join?G.welcome:action?G.strikeBanner:G.flankResult
 const u=join?livingMember(data.id):null
 const elapsed=danger?data.s-data.t:G.time-data.at
 const color=danger||data.lost?'#ff916e':action?gold:cyan
 const w=danger?243:207
 const name=data.crown?Lodge.lords[data.crown-1].name:types[data.k]
 const main=danger?'후열 '+data.ids.length+'명 위험   '+data.t.toFixed(1)+'초':
  join?name+'  ·  내 편이 됐다!':action?name+'  ·  '+data.name:
  data.evaded?'기습을 따돌렸다!':data.saved?'기습 차단!':data.lost?'후열 '+data.lost+'명 전사':'후열 방어 성공!'
 const sub=danger?'처치 시  '+riteNames[riteFamily(data)]+'  획득':
  join?sortieName(u)+'  ·  '+(G.sortieReady>G.time?'출격 대기':'눌러서 출격 ›'):
  action?(data.helpers?'신입 '+data.helpers+'명과 협공!':'출격!'):data.saved?'대장을 처치하면 내 편이 됩니다':data.evaded?'후열 피해 없음':data.lost?'다음엔 돌진으로 막거나 집결하세요':'군단이 살아남았습니다'
 withAt(x,y,quiet?1:1-.05*max(0,1-elapsed*7),0,()=>{
  frame(-w,-43,w*2,86,20,grad(-43,43,danger?'#73263d':'#303861','#1b1937'),color)
  const px=-w+48,tx=px+51
  glow(px,0,48,color+'89')
  withAt(px,26,.77,0,()=>data.crown?royalBody(data.crown-1,true):minion(data.k,join||action,false,0,0,0))
  if(join||action){star(px-28,-20,8,light);star(px+31,9,6,cyan)}
  txt(main,tx,-14,main.length>16?20:23,color,null,0,'left')
  txt(sub,tx,16,19,light,null,0,'left')
  if(danger){
   const ready=G.cd[1]<=.001
   box(125,-27,103,53,14,ready?grad(-27,26,'#fff9bb','#ffb244'):'#403652',trim,2)
   txt(ready?'돌진 차단':G.cd[1].toFixed(1)+'초',176,1,20,ready?ink:light,null)
   box(-214,36,428*data.t/data.s,5,3,color)
  }
 })
 if(danger)add(x-w,y-43,2*w,86,()=>{
  const target=ambusher()
  if(!target||G.flank!==data)return
  use(1,target)
 },'flank')
 if(join)add(x-w,y-43,2*w,86,launchSortie,'joined')
}
