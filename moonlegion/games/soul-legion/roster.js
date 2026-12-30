// The roll only contains history and identifiers. Units still live exclusively in the army.
function listVeteran(u,old=false){
 if(!u.good||u.hp<=0||!(u.alpha||u.boss||u.oathRank>=3||u.id===1&&u.k===1||u.id===2&&u.k===10))return
 const roll=G.comrades
 if(roll[u.id])return
 const prior=old&&G.trophies.find(t=>t.id===u.id)
 roll[u.id]={id:u.id,k:u.k,kind:u.alpha?'rare':u.boss?'chief':u.oathRank>=3?'elder':'first',oathRank:u.oathRank,
   grade:u.grade,secret:u.secret,canopy:u.canopy,moonGift:u.moonGift,stoneGift:u.stoneGift,nightGift:u.nightGift,lotusGift:u.lotusGift,reefGift:u.reefGift,skyGift:u.skyGift,joined:old?null:G.time,zone:old?(prior?.zone??(u.boss?u.k>>5:0)):chapter,
   kills:0,damage:0,forts:0,escorts:0}
}
function initComrades(){
 showGrades=false
 if(G.standardId&&!livingMember(G.standardId))G.standardId=null
 rosterAfter=false
 const old=!G.comrades&&G.time>0
 G.comrades??={}
 if(G.retinue)G.retinue=[...new Set(G.retinue.filter(id=>livingMember(id)))].slice(0,3)
 for(const u of G.units)listVeteran(u,old)
 // Existing trophies can predate this feature. Never infer a cause or time of death.
 if(old)for(const t of G.trophies){
  if(!G.comrades[t.id]&&!G.pending.some(a=>a.u.id===t.id))
   G.comrades[t.id]={id:t.id,k:t.k,grade:t.grade,zone:t.zone,kind:'rare',oldLoss:true,fallen:true}
 }
 if(G.escortId&&!livingMember(G.escortId))G.escortId=null
}
function livingMember(id){
 return id&&G.units.find(u=>u.id===id&&u.good&&u.hp>0)
}
function recordBlow(from,u,d){
 const r=G.comrades[from.owner??from.id]
 if(!r||(!from.good&&!from.returned)||u.good||r.oldLoss)return
 r.damage+=d+min(0,u.hp)
 if(u.hp<=0)r.kills++
}
function fieldNotice(r,kind){
 let was=G.dispatch
 if(was?.kind==='fallen'&&G.time-was.at<4&&kind!=='fallen')return
 let count=kind==='fallen'&&was?.kind==='fallen'&&G.time-was.at<3?was.count+1:1
 if(count>1){
  const prev=G.comrades[was.id]
  const priority=v=>v.bound?5:v.escorted?4:v.kind==='rare'?3:v.kind==='chief'?2:1
  if(prev&&priority(prev)>priority(r))r=prev
 }
 G.dispatch={id:r.id,at:G.time,kind,count}
}
function loseComrade(u,from){
 if(u.id===G.standardId){
  G.standardId=null;G.hunt.checkpoint=true
  msg('기수 '+types[u.k]+' 전사  ·  영구 소멸','#ffb1c6',4)
 }
 const r=G.comrades[u.id]
 if(!r||r.fallen)return
 r.fallen=true;r.finalGrade=summonGrade(u);r.tier=u.t;r.end=G.time;r.lastZone=chapter;r.echoes=u.echoes||0
 r.bound=G.echoId===u.id;r.escorted=G.escortId===u.id
 r.by=from.side===false?'성채 포격':from.cap?'포자 폭발':from.r!=null&&from.id!=null&&from.k==null?'족장 범위 공격':
  from.k!=null?types[from.k]+(from.dot?' 지속 피해':from.returned?' 반사':''):'전투 중'
 if(r.escorted)G.escortId=null
 if(G.prize?.id===r.id)G.prize=null
 if(G.pact?.id===r.id)G.pact=null
 fieldNotice(r,'fallen')
 G.hunt.checkpoint=true
}
const escortCost=20,escortWait=25
function toggleEscort(id){
 const r=G.comrades[id]
 if(!r||r.fallen||!livingMember(id)||H.hp<=0||mode==='victory')return
 G.escortId=G.escortId===id?null:id
 reassemble()
 sound('up');save()
}
function coverComrade(u){
 if(u.id!==G.escortId||u.hp<=0||u.hp>u.max*.35)return
 const r=G.comrades[u.id]
 if(!r||r.fallen)return
 if(G.escortReady>G.time||G.charge<escortCost){
  if(!(r.warning>G.time)){r.warning=G.time+7;fieldNotice(r,'danger')}
  return
 }
 G.charge-=escortCost;G.escortReady=G.time+escortWait;r.escorts++
 fx('ring',u.x,u.y,gold,.38,54)
 u.x=H.x-H.face*62;u.y=H.y+18;u.vx=u.vy=0;bound(u)
 u.shield=max(active(u,'수막')?u.shield||0:0,round(u.max*.4))
 status(u,'수막',max(3,(u.status?.수막||0)-G.time))
 u.retreatUntil=G.time+3
 G.hunt.checkpoint=true
 fx('nova',u.x,u.y-10,cyan,.58,83,{other:gold})
 fx('beam',H.x,H.y-24,cyan,.48,5,{to:u})
 sound('heal');fieldNotice(r,'safe')
}
function recordFort(){
 for(let r of Object.values(G.comrades))if(!r.fallen)r.forts++
}
function dispatchNow(){
 const a=G.dispatch
 return a&&G.time-a.at<(a.kind==='fallen'?4.2:2.7)?a:null
}

// Military roll UI. Reading it at the result screen must not switch back to play.
let rosterAfter=false,rosterId=0,rosterFallen=false
function rosterEntries(fallen){
 return Object.values(G.comrades).filter(r=>!!r.fallen===fallen)
   .sort((a,b)=>fallen?(b.end??-1)-(a.end??-1)||b.id-a.id:b.id-a.id)
}
function openComrades(id){
 showGrades=false
 if(!['play','command','pause','victory','defeat'].includes(mode))return
 const a=dispatchNow()
 rosterAfter=mode==='victory'||mode==='defeat'
 let r=G.comrades[id||a?.id||G.escortId||G.echoId]||rosterEntries(false)[0]||rosterEntries(true)[0]
 rosterId=r?.id;rosterFallen=!!r?.fallen
 if(a&&!rosterAfter)delete G.dispatch
 if(!rosterAfter)command(8)
}
function closeComrades(){
 if(rosterAfter)rosterAfter=false
 else command(-1)
}
function comradeColor(r){return r.fallen?'#ffb1c6':r.kind==='rare'?gradeColors[r.grade]:r.kind==='chief'?gold:cyan}
function badgeName(r){return r.kind==='rare'?gradeNames[r.grade]:r.kind==='chief'?'족장':r.kind==='elder'?r.oathRank===5?'별의 군주':'수호자':'첫 동료'}
function spentTime(seconds){return floor(seconds/60)+'분 '+floor(seconds%60)+'초'}
function veteranPortrait(r,x,y,s){
 const u=livingMember(r.id)
 withAt(x,y,s,0,()=>{
  el(0,2,31,8,'#211d4055')
  c.globalAlpha*=r.fallen?.62:1
  if(r.kind==='rare')withAt(0,-16,.39,0,()=>regaliaSprite(riteFamily(r),r.grade))
  if(r.oathRank>=4)astralMantle(r.oathRank,true)
  const g=u?summonGrade(u):r.finalGrade||0
  honorsBack(g,true,r)
  minion(r.k,true,r.kind==='chief',u?.t??r.tier??0,0,0)
  honorsFront(g,true)
  if(r.fallen){
   c.globalAlpha=1
   el(0,-84,17,5,null,ink,6);el(0,-84,17,5,null,trim,3);star(13,-86,8)
  }
 })
}
function rosterScreen(){
 if(showGrades)return gradeScreen()
 const list=rosterEntries(rosterFallen),all=Object.values(G.comrades)
 let r=G.comrades[rosterId]||list[0]
 let position=max(0,list.indexOf(r)),start=3*floor(position/3)
 const switchList=fallen=>{
  rosterFallen=fallen;rosterId=rosterEntries(fallen)[0]?.id
 }
 txt('전우록',-265,-405,36,trim,null,0,'left')
 dot(247,-404,29,ink,trim,2);txt('×',247,-401,37)
 add(206,-445,82,82,closeComrades)

 smallBox(65,-405,234,54,'소환수 등급  ›',()=>{archivePage=0;archiveGrade=-1;inspectAlly=null;showGrades=true},true,21)
 targets.at(-1).id='grades'
 for(let i=0;i<=1;i++){
  let n=all.filter(v=>!!v.fallen===!!i).length
  smallBox(i?138:-138,-333,260,53,(i?'전사  ':'생존  ')+n+'명',()=>switchList(!!i),rosterFallen===!!i,22)
 }
 if(!r){
  icon(rosterFallen?4:5,0,-61,2.15)
  txt(rosterFallen?'아직 전사한 전우가 없습니다':'생존한 전우가 없습니다',0,27,25,trim)
  txt('새로 영입한 희귀 동료와 족장은 여기에 기록됩니다.',0,80,19,cream)
  smallBox(0,195,245,63,rosterAfter?'결과로 돌아가기':'돌아가기',closeComrades,true)
  return
 }
 const u=livingMember(r.id),co=comradeColor(r),chosen=G.escortId===r.id
 box(-270,-283,540,177,18,'#231f39',co,3)
 c.save()
 let rect=new Path2D();rect.roundRect(-268,-281,536,173,16);c.clip(rect)
 withAt(-270,-321,.563,0,()=>Vista.draw(r.zone,clock))
 box(-270,-283,540,177,16,r.fallen?'#2b1d37cb':'#17163460')
 box(-102,-281,372,173,0,'#17142eae')
 c.restore()
 glow(-185,-190,82,co+'94')
 veteranPortrait(r,-185,-140,1.42)
 if(chosen)icon(4,-131,-141,.83)
 const g=u?summonGrade(u):r.finalGrade
 txt((g==null?'':summonTitles[g]+'  ·  ')+badgeName(r)+'  ·  '+(r.zone+1)+'장  ·  #'+r.id,-78,-249,18,co,ink,3,'left')
 txt(types[r.k],-78,-207,31,light,ink,4,'left')
 if(u&&r.skyGift){
  txt('원거리 명중 후 근접 타격',240,-218,16,light,ink,3,'right')
  txt('2.4초 내  ·  재사용 3.8초',240,-197,16,cyan,ink,3,'right')
 }
 if(u&&r.reefGift){
  txt('기사 피격 시 전열 12명까지',240,-218,16,light,ink,3,'right')
  txt('5초 내 1회  ·  재사용 10초',240,-197,16,cyan,ink,3,'right')
 }
 if(u){
  meter(-78,-179,310,19,u.hp/u.max,u.hp/u.max<.35?'#fb6876':'#33d5ce','#b3fdf8')
  txt(Math.ceil(u.hp)+' / '+u.max,77,-168,16,'white',ink,3)
  txt(u.reserve?'야영지 대기':u.retreatUntil>G.time?'구조 후 대기':u.exitRun?'위험 지역 이탈 중':G.echoId===r.id?'영혼 각인 중':u.rear?'후열 지원':'전열 전투',-78,-132,18,cream,ink,3,'left')
  txt('대피 지시 '+(r.guided||0)+'회',238,-132,17,cyan,ink,3,'right')
 }else{
  txt(r.oldLoss?'이전 저장 기록':(r.lastZone+1)+'장  '+regions[r.lastZone]+'에서 전사',-78,-166,20,co,ink,3,'left')
  if(r.guided)txt('대피 지시 '+r.guided+'회',238,-207,17,cyan,ink,3,'right')
  txt(r.by?'마지막 일격  ·  '+r.by:'전사 시점 미상',-78,-133,18,cream,ink,3,'left')
 }
 let seconds=(r.end??G.time)-(r.joined||0)
 let metrics=[['처치',r.kills],['피해량',r.damage==null?'—':round(r.damage)],['함께 점령',r.forts],['동행 시간',r.joined==null?'—':spentTime(seconds)]]
 for(let [j,[label,value]] of metrics.entries()){
  let x=-201+j*134
  box(x-64,-90,128,78,13,'#201e36','#61517b',1.6)
  txt(label,x,-66,17,'#c7bdd9',null)
  txt(String(value??'—'),x,-35,j===3?18:23,light,null)
 }
 let info=r.skyGift?'천둥 강하  ·  연계 '+(r.dives||0)+'회':r.reefGift?'파도 전이  ·  피해 80% 감소 '+(r.wards||0)+'회':r.lotusGift?'연잎 길  ·  동료 가속 '+(r.crossings||0)+'회':r.nightGift?'밤의 행진  ·  천검 연계 '+(r.rides||0)+'회':r.stoneGift?'수정 성벽  ·  포격 방어 '+(r.blocks||0)+'회':r.moonGift?'달빛 추격  ·  3타 적중 시 발동 '+(r.chases||0)+'회':r.canopy?"포자 우산  ·  집결 시 기사와 동료 6명 보호":r.kind==='rare'?(r.secret?'비전 '+riteNames[riteFamily(r)]:gifts[(r.k-128)>>3])+'  ·  각인 발동 '+(u?.echoes??r.echoes??0)+'회':techniques[r.k].name+'  ·  '+roles[atlas[r.k].role][0]
 txt(r.oldLoss?'이전 저장 데이터에 세부 전적이 없습니다':info+'  ·  구조 '+r.escorts+'회',0,16,19,co,null)
 if(!u||rosterAfter){
  box(-267,43,534,112,16,'#211b32','#76537e',2)
  txt(!u?'전사한 전우는 돌아오지 않습니다':'원정 종료  ·  생존',0,75,22,co,null)
  let line=r.oldLoss?'영입한 희귀 동료의 기록만 남아 있습니다':r.bound?'전사와 함께 영혼 각인이 해제되었습니다':r.joined==null?'세부 전적은 기록을 시작한 시점부터 집계됩니다':'함께한 시간  '+spentTime(seconds)
  txt(line,0,121,18,light,null)
 }else{
  const rem=Math.ceil((G.escortReady||0)-G.time)
  const gate=rem>0?'재사용 '+rem+'초':G.charge<escortCost?'천검 충전 필요':'구조 준비 완료'
  smallBox(-121,73,283,57,chosen?'구조 지정 해제':'긴급 구조 대상 지정',()=>toggleEscort(r.id),!chosen,21)
  txt(gate,146,76,19,rem>0||G.charge<escortCost?trim:cyan,null)
  txt('피격 후 체력 35% 이하로 생존하면 천검 20%를 써서 소환',0,126,18,light,null)
  txt('한 명만 지정  ·  3초 보호막  ·  재사용 25초  ·  즉사는 막지 못함',0,153,17,trim,null)
 }
 for(let j=0;j<3;j++){
  let item=list[start+j];if(!item)break
  const x=(j-1)*182,focus=r===item,col=comradeColor(item)
  box(x-86,182,172,166,17,focus?'#493765':'#251f3d',focus?trim:'#675878',focus?3:2)
  veteranPortrait(item,x,278,.94)
  if(item.id===G.escortId)icon(4,x+56,210,.65)
  txt(types[item.k],x,304,types[item.k].length>7?16:19,light,null)
  txt(badgeName(item)+'  #'+item.id,x,330,16,col,null)
  add(x-86,182,172,166,()=>rosterId=item.id)
 }
 const pages=Math.ceil(list.length/3),page=start/3
 if(pages>1){
  for(let j of [-1,1])smallBox(j*193,398,134,58,j===-1?'‹  이전':'다음  ›',()=>rosterId=list[((page+j+pages)%pages)*3].id,false)
 }
 txt((page+1)+' / '+pages,0,400,22,cream,null)
}
function comradeHud(){
 const a=dispatchNow()
 if(!a)return
 const r=G.comrades[a.id]
 if(!r)return
 const fallen=a.kind==='fallen',danger=a.kind==='danger',co=fallen?'#ffb4ce':danger?gold:cyan
 const underFire=siegeLead()||siegeResult()
 const x=portrait?200:W/2,y=portrait?min(B*.67,B-(underFire?470:320)):mobile?B-(underFire?236:132):B-(underFire?342:236)
 const s=portrait?.94:1
 const title=types[r.k]+(a.count>1?' 외 '+(a.count-1)+'명':'')+(fallen?' 전사':danger?' 위기':' 구조')
 const info=fallen?(r.by||'전투 중')+(r.bound?' · 각인 해제':' · 영구 소멸'):danger?(G.cd[3]>.001?'집결 대기 '+Math.ceil(G.cd[3])+'초':'집결로 동료를 회복하세요'):'천검 −20%  ·  보호막 3초'
 withAt(x,y,s,0,()=>{
  frame(-188,-43,376,86,19,grad(-42,42,fallen?'#633249':'#35375e','#201c36'),co)
  veteranPortrait(r,-141,25,.78)
  txt(title,-91,-14,title.length>12?18:21,co,null,0,'left')
  txt(info,-91,17,17,light,null,0,'left')
  txt('›',164,0,32,co,null)
 })
 add(x-188*s,y-43*s,376*s,86*s,()=>openComrades(a.id))
}

// Summon grades belong to a living individual. Species evolution remains a
// separate shared tree. Existing expeditions already count each unit's attacks.
const summonTitles=['일반','정예','기사','영웅','전설','신화']
const summonColors=['#d1deef','#88ffa8','#73dcff','#d1a0ff','#ffcf67','#ff8c9f']
const honorSteps=[0,6,18,42,82,145],standardPower=[100,130,170,220,290,400]
function honors(u){
 const base=u.boss?(u.k%32===24?4:3):u.alpha?2+(u.grade||0):u.vanguard?1:0
 return honorSteps[u.oathRank??min(4,base)]+(u.hits||0)+(u.service||0)
}
function summonGrade(u){
 const n=honors(u)
 for(let i=5;i>0;i--)if(n>=honorSteps[i])return i
 return 0
}
function service(u,normal=false){
 const prev=summonGrade(u)
 if(normal)u.hits++
 else u.service=(u.service||0)+1
 const grade=summonGrade(u)
 if(grade===prev)return
 if(u.id===G.standardId||G.comrades[u.id]||grade===5){
  if(effects.length<140)fx('ring',u.x,u.y-18,summonColors[grade],.48,66)
  if(u.id===G.standardId||!(G.honorAt>G.time)){
   G.honorAt=G.time+4
   if(!u.rear)pop(u,summonTitles[grade]+' 승급!',summonColors[grade],22)
   msg(types[u.k]+'  ·  '+summonTitles[grade]+' 승급!'+(!G.standardId&&!G.gradeHint?'   군단 → 소환수 등급':''),summonColors[grade])
   G.gradeHint=true
   sound('rise')
  }
 }
}
function standardAttack(hit,en){
 const u=livingMember(G.standardId)
 if(!u||active(u,'수면')||active(u,'기절')||active(u,'봉인')||active(u,'현혹')||u.retreatUntil>G.time)return
 const valid=v=>v.hp>0&&!v.good&&(!v.boss||!ward(v))&&(v.home!==3||targetCamp()===3)
 const v=valid(hit)?hit:nearest(H,en.filter(valid),310)
 if(!v)return
 const before=v.hp,grade=summonGrade(u),color=summonColors[grade]
 hurt(v,u.dmg*standardPower[grade]/100,u)
 if(v.hp>=before)return
 service(u)
 fx('beam',u.x,u.y-28,color,.23,7,{to:v})
 fx('oath',v.x,v.y-14,color,.52,75,{k:u.k})
 pop(v,'협공',color,20)
}
let archiveGrade=-1,archivePage=0,showGrades=false
function setStandard(u){
 if(!livingMember(u.id)||rosterAfter)return
 G.standardId=G.standardId===u.id?null:u.id
 reassemble();sound('rise');save()
}
function gradeScreen(){
 const inspected=livingMember(inspectAlly)
 if(inspected)return honorDetail(inspected)
 const units=friends(),groups=Array.from({length:6},()=>[])
 for(const u of units)groups[summonGrade(u)].push(u)
 const squad=archiveGrade===-1?groups.slice().reverse().flat():groups[archiveGrade].slice()
 squad.sort((a,b)=>honors(b)-honors(a)||a.id-b.id)
 const pages=max(1,Math.ceil(squad.length/5))
 archivePage=min(archivePage,pages-1)
 const captain=livingMember(G.standardId)
 txt('소환수 등급',-268,-405,32,trim,null,0,'left')
 smallBox(166,-405,202,58,'전우록으로',()=>{showGrades=false},false,21)
 for(let i=0;i<6;i++){
  const j=5-i,x=(i%3-1)*181,y=-331+floor(i/3)*61,on=j===archiveGrade
  box(x-86,y-26,172,52,15,on?'#59486c':'#201e38',summonColors[j],on?4:1.6)
  txt(summonTitles[j]+'  '+groups[j].length,x,y+1,21,summonColors[j],null)
  add(x-86,y-27,172,54,()=>{archiveGrade=on?-1:j;archivePage=0},'grade'+j)
 }
 txt((archiveGrade===-1?'전체':summonTitles[archiveGrade])+'  '+squad.length+'명',-261,-208,21,cream,null,0,'left')
 txt('동행 '+marching().length+' / '+commandLimit()+'   ·   야영지 '+(units.length-marching().length)+'명',264,-208,19,cyan,null,0,'right')
 if(!squad.length)txt('이 등급에 생존한 소환수가 없습니다',0,28,22,cream,null)
 for(let j=0;j<5;j++){
  const u=squad[archivePage*5+j]
  if(!u)break
  const g=summonGrade(u),color=summonColors[g],y=-141+j*82,chosen=u.id===G.standardId
  box(-270,y-38,540,76,15,chosen?'#493768':'#201e38',chosen?gold:'#54496e',2)
  decoratedPortrait(u,g,-226,y+23,.46+.023*g)
  if(G.retinue?.includes(u.id))star(-253,y-19,9,gold)
  add(-268,y-37,389,74,()=>{inspectAlly=u.id;inspectGrade=g},'ally'+u.id)
  txt(summonTitles[g],-181,y-13,19,color,null,0,'left')
  txt(types[u.k],-126,y-13,19,light,null,0,'left')
  txt(unitStation(u)+' ›',109,y-12,17,u.reserve?'#c4b6de':cyan,null,0,'right')
  const n=honors(u),next=honorSteps[g+1]
  txt((next?n+' / '+next:'최고 등급')+'  ·  협공 '+standardPower[g]+'%',-181,y+15,17,color,null,0,'left')
  if(!rosterAfter){
   smallBox(194,y,128,54,chosen?'임명 해제':'기수 임명',()=>setStandard(u),chosen,18)
   targets.at(-1).id='standard'+u.id
  }
 }
 smallBox(-196,275,140,52,'‹  이전',()=>archivePage=(archivePage+pages-1)%pages,false,19)
 smallBox(196,275,140,52,'다음  ›',()=>archivePage=(archivePage+1)%pages,false,19)
 txt((archivePage+1)+' / '+pages,0,276,21,cream,null)
 box(-270,322,540,108,16,'#211c34','#64537b',2)
 txt(captain?'기수  ·  '+types[captain.k]+'  #'+captain.id+'  ·  '+summonTitles[summonGrade(captain)]:'기수를 한 명 임명하세요',0,350,22,trim,null)
 txt('초상화를 눌러 승급 외형을 보고 동행 3명을 고정하세요.',0,381,18,light,null)
 txt('기수는 검격 3타에 협공합니다. 전사하면 영구 소멸해요.',0,408,17,'#ffb8bc',null)
}
