// A poster is a view of an expedition trophy, never a second copy of a recruit.
let poster=0,showPact=false
function openMyths(n){
 showPact=false
 const base=chapter*4
 poster=n??G.hunt.pursuit?.n??myths.slice(base,base+4).find(m=>!mythRecord(m.n))?.n??base
 command(13)
}
function mythBadge(m,x,y,s,good=false){
 withAt(x,y,s,0,()=>{
  const co=m.color
  glow(0,-44,104,co+'b0')
  el(0,-1,58,13,'#15132bb8',co,2.3)
  el(0,-3,50,9,null,cream,1.1)
  if(!good)withAt(0,-26,.61,0,()=>regaliaSprite(m.r,2))
  const v={k:m.k,alpha:true,grade:m.grade}
  if(good)honorsBack(m.rank,false,v)
  minion(m.k,good,false,0,0,0)
  if(good)honorsFront(m.rank)
  else{
   withAt(0,-84,.79,0,()=>{
    p('M-21 6 L-26 -15 -11 -6 0 -21 11 -6 26 -15 21 6Z',gold,ink,3)
    jewel(0,-4,1.4,co)
   })
  }
  for(const sign of [-1,1]){
   star(sign*48,-68,6,cream);star(sign*65,-20,8,co)
  }
 })
}
function mythPanel(){
 const m=myths[poster],t=mythRecord(poster),q=G.hunt.pursuit,active=q?.n===poster
 const ally=t&&livingMember(t.id),pending=t&&G.pending.some(a=>a.u.id===t.id)
 const wide=splitPanel(),co=m.color,lock=mythLock(m)
 const blocked=t?!ally:!!lock&&!active
 uiBlock(wide?-290:0,wide?157:0,()=>{
  txt('환수 사냥',-271,-405,35,trim,null,0,'left')
  txt((chapter+1)+'장   '+mythCount()+' / 4',-126,-403,22,cream,null,0,'left')
  hallButton('mythJournal',103,-404,158,58,'사냥 일지  ›',()=>command(4),'plain',21)
  hallClose(245,-405,()=>command(-1))
  box(-272,-353,544,248,22,grad(-353,-105,'#1c2042','#15182d'),co,2)
  c.save()
  const rect=new Path2D();rect.roundRect(-271,-352,542,246,21);c.clip(rect)
  glow(-159,-234,197,co+'86')
  dot(-156,-224,101,'#19163866',co+'8f',2)
  dot(-156,-224,92,null,co+'60',1.6)
  for(let i=0;i<34;i++){
   const a=i*2.4,d=78+(i%13)*5
   star(-156+cos(a)*d,-227+sin(a)*d,3+i%4,i%3?co:pearl)
  }
  const preview=!!t||showPact
  mythBadge(m,-156,t?-153:-179,t?1.38:1.21,preview)
  if(!t){
   box(-259,-164,206,49,15,'#101830f5',preview?aqua:co,2)
   txt(preview?'야생 모습 보기':'영입 모습 보기',-156,-139,20,preview?aqua:cream,null)
   add(-267,-352,222,244,()=>{showPact=!showPact},'mythPreview')
  }
  c.restore()
  const x=-29
  txt(!t&&showPact?'영입 후  ·  '+summonTitles[m.rank]:m.title,x,-320,21,!t&&showPact?aqua:co,null,0,'left')
  txt(m.name,x,-276,40,cream,null,0,'left')
  txt(types[m.k]+'  ·  '+(t?(ally?summonTitles[summonGrade(ally)]:'영입 기록'):showPact?'군단 합류 모습':'봉인 '+(m.grade+1)+'개'),x,-236,20,pearl,null,0,'left')
  box(x,-211,278,2,0,co+'5c')
  txt('출격   '+m.skill,x,-181,23,co,null,0,'left')
  txt(m.detail,x,-142,min(19,298/m.detail.length),pearl,null,0,'left')
 })
 uiBlock(wide?287:0,wide?-66:0,()=>{
  if(wide)txt(regions[chapter]+'의 환수',-268,-155,27,trim,null,0,'left')
  for(let i=0;i<4;i++){
   const n=4*chapter+i,b=myths[n],captured=mythRecord(n),sel=n===poster
   const color=b.color,locked=!captured&&i>1&&!touring()&&max(mythCount(),G.camps.filter(a=>a.won).length)<i-1
   const x=i%2?138:-138,y=-18+floor(i/2)*143
   const current=captured&&livingMember(captured.id)
   const state=captured?(current?'동행 중':G.pending.some(p=>p.u.id===captured.id)?'합류 중':'전사'):(locked?'미해금':q?.n===n?'추적 중':summonTitles[b.rank])
   box(x-132,y-64,264,129,19,sel?grad(y-64,y+65,'#484769','#28284e'):'#111932',sel?color:edgeBlue,sel?4:2)
   if(sel)box(x-126,y-58,252,117,15,null,'#ffeac150',1.6)
   mythBadge(b,x-76,y+35,.69,!!current)
   if(locked){dot(x-105,y-39,15,ink);box(x-113,y-40,16,13,3,mist);box(x-110,y-48,10,13,4,null,mist,3)}
   txt(b.name,x-10,y-31,25,cream,null,0,'left')
   txt(getFieldName(b.r),x-10,y+1,18,mist,null,0,'left')
   txt(current&&current.reserve?'야영지':state,x-10,y+33,19,locked?mist:current?aqua:color,null,0,'left')
   if(!captured&&!locked)for(let j=0;j<=b.grade;j++)jewel(x+65+16*j,y+32,.85,color)
   add(x-132,y-64,264,129,()=>{poster=n},'poster'+i)
  }
  if(wide){
   txt('표식을 단 길잡이를 처치하면 은신처로 안내해요.',0,246,20,cream,null)
   txt('기척을 돌진으로 맞히면 사냥 시간이 5초 늘어나요.',0,282,19,aqua,null)
  }
 })
 uiBlock(wide?-290:0,wide?-150:0,()=>{
  const info=t?(ally?'영입 완료   ·   출격 '+(ally.mythUses||0)+'회':pending?'영혼이 합류하고 있어요':'전사한 환수는 다시 영입할 수 없어요'):
   active?(q.stage==='escaped'?'도주한 환수가 은신처를 옮겼어요':q.stage==='battle'?'돌진으로 봉인을 깨고 처치하세요':'길잡이가 전사하면 새 길잡이가 필요해요'):
   lock||(G.kills<3&&!touring()?'약한 적 3마리 처치 후 길잡이 추적':'길잡이  '+types[m.guide]+'  처치 후 은신처 추적')
  txt(info,0,240,22,lock&&!t&&!active?trim:pearl,null)
  txt(t?(ally?'기수로 임명하면 출격할 때 '+m.skill+' 발동':'수집 기록은 남아요'):
   '영입 시  '+summonTitles[m.rank]+' 등급   ·   '+riteNames[m.r]+' + '+m.skill,0,287,20,co,null)
  const stop=q&&q.stage!=='battle'
  if(stop)hallButton('stopMyth',-188,377,162,78,'사냥 중단',()=>dismissMyth(),'plain',21)
  const label=t?(ally?'동료 보기  ·  기수 임명':pending?'합류 중':'영구 소멸'):active?(q.stage==='battle'?'전투로 돌아가기':'추적 계속'):(lock?'사냥 조건 미달':q?'사냥감 변경':m.name+' 추적하기')
  hallButton('startMyth',stop?90:0,377,stop?354:540,78,label,()=>{
   if(ally){openSquad();inspectAlly=ally.id;inspectGrade=summonGrade(ally)}
   else if(active&&q.stage==='battle')command(-1)
   else chooseMyth(m.n)
  },blocked?'off':'gold',25)
 })
}
function mythObjective(x,y,s){
 const q=G.hunt.pursuit,prize=G.prize
 const n=q?.n??(prize?.myth!=null&&G.time-prize.at<8?prize.myth:undefined)
 const co=n==null?'#ffdb8a':myths[n].color
 withAt(x,y,s,0,()=>{
  box(-136,0,272,57,18,'#1b1e39f5',ink,4)
  box(-134,2,268,53,17,null,co,2)
  hallGlyph('hunt',-106,28,.78)
  txt(n==null?'환수 사냥':myths[n].name+'  '+(q?'추적':'영입'),-73,30,23,co,null,0,'left')
  txt(mythCount()+'/4  ›',115,30,21,cream,null,0,'right')
 })
 add(x-134*s,y,268*s,57*s,()=>openMyths(n),'myth')
}
function mythSignal(){
 const h=G.hunt,p=G.prize
 if(G.flank||G.raid||G.sky||G.reef||G.tide||G.eclipse||G.mirage||G.ore||siegeLead()||h.lead||h.id)return
 if(h.pursuit)return 'trail'
 if(p?.myth!=null&&G.time-p.at<6.5)return 'join'
 // Leave the first recruit’s tappable sortie card in place until it expires.
 if(!G.march&&G.kills>=3&&G.kills<12&&!h.attempts&&chapter===0&&!touring()&&!G.guide&&!sortieNews())return 'invite'
}
function mythHud(kind){
 const q=G.hunt.pursuit,p=G.prize,join=kind==='join',invite=kind==='invite'
 const m=myths[invite?0:join?p.myth:q.n],co=m.color
 const x=W/2,y=portrait?min(300,B*.298):141,s=portrait?.98:.91
 let line,sub,cta,action
 if(invite){
  line='희귀 환수의 발자국';sub='도치와 비단 중 사냥감을 고르세요'
  cta='선택';action=()=>openMyths()
 }else if(join){
  const u=livingMember(p.id),ready=u&&G.welcome?.id===u.id
  line=!p.joined?m.name+'  ·  영혼 귀속 중':u?m.name+'  ·  '+summonTitles[summonGrade(u)]+' 합류!':m.name+'  ·  전사'
  sub=ready?m.skill+'  ·  추격대에 첫 출격!':u?m.skill+'   ·   출격 '+(u.mythUses||0)+'회':p.joined?'전사한 동료는 영구 소멸해요':'처치한 환수가 동료로 일어납니다'
  cta=ready?'출격':u?'편성':'기록';action=ready?launchSortie:()=>openMyths(m.n)
 }else{
  const goal=mythGoal(q),d=round(dist(H,goal)/10)
  const g=mythGuide(q),going=!!(G.march?.myth!=null&&armed)
  line=m.name+'   ·   '+(q.stage==='scout'?'흔적 찾기':q.stage==='sign'?'길잡이 찾기':q.stage==='spring'?'기습 기회':q.stage==='escaped'?'도주':'은신처 추적')
  sub=q.stage==='scout'?'약한 적을 쓰러뜨리세요  ·  '+G.kills+'/3':q.stage==='sign'?'표식의 '+types[m.guide]+' 처치  ·  '+d+'m':q.stage==='spring'?'잔상에 돌진하면 +5초  ·  '+max(0,3.2-G.time+q.at).toFixed(1)+'초':q.stage==='escaped'?'새 흔적을 찾았어요  ·  '+d+'m':types[m.guide]+'의 안내  ·  '+d+'m'
  cta=q.stage==='escaped'?'재추적':q.stage==='spring'?(G.cd[1]>0?'돌진 '+G.cd[1].toFixed(1):'돌진'):going?'멈춤':q.stage==='scout'&&d<15||q.stage==='sign'&&g&&!g.good&&d<18?'검격':q.stage==='trail'?'따라가기':'추적'
  action=()=>{if(q.stage==='spring')use(1,goal);else if(going){G.march=null;save()}else if(cta==='검격')use(0);else followMyth(q)}
 }
 withAt(x,y,s,0,()=>{
  frame(-262,-50,524,100,20,grad(-50,50,'#433a5d','#14182e'),co)
  if(join&&p.joined&&!quiet){
   const v=clamp((G.time-p.at)/.95,0,1)
   if(v<1){
    c.save();c.globalAlpha=1-v
    glow(-208,0,98,aqua+'db')
    for(let i=0;i<9;i++)star(-208+cos(i*2.4)*(33+v*38),sin(i*2.4)*(29+v*32),9,aqua)
    c.restore()
   }
  }
  mythBadge(m,-208,31,.73,join&&p.joined)
  txt(line,-150,-17,24,co,null,0,'left')
  txt(sub,-150,17,18,cream,null,0,'left')
  box(130,-35,118,70,15,grad(-35,35,'#fff4b9','#ffb349'),trim,2)
  txt(cta,189,1,22,ink,null)
 })
 add(x-259*s,y-48*s,379*s,96*s,()=>openMyths(m.n),'mythInfo')
 add(x+122*s,y-48*s,139*s,96*s,action,'mythAction')
}
// Ground signs stay in world coordinates even when the player takes over steering.
function mythGround(){
 const q=G.hunt.pursuit
 if(!q||q.stage==='battle')return
 const a=mythGoal(q),m=myths[q.n],co=m.color,d=dist(H,a),dir=ang(H,a)
 const tm=quiet?0:clock
 for(let j=0;j<7;j++){
  const len=84+j*55+(quiet?0:clock*25%55)
  if(len>d-48)break
  const x=H.x+cos(dir)*len,y=H.y+sin(dir)*len
  withAt(x,y,1,dir,()=>{
   glow(0,0,32,co+'ad')
   spoorIcon(0,j%2?12:-12,.86,j%2?co:cream,PI/2)
  })
 }
 if(q.stage==='sign'||q.stage==='scout'||d>720)return
 withAt(a.x,a.y,1,0,()=>{
  const spring=q.stage==='spring',part=spring?clamp(1-(G.time-q.at)/3.2,0,1):1
  glow(0,-22,209,co+'87')
  el(0,0,140,96,'#1d153fad',ink,7);el(0,0,140,96,null,co,3)
  el(0,0,126,86,null,cream,1.7)
  for(let i=0;i<12;i++){
   const z=tm*.34+i*TAU/12
   const x=133*cos(z),y=90*sin(z)
   if(i%3)jewel(x,y,1.1,co)
   else flame(x,y,1.4+sin(tm*4+i)*.27,co)
   star(x*.8,y*.77-57-30*sin(tm*2+i),7,cream)
  }
  c.save()
  c.globalAlpha=spring?.79:.48
  mythBadge(m,0,-9+sin(tm*3)*7,1.58)
  c.restore()
  if(spring){
   el(0,0,72+62*part,45+46*part,null,light,4)
   meter(-79,51,158,12,part,co,cream)
   txt('돌진으로 기습!',0,90,24,cream,ink,5)
  }
 })
}
function mythMarker(u,s){
 const q=G.hunt.pursuit,m=myths[q?.n]
 if(!m||q.guide!==u.id||q.stage==='battle')return
 const y=-90*s,co=u.good?cyan:m.color
 withAt(0,y,1,0,()=>{
  box(-49,-23,98,35,12,'#191830',co,2)
  txt('길잡이',0,-4,20,co,null)
  p('M-12 16L0 28 12 16Z',co,ink,3)
 })
}
