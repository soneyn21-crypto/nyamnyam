// Ranks change size and insignia. Keep wings, horns, and shells species-specific.
const honorScale=[.91,1,1.09,1.2,1.32,1.46]
const honorParts=['영혼의 매듭','비취 매듭','은빛 휘장','자줏빛 띠','황금 견장','붉은 군기']
function fieldScale(u,g,crowd){
 const chief=u.boss||u.alpha||u.regent||u.oathRank>=4
 const champion=u.id===G.standardId||G.retinue?.includes(u.id)
 return honorScale[g]*(chief?1.15:1)*(champion?1.06:1)*(1-crowd*(champion?.11:chief?.16:.25))
}
function honorsBack(g,small=false,u){
 if(g<3||small)return
 if(g===5&&(u.id===G.standardId||u.regent||u.alpha||u.boss)){
  p('M-19 -7 L-27 -56',null,ink,4)
  p('M-27 -56 L-46 -54 -39 -47 -44 -40 -24 -41Z','#d84256',ink,2)
  p('M-28 -53 L-40 -52',null,gold,2)
 }
 p('M-7 -16 Q-24 -18 -34 -4 L-25 -5 -24 -1 -8 -9Z',g===5?'#d84256':g===4?'#cf7920':'#8250bc',ink,2)
}
function honorsFront(g,small=false){
 if(!g||small&&g<3)return
 if(g>=2)p('M-18 -14 L-8 -12 -9 -6 -14 -3 -19 -7Z',g===4?gold:'#343558',ink,1.8)
 dot(-14,-9,g<2?2.8:3,g===4?light:summonColors[g],ink,1.2)
}
function decoratedPortrait(u,g,x,y,s){
 withAt(x,y,s,0,()=>{
  el(0,1,29,7,'#15153582')
  honorsBack(g,false,u)
  if(u.crown)royalBody(u.crown-1,true)
  else minion(u.k,true,!!u.boss,u.t||0,0,0)
  honorsFront(g)
 })
}

let inspectAlly=null,inspectGrade=0
function unitStation(u){
 if(u.reserve)return '야영지'
 return u.rear?'후열':'전열'
}
function pinFollower(u){
 if(!u||rosterAfter||!livingMember(u.id)||G.tide||G.flank)return
 const pins=G.retinue??=[]
 if(pins.includes(u.id))G.retinue=pins.filter(id=>id!==u.id)
 else if(pins.length<3)pins.push(u.id)
 else return
 reassemble();sound('guard');save()
}
function honorDetail(u){
 const current=summonGrade(u),g=inspectGrade,co=summonColors[g],preview=g!==current
 const pins=G.retinue||[],pinned=pins.includes(u.id),locked=G.flank||G.tide
 const wide=splitPanel()
 uiBlock(wide?-291:0,wide?160:0,()=>{
 const label=u.crown?Lodge.lords[u.crown-1].name:u.myth!=null?myths[u.myth].name+' · '+types[u.k]:types[u.k]
 txt(label,-265,-405,min(32,304/label.length),light,null,0,'left')
 hallButton('honorBack',128,-405,137,60,'‹  목록',()=>{inspectAlly=null},'plain',22)
 hallClose(244,-405,closeComrades)
 const t=quiet?0:clock
 frame(-266,-355,532,339,22,grad(-355,-16,'#171937','#433771','#24203f'),co)
 c.save()
 const clip=new Path2D();clip.roundRect(-263,-352,526,333,20);c.clip(clip)
 // The stage stays fixed so the size difference between ranks is visible.
 glow(0,-168,184,co+'84')
 for(let j=0;j<24;j++){
  const x=sin(j*9)*243,y=-330+((j*173+t*9)%294)
  star(x,y,2+2*sin(t+j),co)
 }
 for(let d of [-1,1])withAt(202*d,-356,d,0,()=>{
  p('M-28 0 H28 V218 L0 245 -28 218Z','#201c42',ink,4)
  p('M-22 0 V214 L0 236 22 214 V0',null,co,2)
  star(0,168,15,co);jewel(0,207,.8,co)
 },1)
 el(0,-75,147,26,'#14122c',ink,5)
 el(0,-82,146,24,'#352857',co,2.5)
 el(0,-82,130,19,null,'#e9eeff82',1.5)
 for(let i=0;i<8;i++){
  const a=t*.38+i*TAU/8
  star(cos(a)*133,-82+sin(a)*20,5,light)
 }
 decoratedPortrait(u,g,0,-82+sin(t*3)*2,1.85*honorScale[g])
 c.restore()
 box(-246,-336,126,35,13,'#15162ee8',co,1.5)
 txt(preview?'외형 미리보기':'현재 등급',-183,-317,18,co,null)
 const rating=BattleRating.companion(u,BattleRating.context())
 txt('#'+u.id,0,-317,17,pearl,ink,3)
 box(62,-336,180,35,12,'#10152eea',trim,1.5)
 txt('전투력  '+BattleRating.number(rating),152,-317,20,trim,null)
 const part=honorParts[g]
 txt(u.regent&&!preview?'출격  ·  '+sortieName(u):u.myth!=null&&!preview?'출격  ·  '+myths[u.myth].skill+'  '+(u.mythUses||0)+'회':summonTitles[g]+'  ·  '+part,0,-44,21,co,ink,4)
 for(let i=0;i<6;i++){
  const x=(i-2.5)*89,color=summonColors[i]
  box(x-41,4,82,75,13,i===g?'#524571':'#201c39',i===g?color:'#665781',i===g?3:1.5)
  jewel(x,25,i===g?1.56:1.05,color)
  txt(summonTitles[i],x,57,19,color,null)
  if(i===current)star(x+26,17,7,light)
  add(x-43,1,86,82,()=>{inspectGrade=i},'previewGrade'+i)
 }
 })
 uiBlock(wide?290:0,wide?-247:0,()=>{
  const next=honorSteps[current+1],gradeColor=summonColors[current],score=honors(u)
  const appointed=G.standardId===u.id
  if(wide){
   txt('동료 정보',-264,31,32,trim,null,0,'left')
   txt('동행 '+marching().length+' / '+commandLimit()+'   ·   고정 '+pins.length+' / 3',264,31,23,aqua,null,0,'right')
  }
  txt(unitStation(u)+'   ·   '+summonTitles[current]+(pinned?'   ★':''),-260,122,23,gradeColor,null,0,'left')
  txt('공훈  '+score+(next?' / '+next:'   최대 등급'),259,122,22,cream,null,0,'right')
  meter(-261,145,522,12,next?(score-honorSteps[current])/(next-honorSteps[current]):1,gradeColor,pearl)
  box(-266,177,532,110,18,'#10172dde',edgeBlue,2)
  const values=[['체력',Math.ceil(u.hp)+'/'+u.max,aqua],[travelMode(u.k)+' · '+roles[atlas[u.k].role][0],u.crown?sortieName(u):techniques[u.k].name,tint[elementOf(u)]],['기수 협공',standardPower[current]+'%',trim]]
  for(let j=0;j<3;j++){
   const x=(j-1)*177,[key,val,color]=values[j]
   if(j)box(x-89,196,2,72,1,'#52658999')
   txt(key,x,210,20,mist,null)
   txt(val,x,253,Math.min(24,147/val.length),color,null)
  }
  txt(appointed?'기사의 검격 3타에 함께 공격해요.':locked?'해일과 기습이 끝나면 동행을 바꿀 수 있어요.':'동행 고정  '+pins.length+' / 3    ·    전사한 동료는 영구 소멸해요.',0,320,19,pearl,null)
  if(!rosterAfter){
   const full=!pinned&&pins.length>=3
   hallButton('pinFollower',-136,386,256,75,locked?'교전 후 편성':pinned?'고정 해제':full?'고정 3명 가득 참':'동행 고정',()=>pinFollower(u),locked||full?'off':pinned?'plain':'aqua',23)
   hallButton('chooseCaptain',136,386,256,75,appointed?'기수 임명 해제':'기수 임명',()=>setStandard(u),appointed?'plain':'gold',23)
  }
  if(wide){
   txt('공격, 치료, 후열 사격으로 공훈을 쌓으면 승급해요.',0,468,21,mist,null)
   txt('왼쪽에서 여섯 등급의 모습을 미리 볼 수 있어요.',0,501,20,trim,null)
  }
 })
}
function squadCard(u,x,y,power){
 const g=summonGrade(u),co=summonColors[g],captain=G.standardId===u.id,pinned=G.retinue?.includes(u.id)
 const edge=captain?trim:pinned?aqua:co+'ad'
 withAt(x,y,1,0,()=>{
  box(-65,-72,130,145,15,grad(-72,73,co+'4f','#1a2442','#10172e'),edge,captain||pinned?3.5:1.9)
  glow(0,-10,64,co+'50')
  txt(BattleRating.number(power),captain||pinned?10:23,-54,power>=10000?14:17,trim,ink,2)
  el(0,15,43,9,'#0e1531aa',co+'80',1.5)
  decoratedPortrait(u,g,0,17,.46+.033*g)
  box(-61,-68,44,25,8,'#10152ece')
  txt(summonTitles[g],-39,-54,17,co,null)
  if(captain||pinned){
   dot(47,-53,15,'#1a1c38',captain?trim:aqua,1.6)
   if(captain)flagIcon(46,-53,gold,.75)
   else star(47,-53,11,aqua)
  }
  const name=u.crown?Lodge.lords[u.crown-1].name:u.myth!=null?'★ '+myths[u.myth].name:types[u.k]
  txt(name,0,33,min(20,115/name.length),pearl,null)
  txt(unitStation(u),-55,57,16,u.reserve?mist:aqua,null,0,'left')
  meter(0,52,54,9,u.hp/u.max,u.hp/u.max<.35?'#fa3f67':'#3acbae',light)
 })
 add(x-66,y-73,132,147,()=>{inspectAlly=u.id;inspectGrade=g},'ally'+u.id)
}
let squadPages=1
function turnSquad(n){archivePage=clamp(archivePage+n,0,squadPages-1)}
function gradeScreen(){
 const inspected=livingMember(inspectAlly)
 if(inspected)return honorDetail(inspected)
 const wide=splitPanel(),pins=G.retinue||[],all=friends(),on=marching().length
 const pool=all.filter(u=>[true,!u.reserve,!!u.reserve,pins.includes(u.id)][squadFilter])
 const groups=Array.from({length:6},()=>[])
 for(const u of pool)groups[summonGrade(u)].push(u)
 const squad=archiveGrade<0?pool:groups[archiveGrade]
 const ctx=BattleRating.context(),scores=new Map()
 let field=0
 for(const u of all){
  const power=BattleRating.companion(u,ctx)
  scores.set(u,power)
  if(!u.reserve)field+=power
 }
 // IDs track spawn order, so prefer actual arrival time for a late boss.
 squad.sort(squadSort===0?(a,b)=>honors(b)-honors(a)||a.id-b.id:
  squadSort===1?(a,b)=>(b.arrived||0)-(a.arrived||0)||b.id-a.id:squadSort===3?(a,b)=>scores.get(b)-scores.get(a)||a.id-b.id:(a,b)=>a.hp/a.max-b.hp/b.max||a.id-b.id)
 squadPages=max(1,Math.ceil(squad.length/12))
 turnSquad(0)
 uiBlock(wide?-290:0,wide?160:0,()=>{
  txt('군단 편성',-271,-405,29,trim,null,0,'left')
  txt('출전 전투력',-69,-423,16,mist,null)
  txt(BattleRating.number(field),-69,-392,23,aqua,null)
  hallButton('gradesLog',101,-406,173,58,'전우록  ›',()=>{showGrades=false},'plain',21)
  hallClose(245,-405,closeComrades)
  const filters=['전체 '+all.length,'동행 '+on,'야영지 '+(all.length-on),'고정 '+pins.length+'/3']
  for(let i=0;i<4;i++){
   const label=filters[i]
   hallButton('filter'+i,(i-1.5)*138,-323,130,60,label,()=>{squadFilter=i;archiveGrade=-1;archivePage=0},squadFilter===i?'aqua':'plain',label.length>7?17:20)
  }
  for(let i=0;i<6;i++){
   const j=5-i,x=(i-2.5)*92,y=-247,co=summonColors[j],active=archiveGrade===j
   box(x-43,y-34,86,68,13,active?co:'#101932',co,active?3:1.6)
   txt(summonTitles[j],x,y-11,19,active?ink:co,null)
   txt(groups[j].length,x,y+15,19,active?ink:pearl,null)
   add(x-45,y-35,90,70,()=>{archiveGrade=active?-1:j;archivePage=0},'grade'+j)
  }
  txt((archiveGrade<0?'모든 등급':summonTitles[archiveGrade])+'   '+squad.length+'명',-270,-171,21,pearl,null,0,'left')
  hallButton('sort',173,-173,196,51,['공훈 높은 순','최근 영입순','체력 낮은 순','전투력 높은 순'][squadSort]+'  ›',()=>{squadSort=(squadSort+1)%4;archivePage=0},'plain',19)
  if(wide){
   box(-271,-110,542,135,17,'#111b33',edgeBlue,2)
   txt('동행  '+on+' / '+commandLimit(),-244,-74,26,aqua,null,0,'left')
   txt('동행 고정   '+pins.length+' / 3',235,-74,21,cream,null,0,'right')
   for(let i=0;i<3;i++){
    const x=(i-1)*164,u=livingMember(pins[i])
    if(!u){dot(x,-20,27,null,edgeBlue,2);star(x,-20,12,edgeBlue);continue}
    const g=summonGrade(u)
    decoratedPortrait(u,g,x,-8,.5)
    txt(u.crown?Lodge.lords[u.crown-1].name:types[u.k],x,8,18,summonColors[g],null)
    add(x-73,-64,146,86,()=>{inspectAlly=u.id;inspectGrade=g},'pin'+i)
   }
  }
 })
 uiBlock(wide?290:0,wide?-90:0,()=>{
  if(!squad.length){
   ghost(0,29,2.2,mist)
   txt(squadFilter===3?'동료를 선택해 동행을 고정하세요.':'조건에 맞는 동료가 없어요.',0,106,23,cream,null)
   hallButton('allSquad',0,189,265,64,'전체 보기',enterSquad,'aqua')
  }
  for(let j=0;j<12;j++){
   const u=squad[archivePage*12+j]
   if(u)squadCard(u,(j%4-1.5)*139,-60+154*floor(j/4),scores.get(u))
  }
 })
 uiBlock(wide?-290:0,wide?-144:0,()=>{
  if(squadPages>1){
   for(let d of [-1,1]){
    const change=archivePage+d>=0&&archivePage+d<squadPages
    hallButton(d===1?'nextPage':'prevPage',d*130,385,94,66,d===1?'다음':'이전',()=>turnSquad(d),change?'plain':'off')
    if(squadPages>10)hallButton(d===1?'skipAhead':'skipBack',d*231,385,83,66,d===1?'+10':'−10',()=>turnSquad(d*10),change?'plain':'off')
   }
   txt((archivePage+1)+' / '+squadPages,0,386,22,cream,null)
  }else txt('동료를 누르면 승급 외형과 기수 임명을 볼 수 있어요.',0,383,19,mist,null)

 })
}
