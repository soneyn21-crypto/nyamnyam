// Four hunting tiers per province. A champion's identity and remaining escape time
// are saved with the campaign, so reopening a menu cannot reroll the encounter.
const rangeOrder=[2,7,6,0,5,4,8,1,9,10,11,14,12,13,3,15]
const gifts=['뿔 돌진','급강하','지뢰','화염 숨결','소용돌이','함포 사격','맹수 추격','독무','서릿발','모래 잠복','반사막','삼중탄','피의 잔치','균열 폭발','지진','유성우']
const gradeNames=['희귀','영웅','전설']
const gradeColors=['#59f9ff','#e7a1ff','#ffc451']
function tracks(){
 return [[565,385],[-965,-632],[2310,865],[-1830,1540]].map(([x,y],i)=>{
  let r=rangeOrder[chapter*4+i]
  return {x:x*(chapter%2?-1:1),y:y*(chapter>1?-1:1),r,i,k:128+r*8}
 })
}
// A learned rite is knowledge, never a saved soul. Only actual arrivals count.
function noteRite(u){
 if(!u.secret||u.k<128||u.k>=256)return false
 const f=riteFamily(u),rank=u.grade+1
 if(!(rank>=1&&rank<=3)||legacy.rites?.[f]>=rank)return false
 legacy.rites??={}
 legacy.rites[f]=rank
 legacy.riteSpecies??={};legacy.riteSpecies[f]=u.k
 return true
}
function startHunt(){
 G.trophies??=[]
 let changed=false
 for(const t of G.trophies)if(t.secret&&!G.pending.some(a=>a.u.id===t.id)&&noteRite(t))changed=true
 if(changed)persist()
 if(G.hunt?.zone===chapter)return
 G.hunt={zone:chapter,start:G.kills,tier:-1,next:G.kills+7+(touring()?0:floor(roll('hunt')*5)),cool:0,escapes:0,hits:0,last:[],visits:[]}
 G.fields=tracks();G.mines=[]
}
function huntRank(){
 let n=G.camps.filter(a=>a.won).length,k=G.kills-G.hunt.start
 return n>=2?3:n>=1?2:k>=20?1:k>=3?0:-1
}
function seedHunt(field){
 let {x,y,i,k}=field
 for(let j=0;j<13+i*3;j++){
  let a=j*2.4,r=91+13*(j%12)
  let u=spawn(k+1+j%7,x+r*cos(a),y+r*sin(a)*.81)
  u.den=i;u.max=u.hp=round(u.max*(1.03+i*.66+chapter*.72));u.dmg*=1+i*.23
  u.instinct=1.4+(j%4)*.67
 }
 // Scouts from the new area appear beside the next stretch of road.
 for(let j=0;j<4;j++){
  let a=camps[i],b={x:H.x+(a.x-H.x)*.56,y:H.y+(a.y-H.y)*.56}
  let u=spawn(k+1+(j+i)%7,b.x+84*cos(j*2.4),b.y+90*sin(j*2.4))
  u.max=u.hp=round(u.max*(1.1+i*.62+chapter*.54));u.dmg*=1+i*.17
 }
}
function rareEnemy(){return G.hunt.id?G.units.find(u=>u.id===G.hunt.id&&u.hp>0&&!u.good):null}
function rareTitle(u){return gradeNames[u.grade]+'  '+types[u.k]}
// A report reserves a particular roll, never a living unit. Only accepting the
// hunt creates that enemy. Ignored reports leave the current march untouched.
function travellingArmy(){
 const m=G.march
 return m&&!m.scent&&!G.hunt.tracking&&!G.fields.some(a=>dist(a,m)<1)
}
function nextEncounter(){
 const h=G.hunt,opening=chapter===0&&!h.attempts
 const scout=!!travellingArmy()
 const need=h.next-(opening&&scout?3:0)
 // Walking into a den is deliberate. Incidental encounters leave time to learn the sword.
 const early=opening&&!scout&&h.tier===0&&G.time<6
 return {need,early}
}
function reportScout(field,k,grade){
 G.hunt.lead={i:field.i,k,grade,at:G.time,until:G.time+6}
 G.hunt.checkpoint=true
 sound('up')
}
function ignoreScout(){
 const h=G.hunt
 if(!h.lead)return
 delete h.lead
 h.next=G.kills+10;h.cool=G.time+7;h.checkpoint=true
}
function takeScout(){
 const h=G.hunt,p=h.lead
 if(!p||p.until<=G.time||rareEnemy()||G.camps[3].won||touring())return
 const field=G.fields[p.i]
 delete h.lead
 if(p.k===field.k&&!h.last.includes(field.r))h.last.push(field.r)
 const route=travellingArmy()?{...G.march}:null
 // Approach from the flank away from a nearby unoccupied fort.
 const dir=route?ang(H,route):H.face>0?0:PI
 let pos
 for(let a of [dir+.84,dir-.84,dir+2.25,dir-2.25,dir+PI]){
  const spot={x:H.x+cos(a)*219,y:H.y+sin(a)*219}
  if(abs(spot.x)>boundX||abs(spot.y)>boundY)continue
  if(targetCamp()!==3&&dist(spot,camps[3])<430)continue
  if(!pos)pos=spot
  if(!camps.some((f,i)=>!G.camps[i].won&&dist(spot,f)<475)){pos=spot;break}
 }
 manifestRare(field,p.k,p.grade,pos||{x:H.x*.92,y:H.y*.92})
 if(route)h.returnTo=route
 followRare()
 save()
}
function resumeMarch(){
 const h=G.hunt,m=h.returnTo
 delete h.returnTo
 h.tracking=false;G.march=null
 if(!m||G.camps[3].won||m.fort!=null&&G.camps[m.fort].won||dist(H,m)<15)return
 G.march=m
 msg((m.name||'원래 목적지')+'  ·  진군 재개',cyan,1.6)
}
function rollRare(field){
 let h=G.hunt
 if(h.id||h.tier<0||h.lead)return
 let den=G.fields.slice(0,h.tier+1),unseen=den.filter(a=>!h.last.includes(a.r))
 if(!field)field=unseen.length?unseen[floor(roll('hunt')*unseen.length)]:den[floor(roll('hunt')*den.length)]
 // Champions may also be extraordinary individuals of a lesser local species.
 let champion=field.called||roll('hunt')<(h.attempts?.68:.32)
 let k=field.k+(champion?0:1+floor(roll('hunt')*7))
 // Lower-rank wanderers can stray across neighbouring habitats. Leaders stay local.
 if(!champion&&h.tier===0&&k%2===1){
  const wanderers=[[57,59,61,51],[35,38,36,37],[84,86,87,85],[107,110,108,111]]
  k=128+wanderers[chapter][floor((k%8)/2)]
 }
 let grade=roll('hunt'),rank=grade<.07?2:grade<.36?1:0
 if(!field.called&&travellingArmy())return reportScout(field,k,rank)
 if(champion&&!h.last.includes(field.r))h.last.push(field.r)
 let move=inputVec(),a=G.march?ang(H,G.march):moving?atan2(move.y,move.x):H.face<0?PI:0
 if(G.camps.some((p,i)=>!G.camps[i].won&&dist(H,p)<515))a+=PI
 let pos={x:H.x+cos(a)*250,y:H.y+sin(a)*250};bound(pos)
 if(targetCamp()!==3&&dist(pos,camps[3])<458){let q=ang(camps[3],H);pos.x=camps[3].x+cos(q)*495;pos.y=camps[3].y+sin(q)*495}
 manifestRare(field,k,rank,pos)
}
function manifestRare(field,k,rank,pos,trail=null){
 let h=G.hunt
 let u=spawn(k,pos.x,pos.y)
 if(rank===2)u.counterSeal=true
 u.habitat=field.i;u.alpha=true;u.grade=rank;u.instinct=1.6;u.escape=18+rank*2;u.leapAt=0;u.seals=rank+1;u.pulseAt=G.time+1.65
 u.max=u.hp=round((1030+field.i*1240+chapter*2970+G.level*140)*(1+.26*rank)*(1+.24*(G.cycle-1)))
 u.dmg=9+field.i*3+rank*2+chapter*6;u.speed=94+rank*14;u.rate=1.34
 if(trail){
  // The fugitive never joined the army. Only that untouched enemy ID can return.
  u.id=trail.id;u.retry=true;u.plan=trail.plan
  if(trail.secret)u.secret=true
  if(trail.plan===0)u.escape+=4
  else{
   for(const ally of [H,...friends()]){
    if(ally.rear)continue
    if(!active(ally,'방벽')||ally.status.방벽<G.time+12)status(ally,'방벽',12)
    if(dist(ally,H)<240)fx('ring',ally.x,ally.y,cyan,.55,33)
   }
  }
 }
 if(!field.called&&G.march)G.march=null
 h.id=u.id;h.seen=G.time;h.tracking=false;h.guard=0;h.attempts=(h.attempts||0)+1
 fx('ring',u.x,u.y,gradeColors[rank],1,192);sound('war')
}
function endHunt(u,win){
 let h=G.hunt
 if(h.tracking)resumeMarch()
 h.id=null;h.tracking=false;h.checkpoint=true
 h.next=G.kills+(win?28:9)+floor(roll('hunt')*(win?34:10));h.cool=G.time+(win?12:7)
 if(win){
  G.mines=G.mines.filter(m=>m.source!==u.id)
  h.hits++;G.trophies.push({id:u.id,k:u.k,grade:u.grade,zone:chapter,secret:u.secret})
  let ore=5+u.grade*4
  legacy.ore+=ore;persist()
  G.prize={id:u.id,k:u.k,grade:u.grade,at:G.time,ore,secret:u.secret}
  fx('pact',u.x,u.y,cyan,1.16,142);sound('win')
  if(typeof punch==='function')punch(1.23,H,u,gradeColors[u.grade])
 }else{
  h.escapes++;h.last=h.last.filter(n=>n!==((u.k-128)>>3))
  if(!u.retry)rememberQuarry(u)
  else msg(types[u.k]+' 도주  ·  흔적이 끊겼습니다',gold,3)
  G.mines=G.mines.filter(m=>m.source!==u.id)
  fx('ring',u.x,u.y,'#c1a4ff',.6,160);u.hp=0
 }
}
// Calling a legend costs this expedition's invitation only when it appears.
function duelBlock(f){
 if(!legacy.rites?.[f])return '비전을 간파한 강적을 영입하면 전설 지명 해금'
 const a=G.fields.find(v=>v.r===f),h=G.hunt
 if(touring()||G.camps[3].won||!a)return (1+(rangeOrder.indexOf(f)>>2))+'장 원정 중에 지명할 수 있어요'
 if(h.duels?.includes(f))return '이번 원정에서 이미 지명했어요'
 if(h.tier<a.i||!h.visits.includes(a.i))return getFieldName(f)+' 소탕 후 첫 우두머리를 만나세요'
 if(h.id||h.lead||G.pending.some(p=>p.u.alpha))return '지금 진행 중인 사냥을 먼저 마치세요'
 return ''
}
function challengeDen(f){
 if(duelBlock(f))return false
 marchTo(G.fields.find(v=>v.r===f))
 G.march.duel=f
 save()
 return true
}
function marchToDuel(f){
 if(duelBlock(f)){G.march=null;return false}
 const a=G.fields.find(v=>v.r===f)
 const move=inputVec() // manual input cancels the march, even on the arrival frame
 if(!G.march&&(move.x||move.y||dist(H,a)>=15))return false
 if(dist(H,a)>205)return true
 const angle=ang(H,a)
 G.march=null
 const h=G.hunt
 h.duels??=[];h.duels.push(f)
 if(!h.last.includes(f))h.last.push(f)
 // Outside the initial auto-swing, still within unaimed dash range.
 manifestRare(a,a.k,2,{x:H.x+cos(angle)*240,y:H.y+sin(angle)*240})
 h.checkpoint=true
 return true
}
function wildTick(dt){
 let h=G.hunt
 if(G.camps[3].won){delete h.lead;delete h.returnTo;return}
 while(h.tier<huntRank())seedHunt(G.fields[++h.tier])
 let u=rareEnemy()
 if(!u){
  h.id=null
  if(G.flank)return
  if(h.lead){
   if(G.time<h.lead.until)return
   ignoreScout()
  }
  if(G.march?.duel!=null&&marchToDuel(G.march.duel))return
  if(G.march?.scent&&advanceTrail())return
  let den=G.fields.find(a=>a.i<=h.tier&&!h.visits.includes(a.i)&&dist(H,a)<230&&!G.units.some(u=>!u.good&&u.den===a.i&&u.hp>0))
  if(den&&(!G.prize||G.time-G.prize.at>4.1)){
   h.visits.push(den.i)
   rollRare({...den,called:true})
  }else if(h.tier>=0&&h.cool<=G.time&&G.kills>=h.next-3){
   const {need,early}=nextEncounter()
   if(!early&&G.kills>=need&&!G.camps.some((a,i)=>a.awake&&!a.won&&dist(H,camps[i])<468))rollRare()
  }
  return
 }
 if(h.tracking){
  if(keys.KeyA||keys.KeyS||keys.KeyD||keys.KeyW||keys.ArrowLeft||keys.ArrowRight||keys.ArrowDown||keys.ArrowUp||pad.x||pad.y){h.tracking=false;G.march=null;delete h.returnTo}
  else G.march=dist(H,u)>78?{x:u.x,y:u.y}:null
 }
 u.escape-=dt
 if(G.time>=u.pulseAt&&u.escape>2&&dist(u,H)<464&&!channel(u)){
  u.pulseAt=G.time+(u.rage?3.2:4.6)
  castRite(u,H)
 }
 if(u.escape<=0){endHunt(u,false);return}
 let d=dist(u,H)
 if(u.hp<u.max*.48&&!u.rage){
  u.rage=true;u.instinct=.38;u.pulseAt=G.time+.37
  fx('ring',u.x,u.y,'#ff6037',.51,133)
  pop(u,'폭주!',gold,29)
  u.dmg*=1.32;u.speed*=1.21
 }
 if(u.escape<6&&G.time>=u.leapAt&&!channel(u)){
  u.leapAt=G.time+2.6
  let a=ang(H,u)+.42
  fx('afterWild',u.x,u.y,gradeColors[u.grade],.44,1,{k:u.k})
  u.x+=cos(a)*151;u.y+=sin(a)*151;bound(u)
 }
 if(d>620&&u.escape>6){u.ox=u.x;u.oy=u.y}
}
function followRare(){
 let u=rareEnemy()
 if(!u)return
 const h=G.hunt
 if(h.tracking)resumeMarch()
 else{
  if(travellingArmy())h.returnTo={...G.march}
  h.tracking=true;G.march=null
 }
 clearInput();armed=true;mode='play';h.checkpoint=true
}
function wildAlly(u){
 let i=rangeOrder.indexOf((u.k-128)>>3)
 u.max=round(u.max*(1+i*.041));u.dmg*=1+i*.044
 if(u.alpha){
  u.max=round(u.max*(4.4+u.grade));u.dmg*=3.3+.86*u.grade
  u.rage=false;u.rate=min(1.08,u.rate);u.speed=150
 }
 u.hp=u.max;u.instinct=1;u.den=null;u.ambush=null
}
function wildPower(u,v,foes,team){
 if(!v||u.instinct>0||active(u,'침묵')||v.hp<=0||dist(u,v)>289)return
 const r=(u.k-128)>>3
 let d=u.dmg*(u.alpha?1.32:.52),col=u.alpha?gradeColors[u.grade]:ranges[r][6]
 let key=(u.good?'wa':'we')+r
 if(!u.alpha&&G.spellTime[key]>G.time)return
 if(!u.alpha)G.spellTime[key]=G.time+3.2
 u.instinct=u.alpha?(u.rage?2.6:4.1):7.1
 const near=(o,r,n)=>foes.filter(b=>b.hp>0&&dist(b,o)<r).slice(0,n)
 const hit=(o,p=1)=>{hurt(o,d*p,u,88);strikeArt(u,o,col)}
 const area=(x,y,rad,delay,p=1)=>{
  G.mines.push({x,y,r:rad,t:delay,s:delay,source:u.id,good:u.good,d:d*p,col,k:u.k})
 }
 if(u.alpha)pop(u,gifts[r],col,21)
 if(r===0||r===1||r===6||r===9){
  if(r===1)v=near(u,300,35).sort((a,b)=>dist(b,u)-dist(a,u))[0]||v
  if(r===6)v=near(u,287,35).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]||v
  fx('afterWild',u.x,u.y,col,.39,1,{k:u.k})
  blink(u,v,r===1?56:-48)
  if(r===9)area(u.x,u.y,109,.7,1.52)
  else{hit(v,r===6?1.35:1);if(r===0)nudge(v,u.x,u.y,488)}
 }else if(r===2||r===5||r===13||r===15){
  let n=[2,5,13,15].indexOf(r),count=[1,3,2,4][n]
  let group=near(u,313,15)
  if(r===15&&group.length)v=group.sort((a,b)=>near(b,100,9).length-near(a,100,9).length)[0]
  for(let a=0;a<count;a++)area(v.x+(a?cos(a*2.4)*90:0),v.y+(a?sin(a*2.4)*85:0),[103,85,112,81][n],.95+a*.24,1.31)
 }else if(r===3){
  let a=ang(u,v)
  fx('breath',u.x,u.y-30,col,.68,294,{dir:a})
  for(let o of near(u,294,10))if(cos(ang(u,o)-a)>.78){hit(o);affect('점화',u,o,foes,team,d*.4,true)}
 }else if(r===10){status(u,'반사',3.6);status(u,'가시',3.6);fx('ring',u.x,u.y,gold,.57,89)}
 else if(r===11){
  let dir=ang(u,v)
  for(let a of [dir-.26,dir,dir+.26])shoot(u,{x:u.x+cos(a),y:u.y+sin(a)},d)
 }else{
  let center=r===4?v:u
  fx('nova',center.x,center.y,col,.47,148,{other:light})
  for(let o of near(center,151,7)){
   if(r===4)nudge(o,v.x,v.y,-685)
   if(r===7)affect('중독',u,o,foes,team,d*.67,true)
   if(r===8)status(o,'냉각',2.6)
   if(r===12)heal(u,d*.3)
   if(r===14)nudge(o,u.x,u.y,560)
   hit(o,r===14?1.45:.74)
  }
 }
}
function detonate(dt,enemies,party){
 for(let m of G.mines){
  m.t-=dt
  if(m.t>0)continue
  let u=(m.good?party:enemies).find(u=>u.id===m.source&&u.hp>0)
  if(!u)continue
  if(m.rite!=null){releaseRite(m,u,m.good?enemies:party);continue}
  fx('nova',m.x,m.y,m.col,.34,m.r,{other:light})
  for(let v of (m.good?enemies:party))if(dist(v,m)<m.r)hurt(v,m.d,u,167)
 }
 G.mines=G.mines.filter(m=>m.t>0)
}

function boundSoul(){
 return G.echoId&&G.units.find(u=>u.id===G.echoId&&u.hp>0&&u.good&&u.alpha)
}
function echoSkill(list){
 const soul=boundSoul()
 if(!soul||G.echoTime>G.time)return
 const v=nearest(H,list.filter(o=>o.hp>0&&(!o.boss||!ward(o))),310)
 if(!v)return
 // The projection has no independent health or death. Thorns cannot target a copy.
 let spirit={...soul,echo:true,x:H.x,y:H.y,instinct:0,status:{},dmg:(17+G.level*2)*(1+soul.grade*.23)}
 G.echoTime=G.time+4.6-soul.grade*.55
 fx('oath',H.x,H.y-31,gradeColors[soul.grade],.61,95,{k:soul.k})
 wildPower(spirit,v,list,marching())
 if(soul.secret&&!(soul.echoes%2))castRite(soul,v,true)
 if(((soul.k-128)>>3)===10){status(H,'반사',2);status(H,'가시',2)}
 if(((soul.k-128)>>3)===12)heal(H,spirit.dmg*.38,true)
 soul.echoes=(soul.echoes||0)+1
}
function getFieldName(r){return ranges[r][1]}
function nextRankText(i){return ['이번 장 3처치','이번 장 20처치','족장 1명 처치','족장 2명 처치'][i]}
function chooseHunt(i){
 let a=G.fields[i]
 if(i>G.hunt.tier)return
 marchTo(a)
}
function changeEcho(by){
 let eligible=friends().filter(u=>u.alpha)
 if(!eligible.length)return
 G.echoId=eligible[(eligible.findIndex(v=>v.id===G.echoId)+by+eligible.length)%eligible.length].id
 reassemble();sound('up');save()
}
function huntScreen(){
 if(touring()){txt("해방된 지역은 평화롭습니다",0,0,26);smallBox(0,100,320,64,"여행 지도",()=>command(6),true);return}
 let h=G.hunt,target=rareEnemy(),soul=boundSoul(),num=friends().filter(u=>u.alpha).length
 txt('사냥터',-266,-260,27,trim,null,0,'left')
 smallBox(-84,-262,149,52,'비전 도감  ›',openRites,false,21)
 txt('이번 장  '+(G.kills-h.start)+'처치   ·   '+G.camps.filter(a=>a.won).length+'점령',261,-260,19,light,null,0,'right')
 for(let a of G.fields){
  let y=-180+a.i*100,open=a.i<=h.tier,n=G.units.filter(u=>!u.good&&u.hp>0&&u.den===a.i).length
  box(-270,y-47,540,92,15,open?'#3c3359':'#242039',open?ranges[a.r][6]:'#5a506b',2)
  withAt(-211,y+31,1.02,0,()=>{if(!open)c.globalAlpha=.5;minion(a.k,false,false,0,0,0)})
  txt(getFieldName(a.r),-149,y-15,23,open?cream:'#aba4bf',null,0,'left')
  txt(types[a.k]+'  ·  '+gifts[a.r],-149,y+18,18,open?cyan:'#aba4bf',null,0,'left')
  if(open){
   if(!duelBlock(a.r)){
    add(-270,y-47,363,92,()=>chooseHunt(a.i))
    smallBox(180,y,159,70,'전설 지명  ›',()=>showFamily(a.r),true,21)
    targets.at(-1).id='invite'+a.r
   }else{
    txt(n?'사냥  ›':h.visits.includes(a.i)?'탐방  ›':'소환  ›',189,y-12,23,trim,null)
    txt(n+'명 남음',189,y+15,18,cream,null)
    add(-270,y-47,540,92,()=>chooseHunt(a.i))
   }
  }else txt(nextRankText(a.i),178,y,18,'#c6bddc',null)
 }
 if(h.lead){scoutCard(0,221,1)}
 else if(target){
  box(-268,182,536,83,13,'#ffce74',trim,2)
  txt(rareTitle(target)+'   ·   '+Math.ceil(target.escape)+'초   ·   '+(h.tracking?(h.returnTo?'진군 복귀':'추적 취소'):'추적하기'),0,207,22,ink,null)
  txt(riteNames[riteFamily(target)]+'   ·   '+(target.secret?'간파 완료  ·  영입 시 획득':'시전 중 돌진으로 비전 간파'),0,240,18,ink,null)
  add(-268,182,536,83,followRare)
 }
 else if(h.scents?.length){
  const tr=activeTrail()
  smallBox(0,222,536,75,'재추적  ·  '+rareTitle(tr)+'   '+tr.step+'/2   ›',()=>command(7),true,22)
 }else{
  const {need,early}=nextEncounter()
  txt('희귀 사냥   ·   '+(h.cool>G.time||early||G.kills>=need?'흔적 탐색 중':(need-G.kills)+'마리 더 처치하면 출몰'),0,210,22,gold,null)
  txt('사냥터 소탕 후 중앙에 서면 우두머리가 나타납니다.',0,243,18,cream,null)
 }
 box(-270,279,540,152,18,'#201c37',soul?gradeColors[soul.grade]:'#615579',2)
 if(soul){
  let r=(soul.k-128)>>3
  smallBox(-231,351,50,93,'‹',()=>changeEcho(-1),false,32)
  smallBox(231,351,50,93,'›',()=>changeEcho(1),false,32)
  txt('영혼 각인  ·  '+rareTitle(soul),0,309,23,gradeColors[soul.grade],null)
  txt('세 번째 검격  →  '+gifts[r]+'   '+(soul.echoes||0)+'회',0,350,21,cream,null)
  if(soul.secret)txt('비전  '+riteNames[r]+'   ·   '+(soul.echoes%2?'다음 각인에 충전':'다음 각인에 발동'),0,395,18,cyan,null)
  else txt('생존 '+num+'명   ·   각인 교체 가능   ·   전사 시 소멸',0,395,18,light,null)
 }else{
  txt('영혼 각인   ·   '+num+'명 생존',0,312,23,cyan,null)
  txt('희귀 동료의 힘을 세 번째 검격에 실어 싸웁니다.',0,351,20,light,null)
  if(num)smallBox(0,397,246,46,'다시 각인',()=>changeEcho(1),true)
  else txt('비전 시전 중 돌진으로 차단 후 영입하면 비전도 얻습니다.',0,393,18,cream,null)
 }
}

// Each barrier absorbs damage at its own HP threshold until a direct dash breaks it.
function barrier(u){
 if(!u.seals)return 0
 return Math.ceil(u.max*u.seals/(u.grade+2))
}
// A casting target is always safe to interrupt, even during an open seal.
// Only newly spawned legends can counter. The final broken seal stays broken.
function sealRisk(u){
 return !!(u.counterSeal&&!u.good&&u.seals>0&&u.open>G.time&&!channel(u))
}
function counterSeal(u){
 const a=ang(H,u)+PI/2
 for(const sign of [1,-1]){
  const to={x:u.x+cos(a)*216*sign,y:u.y+sin(a)*216*sign}
  bound(to)
  if(dist(to,u)<145||targetCamp()!==3&&dist(to,camps[3])<458)continue
  fx('afterWild',u.x,u.y,gradeColors[2],.44,1,{k:u.k})
  u.x=to.x;u.y=to.y
  break
 }
 u.seals=min(3,u.seals+1)
 u.reboundAt=G.time;u.open=G.time+1.1
 fx('ring',u.x,u.y-26,'#ff6581',.45,120)
 sound('warn')
 G.hunt.checkpoint=true
}
function dashBreak(u){
 if(sealRisk(u)&&G.time-u.brokenAt>.35&&!(G.time-u.reboundAt<1.1)){
  counterSeal(u)
  return false
 }
 disruptRite(u)
 if(!u.seals||u.open>G.time)return false
 u.seals--
 u.open=G.time+3.4
 fx('nova',u.x,u.y-28,gradeColors[u.grade],.52,128,{other:light})
 u.brokenAt=G.time
 sound('hit')
 if(typeof punch==='function')punch(1.1,H,u,gradeColors[u.grade])
 return true
}

// Routes stay clear of the sealed citadel and end in unmanned areas of the province.
// A track is a description, never a saved copy of a living unit.
const spoorPaths=[
 [[725,853],[1370,1030],[1960,820]],
 [[-1188,-1125],[-1692,-1202],[-1830,-2050]],
 [[2830,1150],[3090,1650],[2930,2250]],
 [[-2110,1855],[-2580,2175],[-3110,1940]]
]
function rememberQuarry(u){
 const h=G.hunt
 const i=u.habitat??G.fields.find(a=>a.i<=h.tier&&a.r===((u.k-128)>>3))?.i??0
 const tr={id:u.id,k:u.k,grade:u.grade,i,step:0,plan:0,at:G.time}
 if(u.secret)tr.secret=true
 h.scents=[tr,...(h.scents||[])].slice(0,3)
 h.focus=tr.id
}
function activeTrail(){
 const h=G.hunt
 return h.scents?.find(t=>t.id===h.focus)||h.scents?.[0]
}
function walkingTrail(){
 return G.march?.scent?G.hunt.scents?.find(t=>t.id===G.march.scent):null
}
function cluePoint(t,step=t.step){
 const [x,y]=spoorPaths[t.i][step],a=t.id*2.4+step
 return {x:(chapter%2?-x:x)+cos(a)*70,y:(chapter>1?-y:y)+sin(a)*70}
}
function beginTrail(t){
 if(!t||!G.hunt.scents?.includes(t)||rareEnemy()||touring()||G.camps[3].won)return
 G.hunt.focus=t.id;t.read=true
 marchTo(cluePoint(t));G.march.scent=t.id
 save()
}
function advanceTrail(){
 const t=walkingTrail(),h=G.hunt
 if(!t){G.march=null;return false}
 const point=cluePoint(t)
 if(dist(H,point)>86)return true
 fx('ring',point.x,point.y,gradeColors[t.grade],.56,106)
 h.checkpoint=true
 if(t.step<2){
  if(H.dash>0){
   G.charge=min(100,G.charge+20)
   G.cd[1]=0
   fx('nova',point.x,point.y,gold,.51,125,{other:cyan})
   pop(H,'돌진 초기화!',gold,25)
  }
  t.step++
  G.march={...cluePoint(t),scent:t.id}
  sound('up')
  return true
 }
 G.march=null
 h.scents=h.scents.filter(r=>r.id!==t.id)
 delete h.focus
 // No consumed trail, trophy, ally, pending conversion or other live instance
 // may yield an extra unit, including after loading an older save.
 if(G.trophies.some(r=>r.id===t.id)||G.units.some(v=>v.id===t.id&&v.hp>0)||G.pending.some(p=>p.u.id===t.id))return true
 const a=ang(cluePoint(t,1),point)
 const pos={x:point.x+155*cos(a),y:point.y+155*sin(a)}
 bound(pos)
 manifestRare(G.fields[t.i],t.k,t.grade,pos,t)
 h.tracking=true
 return true
}
