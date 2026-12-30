// One non-interactive badge. The heart, its label and original hit area remain.
function woundedBadge(u){
 withAt(-42,-5,1,0,()=>{
  dot(0,0,23,'#321f3e',ink,3)
  c.save();c.beginPath();c.arc(0,0,20,0,TAU);c.clip()
  withAt(0,u.k===10?18:12,.52,0,()=>minion(u.k,true,false,0,0,0))
  c.restore()
  const hp=new Path2D()
  hp.arc(0,0,21,-PI/2,-PI/2+TAU*u.hp/u.max)
  paint(hp,null,'#ff787a',4)
  if(abs(u.x-cam.x)*cam.zoom>W/2||abs(u.y-cam.y)*cam.zoom>B/2)
   withAt(0,0,1,ang(H,u),()=>p('M20 -8 L33 0 20 8Z',gold,ink,2))
 })
}
function thumb(i,x,y,r,wounded){
 const patient=i===3&&G.recall<=0&&wounded
 let hot=i===4,ready=G.charge>=99.99
 let color=['#62dcff','#39e3ff','#df98ff','#88ffb4',gold][i]
 let label=['검격','돌진','폭풍','집결','천검'][i],down=!i&&(held||H.atk>.1)
 let ratio=hot?1-G.charge/100:G.cd[i]/G.cool[i]
 withAt(x,y,down?.95:1,0,()=>{
  const prey=i===1&&!ratio&&rareEnemy()
  if(i===1&&!ratio&&growingCap()||prey&&(channel(prey)||prey.seals&&!(prey.open>G.time))){
   glow(0,0,r+38,gold+'bd')
   dot(0,0,r+10+sin(clock*9)*4,null,gold,4)
  }
  if(i===2&&G.stoneId&&!ratio)glow(0,0,r+21,'#5cfaffb0')
  if(hot&&ready)glow(0,0,r+30+5*sin(7*clock),'#fff689ca')
  sprite('touch'+i,0,0,r*2+20,r*2+22,r+8,()=>{
   dot(0,5,r+2,'#1719349c',ink,3)
   dot(0,0,r,grad(-r,r,'#fff8d4','#ffc851','#ce8140'),ink,4)
   dot(0,0,r-6,grad(-r,r,['#152957','#132649','#3d1f73','#0b493c','#66315f'][i],color),ink,4)
   dot(0,0,r-10,null,'#fffbd88c',2)
   if(hot){
    withAt(-3,6,1,-.56,()=>blade(2));star(17,-13,11)
   }else icon(i,0,-5,r/39)
  })
  if(ratio>.01){
   let arc=new Path2D()
   arc.moveTo(0,0);arc.arc(0,0,r-7,-PI/2,-PI/2+ratio*TAU)
   paint(arc,null,null)
   c.fillStyle=patient?'#120f2d55':'#120f2dad';c.fill(arc)
   if(i!==0&&!patient)txt(hot?floor(G.charge)+'%':G.cd[i].toFixed(1),0,-4,hot?25:28,light)
  }
  if(prey&&sealRisk(prey)){
   dot(0,0,r+4,null,'#ff7584',5)
   box(-34,-21,68,33,11,'#6e213a',ink,2)
   txt('위험',0,-5,20,'#ffdbbe')
  }
  if(i===1&&G.lotusId&&!(prey&&sealRisk(prey))){
   const on=G.footpath
   dot(38,-35,18,on?'#197b70':'#303058',on?light:cyan,2.5)
   Lotusfolk.lotus(38,-30,.65,!!on)
  }
  if(i===2&&G.stoneId){
   const active=G.bastion?.until>G.time
   withAt(38,-35,1,0,()=>{
    dot(0,0,18,active?'#2973ae':'#302052',active?light:cyan,2.5)
    Orefolk.shard(0,11,.78,0,cyan)
   })
  }
  if(patient)woundedBadge(patient)
  if(i===3)rallySignal(-r+1,patient)
  if(patient&&G.cd[3]>.001){
   box(-82,28,164,32,12,'#251937',trim,2)
   txt('집결 · 회복 대기 '+Math.ceil(G.cd[3])+'초',0,45,17,cream,null)
  }else txt(label,0,r-9,21,cream,ink,5)
 })
 // The entire warning above the heart activates rally, including its top edge.
 if(i===3)add(x-74,y-71,156,132,()=>use(3),i)
 else add(x-r-5,y-r-5,2*r+10,2*r+10,hot?ultimate:()=>use(i),i)
}
function chooseAttack(auto){
 G.auto=auto;G.attackChosen=true
 sound('guard');msg(auto?'자동 검격 켜짐  ·  아래에서 변경 가능':'검격을 길게 눌러 연속 공격',cyan,2.4)
}
function firstControls(){
 const compact=portrait&&B<1140
 const x=portrait?(compact?W/2-50:W/2):W/2
 const y=portrait?(compact?B-396:B*.625):B-206
 if(!G.attackChosen&&G.time===0){
  frame(x-209,y-57,418,116,21,'#24203cef',trim)
  txt('왼쪽을 끌어 이동  ·  처치한 적은 내 편으로',x,y-31,20,cream,null)
  for(let i=0;i<2;i++){
   const cx=x+(i?99:-99)
   box(cx-92,y-9,184,54,15,i?'#423b61':grad(y-9,y+45,'#fff6ad','#ffba52'),i?'#998db8':cream,2)
   txt(i?'자동 검격':'직접 검격',cx,y+20,22,i?light:ink,null)
   add(cx-96,y-13,192,64,()=>chooseAttack(!!i),i?'optAuto':'optManual')
  }
 }else{
  box(x-199,y-23,398,46,19,'#251e3dd9',cream,1.7)
  txt(G.auto?'왼쪽을 끌어 이동  ·  적에게 다가가면 자동 공격':'왼쪽을 끌어 이동  ·  검격을 길게 눌러 공격',x,y+1,19,light,null)
 }
}
function touchHud(patient){
 let x=stick?.x||127,y=stick?.y||B-181
 withAt(x,y,1,0,()=>{
  dot(0,0,92,'#221b3f68','#251e397d',5)
  dot(0,0,86,null,'#fff3ce88',3)
  for(let i=0;i<4;i++)withAt(0,0,1,i*PI/2,()=>p('M-12 -61 L0 -74 12 -61Z','#fff8ddba'))
  let a=pad.x*54,b=pad.y*54
  dot(a,b+4,40,'#24234250')
  dot(a,b,38,grad(b-40,b+40,'#fffeefdc','#ada3d8ba'),'#302246c4',4)
  dot(a,b,30,null,'#fffbdbbf',3)
 })
 thumb(0,W-105,B-120,78);thumb(1,W-253,B-93,55)
 thumb(2,W-225,B-236,57);thumb(3,W-88,B-278,54,patient);thumb(4,W-91,B-408,51)
 box(12,B-65,141,54,19,'#242136ed',G.auto?cyan:light,2.4)
 txt('자동 검격 '+(G.auto?'ON':'OFF'),82,B-37,20,G.auto?cyan:light,null)
 add(5,B-75,151,75,()=>chooseAttack(!G.auto),'auto')
}
function formationControl(){
 const i=G.order,x=mobile?242:123,y=B-(mobile?38:113)
 const color=[gold,'#89f7da','#a4deff'][i]
 withAt(x,y,1,0,()=>{
  frame(-76,-28,152,56,18,grad(-28,28,'#454165','#242038'),color)
  // The three squad positions form a spearhead, shield or fan.
  withAt(-49,0,1,0,()=>{
   if(i===0)p('M-14 8L0 -12 14 8',null,color,3)
   if(i===1)p('M-13 -8 L0 -13 13 -8 Q14 8 0 15 Q-14 8 -13 -8Z',null,color,2.8)
   if(i===2)p('M-15 -4H15 M-10 -10L-16 -4 -10 2 M10 -10L16 -4 10 2',null,color,3)
   for(const j of [-1,0,1])dot(j*[12,7,13][i],i===0?(j?9:-9):i===1?(j?-3:4):10,3.8,light,ink,1.6)
  })
  txt('진형',-10,1,18,cream,null)
  txt(orders[i],34,1,23,color,null)
  p('M58 -4 L63 1 58 6',null,color,2.5)
  if(!mobile)keycap(-103,0,'Q')
 })
 add(x-80,y-36,160,72,cycleOrder,'formation')
}
function entryPoints(z){
 let x=portrait?291:341,y=portrait?47:50
 function chip(x,y,label,action,w,col=cream){
  box(x-w/2,y-22,w,48,15,'#28223fec',ink,4)
  box(x-w/2+2,y-20,w-4,44,13,null,trim,2)
  txt(label,x,y+3,19,col,null)
  add(x-w/2,y-24,w,52,action)
 }
 if(portrait){
  chip(78,190,'여행',()=>command(6),100,'#aff7a7')
  chip(x,y,'전황',()=>command(0),72,cyan);chip(x,y+60,'진화',()=>command(1),72)
  chip(x+80,y,'장비',()=>command(3),72);chip(x+80,y+60,'연계',()=>command(2),72)
  chip(x+160,y,'사냥',()=>command(4),72,gold);chip(x+160,y+60,'도감',()=>book(128+rangeOrder[chapter*4]*8),72)
 }else{
  chip(222,393,'전우록  V',()=>openComrades(),117,'#ffc5e6')
  chip(88,393,'여행  T',()=>command(6),117,'#aff7a7')
  chip(88,216,'전황  M',()=>command(0),117,cyan);chip(222,216,'진화  E',()=>command(1),117)
  chip(88,334,'사냥  H',()=>command(4),117,gold);chip(222,334,'야생 도감',()=>book(128+rangeOrder[chapter*4]*8),117)
  chip(88,275,'연계  R',()=>command(2),117);chip(222,275,'장비  I',()=>command(3),117)
 }
 if(G.newEvo.length)dot(portrait?322:275,portrait?84:195,8,'#ff6859',light,2)
 if(!mobile){
  let x=W/2+248
  thumb(4,x,B-98,45);keycap(x,B-36,'F')
 }
 if(!dispatchNow()&&scrolls[0]&&G.time-scrolls[0].at<2.25&&(!G.loot||G.time-G.loot.at>3.4))txt(scrolls[0].s,W/2,B*.625,21,trim,ink,5)
 if(G.hunt.scents?.length&&!rareEnemy())spoorIcon(portrait?479:138,portrait?84:315,.66,gold)
 if(G.march&&!G.hunt.lead&&!G.camps.some((v,i)=>v.awake&&!v.won&&dist(H,camps[i])<600)&&!G.march.scent&&!G.march.trip&&!rareEnemy())txt((G.march.duel!=null?'전설 지명  ·  '+getFieldName(G.march.duel):G.march.fort==null?'목표로':gear[spoils[chapter*4+G.march.fort]][0]+' 획득 작전 ·')+' 진군 중  ·  이동하면 취소',W/2,portrait?265:166,18,cyan)
}
function mobileLevel(){
 let z=min(1,(B-56)/904)
 withAt(W/2,B/2,z,0,()=>{
  txt('레벨 업!',0,-361,56,gold,ink,8);txt('Lv. '+G.level+'   ·   축복을 선택하세요',0,-302,26)
  for(let [i,id] of G.choices.entries()){
   let [name,detail]=perks[id],y=-166+i*196
   frame(-258,y-86,516,172,24,grad(y-85,y+85,'#5b4289','#2b2349'))
   glow(-170,y,80,'#ad87ff95');icon(id,-170,y,2)
   txt(name,-78,y-34,32,trim,null,0,'left')
   detail.split(' · ').forEach((s,j)=>txt(s,-78,y+9+32*j,23,light,null,0,'left'))
   add(W/2-258*z,B/2+(y-86)*z,516*z,172*z,()=>choose(i))
  }
  if([3,5,7].includes(G.level))txt('영혼 기사의 장비가 진화했습니다!',0,373,25,cyan)
 })
}

function phonePanel(title,content){
 const s=min(1.12,(W-18)/618,(B-22)/934)
 withAt(W/2,B/2,s,0,()=>{
  frame(-306,-462,612,924,28,grad(-462,460,'#483660','#1e1c36'))
  txt(title,-269,-405,36,trim,null,0,'left')
  dot(246,-406,29,ink,trim,2);txt('×',246,-402,39)
  add(203,-450,86,86,()=>mode==='book'?book():pause())
  content()
 })
 for(let a of targets){a.x=W/2+a.x*s;a.y=B/2+a.y*s;a.w*=s;a.h*=s}
}
function fieldGuide(){
 let f=selected>>3,wild=f>=16,r=wild?rangeOrder.indexOf(f-16)>>2:f>>2,units=friends(),rows=muster(units),group=lineages[f],e=atlas[selected]
 phonePanel('종족 도감',()=>{
  txt(Object.keys(album).length+' / 256',-28,-402,21,cyan,null)
  smallBox(121,-403,143,56,wild?'부족 보기':'야생 보기',()=>selected=wild?r*32:128+rangeOrder[r*4]*8,false,21)
  for(let i=0;i<4;i++){
   let x=(i-1.5)*141,n=wild?16+rangeOrder[r*4+i]:r*4+i
   smallBox(x,-320,133,62,regions[i],()=>selected=wild?128+rangeOrder[i*4]*8:i*32,i===r,21)
   smallBox(x,-244,133,62,lineages[n][0],()=>selected=n*8,n===f,21)
   if(G.banner===n)star(x+52,-266,13,light)
  }
  for(let j=0;j<8;j++){
   let x=(j%4-1.5)*141,y=-122+147*floor(j/4),k=f*8+j,n=units.filter(u=>u.k===k).length
   box(x-65,y-69,130,134,14,selected===k?'#614c9c':panel,selected===k?trim:'#61557f',2)
   withAt(x,y+27,1.08,0,()=>minion(k,false,false,0,0,0))
   txt(types[k],x,y+45,types[k].length>5?17:20,album[k]?cream:'#c6bad6',null)
   if(n)txt('×'+n,x+39,y-48,19,cyan)
   if(album[k])star(x-46,y-48,10,gold)
   add(x-67,y-71,134,138,()=>selected=k)
  }
  box(-279,107,558,133,16,'#1b1a33','#685589',2)
  txt(types[selected]+'  ·  '+roles[e.role][0],-256,136,24,trim,null,0,'left')
  txt(techniques[selected].name,252,136,21,cyan,null,0,'right')
  txt(roles[e.role][1],-256,176,20,cream,null,0,'left')
  txt(e.trait,-256,210,20,light,null,0,'left')
  txt(group[0]+'   '+rows[f].size+'/8종   ·   결속 '+bonds[f]+'단계   ·   '+group[3],0,277,19,cyan,null)
  txt('3종과 6종이 모이면 결속 강화   ·   수호 깃발은 피해 25% 감소',0,319,18,cream,null)
  smallBox(-140,389,265,79,G.banner===f?'수호 깃발 해제':'수호 깃발 지정',()=>G.banner=G.banner===f?null:f,G.banner===f,22)
  smallBox(140,389,265,79,'고유 기술과 진화',()=>command(1,selected),true,22)
 })
}
function fieldPause(){
 let confirm=mode==='confirm'
 phonePanel(confirm?'원정 초기화':'잠시 휴식',()=>{
  txt((chapter+1)+'장   '+regions[chapter],92,-404,24,cyan,null)
  withAt(0,-229,1.3,0,()=>hero(tier(),0,0,1))
  txt('군단 '+friends().length+'명   ·   처치 '+G.kills+'   ·   전사 '+G.lost,0,-183,24,trim,null)
  for(let i=0;i<4;i++){
   let a=camps[i],x=(i%2-.5)*278,y=-104+88*floor(i/2)
   box(x-132,y-38,264,76,14,panel,'#76638c',2)
   flagIcon(x-98,y,G.camps[i].won?cyan:a.flag)
   txt(a.name,x+16,y-12,22,cream,null)
   txt(G.camps[i].won?'점령':i===3&&targetCamp()!==3?'봉인':round(dist(H,a)/10)+' m',x+16,y+16,20,cyan,null)
  }
  ;['처치한 적은 동료가 됩니다. 전사한 동료는 영구 소멸합니다.','왼쪽을 끌어 이동하고 돌진으로 붉은 원을 피하세요.','집결로 군단을 회복하세요. 생존 족장마다 천검 위력 +5%','전황 지도에서 목적지를 누르면 자동으로 진군합니다.'].forEach((l,i)=>txt(l,0,79+i*41,20,light,null))
  if(saveFailed)txt('저장 실패  ·  브라우저 저장 공간을 확인하세요.',0,38,19,'#ffaaa3',null)
  if(confirm)txt('원정을 지울까요? 장비와 도감은 남습니다.',0,290,23,'#ff9d9d',null)
  else smallBox(0,277,530,72,'전우록   ·   소환수 등급과 긴급 구조',()=>openComrades(),false,24)
  smallBox(-138,380,252,84,confirm?'취소':G.travel.complete?'다음 난이도':'새 원정',()=>mode=confirm?'pause':'confirm',false,25)
  smallBox(138,380,252,84,confirm?G.travel.complete?'다음 원정':'다시 시작':'계속하기',()=>confirm?restartExpedition():pause(),true,25)
 })
}
