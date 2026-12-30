// The command hall, roster and fitting room share the same canvas coordinate
// system. Register input regions in the same pass as the artwork.
const silk='#192039',edgeBlue='#4b5c84',pearl='#f1f4ff',mist='#bbcbe4',aqua='#72f4e0'
function uiBlock(x,y,drawBlock){
 const first=targets.length
 withAt(x,y,1,0,drawBlock)
 for(let i=first;i<targets.length;i++){targets[i].x+=x;targets[i].y+=y}
}
function splitPanel(){return W/B>1.36}
function hallOpen(){return !rosterAfter&&(tab===12||tab===13||tab===14)||(tab===8||rosterAfter)&&showGrades}
function hallSkin(w,h){
 box(-w/2,-h/2+7,w,h,31,'#101327b8',ink,6)
 box(-w/2,-h/2,w,h,30,grad(-h/2,h/2,'#39466a','#1c2440','#11182e'),'#11152c',6)
 box(-w/2+3,-h/2+3,w-6,h-6,28,null,'#f4d194',2.5)
 box(-w/2+10,-h/2+10,w-20,h-20,21,null,'#849ed144',2)
 for(const d of [-1,1])withAt(d*(w/2-40),-h/2+4,d,0,()=>{
  p('M-94 0H0Q35 0 35 35 V102',null,trim,2.4)
  p('M-43 4H-12L-24 10Z',trim);star(18,16,8,trim)
 },1)
}
function hallClose(x,y,fn,id='panelClose'){
 dot(x,y,30,'#151c32','#8090b1',2)
 withAt(x,y,1,0,()=>p('M-10 -10L10 10M-10 10L10 -10',null,cream,4.5))
 add(x-37,y-37,74,74,fn,id)
}
function hallButton(id,x,y,w,h,name,fn,style='plain',size=22){
 const hot=style==='gold',cold=style==='aqua',disabled=style==='off',active=hot||cold
 const a=hot?'#fff2a5':cold?'#b8ffed':'#425073',b=hot?'#ffb747':cold?'#43dcce':'#293451'
 box(x-w/2,y-h/2+4,w,h,16,active?hot?'#a85e38':'#116978':'#101629',ink,2)
 box(x-w/2,y-h/2,w,h,16,disabled?'#272f45':grad(y-h/2,y+h/2,a,b),active?cream:disabled?'#515e7a':'#7387ab',2)
 if(!disabled)box(x-w/2+9,y-h/2+3,w-18,2,1,'#ffffff33')
 txt(name,x,y+2,size,active?'#251b35':disabled?mist:pearl,null)
 add(x-w/2,y-h/2,w,h,disabled?()=>{}:fn,id)
}
function hallGlyph(kind,x,y,s){
 withAt(x,y,s,0,()=>{
  if(kind==='bag'){
   box(-14,-28,28,20,10,'#251e37',ink,4)
   box(-10,-24,20,13,7,null,'#eeb877',4)
   box(-25,-14,50,38,10,'#ac5937',ink,3.5)
   box(-19,-9,38,26,6,'#e28344','#793a35',2)
   p('M-26 -10Q-24 -21 -16 -21H17Q25 -20 26 -10V-1L1 9 -26 -1Z','#f9b656',ink,3)
   p('M-19 -14H18',null,cream,3)
   for(let d of [-1,1])box(15*d-3,-19,6,25,2,'#995438',ink,1.6)
   jewel(0,5,1.22,cyan)
  }else if(kind==='menu'){
   for(let i=0;i<4;i++)withAt(i%2?12:-12,i<2?-12:12,1,i===3?.785:0,()=>{
    box(-9,-9,18,18,5,i===3?gold:'#b1f5ff',ink,2.5)
    box(-6,-6,11,4,2,'#ffffffaa')
   })
  }else if(kind==='map'){
   p('M-27 -15L-8 -22 9 -14 26 -21 26 16 7 24 -9 17 -27 23Z','#ffe6ac',ink,3)
   p('M-8 -21V16L8 23 9 -13Z','#cf9157')
   p('M-24 11L-11 -9 -1 5 10 -3 23 11Z','#52bb9f')
   flagIcon(10,-10,'#ff6972',1.2)
  }else if(kind==='voyage'){
   dot(0,0,24,'#427293',ink,4);dot(0,0,21,'#244469',gold,3)
   withAt(0,0,1,.59,()=>{p('M0 -24L8 1 0 23 -8 1Z',cream,ink,2.5);p('M0 -23L7 0 -7 0Z','#ff6f71');dot(0,0,4,gold,ink,2)})
  }else if(kind==='hunt'){
   dot(0,2,24,'#854152',ink,4);dot(0,2,19,null,'#ffc586',2)
   p('M-13 8 Q0 -16 13 8 Q16 17 0 13 Q-16 17 -13 8Z',cream,ink,2)
   for(const d of [-1,1]){el(d*6,-10,4,6,cream);el(d*15,-4,3.4,4.8,cream)}
  }else if(kind==='camp'){
   p('M-22 3L-28 19H29L9 -13 -9 -13Z','#f28759',ink,3)
   p('M-8 -11L-25 19H5Z','#ffe691',ink,2.5)
   p('M-10 3L-17 19H-4Z',ink)
   flagIcon(-8,-19,'#68edff',.93)
  }else if(kind==='log')bothPages()
  else if(kind==='bond'){
   for(let i=0;i<3;i++)withAt(0,0,1,i*TAU/3,()=>{
    p('M0 -19L-17 9',null,cream,3);dot(0,-18,8,[cyan,gold,'#ff729e'][i],ink,3)
   })
  }else if(kind==='evo'){
   ghost(0,8,1.12)
   p('M-16 -11L0 -23 16 -11 M-11 -4L0 -12 11 -4',null,trim,5)
  }else if(kind==='codex'){
   bothPages();jewel(0,-3,1.4,'#c17aff')
  }else if(kind==='saddle')withAt(0,21,.51,0,()=>Steed.draw(G.riding??0,0,1))
  else if(kind==='career')icon(4,0,0,1.12)
  else if(kind==='forge')withAt(-10,10,.9,.74,()=>knightBlade(0,0,1))
  else {ghost(-8,4,.98);ghost(11,-7,.79,cream)}
 })
}
function fieldMenu(){
 const wide=splitPanel(),units=friends(),cap=commandLimit(),on=marching().length
 const badges=milestones().filter(m=>earned(m[4])).length,zone=chapter+1
 const ready=legacy.equip.filter(k=>k>=0&&legacy.ranks[k]<5&&legacy.ore>=forgeCost(legacy.ranks[k])).length
 const routes=[
  ['squad','군단 편성',on+' / '+cap+'명',openSquad],
  ['bag','장비 강화','제련석 '+legacy.ore,()=>command(3),ready],
  ['camp','야영지','의뢰 '+badges+' / '+milestones().length,()=>command(11)],
  ['map','전황 지도','거점 '+G.camps.filter(o=>o.won).length+' / 4',()=>command(0)],
  ['hunt','사냥 일지',rareEnemy()?'희귀종 출현':'환수 '+mythCount()+' / 4',()=>command(4),G.hunt.scents?.length],
  ['voyage','여행 지도','발견 '+stampCount()+' / 6',()=>command(6)],
  ['evo','종족 진화',G.newEvo.length?'진화 가능 '+G.newEvo.length+'종':'기술과 특성',()=>command(1),G.newEvo.length],
  ['bond','원소 연계','전술 설정',()=>command(2)],
  ['codex','종족 도감',Object.keys(album).length+' / 256',()=>{command(-1);book()}],
  ['log','전우록','전사 '+G.lost+'명',()=>openComrades()],
  ['saddle','탈것',G.riding==null?'마구간':mounts[G.riding].name,()=>command(11,1)],
  ['career','기사 전직',legacy.job==null?'직업 선택':careers[legacy.job][0],()=>command(5),careerReady()]
 ]
 if(G.realm){
  routes[3]=['map','월드 지도',Realm.worlds[G.realm.w].name,openChart]
  routes[4]=['hunt','보스 추적',types[Realm.chief(Realm.zone()).k],()=>{command(-1);if(G.march?.huntZone==null)Realm.follow()}]
  routes[5]=['voyage','원정 복귀','포탈로 이동',()=>command(14)]
 }
 uiBlock(wide?-322:0,wide?172:0,()=>{
  const width=wide?450:548
  txt('기사단 메뉴',-width/2,-405,35,trim,null,0,'left')
  if(!wide)hallClose(245,-405,()=>command(-1))
  const h=wide?295:152,y=wide?-178:-270
  const clip=new Path2D();clip.roundRect(-width/2,y-h/2,width,h,20)
  c.save();c.clip(clip)
  withAt(-width/2,y-(wide?149:156),wide?.59:.58,0,()=>Vista.draw(chapter,clock))
  box(-width/2,y-h/2,width,h,0,grad(y-h/2,y+h/2,'#13163336','#13163393','#131633fa'))
  const yy=y+h/2
  withAt(-width/2+73,yy-17,wide?1.18:.99,0,()=>hero(tier(),0,0,1))
  txt(G.realm?Realm.worlds[G.realm.w].name+'   '+Realm.current().name:zone+'장    '+regions[chapter],-width/2+146,yy-106,24,trim,ink,4,'left')
  txt('Lv. '+G.level+'   '+(legacy.job==null?'영혼 기사':careers[legacy.job][0]),-width/2+146,yy-65,31,pearl,ink,4,'left')
  txt('생존 '+units.length+'명    ·    처치 '+G.kills,-width/2+146,yy-26,21,aqua,ink,3,'left')
  c.restore();paint(clip,null,'#aebab7',2)
  hallButton('returnPlay',0,wide?47:388,width,68,'전장으로 돌아가기',()=>command(-1),'gold',25)
 })
 for(let i=0;i<routes.length;i++){
  const [id,label,note,run,hint]=routes[i]
  const x=wide?18+(i%3)*207:(i%3-1)*185,y=(wide?-200:-118)+floor(i/3)*(wide?138:132)
  const w=wide?194:174
  const held=G.raid&&['map','hunt'].includes(id)
  const color=[aqua,'#ffcf81','#bbbdff','#94d3ff'][floor(i/3)]
  box(x-w/2,y-60,w,119,18,grad(y-61,y+60,i<3?'#454469':'#344367','#1e2745'),i<3?'#a08d85':'#526387',2)
  glow(x,y-29,48,color+'41')
  hallGlyph(id,x,y-30,.89)
  txt(label,x,y+12,24,pearl,null)
  txt(held?'토벌 진행 중':note,x,y+40,18,color,null)
  if(hint)dot(x+w/2-16,y-44,7,'#ff5e68',cream,2)
  add(x-w/2,y-60,w,119,run,'menu-'+id)
 }
}
let squadFilter=0,squadSort=0
function enterSquad(){
 archivePage=0;archiveGrade=-1;inspectAlly=null;showGrades=true;squadFilter=0;squadSort=0
}
function openSquad(){
 openComrades();enterSquad()
}
