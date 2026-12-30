// Persistent armory. One copy of each relic, with individually forged ranks.
const gear=[
 ['여명의 검','세 번째 검격이 전방에 관통파를 날립니다.'],
 ['서리 송곳니','돌진으로 맞힌 일반 적의 발을 얼립니다.'],
 ['혈월 대검','검을 휘두르는 동안 적중 시 체력 회복 · 간격 0.22초'],
 ['파수꾼 갑옷','체력 35% 미만에서 피격 시 4초 보호막 · 재사용 16초'],
 ['비늘 망토','돌진을 시작할 때 주변 동료에게 2초 보호막을 줍니다.'],
 ['불새 흉갑','근접 피격 시 불꽃으로 반격합니다.'],
 ['영혼 나침반','적 처치 시 천검을 더 빠르게 충전합니다.'],
 ['달의 성배','집결 시 아군 전체를 정화하고 피해를 32% 줄입니다.'],
 ['성운의 눈','원소 연계 시 영혼 폭풍 대기 시간이 줄어듭니다.'],
 ['새벽바람 창','먼 적까지 꿰뚫습니다. 3타는 넓은 부채꼴 찌르기'],
 ['별모루 망치','느리고 강한 양손 무기 · 3타는 지면 강타와 기절'],
 ['쌍월도','좌우 연속 베기 · 3타는 교차 베기와 천검 충전']
]
const sites=['솔바람 관문','동쪽 보루','남부 초소','서녘 망루','황혼 전진기지','북녘 봉화대']
const orders=['돌격','호위','산개']
let legacy={ranks:[1,0,0,0,0,0,0,0,0,0,0,0],equip:[0,-1,-1],ore:0,conquests:0}
const forgeKey='ml-legion-forge'
let forgeRaw=null,forgeDamaged=false
try{
 forgeRaw=localStorage.getItem(forgeKey)??null
 if(forgeRaw!==null){
  const old=JSON.parse(forgeRaw)
  if(!old||typeof old!=='object'||Array.isArray(old))throw Error('Invalid forge')
  if(Array.isArray(old.ranks)&&old.ranks.length===9)old.ranks.push(0,0,0)
  for(const key of ['ranks','equip','ore','conquests']){
   const v=old[key]
   if(Array.isArray(legacy[key])?Array.isArray(v)&&v.length===legacy[key].length&&v.every(Number.isInteger):Number.isFinite(v))legacy[key]=v
   else forgeDamaged=true
   delete old[key]
  }
  Object.assign(legacy,old)
 }
}catch{forgeDamaged=true}
function persist(){
 if(pendingWrites){pendingWrites.add(persist);return}
 try{
  if(recovery||(localStorage.getItem(forgeKey)??null)!==forgeRaw)return
  if(forgeDamaged)archiveDamaged(forgeRaw)
  const raw=JSON.stringify(legacy)
  localStorage.setItem(forgeKey,raw);forgeRaw=raw;forgeDamaged=false
 }catch{msg('장비 기록 저장 실패  ·  저장 공간을 확인하세요','#ff9d9d',6)}
}
function gearSlot(k){return k>=9?0:floor(k/3)}
function worn(k){return legacy.equip[gearSlot(k)]===k}
const spoils=[3,1,6,2,4,7,5,8,0,1,2,6,4,3,5,8]
const forgeCost=r=>[0,15,35,80,160][r]||0
const waveRange=(r=legacy.ranks[0])=>281+16*r
// Base amounts, before bonds, resistance, overheal and caps. Shared with the fitting room.
function gearPower(k,r=legacy.ranks[k]){
 switch(k){
  case 0:return 12+G.level+4*r
  case 1:return .65+.24*r
  case 2:return 2+r
  case 3:return 38+12*r
  case 4:return 8+4*r
  case 5:return 18+6*r
  case 6:return 4.4+.38*r
  case 7:return 2+.5*r
  case 8:return .22+.1*r
  case 9:return 72+r*12
  case 10:return .48+.14*r
  case 11:return 2+r*1.5
 }
}
function forge(k){
 if(!legacy.ranks[k])return
 let slot=gearSlot(k),cost=forgeCost(legacy.ranks[k])
 if(!worn(k))legacy.equip[slot]=k
 else if(legacy.ore>=cost&&legacy.ranks[k]<5){legacy.ore-=cost;legacy.ranks[k]++}
 else return
 sound('up');persist();return true
}
function loot(id){
 let k=spoils[chapter*4+id]
 let first=!legacy.ranks[k]
 if(first){legacy.ranks[k]=1;if(legacy.equip[gearSlot(k)]<0)legacy.equip[gearSlot(k)]=k}
 legacy.ore+=first?8:14;legacy.conquests++;persist()
 G.loot={at:G.time,item:first?k:null,text:(first?'획득  '+gear[k][0]+'   ·   ':'')+'제련석 +'+(first?8:14)}
}
function initWar(){
 startHunt();G.charge??=0;G.order??=0;G.auto??=true;G.peak??=0
 G.fragments??=0
 if(G.front===chapter&&G.posts)return
 G.siege=[];G.drop=null;G.front=chapter;G.march=null;G.bands=[];G.nextWave=7;G.wave=0
 G.posts=[[710,-483],[1582,320],[210,1530],[-1120,565],[-2225,-310],[-541,-1450]].map(([x,y],i)=>{
   let a={x:x*(chapter%2?-1:1),y:y*(chapter>1?-1:1),i,home:[0,1,1,2,2,0][i],meter:0,ours:false,cool:1}
   for(let j=0;j<8+chapter*2;j++){
    let u=spawn(camps[a.home].army[(j+i)%8],a.x+cos(j*2.4)*(80+5*j),a.y+sin(j*2.4)*87)
    u.post=i;u.max=u.hp=round(u.max*(1.16+chapter*.24))
   }
   return a
 })
}
function heldPosts(){return G.posts.filter(p=>p.ours).length}
// Two nearby batteries protect each tribe. The citadel draws on the whole region.
function fortArmor(id){
 if(id===3)return max(0,3-heldPosts())*.18
 return G.posts.reduce((d,p)=>d+(p.home===id&&!p.ours?.18:0),0)
}
function deploy(){
 let bases=G.camps.map((s,i)=>i).filter(i=>!G.camps[i].won)
 if(!bases.length)return
 let from=bases[G.wave++%bases.length],a=camps[from],posts=G.posts.filter(p=>p.ours&&!G.bands.some(b=>b.goal===p.i)).sort((p,q)=>dist(a,p)-dist(a,q))
 let p=posts[0],b={id:G.wave,x:a.x,y:a.y,from,goal:p?.i??-1,n:14+chapter*4+G.wave%3*3,stride:86+chapter*7,dir:ang(a,p||H)}
 if(p)msg(sites[p.i]+'에 반격대가 접근합니다!',gold)
 G.bands.push(b)
}
function musterRaid(b){
 b.live=true
 for(let i=0;i<b.n;i++){
  let k=camps[b.from].army[(i+b.id)%8],u=spawn(k,b.x,b.y)
  u.band=b.id;u.side=(i%5-2)*48;u.rank=floor(i/5)*47
  if(i===2){u.captain=true;u.hp=u.max*=3;u.dmg*=1.36}
  u.x+=-sin(b.dir)*u.side-cos(b.dir)*u.rank
  u.y+=cos(b.dir)*u.side-sin(b.dir)*u.rank
 }
}
// An incoming salvo has exactly one command window, led by the first shell.
// Untagged shells from previous saves keep their original trajectories and damage.
const parryTime=.65
function batteriesDown(fort){return fort.broken||0}
function batteryPoint(id,gun){
 const a=camps[id]
 return {x:a.x+(gun?304:-304),y:a.y+(chapter>1?16:-16)-92}
}
function siegeLead(){
 return G.siege.find(b=>b.lead&&!b.side&&!b.response&&b.t>0&&!G.camps[b.fort].won)
}
function launchBattery(id,allies){
 const fort=G.camps[id],down=batteriesDown(fort)
 if(down>=2)return
 const count=max(1,1+id+(fortArmor(id)>.3?1:0)-down)
 fort.fire=5.3-.36*id-2.7*fortArmor(id)+down*1.4
 fort.volley=(fort.volley||0)+1
 for(let i=0;i<count;i++){
  const gun=down?1:i%2,t=1.56+i*.18,src=batteryPoint(id,gun)
  const target=i&&allies.length?allies[floor(roll()*allies.length)]:H
  G.siege.push({fort:id,volley:fort.volley,gun,lead:i===0,x:target.x,y:target.y,
   t,s:t,r:96+chapter*6,side:false,ox:src.x,oy:src.y})
 }
 sound('warn')
}
// Find an exit from the entire cluster, rather than dodging one circle into another.
// This search runs once per command, only on threatened front-line troops.
function retreatPoint(u,zones){
 let x=u.x,y=u.y
 if(zones.every(b=>dist(u,b)>b.r+22))return {x,y}
 Terrain.ensure()
 const start=ang(H,u)+u.id*.59
 let best=-Infinity,goal={x,y}
 for(let j=0;j<12;j++){
  const a=start+j*PI/6,dx=cos(a),dy=sin(a)
  let run=0
  for(const b of zones){
   const vx=b.x-x,vy=b.y-y,r=b.r+42
   let cross=vx*dy-vy*dx
   if(abs(cross)>=r)continue
   const along=vx*dx+vy*dy,h=sqrt(r*r-cross*cross)
   if(along-h<run+22)run=max(run,along+h)
  }
  const at={x:x+dx*min(run,330),y:y+dy*min(run,330)}
  bound(at)
  let gap=40
  for(const b of zones)gap=min(gap,dist(at,b)-b.r)
  const score=gap*5-run*.36-max(0,dist(H,at)-420)-(Terrain.blocked(u,at)?440:0)
  if(score>best){goal=at;best=score}
 }
 return goal
}
// A veteran can lead two nearby troops out of a marked blast. This is real
// movement, not immunity. The existing rescue order and manual scatter win.
function incoming(){
 return G.blasts.concat(G.siege.filter(b=>!b.side))
}
function evacuationMap(zones=incoming()){
 return zones.concat(G.mines.filter(m=>!m.good).flatMap(riteObstacles))
}
function inBlast(u,b,margin=0){
 const r=b.r+margin,dx=b.x-u.x,dy=b.y-u.y
 return dx*dx+dy*dy<r*r
}
function threatened(u,b,margin){
 return inBlast(u,b,margin)&&!(G.bastion&&!b.cap&&underStone(u,b.t))
}
function formationDanger(u){
 const limit=G.order===2?Infinity:.85
 let first
 for(const zones of [G.blasts,G.siege])for(const b of zones){
  if(!b.side&&b.t<=limit&&(!first||b.t<first.t)&&threatened(u,b,8))first=b
 }
 return first
}
function dangerCount(){
 if(!G.blasts.length&&!G.siege.length)return 0
 const zones=incoming()
 if(!zones.length)return 0
 let n=0
 for(const u of G.units)if(u.good&&!u.rear&&u.hp>0&&zones.some(b=>threatened(u,b,0)))n++
 return n
}
function veteranCrisis(){
 let worst
 for(const u of G.units){
  if(!u.good||u.rear||u.hp<=0||u.hp>u.max*.45||!(u.wounded>0)||!G.comrades[u.id])continue
  if(!worst||u.hp/u.max<worst.hp/worst.max)worst=u
 }
 return worst
}
function guideTroops(allies){
 const zones=incoming()
 const rally=G.recall>0
 let map
 function send(u,leader){
  map??=evacuationMap(zones)
  const at=retreatPoint(u,map)
  at.until=G.time+.08+max(...zones.filter(b=>inBlast(u,b,20)).map(b=>b.t))
  at.guide=leader.id
  u.exitRun=at
 }
 let exposed=[]
 for(const u of allies){
  if(u.hp<=0||u.retreatUntil>G.time){delete u.exitRun;continue}
  if(u.exitRun){
   if(u.exitRun.until<=G.time||G.bastion&&!zones.some(b=>threatened(u,b,8)))delete u.exitRun
   else if(!zones.some(b=>inBlast(u.exitRun,b,8)))continue
   else delete u.exitRun
  }
  if(!zones.some(b=>b.t<=(rally?2.4:.95)&&threatened(u,b,8)))continue
  if(rally)send(u,H)
  else if(G.comrades[u.id]||u.arrived!=null&&G.time-u.arrived<1.6)send(u,u)
  else exposed.push(u)
 }
 if(rally||!exposed.length)return
 for(const leader of allies){
  const r=G.comrades[leader.id]
  if(!r||r.fallen||leader.hp<=0||leader.retreatUntil>G.time||leader.guideReady>G.time||
    active(leader,'기절')||active(leader,'수면')||active(leader,'봉인'))continue
  // Prioritize wounded soldiers. A given soldier follows a single signal.
  const close=exposed.filter(u=>!u.exitRun&&dist(u,leader)<115)
    .sort((a,b)=>a.hp/a.max-b.hp/b.max)
  if(!close.length)continue
  for(const u of close.slice(0,2)){
   send(u,leader)
   r.guided=(r.guided||0)+1
   if(effects.length<145)fx('beam',leader.x,leader.y-27,'#9ffff4',.27,3,{to:u})
  }
  leader.guideReady=G.time+3.6
 }
}
function answerSalvo(scatter,lead=siegeLead()){
 if(mode!=='play'||!lead||lead!==siegeLead()||H.hp<=0)return
 armed=true
 const id=lead.fort,fort=G.camps[id]
 const group=G.siege.filter(b=>b.fort===id&&b.volley===lead.volley&&!b.side)
 const response=scatter?'spread':lead.t<=parryTime?'counter':'guard'
 const duration=max(...group.map(b=>b.t))
 for(const b of group)b.response=response
 const troops=G.units.filter(u=>u.good&&!u.rear&&u.hp>0)
 if(scatter){
  const danger=evacuationMap()
  for(const u of troops)u.evade=retreatPoint(u,danger)
  fx('ring',H.x,H.y,cyan,.45,255);sound('dash')
 }else if(response==='guard'){
  for(const u of [H,...troops.slice(0,18)])fx('ring',u.x,u.y,'#85bbff',.43,34)
  sound('guard')
 }else{
  // A reflected volley becomes a single friendly shot. Reuse the siege queue so
  // save, restore and province changes cannot replay a counter or grant extra kills.
  const dest=batteryPoint(id,lead.gun)
  fort.fire+=1.4
  const p=1-lead.t/lead.s
  const ox=lead.ox+(lead.x-lead.ox)*p,oy=lead.oy+(lead.y-lead.oy)*p-290*sin(PI*p)
  G.siege=G.siege.filter(b=>!group.includes(b))
  G.siege.push({...dest,ox,oy,side:true,fort:id,gun:lead.gun,returning:true,t:.54,s:.54,
    r:248,d:90+6*G.level+min(88,troops.length)*2})
  let orb={x:ox,y:oy}
  for(let i=0;i<min(8,troops.length);i++){
   let u=troops[floor(troops.length*i/min(8,troops.length))]
   fx('beam',u.x,u.y-25,cyan,.24,4,{to:orb})
  }
  fx('beam',H.x,H.y-35,gold,.28,8,{to:orb})
  fx('nova',ox,oy,gold,.34,127,{other:cyan})
  punch(1.12,H,orb,gold);sound('magic')
 }
 G.salvoNotice={response,id,zone:chapter,n:group.length,until:G.time+(response==='counter'?1.62:duration)}
 G.hunt.checkpoint=true
}
function siegeResult(){
 const note=G.salvoNotice
 return note&&note.zone===chapter&&note.until>G.time&&!touring()?note:null
}
function returnHit(b){
 const a=camps[b.fort],fort=G.camps[b.fort]
 fort.broken=b.gun+1
 G.hunt.checkpoint=true
 fx('shatter',b.x,b.y,gold,.76,162)
 fx('nova',b.x,b.y,cyan,.41,146,{other:gold})
 burst(b.x,b.y,'#ff8e44',20,2);sound('hit')
 // Only strike this fort's defenders. Nearby wildlife and rare seals are unrelated.
 for(const u of G.units){
  if(u.good||u.hp<=0||u.home!==b.fort||dist(a,u)>420)continue
  hurt(u,b.d,b,215)
  if(u.hp>0&&!u.boss)status(u,'기절',1.25)
 }
}

function stormFront(dt,allies){
 G.peak=max(G.peak,allies.length);G.nextWave-=dt
 if(G.nextWave<=0&&G.bands.length<4&&G.wave<10+chapter*2){
  deploy();G.nextWave=15+chapter
 }
 for(let b of G.bands){
  let target=b.goal===-1?H:G.posts[b.goal]
  if(!target||target!==H&&!target.ours){b.goal=-1;target=H}
  let d=dist(b,target),close=dist(H,b)<840
  if(!b.live&&(close||d<220))musterRaid(b)
  if(b.live){
   let members=G.units.filter(u=>!u.good&&u.hp>0&&u.band===b.id)
   b.n=members.length
   if(!b.n){G.fragments++;continue}
   if(close&&b.n>3&&!b.seen){b.seen=true;msg(lineages[chapter*4+b.from][0]+' 선봉대  ·  '+b.n+'명','#ffdf9a',1.5);sound('war')}
   let leader=members.find(u=>u.captain)||members[0]
   b.leader=leader.id
   for(let u of members){
    u.ox=b.x-sin(b.dir)*u.side-cos(b.dir)*u.rank
    u.oy=b.y+cos(b.dir)*u.side-sin(b.dir)*u.rank
    // Distant companies travel on the campaign map. Once an individual
    // enters the simulation, let its own ground or air movement take over.
    if(!close&&dist(H,u)>=1070){u.x=u.ox;u.y=u.oy;Terrain.resolve(u)}
   }
   if(close&&target===H&&d<155)continue
  }
  b.dir=ang(b,target)
  if(d>18){b.x+=cos(b.dir)*dt*b.stride;b.y+=sin(b.dir)*dt*b.stride}
 }
 G.bands=G.bands.filter(b=>b.n)
 for(let a of G.posts){
  let near=dist(H,a)<179
  let besieged=G.bands.some(b=>dist(a,b)<177&&b.goal===a.i)
  let guards=G.units.some(u=>u.hp>0&&!u.good&&u.post===a.i&&dist(u,a)<380)
  if(near&&!guards&&!besieged)a.meter=min(1,a.meter+dt*.66)
  if(besieged&&!near)a.meter=max(0,a.meter-dt*.057)
  if(a.meter>=1&&!a.ours){
   a.ours=true;sound('win');fx('ring',a.x,a.y,cyan,.67,203)
   msg(sites[a.i]+' 점령!   아군 포격 개시',cyan)
   if(!a.claimed){a.claimed=true;legacy.ore+=4;persist();G.hunt.checkpoint=true;G.charge=min(100,G.charge+18)}
   heal(H,H.max*.15,true)
  }
  if(!a.meter&&a.ours){a.ours=false;msg(sites[a.i]+' 함락!','#ff9797')}
  if(a.ours&&(a.cool-=dt)<=0){
   a.cool=2.9
   let v=nearest(a,G.units.filter(u=>!u.good&&u.hp>0&&(!u.boss||!ward(u))&&(u.home!==3||targetCamp()===3)&&dist(u,H)<500),1480)
   if(v){G.siege.push({x:v.x,y:v.y,t:.7,s:.7,r:108,side:true,ox:a.x,oy:a.y})}
  }
 }
 for(let [id,a] of camps.entries()){
  let fort=G.camps[id]
  if(!fort.awake||fort.won||dist(a,H)>500)continue
  if(batteriesDown(fort)>=2||G.siege.some(b=>b.returning&&b.fort===id))continue
  fort.fire=(fort.fire??1.9)-dt
  if(fort.fire<=0)launchBattery(id,allies)
 }
 for(let a of G.siege){
  a.t-=dt
  if(a.t>0)continue
  if(a.returning){returnHit(a);continue}
  fx('nova',a.x,a.y,a.side?cyan:'#ff613c',.39,a.r,{other:light});sound('hit')
  let group=a.side?G.units:[H,...allies]
  for(let u of group)if(a.side!==u.good&&dist(a,u)<a.r&&!(G.bastion&&!a.side&&blockShell(u)))hurt(u,a.side?70+G.level*5:(37+chapter*19)*(a.response==='guard'?.4:1),a,180)
 }
 const ending=G.siege.some(b=>b.response==='spread'&&b.t<=0)
 G.siege=G.siege.filter(a=>a.t>0)
 if(ending&&!G.siege.some(b=>b.response==='spread')){
  for(const u of G.units)if(u.evade)delete u.evade
 }
}
function marchTo(a){
 ignoreScout();delete G.hunt.returnTo
 G.hunt.tracking=false
 G.march={x:a.x,y:a.y};mode='play';clearInput();armed=true
}
function weaponWave(dir){
 let len=waveRange()
 fx('wave',H.x,H.y-22,cyan,.36,len,{dir,rank:legacy.ranks[0]})
 for(let o of G.units)if(!o.good&&o.hp>0&&dist(H,o)<len&&cos(ang(H,o)-dir)>.92)hurt(o,gearPower(0),H,105)
}
function ultimate(){
 if(mode!=='play'||G.charge<99.99)return
 G.charge=0;armed=true;H.inv=1.07
 fx('judgement',H.x,H.y,gold,1.12,427,{weapon:legacy.equip[0],rank:legacy.ranks[legacy.equip[0]]})
 if(G.sigil===6)G.cd[3]=max(0,G.cd[3]-sigilBonus(6))
 G.drop={x:H.x,y:H.y,t:.38}
 sound('magic')
}
function fallSword(){
 let a=G.drop;G.drop=null
 const strikeStart=effects.length
 // Living chiefs join the cast. Their gift disappears with them.
 let chiefs=marching().filter(u=>u.boss)
 for(let [j,u] of chiefs.entries()){
  let angle=TAU*j/chiefs.length
  fx('oath',a.x+cos(angle)*225,a.y+sin(angle)*181,cyan,.77,97,{k:u.k,crown:u.crown})
  u.cd=0;G.spellTime['a'+u.k]=0
 }
 for(let u of G.units)if(u.hp>0&&!u.good&&dist(a,u)<427){
  hurt(u,(103+G.level*13)*(u.boss?2.25:1)*(1+chiefs.length*.05+.10*bonds[19]),H,455)
  if(u.hp>0&&!u.boss)status(u,'기절',1.15)
 }
 G.shots=G.shots.filter(b=>b.good||dist(a,b)>427)
 if(G.nightId)nightRide(a)
 groupStrike(strikeStart)
 punch(1.4,H,a,gold);sound('hit')
}
function amendHit(u,from,d){
 if(u===H){
  if(worn(3)&&u.hp<u.max*.35&&!(H.rescue>G.time)){
   H.rescue=G.time+16;H.shield=gearPower(3);status(H,'수막',4)
  }
  if(worn(5)&&from.hp>0&&dist(u,from)<110)
   hurt(from,gearPower(5),{x:H.x,y:H.y,echo:true})
 }
 if(from===H&&worn(2)&&H.atk>0&&!(H.leech>G.time)){
  heal(H,gearPower(2));H.leech=G.time+.22
 }
 return d
}

// Survivors retain one identity in G.units. A transfer between camp and the
// field does not convert, heal, duplicate or retire the unit.
const FRONT=88,REAR=48,rankCache=new WeakMap()
function commandLimit(){
 const trip=G.travel
 const sites=trip?.frontier?.camps||G.camps
 const forts=trip?.complete||G.cycle>1?16:min(16,4*(trip?.far??chapter)+sites.filter(f=>f.won).length)
 const base=8+min(16,G.gates?.total||0)+2*min(32,G.level-1)+3*forts+min(16,G.stars||0)
 // Finish the already committed wave of a pre-limit save with its original party.
 return min(FRONT+REAR,max(base,G.tide?.count||0))
}
function marching(){return G.units.filter(u=>u.good&&!u.reserve&&u.hp>0)}
function debutId(){return G.welcome&&G.time-G.welcome.at<9?G.welcome.id:null}
function rankKey(u){return u.k+(u.alpha?256:0)+(u.boss?512:0)+1024*summonGrade(u)}
function sameLine(c,list,key){
 if(!c||c.key!==key||c.units.length!==list.length)return false
 for(let i=0;i<list.length;i++){
  if(c.units[i]!==list[i]||c.priority[i]!==rankKey(list[i]))return false
 }
 return true
}
function assignRanks(list,limit,batch){
 let n=min(limit,list.length)
 const front=[],rear=[],chosen=new Set(),byId=new Map()
 const leaders=Array.from({length:6},()=>[])
 const seen=new Uint8Array(256)
 for(const u of list){
  byId.set(u.id,u)
  leaders[summonGrade(u)].push(u)
 }
 const take=(u,rank)=>{
  if(!u||chosen.has(u.id)||chosen.size>=n)return
  rank.push(u);chosen.add(u.id);seen[u.k]=1
 }
 // Keep tidal lanes and any targets already under an ambush telegraph stable.
 if(G.tide){
  for(const u of list)if(G.tide.slots[u.id]!=null)take(u,front)
  n=min(n,front.length+REAR) // Fallen lane slots wait for the wave to pass.
 }else{
  const stand=[G.realm?.scout,G.realm?.nest?.sky,G.realm?.nest?.land,G.realm?.boon?.id,G.hunt.pursuit?.guide,G.standardId,G.echoId,G.escortId,...(G.retinue||[]),G.leadId,debutId()]
  for(const id of stand)take(byId.get(id),front)
  for(const w of G.gates?.saga?.wear||[])take(list.find(v=>v.sentinel===w+1),front)
  for(const id of G.flank?.ids||[])if(rear.length<REAR)take(byId.get(id),rear)
 }
 const vanguard=G.tide?front.length:min(FRONT,n-rear.length,max(front.length,n-min(REAR,Math.ceil(max(0,n-12)*.38))))
 // Reserve places for fresh recruits' first sortie without constantly
 // shuffling the vanguard as the player cuts through a crowd.
 for(let j=(G.joiners?.length||0)-1;j>=0;j--){
  take(byId.get(G.joiners[j]),rear.length<n-vanguard?rear:front)
 }
 if(!G.tide){
  const core=Math.ceil(vanguard*.68)
  for(let g=5;g>=0&&front.length<core;g--)for(const u of leaders[g]){
   if(front.length>=core)break
   take(u,front)
  }
 }
 // The last files rotate by species, giving untrained troops a way to
 // build honours. The rear is filled only from living, unselected soldiers.
 const start=batch*37%max(1,list.length)
 for(let pass=0;pass<2&&chosen.size<n;pass++){
  for(let j=0;j<list.length&&chosen.size<n;j++){
   const u=list[(start+j)%list.length]
   if(!pass&&seen[u.k])continue
   take(u,front.length<vanguard?front:rear)
  }
 }
 for(const u of list){
  if(!chosen.has(u.id)){
   u.reserve=true;u.rear=true;delete u.exitRun
  }else if(u.reserve){
   delete u.reserve
   u.x=H.x+(u.id%9-4)*24;u.y=H.y+154;u.vx=u.vy=0;bound(u)
  }
 }
 return [front,rear]
}
function ranks(list,dt=0){
 const limit=G.realm?Realm.line():commandLimit(),batch=floor(G.time/12)
 const key=[limit,batch,G.realm?.scout,G.gates?.saga?.wear.join(","),G.realm?.nest?.id,G.realm?.boon?.id,G.tide?.id,G.flank?.id,G.standardId,G.escortId,G.echoId,G.leadId,debutId(),G.hunt.pursuit?.guide,(G.retinue||[]).join(','),(G.joiners||[]).join(',')].join('/')
 let cached=rankCache.get(G)
 if(!sameLine(cached,list,key)){
  const [front,rear]=assignRanks(list,limit,batch)
  cached={units:list.slice(),priority:list.map(rankKey),key,front,rear}
  rankCache.set(G,cached)
 }
 const {front,rear}=cached
 for(const u of front)u.rear=false
 const columns=min(16,rear.length)
 for(let j=0;j<rear.length;j++){
  const u=rear[j],row=floor(j/columns),width=min(columns,rear.length-row*columns)
  u.rear=true
  if(u.exitRun)delete u.exitRun
  if(dt){
   const slot={x:H.x+(j%columns-(width-1)/2)*37,y:H.y+282+36*row}
   bound(slot)
   const gap=dist(u,slot)
   if(gap>980){u.x=slot.x;u.y=slot.y;Terrain.resolve(u)}
   else if(gap>2)Navigation.walk(u,slot,dt*(gap>165?615:442),1)
  }
 }
 return [front,rear]
}
function reassemble(){
 const list=friends()
 ranks(list);refreshBonds(list)
}
function volley(list,foes){
 if(!list.length||!foes.length||G.barrage>G.time)return
 G.barrage=G.time+2.65
 let n=min(15,Math.ceil(sqrt(list.length)))
 let amount=min(3,list.length/n)
 for(let i=0;i<n;i++){
  let u=list[((G.round||0)+i)%list.length],v=foes[(i*7)%foes.length]
  service(u);shoot(u,v,u.dmg*amount);G.shots.at(-1).rear=true
 }
 G.round=(G.round||0)+n
}

// Permanent, deterministic rewards. No rolls or timers on the device clock.
const mounts=[
 {name:'꽃갈기 포니',speed:.28,color:'#ffca80',perk:'들판 이동 +28%'},
 {name:'물비늘 수달',speed:.34,color:'#71f5e8',perk:'이동 +34% · 물길 감속 무시'},
 {name:'잿불 늑대',speed:.42,color:'#ff8f74',perk:'이동 +42% · 받는 피해 −10%'},
 {name:'별구름 비룡',speed:.58,color:'#d2a0ff',perk:'비행 +58% · 돌진 대기 −20%'}
]
function milestones(){
 const visited=Object.keys(legacy.stamps||{}).length
 return [
  ['첫 행군','처치',G.kills,6,0],['창병의 맹세','처치',G.kills,12,9],
  ['물길 탐험','명소',visited,2,1],['성벽 파괴자','거점 점령',legacy.conquests,2,10],
  ['달빛 사냥','희귀 영입',legacy.hunts||0,1,11],['불꽃의 안장','거점 점령',legacy.conquests,7,2],
  ['천공의 주인','지역 수호자',keysWon(),4,3]
 ]
}
function earned(id){return id<4?!!legacy.saddles?.[id]:!!legacy.ranks[id]}
function collectGifts(){
 const prizes=[]
 for(const [, ,have,need,id] of milestones()){
  if(earned(id)||have<need)continue
  if(id<4){
   legacy.saddles??={};legacy.saddles[id]=true
   if(id===0&&G.riding==null)G.riding=0
  }else{legacy.ranks[id]=1;legacy.ore+=15}
  prizes.push(id<4?mounts[id].name:gear[id][0])
 }
 if(!prizes.length)return
 G.delivery={at:G.time,name:prizes.join(' · ')}
 G.hunt.checkpoint=true;sound('level');persist()
}
function rideMount(id){
 if(!mounts[id]||!earned(id))return
 G.riding=G.riding===id?null:id
 Terrain.ensure();Terrain.resolve(H)
 sound('guard');save()
}

// A captured fighter leads the next sortie. This is an order to a living
// individual, not a permanent item. Switching leaders never resets the timer.
function sortieLeader(){
 const recruit=livingMember(debutId())
 return recruit||livingMember(G.standardId)||livingMember(G.echoId)||livingMember(G.leadId)||G.units.find(u=>u.good&&!u.reserve&&u.hp>0&&u.id>2)
}
function sortieRite(u){return !!u.regent||u.k>=128&&(u.alpha||u.raider)}
function sortieName(u){return u.crown?Lodge.lords[u.crown-1].skill:u.myth!=null?myths[u.myth].skill:sortieRite(u)?riteNames[riteFamily(u)]:techniques[u.k].name}
function receiveFighter(u){
 // The four newest recruits get one opening attack. Only IDs cross a save.
 G.joiners??=[]
 G.joiners.push(u.id)
 if(G.joiners.length>4)G.joiners.shift()
 if(G.sortieReady>G.time)G.sortieReady=max(G.time,G.sortieReady-1)
 const prior=livingMember(G.leadId)
 if(!prior||u.regent||u.raider||u.oathRank>=4||u.boss&&!prior.raider&&!prior.boss)G.leadId=u.id
 if(u.regent||u.alpha||u.raider){
  G.sortieReady=G.time
  G.hunt.checkpoint=true
 }
 if(u.regent||u.alpha||u.raider||u.id===G.leadId&&sortieLeader()===u){
  G.welcome={at:G.time,id:u.id,k:u.k,crown:u.crown}
  fx('oath',u.x,u.y-16,cyan,.77,90,{k:u.k,crown:u.crown})
 }
}
function ambusher(){
 return G.flank&&G.units.find(u=>u.id===G.flank.id&&u.hp>0&&!u.good)
}
function canDeploy(u){
 return u&&!u.reserve&&u.hp>0&&!active(u,'기절')&&!active(u,'수면')&&!active(u,'현혹')&&!active(u,'봉인')&&!active(u,'침묵')&&!(u.retreatUntil>G.time)
}
function newBlood(leader){
 return (G.joiners||[]).map(livingMember).filter(a=>a!==leader&&canDeploy(a))
}
function joinAttack(leader,foes){
 const squad=newBlood(leader),used=new Set([leader.id])
 let i=0
 for(const a of squad){
  const v=nearest(H,foes.filter(o=>o.hp>0&&(!o.alpha||o.hp>barrier(o))&&(!o.boss||o.hp>ceilHp(o))&&(!o.elder||!G.raid?.lock)),490)
  if(!v)break
  const lane=(i%2?1:-1)*(i<2?60:109)
  fx('joinAttack',H.x,H.y,cyan,.55,1,{k:a.k,dx:v.x-H.x,dy:v.y-H.y,lane})
  hurt(v,(28+3*G.level+a.dmg*2)*(1+.2*summonGrade(a)),{good:true,owner:a.id,x:H.x,y:H.y,k:a.k,echo:true},55)
  service(a);used.add(a.id);i++
 }
 G.joiners=(G.joiners||[]).filter(id=>!used.has(id))
 G.strikeBanner.helpers=i
}
function launchSortie(){
 const u=sortieLeader()
 if(!u||mode!=='play'||H.hp<=0||G.sortieReady>G.time)return
 if(!canDeploy(u)){
  msg(types[u.k]+' 행동 불가',gold);return
 }
 const foes=G.units.filter(v=>!v.good&&v.hp>0&&dist(H,v)<490&&(v.home!==3||targetCamp()===3)&&
  !(v.elder&&G.raid?.lock)&&(!v.boss||!ward(v)&&v.hp>ceilHp(v)&&![G.sky,G.tide,G.reef,G.eclipse,G.mirage,G.ore].some(q=>q?.id===v.id))&&(!v.alpha||v.hp>barrier(v)))
 const raid=ambusher()
 const pursuer=u.myth!=null&&!u.mythUses&&nearest(H,foes.filter(v=>v.pursuer===u.id),490)
 const target=raid&&foes.includes(raid)?raid:pursuer||nearest(H,foes,490)
 if(!target){msg('공격할 적에게 가까이 가세요',cyan,1.6);return}
 armed=true
 const rite=sortieRite(u),family=rite?riteFamily(u):-1
 const source={x:H.x,y:H.y,k:u.k,good:true,owner:u.id,echo:true,sortie:true}
 const power=(49+G.level*5.8)*(1+.18*summonGrade(u)+.12*tierOf(u.k))*(u.alpha?1.72:u.raider?1.29:u.boss?1.16:1)
 G.sortieReady=G.time+(u.crown?11:u.alpha?8:u.raider?12:15)
 G.strikeBanner={k:u.k,crown:u.crown,at:G.time,id:u.id,name:sortieName(u)}
 delete G.welcome
 G.hunt.checkpoint=true
 service(u);gainMastery(u,3)
 if(G.gates?.guild){Guild.invoke(3);if(G.gates.saga)Saga.trigger(4,[])}
 fx('beam',H.x,H.y-32,cyan,.37,5,{to:target})
 fx('oath',target.x,target.y-38,cyan,.85,118,{k:u.k,crown:u.crown})
 if(rite){
  // Aim even the hollow patterns so that the clicked enemy cannot stand
  // in the safe pocket. The primary impact is always part of the order.
  const zones=riteShape(family,H,target,2)
  if(!zones.some(z=>riteContains(z,target)))zones.push({x:target.x,y:target.y,r:54})
  if(u.myth!=null)mythGift(u,target,foes,power)
  releaseRite({rite:family,zones,x:target.x,y:target.y,col:cyan,good:true,d:power*1.67,sortie:true},u,foes)
 }else{
  const team=[H,...friends().filter(a=>!a.rear)]
  const skill=techniques[u.k]
  const group=[target,...foes.filter(a=>a!==target&&dist(a,target)<145).slice(0,6)]
  fx('nova',target.x,target.y,tint[skill.element],.48,145,{other:light})
  for(const a of group)hurt(a,power*(a===target?1.6:1),source,110)
  const survivor=group.find(a=>a.hp>0)
  if(survivor&&u.hp>0){
   affect(skill.base,u,survivor,foes,team,power*.38,true)
  }
  if(u.role===3||u.role===4)for(const a of team)if(dist(H,a)<216)heal(a,a.max*.16)
 }
 joinAttack(u,foes)
 if(typeof punch==='function')punch(1.1,H,target,cyan)
 sound('magic')
}

// A flanking enemy rides alongside the column until intercepted, killed or
// gone. Its target list is locked by ID, so a rotation never substitutes a
// new recruit, a named companion or an appointed standard bearer.
function protectedRank(u){
 return u.boss||u.alpha||u.raider||G.comrades[u.id]||u.id===G.standardId||u.id===G.leadId||u.id===G.escortId||u.id===G.echoId||u.oathRank>=3||u.arrived>G.time-3
}
function flankTargets(all,rear){
 const counts=new Uint16Array(256),ids=[]
 for(const u of all)counts[u.k]++
 const n=min(24,Math.ceil(rear.length*.5))
 const start=(G.incursions||0)*47
 for(let j=0;j<rear.length&&ids.length<n;j++){
  const u=rear[(j+start)%rear.length]
  if(counts[u.k]<=1||protectedRank(u))continue
  counts[u.k]--;ids.push(u.id)
 }
 return ids
}
function clearFlank(){
 const u=ambusher()
 if(u)G.units=G.units.filter(v=>v!==u)
 delete G.flank
}
function repelFlank(u){
 if(G.flank?.id!==u.id)return
 G.flankResult={at:G.time,k:u.k,saved:G.flank.ids.length}
 delete G.flank
 u.hp=min(u.hp,u.max*.24)
 u.cd=1.85;u.special=2;u.vx=u.vy=0
 status(u,'기절',1.65)
 fx('breakRite',u.x,u.y-25,cyan,.54,114)
 G.hunt.checkpoint=true
}
function strikeRear(u,all){
 const q=G.flank,targets=new Set(q.ids),counts=new Uint16Array(256)
 for(const a of all)if(a.hp>0)counts[a.k]++
 const prior=G.lost
 // A travelling volley lands in the rear. Screens, recall, shields and the
 // escort formation all reduce the actual hit; there is no casualty quota.
 const hit={id:u.id,x:u.x,y:u.y,echo:true,flank:true,fxCount:0,r:176,s:q.s}
 let j=0
 for(const a of all){
  if(!targets.has(a.id)||a.hp<=0||a.reserve||!a.rear||counts[a.k]<=1||protectedRank(a))continue
  const strength=1.3+((j++*17+u.id)%29)/20
  hurt(a,min(a.max*1.4,a.max*.52+56+chapter*12)*strength*(G.order===1?.46:1),hit)
  if(a.hp<=0)counts[a.k]--
 }
 const lost=G.lost-prior
 G.flankLost=(G.flankLost||0)+lost
 G.flankResult={at:G.time,k:u.k,lost}
 fx('rite',H.x,H.y+309,'#ff7a54',.56,1,{zones:riteShape(riteFamily(u),u,{x:H.x,y:H.y+309},2),rite:riteFamily(u),good:false})
 sound('hit')
 clearFlank()
 G.hunt.checkpoint=true
}
function flankTick(dt,all,rear){
 if(G.flank){
  const q=G.flank,u=ambusher()
  if(!u){delete G.flank;return}
  if(G.camps[3].won&&!G.raid||G.raid?.state==='claim'){clearFlank();return}
  if(G.sky||G.tide||G.eclipse||G.reef||G.mirage||G.ore||rareEnemy()||G.hunt.lead){
   clearFlank();G.nextFlank=G.time+10;return
  }
  if(dist(u,H)>564){
   G.flankResult={at:G.time,k:u.k,evaded:true}
   clearFlank();return
  }
  q.t-=dt
  u.flash=max(0,u.flash-dt)
  // Pursue normally, but never track a dash. Contact breaks the volley.
  if(H.dash<=0){
   const v={x:H.x+q.side*195,y:H.y+125},d=dist(u,v)
   if(d>1){Navigation.walk(u,v,dt*355);bound(u)}
  }
  if(q.t<=0){strikeRear(u,all);return true}
  return
 }
 if(G.march?.myth!=null||G.hunt.pursuit?.stage==='spring'||rear.length<8||G.nextFlank>G.time||G.raid?.state==='claim'||touring()&&!G.raid||
  G.sky||G.tide||G.eclipse||G.reef||G.mirage||G.ore||rareEnemy()||G.hunt.lead||G.hunt.tracking||G.prize&&G.time-G.prize.at<3.1||G.camps[3].won&&!G.raid)return
 if(!G.units.some(v=>!v.good&&v.hp>0&&!v.raider&&dist(v,H)<369))return
 const ids=flankTargets(all,rear)
 if(ids.length<3)return
 const n=G.incursions||0,side=H.x>boundX-245?-1:H.x<245-boundX?1:n%2?1:-1
 const f=rangeOrder[chapter*4+n%4]
 const u=spawn(128+f*8+1+n%7,H.x+side*195,H.y+125)
 bound(u);u.raider=true;u.vanguard=true;u.oathRank=2
 u.hp=u.max=395+G.level*45;u.t=2;u.face=-side
 G.incursions=n+1
 const s=n?3.6:5
 G.flank={id:u.id,k:u.k,side,s,t:s,ids}
 G.nextFlank=G.time+(G.raid?14:15)
 G.hunt.checkpoint=true
 sound('warn')
}
