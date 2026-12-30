let tab=0,inspect=1,pick=0
const orderEffects=[
 '군단 공격 +15%  ·  착탄 0.85초 전 회피',
 '기사 주변 아군 피해 −24%  ·  호위받는 기사 −15%',
 '군단 공격 −15%  ·  경고 즉시 회피'
]
function selectOrder(i){
 if(i===G.order)return
 G.order=i;G.orderSeen=true
 if(mode==='play')msg(orders[i]+'  ·  '+orderEffects[i],cream,2.2)
 sound('guard')
}
function cycleOrder(){
 if(mode==='play')selectOrder((G.order+1)%orders.length)
}
function command(n,k){
 if(!['play','pause','command','book'].includes(mode))return
 if(G.realm&&[0,4,6,7,9,10,13].includes(n))n=14
 if(n===14){Realm.order=null;portalReset()}
 if(n===15)resetAsk=false
 if(G.raid&&(n===0||n===4||n===7)){n=11;k=2}
 if(n===-1){mode='play';save();return}
 if(n===6)openJourney()
 if(n===11){collectGifts();campPage=k??0;trialPick=chapter*6;trialRank=1}
 if(n===3)fitGear(legacy.equip[0])
 clearInput();tab=n;mode='command'
 if(n===1){
  inspect=k??G.newEvo.find(k=>friends().some(a=>a.k===k))??friends()[0]?.k??inspect
  G.newEvo=G.newEvo.filter(k=>k!==inspect)
 }
 save()
}
function smallBox(x,y,w,h,label,fn,on=false,fs=20){
 box(x-w/2,y-h/2,w,h,12,on?'#ffcf74':'#41385e',on?'#fff2a2':'#776d96',2)
 txt(label,x,y+2,fs,on?ink:light,null)
 add(x-w/2,y-h/2,w,h,fn)
}
function wideForge(){return tab===3&&!rosterAfter&&W/B>1.36}
function commandScale(){
 return (wideForge()||hallOpen()&&splitPanel())?min(1.32,(W-22)/1190,(B-24)/624):min(1.1,(W-18)/618,(B-23)/924)
}
// Translate touch bounds along with their panel, before the common screen transform.
function forgeBlock(x,y,render){
 if(wideForge())uiBlock(x,y,render)
 else render()
}
function commandScreen(){
 let s=commandScale()
 withAt(W/2,B/2,s,0,()=>{
  if(hallOpen()){
   splitPanel()?hallSkin(1184,616):hallSkin(614,918)
   if(tab===14&&!rosterAfter)portalPanel()
   else if(tab===13&&!rosterAfter)mythPanel()
   else if(tab===12&&!rosterAfter)fieldMenu()
   else gradeScreen()
   return
  }
  if(tab===3&&!rosterAfter){
   wideForge()?hallSkin(1184,616):hallSkin(614,918)
   gearScreen()
   return
  }
  frame(-307,-459,614,918,28,grad(-460,460,'#453557','#1b1b33'))
  if(tab===8||rosterAfter){rosterScreen();return}
  if(tab===11){campScreen();return}
  if(tab===15){statBoard();return}
  if(tab===9){riteGuide(s);return}
  if(tab===10){riteAlbum();return}
  txt(['전황 지도','종족 진화','원소 연계','대장간','사냥 일지','기사 전직','여행 지도','희귀 재추적'][tab],-267,-405,36,trim,null,0,'left')
  txt((chapter+1)+'장  '+regions[chapter],92,-405,20,light,null)
  if(tab!==6)['전황','진화','연계','장비','사냥','전직'].forEach((v,i)=>smallBox(-230+i*92,-332,86,54,v,()=>command(i),i===tab,23))
  hallClose(247,-404,()=>command(-1))
  if(tab===6){journeyScreen();return}
  ;[mapScreen,treeScreen,comboScreen,gearScreen,huntScreen,careerScreen,null,trailBoard][tab]()
 })
 for(let a of targets){a.x=W/2+a.x*s;a.y=B/2+a.y*s;a.w*=s;a.h*=s}
}
function treeScreen(){
 let k=inspect,s=techniques[k],lvl=tierOf(k),units=friends(),n=units.filter(a=>a.k===k).length
 let list=[...new Set(units.map(a=>a.k))].sort((a,b)=>a-b)
 function turn(i){if(list.length)command(1,list[(list.indexOf(k)+i+list.length)%list.length])}
 smallBox(-246,-224,62,84,'‹',()=>turn(-1),false,39)
 smallBox(246,-224,62,84,'›',()=>turn(1),false,39)
 withAt(-152,-171,1.37,0,()=>minion(k,true,false,lvl,0,0))
 txt(types[k],44,-249,31,cream,null)
 txt(s.element+' · '+travelMode(k)+' · '+roles[atlas[k].role][0]+' · 생존 '+n,44,-210,20,tint[s.element],null)
 txt('숙련 '+(G.mastery[k]||0)+' / '+(lvl===0?firstEvolution:finalEvolution)+'   ·   발동 '+(G.casts['a'+k]||0)+'회',44,-177,19,cyan,null)
 box(-264,-144,528,105,17,'#1b1b32',tint[s.element],2)
 txt(s.name+'   ·   '+reachText[s.shape],0,-111,23,tint[s.element],null)
 txt(s.base+'   /   '+traits[s.base],0,-72,21,light,null)
 let path=G.paths[k]||0
 for(let j=0;j<2;j++){
  let a=s.branches[j],x=(j-.5)*272,on=path>>1===j
  let col=on?trim:'#685f80'
  p('M0 -39 V-20 H'+x+' V15 M'+x+' 133 v38',null,col,on?5:3)
  box(x-128,10,256,124,16,on?'#62438e':'#302b46',col,3)
  txt(a.name,x,40,a.name.length>9?18:23,on?trim:light,null)
  txt(a.effect,x,77,21,cyan,null)
  txt(traits[a.effect],x,109,17,light,null)
  add(x-128,10,256,124,()=>setPath(k,j*2+(path%2)))
  a.ends.forEach((name,l)=>{
   let y=213+l*95,active=path===j*2+l
   box(x-128,y-42,256,84,14,active?'#473f79':'#2e2946',active?cyan:'#554e6a',2.2)
   txt(name,x,y-14,23,active?cyan:light,null)
   txt(traits[name],x,y+19,17,cream,null)
   if(active)jewel(x-100,y-13,.93,lvl===2?cyan:ink)
   add(x-128,y-42,256,84,()=>setPath(k,j*2+l))
  })
 }
 const target=lvl===0?firstEvolution:finalEvolution
 meter(-245,355,490,9,min(1,(G.mastery[k]||0)/target),'#238d92',cyan)
 txt((lvl===2?'최종 진화 완료':(lvl?'최종 진화':'첫 진화')+'까지 '+(target-(G.mastery[k]||0)))+'   ·   기술 적중 +1   출격 +3',0,386,21,trim,null)
 txt('원하는 경로를 눌러 변경하세요.  ‹  › 로 생존 종족 탐색',0,417,18,light,null)
}
function setPath(k,v){G.paths[k]=v;sound('up');save()}
function comboScreen(){
 let n={불:0,땅:0,번개:0,물:0};for(let a of marching())n[elementOf(a)]++
 txt('불  →  땅  →  번개  →  물  →  불',0,-250,29,gold,null)
 txt('유리한 공격 +32%   ·   역상성 -19%   ·   약점 우선 조준',0,-211,19,light,null)
 for(let [i,[a,b,name,explain]] of recipes.entries()){
  let y=-138+i*82
  box(-272,y-36,544,73,14,G.chain===i?'#68498e':'#27243e',G.chain===i?trim:'#4d4666',2)
  txt(a+' '+n[a],-236,y-12,18,tint[a],null,0,'left');txt(b+' '+n[b],-236,y+12,18,tint[b],null,0,'left')
  txt(name,-128,y-12,22,light,null,0,'left');txt(explain,-128,y+16,17,'#dec9ff',null,0,'left')
  txt(G.chains[i]+'회',229,y-11,17,cyan,null)
  add(-272,y-36,544,73,()=>{G.chain=G.chain===i?-1:i;save()})
 }
 smallBox(0,359,380,49,G.chain<0?'모든 연계 허용 중':'집중 해제  ·  모든 연계 허용',()=>G.chain=-1,G.chain<0)
 txt('4초 안에 두 속성이 적중하면 발동합니다. 행을 눌러 한 조합에 집중하세요.',0,411,16,cream,null)
}
function gearBadge(k,x,y){
 let color=[gold,cyan,'#ff6792','#82b7ff','#68ebb5','#ff8545',gold,'#ffdb78','#c990ff','#56f2c3','#ffa447','#e7a4ff'][k]
 withAt(x,y,1,0,()=>{
  glow(0,0,36,color+'60')
  if(gearSlot(k)===0)withAt(-10,10,k>=9?.44:.68,.76,()=>knightBlade(0,k,1))
  else if(k===4){
   p('M0 -18 Q-18 -15 -18 19 L0 10 18 19 Q16 -11 0 -18Z',color,ink,2.8)
   jewel(0,-7,.8)
  }else if(k<6){
   p('M-19 -10 L-8 -17 Q0 -5 8 -17 L19 -10 13 0 11 16 Q0 21 -11 16 L-13 0Z',color,ink,3)
   if(k===5)flame(0,12,.9,'#ffe373');else jewel(0,3,1.16,gold)
  }else if(k===6){
   dot(0,0,18,gold,ink,3);dot(0,0,13,panel)
   p('M10 -15 L5 3 -10 15 -4 -2Z',cyan,ink,2)
  }else if(k===7){
   p('M-16 -16 H16 Q15 2 4 4 V12 L12 17 H-12 L-4 12 V4 Q-15 2 -16 -16Z',gold,ink,3)
   jewel(0,-7,.92,'#ff6a9a')
  }else{
   p('M-23 0 Q0 -27 23 0 Q0 28 -23 0Z',color,ink,3)
   dot(0,0,10,panel);star(0,0,9,cyan)
  }
 })
}
// The fitting room operates on copies. Only the bottom button can call forge().
let fitting=null
function fitGear(k,preview=0){
 pick=k
 const slot=gearSlot(k),rank=legacy.ranks[k],maxed=worn(k)&&rank===5
 const copy=()=>({equip:legacy.equip.slice(),ranks:legacy.ranks.slice()})
 const a=copy(),b=copy()
 b.equip[slot]=k
 b.ranks[k]=preview||(worn(k)?min(5,rank+1):rank||1)
 if(maxed&&!preview)a.ranks[k]=1
 const left=maxed&&!preview?'기본':'현재'
 const right=preview?'시착':maxed?'현재':!rank?'획득 시':worn(k)?'강화 후':'장착 시'
 const scores=[BattleRating.read(a).total,BattleRating.read(b).total]
 fitting={slot,k,preview,a,b,left,right,scores,start:-Infinity}
}
function fitAction(){
 const f=fitting
 if(f.done||f.preview){fitGear(f.k);return}
 if(!legacy.ranks[f.k]){
  if(f.k>=9){command(11,0);return}
  const route=forgeRoute(f.k)
  if(route.open){
   marchTo(camps[route.id])
   G.march.fort=route.id
   save()
  }
  return
 }
 if(!forge(f.k))return
 f.done=true;f.left='이전';f.right='장착 중'
 f.start=performance.now();f.effect='forge'
}
function forgeRoute(k){
 // Some gear drops twice. Prefer an undefeated chief in the current or a later region.
 let place=spoils.findIndex((v,i)=>v===k&&(floor(i/4)>chapter||
  floor(i/4)===chapter&&!G.camps[i%4].won&&!touring()))
 if(place<0)place=spoils.indexOf(k)
 const id=place%4,region=floor(place/4),here=region===chapter&&!touring()&&!G.camps[id].won
 const sealed=here&&id===3&&targetCamp()!==3
 const open=here&&!sealed
 const label=(region+1)+'장  '+lineages[place][1]+(open?' 진군':sealed?'  ·  세 부락 점령 필요':' 족장 처치')
 return {id,open,label}
}
function statLine(k,r){
 if(k<0)return '효과 없음'
 if(k>=9)return ['사거리 +','기절 ','천검 +'][k-9]+(+gearPower(k,r).toFixed(2))+['','초','%'][k-9]
 let n=+gearPower(k,r).toFixed(2)
 return ['검파 '+n+'  ·  사거리 '+waveRange(r),'속박 '+n+'초','회복 +'+n,'보호막 '+n,'동료 보호막 '+n,'반격 '+n,'처치당 +'+n+'%','방벽 '+n+'초','폭풍 대기 −'+n+'초'][k]
}
function gearStage(ms){
 const f=fitting,elapsed=max(0,ms-f.start),strike=f.effect==='slash'
 const phase=quiet?1:min(1,elapsed/(strike?1480:850))
 const stage=new Path2D()
 stage.roundRect(-272,-95,544,297,18)
 c.save();c.clip(stage)
 box(-272,-95,544,297,0,'#17172f')
 withAt(-272,-95,544/960,0,()=>Vista.draw(3,clock))
 box(-272,-95,544,297,0,grad(-95,180,'#22194455','#42246625','#13182e77','#17172f'))
 let active=phase<1
 for(let [i,kit] of [f.a,f.b].entries()){
  const x=i?135:-135,k=kit.equip[f.slot],r=kit.ranks[k],co=i?trim:cyan
  el(x,105,100,19,'#15142d99',co,2.5)
  el(x,104,84,13,null,co+'77',2)
  el(x,103,54,10,'#1d103288')
  const frame=phase*3,combo=floor(frame),time=(frame-combo)*1.24
  if(active&&strike&&time<1){
   // Use the same sword poses and edge effects as a three-hit combo, scaled into each half.
   c.save();c.beginPath();c.rect(x-134,-95,268,222);c.clip()
   withAt(x-8,75,.84,0,()=>{
    withAt(0,-26,1,0,()=>SwordMotion.cut({r:120,dir:-.63,heavy:combo===2,flip:combo===1,
     rank:kit.ranks[kit.equip[0]],weapon:kit.equip[0],co:cyan,tier:tier()},time))
    SwordMotion.knight(tier(),0,1,combo,-.63,time,kit)
   })
   c.restore()
  }else{
   withAt(x-5,102,1.22,0,()=>hero(tier(),0,0,1,kit))
   if(active&&i&&!strike){
    const d=1-(1-phase)**3
    c.save();c.globalAlpha=1-phase
    glow(x,28,140,'#fff492ff')
    el(x,32,95*d,95*d,null,trim,6*(1-phase)+1)
    for(let j=0;j<14;j++){
     let a=j*TAU/14,l=(90+j%4*9)*d
     star(x+l*cos(a),30+l*sin(a),14,light)
    }
    c.restore()
   }
  }
  const label=i?f.right:f.left
  box(x-116,-87,232,35,12,'#11172ef5',co,1.5)
  txt(label+' 전투력  '+BattleRating.number(f.scores[i]),x,-68,19,co,null)
  txt(k<0?'빈 슬롯':gear[k][0]+' +'+r,x,146,21,co)
  txt(statLine(k,r),x,179,22,light)
 }
 dot(0,22,22,'#27243fd9',trim,2)
 p('M-7 11 L8 22 -7 33',null,trim,5)
 const delta=f.scores[1]-f.scores[0]
 if(delta){
  const gain=delta>0
  box(-48,54,96,32,13,'#11172ef7',gain?aqua:'#ff9886',1.5)
  txt((gain?'+':'−')+BattleRating.number(abs(delta)),0,71,19,gain?aqua:'#ff9886',null)
 }
 c.restore()
 paint(stage,null,'#9280b8',2)
 return active
}
// Repaint just the stage. Do not redraw the army or rebuild touch targets on preview frames.
function animateForge(ms){
 if(tab!==3||mode!=='command'||!fitting||!fitting.effect||rosterAfter)return
 withAt(W/2,B/2,commandScale(),0,()=>forgeBlock(290,-102,()=>{
  if(!gearStage(ms))fitting.effect=null
 }))
}
function gearScreen(){
 if(!fitting||fitting.k!==pick)fitGear(pick)
 const f=fitting,slot=f.slot,extra=pick>=9,rank=legacy.ranks[pick],cost=forgeCost(rank)
 const wide=wideForge(),active=extra?3:slot
 forgeBlock(-290,153,()=>{
  txt('장비 공방',-269,-405,35,trim,null,0,'left')
  box(-14,-432,200,54,20,'#111b35','#677fa5',1.8)
  jewel(15,-405,1.6,cyan)
  txt('제련석   '+legacy.ore,101,-404,21,cyan,null)
  const pages=[0,3,1,2]
  for(let i=0;i<4;i++){
   const page=pages[i],x=(i-1.5)*138
   hallButton('slot'+page,x,-330,129,60,['기본 무기','특수 무기','갑옷','유물'][i],()=>{
    const equipped=legacy.equip[page===3?0:page]
    fitGear(equipped>=page*3&&equipped<page*3+3?equipped:page*3)
   },active===page?'aqua':'plain',21)
  }
  for(let i=0;i<3;i++){
   const x=(i-1)*185,k=active*3+i,r=legacy.ranks[k],on=pick===k
   const accent=worn(k)?aqua:r?trim:mist
   box(x-87,-284,174,173,18,grad(-284,-111,on?'#675370':'#263453','#161e36'),on?trim:edgeBlue,on?3.5:1.8)
   glow(x,-226,76,on?'#ffc56880':'#819bff48')
   for(let j=0;j<5;j++)star(x+(j-2)*17,-131,7,j<r?gold:'#485778')
   withAt(x,-229,1.52,0,()=>gearBadge(k,0,0))
   if(!r){
    withAt(x+58,-257,1,0,()=>{
     box(-6,-9,12,15,6,null,mist,3)
     box(-11,-2,22,16,4,mist,ink,2)
     dot(0,6,3,silk)
    })
   }else if(worn(k)){
    box(x-79,-277,56,29,10,'#154451',aqua,1.6)
    txt('장착',x-51,-261,17,aqua,null)
   }
   txt(gear[k][0],x,-185,22,pearl,null)
   txt(!r?'미획득':r===5?'최고 강화':'강화 +'+r,x,-156,18,accent,null)
   add(x-88,-285,176,175,()=>fitGear(k),'gear'+k)
  }
 })
 forgeBlock(290,153,()=>hallClose(247,-404,()=>command(-1),'forgeClose'))
 if(wide)txt('장비 비교',290,-248,29,trim,null)
 forgeBlock(290,-102,()=>gearStage(performance.now()))
 forgeBlock(-290,-145,()=>txt(gear[pick][1],0,234,20,light,null))
 forgeBlock(290,-138,()=>{
  if(!quiet)hallButton('demo',-138,295,265,65,'▷   검격 시연',()=>{f.start=performance.now();f.effect='slash'},'plain',22)
  const center=quiet?0:138,r=f.b.ranks[pick]
  for(const d of [-1,1])hallButton(d===1?'previewUp':'previewDown',center+99*d,295,66,65,d===1?'›':'‹',()=>fitGear(pick,1+(r-1+d+5)%5),'plain',33)
  txt('시착 +'+r,center,295,22,trim,null)
 })
 if(wide)txt('화살표로 강화 단계를 바꿔 볼 수 있어요.',290,236,20,mist,null)
 let label,enabled=true,help=slot===0?'강화 단계마다 무기 기본 피해 +7.5%':'장비와 제련석은 다음 원정에도 유지돼요.'
 if(f.done||f.preview){
  label=f.done?'확인   ·   '+gear[pick][0]+' +'+rank:'시착 끝내기'
  help=f.done?'장비를 적용했어요.':'시착 중에는 장비와 제련석이 그대로 유지돼요.'
 }else if(!rank){
  const route=extra?{open:true,label:'획득 조건 보기   ›   야영지'}:forgeRoute(pick)
  label=route.label;enabled=route.open
  help=extra?'야영지 의뢰를 완료하면 지급됩니다.':enabled?'족장을 처치해 획득하세요. 이동하면 진군이 취소돼요.':'해당 거점의 족장을 처치하면 획득합니다.'
 }else if(!worn(pick))label='장착하기    ·    무료'
 else if(rank===5){label='최고 강화 달성';enabled=false}
 else if(legacy.ore<cost){label='강화에 필요한 제련석 '+(cost-legacy.ore)+'개 부족';enabled=false;help='거점을 점령하거나 토벌 의뢰를 완료해 제련석을 모으세요.'}
 else label='+'+(rank+1)+' 강화    ·    제련석 '+cost+'개'
 forgeBlock(-290,-195,()=>{
  hallButton('forge',0,378,538,73,label,fitAction,enabled?'gold':'off',label.length>19?22:25)
  txt(help,0,435,18,mist,null)
 })
}
function mapScreen(){
 if(touring()){txt("평화로운 "+regions[chapter],0,0,26);smallBox(0,100,320,64,"여행 지도",()=>command(6),true);return}
 let m=.069
 box(-279,-283,558,412,18,'#213641',trim,2)
 withAt(0,-77,m,0,mapArt)
 for(let a of G.fields)if(a.i<=G.hunt.tier){
  let x=a.x*m,y=-77+a.y*m
  dot(x,y,14,ink,trim,2);star(x,y,10,gold)
  add(x-15,y-15,30,30,()=>chooseHunt(a.i))
 }
 for(let p of G.posts){
  let x=p.x*m,y=-77+p.y*m
  box(x-13,y-13,26,26,4,p.ours?cyan:gold,ink,3)
  if(G.bands.some(b=>b.goal===p.i))dot(x,y,22,null,'#ff6732',4)
  txt(p.ours?'✓':'◆',x,y+1,15,ink,null)
  add(x-23,y-23,46,46,()=>marchTo(p))
 }
 for(let [i,a] of camps.entries()){
  let x=a.x*m,y=-77+a.y*m
  flagIcon(x,y,G.camps[i].won?cyan:a.flag,1.5);txt(a.name,x,y+26,17)
  if(i!==3||targetCamp()===3)add(x-46,y-23,92,59,()=>marchTo(a))
 }
 for(let b of G.bands){
  let x=m*b.x,y=m*b.y-77,t=b.goal===-1?H:G.posts[b.goal]
  c.setLineDash([5,5]);p('M'+x+' '+y+' L'+m*t.x+' '+(m*t.y-77),null,'#ec4640',3);c.setLineDash([])
  skull(x,y,.83,'#ff7654')
 }
 jewel(m*H.x,-77+m*H.y,1.8,cyan)
 txt('깃발 · 전초기지(◆) · 사냥터(별)를 누르면 진군합니다.',0,161,21,trim,null)
 txt('군단 '+friends().length+'명   ·   전초기지 '+heldPosts()+'/6   ·   적 진군 '+G.bands.length+'개 부대',0,203,20,light,null)
 for(let i=0;i<3;i++)smallBox((i-1)*178,276,164,60,orders[i],()=>selectOrder(i),G.order===i,23)
 txt(orderEffects[G.order],0,341,20,cyan,null)
 txt('포격 때 산개 또는 방어  ·  마지막 0.65초에 반격하면 포대 파괴',0,381,17,cream,null)
 txt('기지 1곳마다 인근 족장과 최종 성채의 방어력이 18%p 감소합니다.',0,413,17,cream,null)
}
