// Simulation coordinates use a slightly foreshortened vertical axis in formation.
const ability=[
 ['검격','J',.31],['돌진','SPACE',1.7],['영혼 폭풍','K',6],['집결','L',11]
]
const perks=[
 ['예리한 칼날','검격 피해 +35% · 사거리 +12',0],
 ['유성 돌진','돌진 재사용 시간 -20% · 피해 +30%',1],
 ['소용돌이','폭풍 범위 +30 · 피해 +40%',2],
 ['생명의 종','집결 회복량 +12% · 대기 시간 -1초',3],
 ['영혼 갑옷','군단 전체 최대 체력 +25% · 즉시 회복',4],
 ['전쟁의 서약','동료 공격력 +30% · 이동 속도 +10%',5],
 ['흡혈의 인장','적 처치 시 기사 체력 3 회복',6],
 ['바람의 검','검격 속도 +18% · 이동 속도 +6%',7]
]
let arrivals=[],G,H,effects=[],mode='play',hitstop=0,shake=0,cam={x:0,y:0},moving=false,keys={},pad={x:0,y:0},aim=null,held=false,toast=null,uiTime=0,lossFlash=0,combat=0,armed=false
const clamp=(x,a,b)=>max(a,min(x,b)),dist=(a,b)=>sqrt((a.x-b.x)**2+(a.y-b.y)**2),ang=(a,b)=>atan2(b.y-a.y,b.x-a.x)
const saveKey='ml-violet-knights-v4'
// Cosmetic sampling, hunt rolls and combat cannot perturb one another.
const fxRoll=rng(0x41524c)
function roll(lane='combat'){
 if(!G.rolls){
  const base=floor(Math.random()*4294967296)
  G.rolls={combat:base,hunt:base^0x5cd142bd,blessing:base^0x47ad1929}
 }
 let r=G.rolls
 if(lane==='moon'&&r.moon==null)r.moon=r.hunt^0x21669f31
 r[lane]=(Math.imul(r[lane],1664525)+1013904223)>>>0
 return r[lane]/4294967296
}
// Large armies repeat dozens of field names per unit. Store each field layout once,
// without rounding positions, dropping status effects, or mutating the live army.
// Long expeditions keep thousands of living reserves. Keep key order
// across unit layouts. Pack numeric JSON runs in groups of 3 or 4 (one UTF-16 code
// unit in localStorage), leaving all object string values untouched.
const digits='0123456789.,-'
const triples=Array.from({length:2197},(_,n)=>digits[floor(n/169)]+digits[floor(n/13)%13]+digits[n%13])
const literals=['true','false','null']
const digitCode=new Int8Array(128).fill(-1)
for(let i=0;i<digits.length;i++)digitCode[digits.charCodeAt(i)]=i
function packLegion(rows){
 const raw=JSON.stringify(rows)
 let out='',at=0
 for(let i=0;i<raw.length;){
  const c=raw.charCodeAt(i)
  if(c===34){
   i++
   while(i<raw.length){const k=raw.charCodeAt(i++);if(k===34)break;if(k===92)i++}
   continue
  }
  const literal=c===116?0:c===102?1:c===110?2:-1
  if(literal>=0){
   out+=raw.slice(at,i)+String.fromCharCode(0x3c95+literal)
   i+=literals[literal].length;at=i;continue
  }
  const a=digitCode[c]
  if(!(a>=0)){i++;continue}
  const b=digitCode[raw.charCodeAt(i+1)],d=digitCode[raw.charCodeAt(i+2)]
  if(!(b>=0&&d>=0)){i++;continue}
  const e=digitCode[raw.charCodeAt(i+3)],t=169*a+13*b+d
  out+=raw.slice(at,i)+String.fromCharCode(e>=0?0x4000+13*t+e:0x3400+t)
  i+=e>=0?4:3;at=i
 }
 return out+raw.slice(at)
}
function unpackLegion(raw){
 return JSON.parse(raw.replace(/"(?:[^"\\]|\\.)*"|[\u3400-\u3c97\u4000-\uaf90]/g,m=>{
  if(m.length!==1)return m
  const n=m.charCodeAt(0)
  if(n<0x3c95)return triples[n-0x3400]
  if(n<0x4000)return literals[n-0x3c95]
  return triples[floor((n-0x4000)/13)]+digits[(n-0x4000)%13]
 }))
}
// A reserve can change rank or status even while off the field. Compare
// exact JSON (including nested effects) before reusing its packed row.
// The layout index is resolved anew, so reordering or death is safe.
const packedReserves=new WeakMap()
function encodeExpedition(game){
 if(game.units.length<420)return JSON.stringify(game)
 const compress=game.units.length>=1600,unitLayouts=[],indices=new Map()
 const units=game.units.map(u=>{
  let saved,raw
  if(compress&&u.reserve){
   raw=JSON.stringify(u)
   saved=packedReserves.get(u)
   if(saved?.raw!==raw)saved=null
  }
  if(!saved){
   const keys=Object.keys(u).filter(k=>u[k]!==undefined)
   if(keys.some(k=>k.includes(',')))return compress?packLegion(u):u
   const row=keys.map(k=>u[k])
   saved={raw,keys,name:keys.join(','),row:compress?packLegion(row).slice(0,-1):row}
   if(raw)packedReserves.set(u,saved)
  }
  const {keys,name,row}=saved
  if(!indices.has(name)){indices.set(name,unitLayouts.length);unitLayouts.push(keys)}
  const index=indices.get(name)
  if(compress)return row+(keys.length?',':'')+index+']'
  row.push(index)
  return row
 })
 // Preserve the original property order without repeating every long field
 // name when e.g. an effect was added before or after promotion.
 const fields=new Map()
 const layouts=unitLayouts.map(keys=>keys.map(key=>{
  if(!fields.has(key))fields.set(key,fields.size)
  return String.fromCharCode(0x100+fields.get(key))
 }).join(''))
 if(fields.size>0x3300)throw Error('Too many unit fields')
 return JSON.stringify({...game,units:compress?'['+units.join(',')+']':units,unitLayouts:layouts,unitFields:[...fields.keys()]})
}
function decodeExpedition(data){
 const g=JSON.parse(data)
 if(g?.unitLayouts){
  if(g.unitFields){
   g.unitLayouts=g.unitLayouts.map(row=>Array.from(row,s=>{
    const key=g.unitFields[s.charCodeAt(0)-0x100]
    if(typeof key!=='string')throw Error('Unknown unit property')
    return key
   }))
   delete g.unitFields
  }
  if(typeof g.units==='string')g.units=unpackLegion(g.units)
  g.units=g.units.map(row=>{
   if(!Array.isArray(row))return row
   const keys=g.unitLayouts[row.pop()]
   if(!Array.isArray(keys)||keys.length!==row.length)throw Error('Incomplete unit')
   return Object.fromEntries(keys.map((key,i)=>[key,row[i]]))
  })
  delete g.unitLayouts
 }
 return g
}
const backupKey=saveKey+'-backup'
let saveFailed=false,lastRaw=null,recovery=null,pendingWrites=null
function checkExpedition(g){
 const pos=u=>u&&Number.isFinite(u.x)&&Number.isFinite(u.y)
 const actor=u=>pos(u)&&Number.isFinite(u.hp)&&u.max>0&&Number.isFinite(u.max)
 const unit=u=>actor(u)&&Number.isInteger(u.k)&&!!techniques[u.k]&&Number.isInteger(u.id)
 const list=(a,n)=>Array.isArray(a)&&(n==null||a.length===n)
 const objects=a=>list(a)&&a.every(o=>o&&typeof o==='object'&&!Array.isArray(o))
 const numbers=(a,n)=>list(a,n)&&a.every(Number.isFinite)
 if(!actor(g?.H)||(g.H.hp<=0&&g.fallen!==true)||!Number.isInteger(g.region)||g.region<0||g.region>3||
    ![g.level,g.xp,g.time,g.id,g.kills,g.lost].every(Number.isFinite)||
    !objects(g.camps)||g.camps.length!==4||!g.camps.every(o=>typeof o.won==='boolean')||!list(g.units)||!g.units.every(unit)||
    !list(g.pending)||!g.pending.every(p=>unit(p?.u)&&Number.isFinite(p.t))||
    !Number.isInteger(g.cycle)||g.cycle<1||!g.history||typeof g.history!=='object'||
    (g.choices!=null&&(!list(g.choices)||!g.choices.length||!g.choices.every(i=>Number.isInteger(i)&&perks[i])))||
    !objects(g.shots)||!objects(g.blasts)||!numbers(g.perks,8)||!numbers(g.cd,4)||!numbers(g.cool,4)||
    (g.front===g.region&&(!objects(g.posts)||!objects(g.bands)||!objects(g.siege)))||
    (g.hunt?.zone===g.region&&(!objects(g.fields)||!objects(g.mines)))||
    (g.trophies!=null&&!objects(g.trophies))||(g.travel&&(!g.travel.seen||typeof g.travel.seen!=='object')))
  throw Error('Invalid expedition data')
 if(g.trainingCurve!=null&&g.trainingCurve!==1||g.trainingCurve===1&&!g.mastery||
    g.mastery&&Object.entries(g.mastery).some(([k,n])=>!techniques[k]||!Number.isInteger(n)||n<0||n>(g.trainingCurve?finalEvolution:10)))
  throw Error('Invalid species training')
 if(g.talents!=null&&(!numbers(g.talents,4)||g.talents.some(n=>!Number.isInteger(n)||n<0||n>20)||g.talents.reduce((a,b)=>a+b,0)>g.level-1))throw Error('Invalid invested points')
 if(g.gates){
  const a=g.gates
  if(a.saga!=null&&!Saga.valid(a.saga))throw Error('Invalid sky records')
  if(a.guild!=null&&!Guild.valid(a.guild))throw Error('Invalid guild journal')
  if(a.route===2&&((a.field!=null&&(!Number.isInteger(a.field)||a.field<0||a.field>136))||
     (a.frontier!=null&&(!Number.isInteger(a.frontier)||a.frontier<0||a.frontier>8))||
     (a.last!=null&&(!Number.isInteger(a.last)||a.last<0||a.last>=32))))throw Error('Invalid formation')
  if(!a.log||!a.slots||!Number.isInteger(a.total)||a.total!==Object.values(a.log).filter(r=>r.wins>0).length||
     !Object.entries(a.log).every(([n,r])=>Number.isInteger(+n)&&n>=0&&n<32&&Number.isInteger(r.kills)&&r.kills>=0&&Number.isInteger(r.wins)&&r.wins>=0&&Number.isFinite(r.until)&&(r.seen==null||Number.isInteger(r.seen)&&r.seen>=0&&r.seen<65536)&&(r.stage==null||[0,1,2].includes(r.stage))&&(!r.cool||numbers(r.cool,2)))||
     !Object.values(a.slots).every(Number.isFinite))throw Error('Invalid portal progress')
 }
 if(g.realm){
  const r=g.realm
  if(r.trip!=null&&(!Number.isInteger(r.trip)||r.trip<0||r.trip>7||!g.gates?.saga?.zones[r.w]||
    r.duelist!=null&&!g.units.some(u=>u.id===r.duelist&&!u.good&&u.hp>0&&u.sentinel===r.w+1&&u.folio===r.trip)))throw Error('Invalid story hunt')
  if(!g.gates||!Number.isInteger(r.w)||r.w<0||r.w>7||!pos(r.home)||!list(r.home.foes)||!r.home.foes.every(v=>unit(v)&&!v.good)||
   !Number.isInteger(r.site)||floor(r.site/4)!==r.w||g.units.some(v=>!v.good&&(!Number.isInteger(v.habitatId)||floor(v.habitatId/4)!==r.w||!v.slot)))throw Error('Invalid world')
 }
 if(g.gates?.dens){
  for(const [id,v] of Object.entries(g.gates.dens)){
   if(!Number.isInteger(+id)||+id<0||+id>=8||!Number.isInteger(v?.won)||v.won<0||
    !Number.isFinite(v.until)||!numbers(v.crew,2)||v.best!=null&&![1,2,3].includes(v.best))throw Error('Invalid lodge')
  }
 }
 const nest=g.realm?.nest
 if(nest&&(!g.gates.dens?.[g.realm.w]||g.realm.site!==4*g.realm.w||![1,2,3].includes(nest.rank)||
   !numbers([nest.id,nest.sky,nest.land,nest.next,nest.at,nest.cycle,nest.breaks,nest.fall])||nest.mark&&!pos(nest.mark)||
   !nest.done&&!g.units.some(u=>u.crown===g.realm.w+1&&!u.good&&u.id===nest.id)))throw Error('Invalid den')
 const q=g.hunt?.pursuit
 if(q&&(!Number.isInteger(q.n)||q.n<0||q.n>=16||floor(q.n/4)!==g.region||
    !['scout','sign','trail','spring','battle','escaped'].includes(q.stage)||
    q.stage==='spring'&&!Number.isFinite(q.at)||
    q.stage==='battle'&&!g.units.some(u=>u.id===q.foe&&u.id===g.hunt.id&&u.myth===q.n&&!u.good&&u.hp>0)))throw Error('Invalid pursuit')
 if(g.flank&&(!Number.isInteger(g.flank.id)||!numbers(g.flank.ids)||!Number.isFinite(g.flank.t)||!(g.flank.s>0)||
   ![-1,1].includes(g.flank.side)||!g.units.some(u=>!u.good&&u.raider&&u.k===g.flank.k&&u.id===g.flank.id)))throw Error('Invalid flank')
 if(g.retinue!=null&&(!numbers(g.retinue)||g.retinue.length>3))throw Error('Invalid retinue')
 if(g.joiners!=null&&(!numbers(g.joiners)||g.joiners.length>4))throw Error('Invalid recruits')
 if(g.raid||g.trialReport){
  const q=g.raid||g.trialReport
  if(!Number.isInteger(q.k)||q.k<0||q.k>24||![1,2,3].includes(q.rank)||!g.travel?.peace||
    g.raid&&(!pos(q)||!['battle','seal','claim'].includes(q.state)||!Number.isFinite(q.shot)||
    q.remaining!==g.units.filter(v=>v.trial&&v.hp>0).length||
    (q.guards||0)!==g.units.filter(v=>v.keeper&&v.hp>0).length||
    q.beacon&&(!pos(q.beacon)||!Number.isFinite(q.progress))||
    !q.beacon&&(q.state==='seal'||q.lock&&!q.guards)))
   throw Error('Invalid trial')
 }
 return g
}
function protectSave(reason,raw,backup){
 recovery={reason,raw,backup}
 mode='recovery';armed=false;clearInput()
}
function archiveDamaged(raw){
 if(raw==null)return
 let key=saveKey+'-damaged',n=0
 while(true){
  const old=localStorage.getItem(key)
  if(old===raw)return
  if(old==null){localStorage.setItem(key,raw);return}
  key=saveKey+'-damaged-'+(++n)
 }
}
function newAfterArchive(){
 if(recovery?.reason!=='damaged')return
 try{
  const {raw,backup}=recovery
  if(localStorage.getItem(saveKey)!==raw||localStorage.getItem(backupKey)!==backup)return protectSave('changed')
  archiveDamaged(raw);archiveDamaged(backup)
  init();save()
 }catch{if(recovery)recovery.full=true;else protectSave('unavailable')}
}
function save(){
 if(recovery||!G)return
 if(pendingWrites){pendingWrites.add(save);return}
 try{
  // A suspended tab must not overwrite a newer checkpoint or undo a defeat.
  if((localStorage.getItem(saveKey)??null)!==lastRaw)return protectSave('changed')
  if(H.hp<=0&&!G.fallen)return
  {
   const raw=encodeExpedition(G)
   if(raw===lastRaw)return
   // Mirror the SAME checkpoint. Rolling back one save could resurrect a fallen ally.
   // Evict the mirror first on quota pressure, never the primary.
   try{localStorage.setItem(saveKey,raw)}
   catch(e){
    if(e.name!=='QuotaExceededError'||localStorage.getItem(backupKey)!==lastRaw)throw e
    localStorage.removeItem(backupKey)
    localStorage.setItem(saveKey,raw)
   }
   lastRaw=raw
   try{localStorage.setItem(backupKey,raw)}
   catch{localStorage.removeItem(backupKey);throw Error('Backup unavailable')}
  }
  saveFailed=false
 }catch{
  if(!saveFailed)msg('저장 공간 부족 또는 접근 실패  ·  저장을 확인하세요','#ff9d9d',6)
  saveFailed=true
 }
}
function init(restore=false,cycle=1){
 recovery=null
 let backup
 try{lastRaw=localStorage.getItem(saveKey)??null}
 catch{return protectSave('unavailable')}
 // Only a missing primary starts a fresh journey.
 if(!restore||lastRaw===null)return startExpedition(null,cycle)
 try{return startExpedition(checkExpedition(decodeExpedition(lastRaw)),cycle)}
 catch{
  try{backup=localStorage.getItem(backupKey)}
  catch{return protectSave('unavailable')}
  try{startExpedition(checkExpedition(decodeExpedition(backup)),cycle)}
  catch{return protectSave('damaged',lastRaw,backup)}
  try{
   if(localStorage.getItem(saveKey)!==lastRaw)return protectSave('changed')
   archiveDamaged(lastRaw)
   localStorage.setItem(saveKey,backup);lastRaw=backup
  }catch{return protectSave('unavailable')}
  msg('백업에서 원정을 복구했습니다','#96ffdc',6)
 }
}
function startExpedition(snapshot,cycle){
 if(typeof Realm!=='undefined')Realm.order=null
 G=snapshot
 arrivals=[];effects=[];shake=hitstop=0;toast=null;combat=0;lossFlash=0;clearInput();armed=false
 if(!G){
  H={id:0,x:0,y:0,hp:155,max:155,good:true,face:1,walk:0,dash:0,inv:0,combo:0,chain:0,atk:0,flash:0,t:0}
  G={H,cycle,auto:false,id:0,units:[],shots:[],pending:[],blasts:[],camps:camps.map(()=>({won:false,awake:false,phase:0})),level:1,xp:0,kills:0,lost:0,time:0,perks:Array(8).fill(0),cd:[0,0,0,0],cool:[1,1,1,1],recall:0,choices:null,guide:true}
  G.region=0;G.history={};configure(0)
  spawn(1,-88,41,-1,true);spawn(10,-132,-27,-1,true)
  settle()
 }else {
  H=G.H;configure(G.region)
  // Older expeditions used the smaller campaign map. Preserve local formations.
  if(G.front==null){
   H.x*=2.25;H.y*=2.25
   for(let u of [...G.units,...G.pending.map(a=>a.u)]){
    const a=u.good?H:u.home>=0?camps[u.home]:u
    const scale=a===H?0:a===u?1.25:1-1/2.25
    const dx=a===H?H.x*5/9:a.x*scale,dy=a===H?H.y*5/9:a.y*scale
    u.x+=dx;u.y+=dy
    if(u!==H){u.ox+=dx;u.oy+=dy}
   }
   G.shots=[];G.blasts=[]
  }
 }
 loadMagic();initWar();initTravel();initComrades();if(G.gates)Realm.init();reassemble()
 cam.x=H.x;cam.y=H.y;cam.zoom=1
 if(G.fallen){mode='defeat';return}
 if(G.trialReport){mode='report';return}
 if(G.riding!=null&&(!mounts[G.riding]||!earned(G.riding)))delete G.riding
 mode=G.choices?'level':'play'
 if(!touring()&&G.camps[3].won&&!G.pending.length){
  G.peak=max(G.peak,friends().length)
  mode=chapter===3?'victory':'pass'
 }
}
function restartExpedition(){
 if(!['confirm','nextCycle','defeat'].includes(mode))return
 if(mode==='defeat'){returnToCamp();return}
 if(mode!=='nextCycle'&&!G.travel.complete)return
 // The next campaign changes the battlefield. Individual survivors, IDs,
 // veteran records, skills and weapons stay in the same save.
 delete G.realm
 G.cycle++;G.units=friends();G.region=0
 G.travel={seen:{...G.travel.seen},far:0}
 G.camps=camps.map(()=>({won:false,awake:false,phase:0}))
 for(const key of ['front','hunt','raid','pact','loot','prize','legendEnd','swoop','riders','footpath','bastion','waveGuard'])delete G[key]
 G.shots=[];G.blasts=[];G.mines=[];G.cd.fill(0)
 settle();initWar();resetParty({x:0,y:0});save()
}
function resetParty(point){
 clearInput();armed=false;effects=[];shake=hitstop=combat=0
 G.march=null;G.hunt.tracking=false;G.recall=1
 Object.assign(H,{x:point.x,y:point.y,hp:H.max,inv:3,atk:0,dash:0,chain:0,combo:0})
 delete H.strike;cleanMagic(H)
 const group=friends()
 group.forEach((u,i)=>{
  const d=min(212,56+sqrt(i)*15),a=i*2.4
  Object.assign(u,{x:H.x+d*cos(a),y:H.y+d*sin(a)*.72,vx:0,vy:0,atk:0,cd:.35,hp:u.max})
  delete u.exitRun;delete u.evade;cleanMagic(u)
 })
 reassemble();cam.x=H.x;cam.y=H.y;mode='play'
}
function returnToCamp(){
 if(!G.fallen)return
 delete G.fallen
 clearFlank()
 if(G.raid)clearTrial()
 if(G.realm?.nest){delete G.realm.nest;G.units=friends();G.realm.next=0;Terrain.ensure()}
 for(const k of ['sky','reef','ore','mirage','eclipse','tide','drop','swoop','riders','waveGuard','bastion','footpath'])delete G[k]
 G.units=G.units.filter(u=>u.hp>0)
 G.shots=[];G.blasts=[];G.siege=[];G.mines=[];G.cd.fill(0)
 const safe=camps.filter((a,i)=>G.camps[i].won)
 const camp=G.realm?Realm.current().gate:nearestCamp(safe)
 resetParty(camp)
 if(!touring()&&G.camps[3].won&&!G.pending.length)mode=chapter===3?'victory':'pass'
 msg((camp.name||'첫 야영지')+' 복귀  ·  생존자 회복',cyan,4);save()
}
function nearestCamp(safe){
 return safe.sort((a,b)=>dist(a,H)-dist(b,H))[0]||{x:0,y:0}
}
function spawn(k,x,y,home=-1,good=false,boss=false){
 let [hp,dmg,range,speed,rate]=stats[k],difficulty=1+max(0,home)*.42+(G.cycle-1)*.28+chapter*.47
 if(boss){hp=[1160,1875,2590,3520][home]* (1+(G.cycle-1)*.36+chapter*1.68)*(1+.13*home+chapter*.21);dmg=15+home*3;range=78;speed=103;rate=1.34}
 else hp*=difficulty*(home>=0?1.32+.16*home+chapter*.44:1)
 let u={id:++G.id,k,role:atlas[k].role,hits:0,age:0,x,y,ox:x,oy:y,home,good,boss,hp,max:hp,dmg:dmg*(boss?1+.18*home+chapter*.53:1+.26*max(home,0)+chapter*.34)*(1+.18*(G.cycle-1)),range,speed,rate,cd:.4,special:2.1,flash:0,atk:0,walk:0,face:x>0?-1:1,vx:0,vy:0,t:0,moving:false}
 if(good){convert(u);record(k);G.history[k]=(G.history[k]||0)+1}
 G.units.push(u);return u
}
function convert(u){
 if(u.guard||u.captain)u.vanguard=true
 cleanMagic(u);delete u.plume;delete u.fletcher;delete u.prep;u.band=u.post=null;u.hits=0;u.age=0;u.shell=false;u.slow=0;u.good=true;u.home=-1;u.max=round((u.boss?188+chapter*42:stats[u.k][0]*(1.08+chapter*.2))*(1+.25*G.perks[4]))
 u.hp=u.max;u.dmg=(u.boss?18:stats[u.k][1]*.69)*(1+chapter*.17);u.cd=.65;u.special=2;u.flash=u.atk=0;u.volley=0;u.guard=false;u.t=0;u.life=0;u.vx=u.vy=0
 if(u.k>=128)wildAlly(u)
 if(u.habitatId!=null)Realm.recruit(u)
}
function friends(){return G.units.filter(u=>u.good&&u.hp>0)}
function tier(){return max(G.legacyTier||0,G.level>=16?3:G.level>=9?2:G.level>=3?1:0)}
function need(lv=G.level){return 4+floor(2.55*lv+.78*(lv-1)**2)}
function huntXP(u){
 // Regular recruits are still valuable, but challenging a rare or a chief
 // should beat rushing through another pack of low-level targets.
 if(u.crown)return 24
 if(u.alpha||u.boss||u.elder)return min(12,2*G.level)
 if(u.officer||u.denKind)return 5
 // Fodder in earlier habitats pays crafting materials even after outlevelling it.
 if(u.habitatId!=null&&G.level>Realm.sites[u.habitatId].lv+3)return u.elite?1:((G.kills%4===0)?1:0)
 if(u.elite||u.raider)return 2
 return 1
}
function targetCamp(){
 let id=-1,d=1e9
 for(let i=0;i<3;i++)if(!G.camps[i].won&&dist(H,camps[i])<d){id=i;d=dist(H,camps[i])}
 return id<0?3:id
}
function msg(s,col=light,time=2.2){toast={s,col,t:time}}
function quietMotion(){return typeof quiet!=='undefined'&&quiet}
function fx(kind,x,y,co,s=.35,r=30,extra={}){effects.push({kind,x,y,co,s,t:s,r,...extra})}
function pop(u,s,col,size=20,loss=0){fx('text',u.x,u.y-(u===H?89:u.boss?108:61),col,.72,size,{s1:s,dx:fxRoll()*30-15,loss})}
// A mass hit should never hide the protagonist. Count actual health removed, not overkill.
// Keep chiefs, rare opponents, allied damage and player injury as independent readouts.
function groupStrike(start){
 let count=0,total=0
 for(let i=start;i<effects.length;i++){
  let f=effects[i]
  if(f.loss){count++;total+=f.loss}
 }
 if(count<5)return
 let write=start
 for(let i=start;i<effects.length;i++){
  let f=effects[i]
  if(f.loss)continue
  if(f.kind==='impact'&&f.mob)f.small=true
  effects[write++]=f
 }
 effects.length=write
 let badge=effects.find(f=>f.kind==='total')
 if(!badge)fx('total',H.x,H.y-194,gold,.52,0,{count,total})
 else{badge.x=H.x;badge.y=H.y-194;badge.t=badge.s;badge.count+=count;badge.total+=total}
}
function burst(x,y,col,n=9,s=1){
 if(effects.length>145)return
 for(let i=0;i<n;i++){let a=TAU*i/n+fxRoll()*.33;fx('dust',x,y,col,.28+fxRoll()*.36,4+fxRoll()*5,{vx:cos(a)*(35+fxRoll()*70)*s,vy:sin(a)*70*s})}
}
function heal(u,v,show=false){
 if(u.hp<=0||(u.boss||u.elder||u.regent)&&!u.good||active(u,'봉인'))return
 if(u.good&&u.role===4)v*=1+.2*bonds[27]
 if(active(u,'축복'))v*=1.67
 let h=min(u.max-u.hp,v*(u.wounded>0?.41:1)*(u!==H&&u.k>>3===9?1.5:1)*(u.good?1+bonds[9]*.12:1));u.hp+=h
 if(h>.5&&show&&(u===H||!u.rear&&effects.length<165)){fx('plus',u.x,u.y-32,'#6effae',.68,11);if(u===H)pop(u,'+'+round(h),'#68ff98')}
}
function ceilHp(u){return Math.ceil(u.max*([.67,.33,0][G.camps[u.home].phase]))}
// A volley can check the same ward dozens of times in one simulation
// step. Reinforcements always append, deaths take effect before removal.
// Cache membership only during that step and check HP on every strike.
let wardFrame=null
function ward(u){
 const frame=wardFrame
 let list=G.units
 if(frame){
  if(frame.units!==list||frame.length!==list.length){
   frame.units=list;frame.length=list.length
   frame.guards=list.filter(v=>v.guard)
  }
  list=frame.guards
 }
 let n=0
 for(const v of list)if(v.guard&&v.home===u.home&&v.hp>0)n++
 return n
}
// Each level after the first grants an independent point. Compute the
// balance from the level, so a transfer or a restore cannot award it twice.
function sparePoints(){return max(0,G.level-1-(G.talents||[]).reduce((a,b)=>a+b,0))}
function invest(i){
 if(!Number.isInteger(i)||i<0||i>3||!sparePoints())return false
 G.talents??=[0,0,0,0]
 if(G.talents[i]>=20)return false
 G.talents[i]++;sound('level');save();return true
}
function hurt(u,d,from,force=0,dash=false){
 if(u.hp<=0||u===H&&H.inv>0)return
 if(!u.good&&u.home===3&&targetCamp()!==3)return
 if(G.talents){
  const [blade,guard,command,armor]=G.talents
  if(!u.good&&from.good){
   const hero=from===H||from.owner===0
   d*=hero?1+.035*blade:1+.03*command
   if(hero&&blade>=8&&H.combo===2&&H.atk>0)d*=1.14
   if(!hero&&command>=8&&from.sortie)d*=1.25
  }else if(u.good&&!from.good){
   if(u===H)d*=(1-.019*guard)*(guard>=8&&H.hp<H.max*.4?.81:1)
   else d*=(1-.018*armor)*(armor>=8&&dist(u,H)<185?.86:1)
  }
 }
 if(G.gates?.guild){
  const sky=G.gates.saga
  if(sky?.crest!=null&&!!u.good!==!!from.good&&Saga.crestHit(sky.crest,u,from,dash))d*=u.good?1-sky.rate:1+sky.rate
  if(from.good&&!u.good){
   if(u.skyLaw!=null)d*=Saga.ward(u,from===H||from.owner===0,dash)
   const hero=from===H||from.owner===0
   d*=(1+.01*Guild.boost(hero?0:2))*(u.starlit>G.time?1.18:1)*(1+Guild.sealBoost(hero?0:1))
   if(u.campStyle===2){
    if(dash&&from===H){u.breached=G.time+4;pop(u,'갑주 파쇄',gold,22)}
    d*=u.breached>G.time?1.4:.56
   }
  }else if(u.good&&!from.good)d*=(1-.01*Guild.boost(1))*(1-Guild.sealBoost(u===H?3:2))
 }
 if(G.realm){
  const boon=G.realm.boon?.i
  if(from.good&&!u.good){
   d*=1+.01*Realm.found()
   if(from===H||from.owner===0){if(boon===0)d*=1.18}
   else if(boon===1)d*=1.15
  }else if(boon===2&&u.good&&u!==H&&!from.good)d*=.84
  if(!from.good&&u.good&&u!==H)d*=(1.84+.042*G.realm.w)*(1+min(.37,G.realm.w*.12))*(.56+.44*min(1,Realm.line()/min(40,commandLimit())))
 }
 if(u.regent&&!u.good){
  force=0
  if(from===H&&dash)disruptRite(u)
  if(from!==H)d*=.58
  if(u.crown)d*=u.fracture>G.time?1.36:.68
 }
 if(u.raider&&!u.good&&G.flank?.id===u.id){
  if(dash&&from===H||from.sortie&&livingMember(from.owner)?.alpha)repelFlank(u)
  else if(from!==H&&!from.sortie&&u.hp<=Math.ceil(u.max*.35))return
  else d*=from.sortie?1:from===H?.54:.055
  force=0
 }
 if(dash&&from===H&&u.boss&&!u.good&&u.k===0)breakBloom(u)
 if(u.boss&&!u.good&&(G.mirage?.id===u.id||G.ore?.id===u.id||G.eclipse?.id===u.id||G.tide?.id===u.id||G.reef?.id===u.id||G.sky?.id===u.id||ward(u)||u.hp<=ceilHp(u)))return
 if(u.alpha&&!u.good){
  if(dash&&from===H&&dashBreak(u)&&legacy.job===1){
   G.echoTime=0;echoSkill([u])
   if(u.hp<=0)return
  }
  if(from===H&&legacy.job===1)d*=1.1+careerRank()*.04
  if(u.hp<=barrier(u))return
  if(from!==H)d*=u.open>G.time?.31:.058
  else if(!(u.open>G.time))d*=.72
  force=0
 }
 if(from.good&&u.elder&&G.raid){
  if(G.raid.lock)return
  d*=from===H?1:.36;force=0
 }
 if(from.good&&from!==H){
  // Only legion attacks. The knight's direct damage and seal breaks stay unchanged.
  if(!u.good&&from.k!=null)d*=G.order===0?1.15:G.order===2?.85:1
  if(from.projectile)d*=1+.06*bonds[21]
  else d*=1+.05*bonds[24]
  if(from.role===1)d*=1+.12*bonds[22]
  if(from.role===5)d*=1+.1*bonds[29]
 }
 if(from.good&&from!==H&&(u.elder||u.boss)&&G.sigil===2)d*=1+sigilBonus(2)/100
 if(u.good&&u!==H&&G.sigil===3&&from.r&&from.s)d*=1-sigilBonus(3)/100
 if(from.good&&G.stars)d*=1+.008*G.stars
 if(from.good)force*=1+.1*bonds[30]
 d=shieldHit(u,amendHit(u,from,d),from);if(d<=0)return
 if(u.good){combat=4;if(u!==H)u.wounded=3}
 if(u.cover)d*=.86
 if(G.reefId&&u.good&&!from.dot&&(u===H||u.k>>3!==5||u.shell)&&takeWave(u))d*=.2
 if(u!==H){
  const f=u.k>>3
  if(f===2)d*=.82
  if(f===4&&(canal(u.x,u.y)||lakeAt(u.x,u.y,90)))d*=.5
  if(f===5&&!u.shell){crackWave(u);d*=.2}
  if(f===6&&!from.projectile&&dist(from,u)<120){
   d*=.75
   if(!(u.updraft>G.time)){
    u.updraft=G.time+.48
    fx('lift',u.x,u.y,cyan,.46,u.boss?68:36)
   }
  }
  if(f===12&&(from.projectile||dist(from,u)>130))d*=.7
  if(f===15)force=0
 }
 if(!u.good&&u.boss)d*=1+.1*bonds[11]
 if(u===H){if(G.riding===2)d*=.9;H.inv=.38;shake=max(shake,5);sound('pain');if(G.guide)G.guide=false}
 if(u.good&&G.recall>0)d*=.28
 if(u===H&&G.order===1&&G.units.some(a=>a.good&&!a.rear&&a.hp>0&&dist(a,H)<225))d*=.85
 if(u.good&&u!==H)d*=(G.order===1&&dist(u,H)<225?.76:1)*(G.banner===(u.k>>3)?.75:1)*(.86-.06*u.t)*(1-bonds[2]*.05)
 if(!u.good&&u.boss){
  if(from!==H)d*=.36
  d*=1-fortArmor(u.home)
  // Regional scaling can leave a fractional hit point. Cap only after rounding
  // the strike, so an overkill lands exactly on the guard threshold or zero.
  d=min(max(1,round(d)),u.hp-ceilHp(u))
  if(d<=0)return
 }else d=max(1,round(d))
 if(u.alpha&&!u.good)d=min(d,max(0,u.hp-barrier(u)))
 // The raider shields its last segment from incidental troop attacks.
 // A knight hit, manual sortie, or a dash can still break through.
 if(u.raider&&G.flank?.id===u.id&&from!==H&&!from.sortie)d=min(d,max(0,u.hp-Math.ceil(u.max*.35)))
 const loss=from===H&&!u.good&&!u.boss&&!u.alpha?min(d,u.hp):0
 if(u.elder&&G.raid)d=min(d,max(0,u.hp-u.max*(2-G.raid.stage)/3))
 u.hp-=d;u.flash=.12
 if(!u.good)recordBlow(from,u,d)
 if(from.good&&from!==H&&!u.good&&from.k!=null&&typeof mixer!=='undefined'&&mixer&&dist(H,u)<315)sound('unit')
 if(G.skyId&&!u.good)hawkTag(u,from)
 if(from===H&&typeof impactStrike==='function')impactStrike(u,d)
 if(from.k!==undefined&&from.k>>3===3&&!from.projectile&&from.hp>0)heal(from,d*.25)
 if(from===H||u===H||u.boss&&fxRoll()<.25)pop(u,max(1,round(d)),u===H?'#ff9696':from===H&&H.combo===2?'#ffcd51':from===H?'#fff8c6':'#c6fff8',from===H?(H.combo===2?32:25):19,loss)
 if(force&&u!==H){let a=ang(from,u);u.vx+=cos(a)*force*(u.boss?.13:1);u.vy+=sin(a)*force*(u.boss?.13:1)}
 if(u.hp>0){if(u.good&&G.escortId===u.id)coverComrade(u);return}
 if(u===H){finish(false);return}
 if(u.good){
  if(G.gates?.partner===u.id)delete G.gates.partner
  if(G.realm)Realm.fallen(u)
  if(u.id===G.leadId)delete G.leadId
  if(u.regent||G.realm||u.myth!=null||u.id===G.hunt.pursuit?.guide)G.hunt.checkpoint=true
  if(G.retinue?.includes(u.id))G.retinue=G.retinue.filter(id=>id!==u.id)
  if(G.waveGuard)delete G.waveGuard.targets[u.id]
  loseComrade(u,from)
  if(u.id===G.echoId)G.echoId=null
  if(u.id===G.moonId)delete G.moonId
  if(u.id===G.skyId){delete G.skyId;delete G.swoop;delete G.hawkReady}
  if(u.id===G.reefId){delete G.reefId;delete G.waveGuard}
  if(u.id===G.lotusId){delete G.lotusId;delete G.footpath}
  if(u.id===G.nightId){delete G.nightId;delete G.riders}
  if(u.id===G.stoneId){delete G.stoneId;delete G.bastion}
  G.lost++;lossFlash=.63;
  if(from.flank&&from.fxCount++>=5)return
  if(!from.flank&&!G.units.some(v=>v!==u&&v.good&&v.hp>0&&v.k===u.k)){report(u.k,false);G.newEvo=G.newEvo.filter(k=>k!==u.k)}
  burst(u.x,u.y-26,'#e3bffa',12);fx('lost',u.x,u.y-26,'#f4c8ff',1.08,21)
  if(!from.flank||from.fxCount===1)sound('loss')
  return
 }
 if(u.habitatId!=null)Realm.kill(u)
 if(u.raider)repelFlank(u)
 if(u.alpha)endHunt(u,true)
 G.charge=min(100,G.charge+(worn(6)?gearPower(6):3.85)*(1+.06*bonds[26]));G.kills++;G.xp+=huntXP(u);G.guide=false
 if(u.trial)trialKill(u)
 if(G.kills===6||G.kills===12)collectGifts()
 heal(H,G.perks[6]*3+bonds[3])
 if(u.boss){
  if(G.march?.fort===u.home)G.march=null
  if(u.k===16){G.hunt.cool=max(G.hunt.cool,G.time+4);delete G.oreResult}
  if(u.k===8){G.hunt.cool=max(G.hunt.cool,G.time+4);delete G.moonResult}
  if(u.k===0){
   G.blasts=G.blasts.filter(b=>!b.cap||b.id!==u.id)
   G.hunt.cool=max(G.hunt.cool,G.time+4)
  }
  recordFort();G.camps[u.home].won=true;loot(u.home);collectGifts();G.hunt.checkpoint=true
  if(u.k===24)delete G.duskResult
  if(u.k===32){delete G.tideResult;G.hunt.cool=max(G.hunt.cool,G.time+4)}
  if(u.k===40){delete G.reefResult;G.hunt.cool=max(G.hunt.cool,G.time+4)}
  if(u.k===48){delete G.skyResult;G.hunt.cool=max(G.hunt.cool,G.time+4)}
  if(!u.skyGift&&!u.reefGift&&!u.moonGift&&!u.stoneGift&&!u.nightGift&&!u.lotusGift)G.pact={id:u.id,k:u.k,at:G.time,canopy:u.canopy}
  fx('pact',u.x,u.y,cyan,1.38,178)
  msg(camps[u.home].name+' 점령!   '+(G.cycle>1?'족장과 영혼 서약':'족장 영입  ·  동행 +3명'),gold,3.2);sound('win')
  shake=10;heal(H,H.max*.29,true)
  for(let ally of friends())heal(ally,ally.max*.38,true)
 }
 burst(u.x,u.y-22,cyan,13)
 let v={...u};delete v.trial;delete v.elder;delete v.keeper;convert(v);G.pending.push({u:v,t:.62})
 fx('soul',u.x,u.y-16,cyan,.63,25)
}
function levelCheck(){
 if(G.realm&&(G.mines.some(m=>!m.good)||G.time-G.realm.reward?.at<3))return
 if(G.hunt.pursuit&&['spring','battle'].includes(G.hunt.pursuit.stage)||G.prize?.myth!=null&&G.time-G.prize.at<3.7)return
 if(G.level>=33){
  if(G.gates?.saga&&G.xp>=200){
   const n=floor(G.xp/200)
   G.xp-=200*n;G.gates.saga.gems+=n;G.gates.saga.earned+=n
   pop(H,'별가루 +'+n,gold);G.hunt.checkpoint=true
  }
  return
 }
 if(G.xp<need())return
 // XP stays banked. Never interrupt a live siege or an enemy ground warning.
 if(G.flank||G.raid||G.blasts.length||G.siege.some(b=>!b.side)||G.sky||G.reef||G.tide||G.eclipse||G.ore||G.mirage)return
 G.xp-=need();G.level++;H.max+=14;heal(H,H.max*.135)
 if(G.perks.reduce((a,b)=>a+b,0)>=16){
  msg('Lv. '+G.level+'   스탯 +1  ·  초상화에서 분배',gold);return
 }
 // Permanent training. Never reroll or take back an earned legacy upgrade.
 G.choices=[0,4,5,6,7,3,2,1].filter(k=>G.perks[k]<4)
 mode='level';uiTime=0;sound('level');clearInput();save()
}
function choose(i){
 if(mode!=='level'||uiTime<.24||G.choices[i]===undefined)return
 // Older saves may already be paused on a choice just before an impact.
 for(const b of [...G.blasts,...G.siege])if(!b.side&&b.t<.85){b.t=.85;b.s=max(.85,b.s||0)}
 let n=G.choices[i];G.perks[n]++
 if(n===4)for(let u of friends()){u.max=round(u.max*(1+.25*G.perks[n])/(.75+.25*G.perks[n]));heal(u,u.max*.45,true)}
 G.choices=null;mode='play';H.inv=.45;fx('ring',H.x,H.y,gold,.7,170);burst(H.x,H.y-27,gold,24,2)
 msg(perks[n][0]+' 강화'+([3,9,16].includes(G.level)&&tier()>(G.legacyTier||0)?'  ·  군단 진화!':''),gold);sound('up');save()
}
function finish(win){
 if(typeof Realm!=='undefined')Realm.order=null
 if(!win&&!G.fallen){G.fallen=true;G.falls=(G.falls||0)+1;H.hp=0;delete H.strike}
 mode=win?'victory':'defeat';uiTime=0;clearInput();save();sound(win?'win':'loss')}
function cool(i,s){G.cd[i]=G.cool[i]=s}
function nearest(u,list,range){let v=null;for(let a of list)if(a.hp>0){let d=dist(a,u);if(d<range){range=d;v=a}}return v}
function inputVec(){
 let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+pad.x
 let y=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+pad.y
 if(x||y){G.march=null;if(G.eclipse)delete G.eclipse.resume;if(G.tide)delete G.tide.resume}
 else if(G.march){if(dist(H,G.march)<15){if(G.march.huntZone==null)G.march=null}else{x=G.march.x-H.x;y=G.march.y-H.y;if(G.march.trip||G.march.scent||G.march.duel!=null||G.march.myth!=null||G.march.fort!=null)({x,y}=aroundWard(x,y))}}
 let n=hypot(x,y)||1
 return {x:x/n,y:y/n}
}
function use(i,intercept=null){
 if(mode!=='play'||H.hp<=0)return
 // On reload the simulation is idle, including the cooldown clock. Let the
 // sword wake it like keyboard J, without granting an extra swing.
 const cooling=G.cd[i]>.001
 if(i===0||!cooling)armed=true
 if(cooling)return
 let {x,y}=inputVec(),P=G.perks,t=tier(),en=G.units.filter(u=>!u.good&&u.hp>0),target=nearest(H,en.filter(u=>!(u.elder&&G.raid?.lock)&&(!u.boss||!ward(u))),395)||nearest(H,en,325)
 if(G.hunt.tracking&&rareEnemy()&&dist(H,rareEnemy())<233)target=rareEnemy()
 let dir=target?ang(H,target):x||y?atan2(y,x):H.face>0?0:PI
 if(aim&&held){let v=screenWorld(aim);dir=atan2(v.y-H.y+29,v.x-H.x)}
 const strikeStart=effects.length
 let power=26+G.level*2.65
 if(i===0){
  H.face=cos(dir)>=0?1:-1;H.combo=H.chain>0?(H.combo+1)%3:0;H.chain=.79
  const heavy=H.combo===2,w=legacy.equip[0],rank=legacy.ranks[w]
  const pace=(heavy?.47:.3)*weaponTempo(w)/(1+.18*P[7])*(active(H,'냉각')?1.4:1)*(active(H,'가속')?.72:1)
  const duration=pace*.96
  cool(0,pace);H.atk=duration;H.angle=dir;H.duration=duration
  const reach=125+7*bonds[18]+12*P[0]+t*9+(heavy?29:0)
  const r=reach+(w===9?gearPower(9,rank):w===11?-16:w===2?15:0)
  H.strike={dir,w,rank,r,heavy,delay:duration*(heavy?.39:.31),combo:H.combo}
  sound('swing')
 }else if(i===1){
  const prey=G.realm?Realm.danger():rareEnemy(),cap=growingCap()
  const auto=!pad.x&&!pad.y&&!keys.KeyW&&!keys.KeyA&&!keys.KeyS&&!keys.KeyD&&!keys.ArrowUp&&!keys.ArrowLeft&&!keys.ArrowRight&&!keys.ArrowDown
  if(intercept)dir=ang(H,intercept)
  else if(auto&&G.hunt.pursuit?.stage==='spring')dir=ang(H,mythGoal(G.hunt.pursuit))
  else if(auto&&prey&&dist(prey,H)<263)dir=ang(H,prey)
  else if(auto&&cap&&dist(H,cap)<263)dir=ang(H,cap)
  else if(auto&&ambusher()&&dist(H,ambusher())<265)dir=ang(H,ambusher())
  else if(x||y)dir=atan2(y,x)
  if(worn(4))for(let u of marching())if(dist(H,u)<195){status(u,'수막',2);u.shield=gearPower(4)}
  if(G.lotusId)lotusPath(dir)
  if(G.sigil===4)G.charge=min(100,G.charge+sigilBonus(4))
  H.da=dir;H.dash=.19;H.inv=.37;H.dashHits=[];H.face=cos(dir)>=0?1:-1
  cool(1,1.7*(G.riding===3?.8:1)*.8**P[1]*(1-.08*bonds[10]));sound('dash')
 }else if(i===2){
  if(G.stoneId)raiseBastion()
  const r=238+bonds[20]*12+t*18+30*P[2]
  cool(2,6*(1-.07*bonds[12])-(hasSpirit(3)?1:0));H.inv=.48;fx('storm',H.x,H.y-10,'#bf90ff',.64,r);burst(H.x,H.y,cyan,25,2);sound('magic');shake=9
  let contact=null,n=0
  for(let u of en)if(dist(u,H)<r){
   const before=u.hp
   hurt(u,power*2.55*(1+.4*P[2]+bonds[15]*.1),H,320)
   if(before>u.hp){contact??=u;n++}
  }
  if(G.gates?.guild)Guild.storm(en,power*2.55*(1+.4*P[2]+bonds[15]*.1))
  if(contact&&typeof bladeContact==='function')bladeContact(contact,'storm',n)
 }else{
  const risk=dangerCount()
  if(G.sigil===1)G.cd[2]=max(0,G.cd[2]-sigilBonus(1))
  let scatterMap
  cool(3,11-P[3]-.6*bonds[5]);G.recall=2.2;fx('ring',H.x,H.y,'#79ffd5',.74,300);sound('heal')
  for(let u of [H,...marching()]){
   if(worn(7)){cleanMagic(u);status(u,'방벽',gearPower(7))}
   if(legacy.job===2&&!u.rear)spiritGuard(u)
   if(G.sigil===5&&!u.rear){status(u,'수막',3);u.shield=max(u.shield||0,sigilBonus(5))}
   u.wounded=0;heal(u,u.max*((u===H?.23:.42)+(hasSpirit(0)?.08:0)+.12*P[3]+.06*bonds[4]+.04*bonds[28]),true)
   if(dist(u,H)>245){
    let a=ang(H,u);u.x=H.x+cos(a)*115;u.y=H.y+sin(a)*115;burst(u.x,u.y,cyan,5)
    // Replan from the recalled position instead of running back across the blast.
    if(u.exitRun)delete u.exitRun
    if(u.evade)u.evade=retreatPoint(u,scatterMap??=evacuationMap())
   }
  }
  const umbrella=canopyGuard(friends())
  if(risk){
   fx('beacon',H.x,H.y,cyan,.74,128)
   G.hunt.checkpoint=true
  }
  msg((risk?'긴급 집결!  위험 지역 이탈':'집결!  회복')+(umbrella?' · 포자 우산 3초':' · 피해 감소'),'#96ffcd',1.5)
 }
 if(i&&G.gates?.guild){Guild.invoke(i-1);if(G.gates.saga)Saga.trigger(i,en)}
 if(i===2)groupStrike(strikeStart)
}
function weaponTempo(w){return w===10?1.32:w===11?.73:w===2?1.12:w===1?.91:1}
function weaponDamage(w,rank){return (26+G.level*2.65)*(1+.075*(rank-1))*(w===10?1.48:w===11?.79:w===2?1.21:w===1?.95:1)}
function landStrike(){
 const {dir,r,w,rank,heavy,combo}=H.strike
 delete H.strike
 const strikeStart=effects.length,en=G.units.filter(u=>!u.good&&u.hp>0)
 const t=tier(),P=G.perks
 const power=weaponDamage(w,rank)
 fx('slash',H.x,H.y-26,t===3?gold:cyan,H.atk||.1,r,{dir,heavy,flip:combo===1,tier:t,weapon:w,rank})
  let hit=null,blocked=null,contacts=0
  for(let u of en){
   let a=ang(H,u)
   const facing=cos(a-dir),range=dist(H,u)
   const aligned=w===9?(facing>0&&abs(sin(a-dir))*range<(heavy?108:56)+(u.boss?26:0)):heavy||facing>-.05
   if(range<r+(u.boss?30:7)&&aligned){
    const hpBefore=u.hp
    hurt(u,power*(1+.35*P[0]+bonds[8]*.08+bonds[25]*.05)*(heavy?1.67:1),H,heavy?376:111)
    if(u.hp<hpBefore){
     contacts++
     if(w===10&&heavy&&u.hp>0&&!u.boss&&!u.alpha&&!u.elder)status(u,'기절',gearPower(10,rank))
     burst(u.x,u.y-33,heavy?gold:light,6)
     if(!hit||dist(H,u)<dist(H,hit))hit=u
    }else if(!blocked){
     blocked=u;fx('glance',u.x,u.y-26,cyan,.22,36,{dir:a})
    }
   }
  }
  if(heavy&&hit&&G.sigil===0){
   fx('ring',hit.x,hit.y,'#ff954f',.34,162)
   for(const v of en)if(dist(hit,v)<162)hurt(v,power*sigilBonus(0)/100,H,80)
  }
  if(heavy&&w===0)weaponWave(dir)
  if(heavy&&legacy.job===0)careerAttack(dir,en)
  if(heavy)echoSkill(en)
  if(heavy&&hit&&G.moonId)moonHunt(en)
  if(hit){
   if(typeof bladeContact==='function')bladeContact(hit,heavy?'finisher':'cut',contacts)
   else hitstop=max(hitstop,heavy?.064:.03)
   if(heavy&&w===11)G.charge=min(100,G.charge+gearPower(11,rank))
   if(heavy&&G.standardId)standardAttack(hit,en)
  }else if(blocked)sound('guard')
 groupStrike(strikeStart)
}
// The first chief teaches dash interruption. The earned canopy belongs to that
// individual, not the species, codex, career or next expedition.
function rootBloom(u){
 const seconds=1.52
 G.blasts.push({x:u.x,y:u.y,r:153,d:30,t:seconds,s:seconds,id:u.id,cap:true})
 u.vx=u.vy=0;u.atk=0;u.moving=false;u.walk=0
 G.hunt.checkpoint=true
}
function growingCap(){
 return G.blasts.find(b=>b.cap&&b.t>0)
}
function breakBloom(u){
 const b=growingCap()
 if(!b||b.id!==u.id)return
 G.blasts.splice(G.blasts.indexOf(b),1)
 u.canopy=true
 status(u,'기절',1.2)
 fx('bloom',u.x,u.y,cyan,.56,153,{broken:true})
 G.bloomNotice=G.time+2
 if(typeof punch==='function')punch(1.12,H,u,cyan)
 G.hunt.checkpoint=true
}
function canopyGuard(team){
 const chief=team.find(u=>u.boss&&u.k===0&&u.canopy&&u.good&&u.hp>0)
 if(!chief)return false
 const weakest=team.filter(u=>!u.rear&&!active(u,'봉인')).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,6)
 for(let u of [H,...weakest]){
  if(active(u,'봉인'))continue
  u.shield=max(active(u,'수막')?u.shield||0:0,14+G.level)
  status(u,'수막',max(3,(u.status?.수막||0)-G.time))
  fx('canopy',u.x,u.y,cyan,.73,46)
 }
 fx('bloom',H.x,H.y,cyan,.7,183,{broken:true})
 return true
}
// The formation uses the vanguard present when the tide was telegraphed.
// Two crossed flights, with one safe link from the high wing to the low one.
// The hawks here are the chief's projections, not additional recruitable units.
function launchSky(boss,phase){
 boss.skyPhase=phase
 boss.walk=boss.atk=boss.vx=boss.vy=0;boss.moving=false
 G.blasts=G.blasts.filter(b=>b.id!==boss.id)
 G.sky={id:boss.id,x:boss.x,y:boss.y,phase,i:0,wins:0,high:phase===2?-boss.firstWing:(boss.id%2?-1:1)}
 if(phase===1)boss.firstWing=G.sky.high
 else if(!boss.firstWing)G.sky.high=1
 nextFlight(G.sky)
}
function nextFlight(q){
 q.wait=q.i?3.4:4.25
 q.t=q.wait;q.step=0;q.archers=[];q.blades=[]
 q.tx=H.x;q.ty=H.y
 q.a=ang(q,H)
 q.error=0
 sound('warn');G.hunt.checkpoint=true
}
function skyPoint(q,side){
 return {x:q.x+side*252,y:q.y-(side===q.high?202:48)}
}
function skyVolunteers(far){
 const team=[]
 for(const v of G.units)if(v.good&&v.hp>0&&!v.rear&&(v.range>112)===far&&dist(v,H)<470&&
  !active(v,'수면')&&!active(v,'기절')&&!active(v,'봉인')&&!(v.retreatUntil>G.time)){
   team.push(v)
   if(team.length===4)break
 }
 return team
}
function linkWing(side,q=G.sky,i=q?.i){
 if(mode!=='play'||!q||q!==G.sky||q.i!==i||abs(side)!==1||q.step>=2||q.t<=0||H.hp<=0)return
 armed=true
 const high=q.step===0
 if(side!==(high?q.high:-q.high)){
  if(high){q.error=.65;sound('guard')}
  return
 }
 const mark=skyPoint(q,side),team=skyVolunteers(high)
 q[high?'archers':'blades']=team.map(v=>v.id)
 if(!team.length)team.push(H)
 for(const v of team){
  fx('wingOrder',v.x,v.y-31,high?cyan:gold,.4,0,{high,to:mark,k:v===H?-1:v.k})
  if(v!==H)v.atk=.27
 }
 q.step++;q.error=0
 if(!high)q.t=.46
 G.hunt.checkpoint=true
 sound(high?'swing':'dash')
}
function skyDanger(q,v){
 // The higher wing rains bolts at the soldiers around the nest.
 // The lower wing sweeps the line through the knight's marked position.
 const dx=v.x-q.tx,dy=v.y-q.ty,a=cos(q.a),b=sin(q.a)
 return (q.step===0&&dist(q,v)<=160)||(q.step<2&&abs(dx*b-dy*a)<=86&&abs(dx*a+dy*b)<=362)
}
function skyTick(dt,party){
 const q=G.sky,boss=G.units.find(v=>v.id===q.id&&v.hp>0&&!v.good&&v.k===48)
 if(!boss){delete G.sky;return}
 q.t-=dt;q.error=max(0,q.error-dt)
 if(q.t>0)return
 if(q.step===2){
  q.wins++
  const live=ids=>ids.map(livingMember).filter(Boolean)
  const far=live(q.archers),near=live(q.blades)
  // The knight provides a baseline strike even with no living volunteers.
  for(const v of G.units)if(v.guard&&!v.good&&v.home===boss.home&&v.hp>0&&dist(q,v)<460){
   const strike=near[0]||H
   hurt(v,24+7*near.length,strike,106)
   if(v.hp>0)status(v,'기절',.45+far.length*.25)
  }
  fx('skyBurst',q.x,q.y-94,gold,.62,215)
  if(typeof punch==='function')punch(1.16,H,boss,gold)
  sound('magic')
 }else{
  if(!q.step)fx('skyBurst',q.x,q.y,'#ff8c5c',.52,160)
  fx('skyRush',q.tx,q.ty,'#ff8873',.52,86,{dir:q.a})
  for(const v of party)if(v.hp>0&&skyDanger(q,v)){
   hurt(v,v===H?51:39,boss,135)
   if(mode!=='play')return
  }
  sound('hit')
 }
 if(!q.i){
  q.i=1;q.high=-q.high;nextFlight(q)
  return
 }
 const win=q.wins===2
 boss.nextSky=G.time+1.4;boss.special=2.5
 if(win){
  boss.skyGift=true
  status(boss,'기절',2.45)
  boss.siege=max(boss.siege||0,7.5)
 }
 G.skyResult={win,n:q.wins,phase:q.phase,until:G.time+2.1}
 delete G.sky;G.hunt.checkpoint=true
}
// A live archer tags the prey. A different soldier's close strike calls
// the falcon. Resolve on the next beats, never recursively during hurt().
function hawkTag(v,from){
 if(from.dot||from.echo||!from.good||G.swoop||G.hawkReady>G.time)return
 if(from.projectile){
  if(v.hp>0&&from.owner&&from.owner!==G.skyId){v.plume=G.time+2.4;v.fletcher=from.owner}
  return
 }
 if(!(v.plume>G.time)||from.id===v.fletcher||from.id===G.skyId||dist(v,from)>120||
   !(from===H||from.range<=112)||!livingMember(v.fletcher))return
 const bird=livingMember(G.skyId)
 if(!bird?.skyGift||active(bird,'기절')||active(bird,'봉인')||active(bird,'수면'))return
 G.swoop={id:bird.id,target:v.id,x:v.x,y:v.y,t:.38}
 G.hawkReady=G.time+3.8
 delete v.plume;delete v.fletcher
 sound('swing')
}
function diveTick(dt){
 const a=G.swoop,bird=livingMember(a.id)
 if(!bird||G.skyId!==a.id){delete G.swoop;return}
 const target=G.units.find(u=>u.id===a.target&&u.hp>0&&!u.good)
 if(target){a.x=target.x;a.y=target.y}
 a.t-=dt
 if(a.t>0)return
 delete G.swoop
 const r=G.comrades[a.id]
 if(r)r.dives=(r.dives||0)+1
 fx('skyBurst',a.x,a.y,cyan,.46,126)
 const attacker={owner:a.id,x:a.x,y:a.y,k:48,good:true,echo:true}
 for(const v of G.units)if(!v.good&&v.hp>0&&dist(v,a)<=126){
  const hp=v.hp
  hurt(v,28+G.level*2.1,attacker,98)
  if(!v.boss&&!v.alpha&&v.hp>0&&v.hp<hp)status(v,'기절',.6)
 }
 if(typeof punch==='function')punch(.68,bird,a,cyan)
 sound('hit')
}
// The three summons lock onto the knight's location at the start of each beat.
// Render and collide with the same immutable shapes, even after a save/load.
const reefWindow=.56
function callReef(u,phase){
 G.blasts=G.blasts.filter(b=>b.id!==u.id)
 u.reefPhase=phase
 u.walk=u.atk=u.vx=u.vy=0;u.moving=false
 G.reef={id:u.id,x:u.x,y:u.y,phase,index:-1,wins:0,history:[]}
 lockReef(G.reef)
}
function reefOrder(q){return q.phase===1?[41,42,40]:[42,41,40]}
function lockReef(q){
 q.index++
 q.k=reefOrder(q)[q.index]
 q.t=q.wait=[2.05,1.62,1.48][q.index]
 q.answer=0;q.cue=false
 q.tx=H.x;q.ty=H.y
 const dir=ang(q,H)
 q.shapes=q.k===42?[0,-1,1].map(i=>({x:H.x-178*i*sin(dir),y:H.y+178*i*cos(dir),r:i?84:106})):
 (q.k===41?[-.73,.73]:[0]).map(d=>({x:H.x,y:H.y,dir:dir+d,w:q.k===40?88:43,l:392}))
 sound('warn');G.hunt.checkpoint=true
}
function inReef(s,v){
 if(s.r)return dist(s,v)<=s.r
 const x=v.x-s.x,y=v.y-s.y,a=cos(s.dir),b=sin(s.dir)
 return abs(x*a+y*b)<=s.l&&abs(x*b-y*a)<=s.w
}
function parryReef(q=G.reef,i=q?.index){
 if(!q||q!==G.reef||i!==q.index||mode!=='play'||H.hp<=0||q.t<=0)return
 const resumed=!armed
 armed=true
 if(q.answer||resumed&&q.t>reefWindow)return
 q.answer=q.t<=reefWindow?2:1
 G.hunt.checkpoint=true
 sound(q.answer===2?'swing':'guard')
 fx('ring',H.x,H.y-24,q.answer===2?gold:cyan,.32,81)
}
function reefTick(dt,party){
 const q=G.reef,boss=G.units.find(u=>u.id===q.id&&!u.good&&u.hp>0)
 if(!boss){delete G.reef;return}
 q.t-=dt
 if(q.t>0){
  if(!q.cue&&q.t<=reefWindow){q.cue=true;if(!q.answer)sound('guard')}
  return
 }
 q.history.push(q.answer)
 if(q.answer===2){
  q.wins++
  fx('riposte',boss.x,boss.y-48,cyan,.56,148,{dir:ang(H,boss)})
  if(typeof punch==='function')punch(q.index===2?1.17:1.08,H,boss,cyan)
  sound('magic')
 }else{
  for(const s of q.shapes)fx('surge',s.x,s.y,'#66e7ff',.44,0,{shape:s,k:q.k})
  for(const v of party)if(v.hp>0&&q.shapes.some(s=>inReef(s,v))){
   hurt(v,(q.k===40?42:30)*(q.answer?.5:1),boss)
   if(mode!=='play')return
  }
  sound('hit')
 }
 if(q.index<2){lockReef(q);return}
 const win=q.wins>=2
 boss.nextReef=G.time+1.6;boss.special=2.9
 if(win){
  boss.reefGift=true
  boss.siege=max(boss.siege||0,7)
  status(boss,'기절',2.1)
  for(const u of G.units)if(!u.good&&u.home===boss.home&&u.hp>0&&u.k>>3===5&&!u.shell)crackWave(u)
  fx('ring',q.x,q.y,cyan,.65,315)
 }
 G.reefResult={wins:q.wins,win,phase:q.phase,until:G.time+2.1}
 delete G.reef
 G.hunt.checkpoint=true
}
function crackWave(u){
 u.shell=true
 fx('pearlBreak',u.x,u.y-(u.boss?60:28),cyan,.36,u.boss?81:39)
}
// A surviving white shark lends one shell each to the most wounded nearby
// fighters. A native unspent shell always takes precedence over the loan.
function lendWave(){
 const owner=livingMember(G.reefId)
 if(!owner?.reefGift||owner.waveReady>G.time||active(owner,'기절')||active(owner,'수면')||active(owner,'봉인'))return false
 const targets={}
 for(const v of G.units.filter(v=>v.good&&v.hp>0&&!v.rear&&dist(v,H)<=330&&(v.k>>3!==5||v.shell))
   .sort((a,b)=>a.hp/a.max-b.hp/b.max||a.id-b.id).slice(0,12))targets[v.id]=true
 G.waveGuard={targets,until:G.time+5}
 owner.waveReady=G.time+10
 fx('riposte',H.x,H.y-37,cyan,.49,127,{dir:H.face===1?0:PI})
 sound('guard')
 return true
}
function takeWave(u){
 if(u===H){
  if(!lendWave())return false
 }else{
  if(!(G.waveGuard?.until>G.time&&G.waveGuard.targets[u.id]))return false
  delete G.waveGuard.targets[u.id]
  fx('pearlBreak',u.x,u.y-25,cyan,.36,37)
 }
 const r=G.comrades[G.reefId]
 if(r)r.wards=(r.wards||0)+1
 return true
}
// Store IDs and crossings, never unit snapshots. A fallen soldier stays dead.
const channelOffset=174,channelHalf=118
function canal(x,y){
 if(chapter!==1)return false
 const fort=camps[0],dx=abs(x-fort.x)
 return dx<=358&&abs(y-fort.y)<=58&&abs(dx-channelOffset)>63
}
function summonTide(u,phase,front){
 const side=u.tideSide?-u.tideSide:(floor(G.time*3+u.id)%2?1:-1)
 const slots={}
 front.forEach((v,i)=>slots[v.id]=i)
 // Replace this chief's earlier circles before troops commit to a lane.
 G.blasts=G.blasts.filter(b=>b.id!==u.id)
 u.tidePhase=phase;u.tideSide=side
 u.vx=u.vy=u.walk=u.atk=0;u.moving=false
 G.tide={id:u.id,x:u.x,y:u.y,phase,side,slots,order:0,count:front.length,need:Math.ceil(front.length*.6),
  passed:{},saved:0,hero:false,wait:3.2,t:3.2,edge:-400}
 sound('warn');G.hunt.checkpoint=true
}
function floodOrder(side,q=G.tide){
 if(!q||G.tide!==q||mode!=='play'||H.hp<=0||abs(side)!==1)return
 if(G.march?.fort!=null)q.resume=G.march
 G.hunt.tracking=false;delete G.hunt.returnTo
 G.march={x:q.x+side*channelOffset,y:q.y,tide:true}
 q.order=side;armed=true;G.hunt.checkpoint=true
 sound('swing')
}
function floodSlot(q,i){
 const columns=7,rows=Math.ceil(q.count/columns)
 return {x:q.x+q.order*channelOffset+(i%columns-3)*29,y:q.y+(floor(i/columns)-(rows-1)/2)*35}
}
function onLotus(q,v){
 return abs(v.x-q.x-q.side*channelOffset)<=channelHalf&&abs(v.y-q.y)<=400
}
function runTide(dt,party){
 const q=G.tide
 const boss=G.units.find(u=>u.id===q.id&&u.k===32&&u.boss&&!u.good&&u.hp>0)
 if(boss){
  q.t-=dt
  if(q.t>0)return
  q.edge=min(400,-400-q.t*460)
  for(let i=0;i<party.length;i++){
   const v=party[i],dy=(v.y-q.y)*(q.phase===1?1:-1)
   if(v.hp<=0||q.passed[v.id]||abs(v.x-q.x)>465||abs(dy)>400||dy>q.edge+18)continue
   const safe=onLotus(q,v)
   q.passed[v.id]=safe?1:-1
   if(safe){
    if(v===H)q.hero=true
    else if(q.slots[v.id]!=null)q.saved++
    if(v===H||q.saved%8===1)fx('ring',v.x,v.y,cyan,.38,53)
   }else{
    hurt(v,v===H?44:36,boss)
    if(mode!=='play')return
    if(v.hp>0){
     v.slow=max(v.slow||0,1.4)
     if(v!==H)v.vy=(q.phase===1?1:-1)*485
    }
   }
  }
  if(q.edge<400)return
  const win=q.hero&&q.saved>=q.need
  boss.nextTide=G.time+1.8;boss.special=2.7
  if(win){
   boss.lotusGift=true
   // Let the column unfold before this boss can blanket the army again.
   // Its personal strikes, escorts and the fort batteries remain independent.
   boss.siege=max(7.5,boss.siege||0)
   status(boss,'기절',2.25)
   fx('ring',boss.x,boss.y,cyan,.74,215)
   if(typeof punch==='function')punch(1.1,H,boss,cyan)
   sound('magic')
  }else sound('warn')
  G.tideResult={win,saved:q.saved,need:q.need,hero:q.hero,until:G.time+2.2}
 }
 if(G.march?.tide)G.march=null
 if(!G.march&&q.resume)G.march=q.resume
 delete G.tide
 G.hunt.checkpoint=true
}
// A dash lays down a short-lived bridge. Test against the same rectangle
// used for its drawing. A unit gets one boost per bridge, not one per frame.
function lotusPath(dir){
 const owner=livingMember(G.lotusId)
 if(!owner?.lotusGift||active(owner,'기절')||active(owner,'수면')||active(owner,'봉인'))return
 G.footpath={id:owner.id,x:H.x,y:H.y,dir,dx:cos(dir),dy:sin(dir),until:G.time+2.6,seen:{},n:0}
 G.hunt.checkpoint=true
}
function stepOnLeaf(v){
 const a=G.footpath
 if(!a||a.seen[v.id]||!v.good||v.hp<=0||v.rear)return
 const x=v.x-a.x,y=v.y-a.y,d=x*a.dx+y*a.dy
 if(d< -160||d>324||abs(y*a.dx-x*a.dy)>90)return
 a.seen[v.id]=1
 v.slow=0
 if(v.status){delete v.status['속박'];delete v.status['냉각']}
 if(!(v.status?.['가속']>G.time+2.4))status(v,'가속',2.4)
 if(v!==H){
  const r=G.comrades[a.id]
  if(r)r.crossings=(r.crossings||0)+1
  a.n++
 }
 if(v===H||a.n<=6)fx('ring',v.x,v.y,'#9dffbd',.34,35)
}
// The lanterns are locations, not combatants. Tapping one orders a march;
// crossing the same circle with the stick or a dash works without the order.
function bindLanterns(u,phase){
 const lamps=[-1,1].map(side=>({
  x:clamp(u.x+side*177,-boundX+50,boundX-50),
  y:clamp(u.y+side*(phase===1?62:-62),-boundY+50,boundY-50),
  lit:false
 }))
 u.nightPhase=phase;u.vx=u.vy=u.atk=u.walk=u.volley=0;u.moving=false
 G.eclipse={id:u.id,lamps,t:5,s:5,phase}
 G.hunt.checkpoint=true;sound('warn')
}
function goLamp(i,q=G.eclipse){
 if(mode!=='play'||!q||q!==G.eclipse||H.hp<=0||q.t<=0)return
 const a=q.lamps[i]
 if(!a||a.lit)return
 G.hunt.tracking=false;delete G.hunt.returnTo
 if(G.march?.fort===3)q.resume=G.march
 G.march={x:a.x,y:a.y,lamp:i}
 armed=true
}
function eclipseTick(dt){
 const q=G.eclipse
 const u=G.units.find(v=>v.id===q.id&&v.boss&&v.k===24&&!v.good&&v.hp>0)
 if(!u){
  delete G.eclipse
  if(G.march?.lamp!=null)G.march=null
  return
 }
 q.t-=dt
 for(let i=0;i<2;i++){
  const a=q.lamps[i]
  if(a.lit||dist(H,a)>64)continue
  a.lit=true
  if(G.march?.lamp===i)G.march=null
  fx('duskCut',a.x,a.y-27,cyan,.49,dist(a,u),{dir:ang(a,u)})
  burst(a.x,a.y-24,cyan,10)
  G.hunt.checkpoint=true;sound('up')
 }
 const win=q.lamps.every(a=>a.lit)
 if(!win&&q.t>0)return
 if(G.march?.lamp!=null)G.march=null
 if(!G.march&&q.resume)G.march=q.resume
 delete G.eclipse
 u.special=3.2;u.nextNight=G.time+2.15
 G.duskResult={win,until:G.time+1.8}
 if(win){
  u.nightGift=true
  status(u,'기절',2.1)
  G.blasts=G.blasts.filter(b=>b.id!==u.id)
  fx('duskSeal',u.x,u.y-44,cyan,.8,185)
  for(const v of G.units)if(v.guard&&v.home===3&&!v.good&&v.hp>0)status(v,'기절',1.6)
  if(typeof punch==='function')punch(1.17,H,u,cyan)
  sound('magic')
 }else{
  // A partial rescue still removes one flank of the blast.
  for(const a of q.lamps)if(!a.lit){
   warn(u,a.x,a.y,122,46,1.33)
   G.blasts.at(-1).night=true
  }
  warn(u,H.x,H.y,108,45,1.08)
  G.blasts.at(-1).night=true
  sound('warn')
 }
 G.hunt.checkpoint=true
}
// A moving front sweeps three lanes once. Store the traversed distance and
// identities of struck enemies so resuming mid-charge cannot duplicate hits.
function nightRide(a){
 const chief=livingMember(G.nightId)
 if(!chief?.nightGift||active(chief,'봉인')||active(chief,'기절')||active(chief,'수면'))return
 const aim=nearest(a,G.units.filter(v=>!v.good&&(v.home!==3||targetCamp()===3)&&(!v.boss||!ward(v))),690)
 const dir=aim?ang(a,aim):H.face>0?0:PI
 G.riders={x:a.x,y:a.y,dir,d:-164,id:chief.id,hits:[]}
 const record=G.comrades[chief.id]
 if(record)record.rides=(record.rides||0)+1
}
function rideTick(dt){
 const b=G.riders,chief=livingMember(b.id)
 if(!chief?.nightGift){delete G.riders;return}
 const dx=cos(b.dir),dy=sin(b.dir),prev=b.d
 b.d=min(630,b.d+dt*590)
 const unlocked=targetCamp()===3
 for(const v of G.units){
  if(v.good||v.hp<=0||v.home===3&&!unlocked)continue
  const x=v.x-b.x,y=v.y-b.y,d=x*dx+y*dy
  if(d<prev-27||d>b.d+27)continue
  const side=abs(y*dx-x*dy)
  if(side>150||b.hits.includes(v.id))continue
  b.hits.push(v.id)
  const hp=v.hp
  hurt(v,36+G.level*2,{id:b.id,owner:b.id,k:24,good:true,x:b.x,y:b.y,echo:true})
  if(v.hp<hp){
   fx('duskCut',v.x,v.y-24,cyan,.26,66,{dir:b.dir-.67})
   if(!v.boss&&!v.alpha&&v.hp>0){v.vx+=dx*142;v.vy+=dy*142}
  }
 }
 if(b.d>=630)delete G.riders
}
// One sweep out and one back. The same normalized position drives the
// gold zone, the moving crystal in the field, and the input test.
function orePosition(q){
 return (q.phase===1?1:-1)*(1-4*abs(q.t/q.s-.5))
}
function oreAligned(q){return abs(orePosition(q))<=.30}
function chargeOre(u,phase){
 u.orePhase=phase;u.vx=u.vy=u.walk=u.atk=0;u.moving=false
 G.ore={id:u.id,phase,t:3.6,s:3.6}
 G.hunt.checkpoint=true
 sound('warn')
}
function crackOre(q=G.ore,expired=false){
 if(!q||q!==G.ore||mode!=='play'||H.hp<=0)return
 const u=G.units.find(a=>a.id===q.id&&a.boss&&a.k===16&&!a.good&&a.hp>0)
 delete G.ore
 if(!u)return
 const win=!expired&&q.t>0&&oreAligned(q)
 u.special=3.3;u.nextOre=G.time+2.4
 G.oreResult={win,until:G.time+1.9}
 if(win){
  u.stoneGift=true
  G.blasts=G.blasts.filter(b=>b.id!==u.id)
  status(u,'기절',2)
  fx('fracture',u.x,u.y-70,gold,.71,179)
  hitstop=max(hitstop,.093)
  if(typeof punch==='function')punch(1.25,H,u,gold)
  sound('hit')
 }else{
  // Leave a gap facing away from the knight. Telegraph each ridge before it lands.
  let a=ang(u,H)
  for(let i=-2;i<=2;i++){
   let d=a+i*PI/3
   warn(u,u.x+cos(d)*186,u.y+sin(d)*186,95,43,1.15+.22*abs(i))
   G.blasts.at(-1).ridge=true
  }
  sound('warn')
 }
 G.hunt.checkpoint=true
 if(!expired){armed=true;save()}
}
function oreTick(dt){
 if(G.bastion?.until<=G.time)delete G.bastion
 const q=G.ore
 if(!q)return
 if(!G.units.some(u=>u.id===q.id&&!u.good&&u.hp>0&&dist(u,H)<1070)){
  delete G.ore;return
 }
 q.t-=dt
 if(q.t<=0)crackOre(q,true)
}
function raiseBastion(){
 const u=livingMember(G.stoneId)
 if(!u?.stoneGift||active(u,'봉인')||active(u,'기절')||active(u,'수면'))return
 G.bastion={x:H.x,y:H.y,r:220,id:u.id,until:G.time+3,blocks:0}
 fx('fracture',H.x,H.y-22,cyan,.5,183)
 G.hunt.checkpoint=true
}
// Protection is evaluated at the soldier's position on impact, not the shell center.
function underStone(u,delay=0){
 const wall=G.bastion
 return wall&&wall.until>G.time+delay&&dist(wall,u)<=wall.r
}
function blockShell(u){
 if(!u.good||u.hp<=0||!underStone(u))return false
 const b=G.bastion,r=G.comrades[b.id]
 b.blocks++
 if(r)r.blocks=(r.blocks||0)+1
 if(!(b.flash>G.time)){
  b.flash=G.time+.16
  fx('ring',u.x,u.y-25,cyan,.25,46)
  sound('guard')
 }
 return true
}
// A mirage is a timed choice, never a soldier. One try per guard phase,
// and the chief stops casting it as soon as the player learns the tell.
function startMirage(u,phase){
 const tails=[1,2,3]
 for(let i=2;i>0;i--){
  const j=floor(roll('moon')*(i+1))
  ;[tails[i],tails[j]]=[tails[j],tails[i]]
 }
 u.moonPhase=phase;u.atk=u.walk=u.vx=u.vy=0;u.moving=false;u.volley=0
 G.mirage={id:u.id,phase,tails,t:3,s:3}
 G.hunt.checkpoint=true
 fx('moonRing',u.x,u.y-38,'#ffe282',.72,112)
 sound('warn')
}
function decideMirage(index,m=G.mirage){
 if(!m||G.mirage!==m||mode!=='play'||H.hp<=0)return
 if(index!==-1&&(!Number.isInteger(index)||index<0||index>2||m.t<=0))return
 const u=G.units.find(v=>v.id===m.id&&v.boss&&v.k===8&&!v.good&&v.hp>0)
 delete G.mirage
 if(!u)return
 const win=m.t>0&&m.tails[index]===3
 G.moonResult={until:G.time+1.65,win,index:m.tails.indexOf(3)}
 u.special=3.6;u.nextMoon=G.time+2.1
 if(win){
  u.moonGift=true;status(u,'기절',1.8)
  fx('moonRing',u.x,u.y-44,cyan,.61,140)
  G.blasts=G.blasts.filter(b=>b.id!==u.id)
  if(typeof punch==='function')punch(1.06,H,u,cyan)
  sound('up')
 }else{
  foxVolley(u)
  sound('warn')
 }
 G.hunt.checkpoint=true
 // A paused/resumed selection cannot be rolled back by reloading the page.
 if(index!==-1){armed=true;save()}
}
function foxVolley(u){
 const a=ang(u,H)+PI/2
 for(let j=-1;j<=1;j++)warn(u,H.x+cos(a)*j*128,H.y+sin(a)*j*128,89,40,1.12+abs(j)*.24)
 u.volley=.8
}
function mirageTick(dt){
 const m=G.mirage
 if(!m)return
 if(!G.units.some(v=>v.id===m.id&&v.k===8&&v.boss&&!v.good&&v.hp>0&&dist(H,v)<1070)){
  delete G.mirage;return
 }
 m.t-=dt
 if(m.t<=0)decideMirage(-1,m)
}
// Two curved fox spirits leap from the knight on a connected third slash.
// They use the normal projectile pipeline, including shields, seals and kill credit.
function moonHunt(foes){
 const fox=livingMember(G.moonId)
 if(!fox?.moonGift||active(fox,'봉인')||active(fox,'기절')||active(fox,'수면'))return
 let targets=foes.filter(v=>v.hp>0&&dist(H,v)<392&&(v.home!==3||targetCamp()===3)&&(!v.boss||!ward(v)))
 if(!targets.length)return
 targets.sort((a,b)=>Number(!!b.guard)-Number(!!a.guard)||dist(H,a)-dist(H,b))
 for(let i=0;i<2;i++){
  const v=targets[i%targets.length],a=ang(H,v),side=i?1:-1
  G.shots.push({x:H.x,y:H.y,a,sideArc:side,seek:v.id,owner:fox.id,projectile:true,
    vx:0,vy:0,t:.72,role:2,k:fox.k,good:true,d:16+G.level*1.35})
 }
 const r=G.comrades[fox.id]
 if(r)r.chases=(r.chases||0)+1
}
// Resolve the bend over the first 160 ms. A surviving guard can intercept a shot.
function steerFox(b,enemies){
 const target=enemies.find(v=>v.id===b.seek&&v.hp>0)
 if(target)b.a=ang(b,target)+b.sideArc*max(0,b.t-.56)*5.5
 b.vx=cos(b.a)*740;b.vy=sin(b.a)*740
}
function warn(u,x,y,r,d,t){
 G.blasts.push({x,y,r,d,t,s:t,id:u.id})
}
function shoot(u,target,damage){
 let a=ang(u,target),speed=(u.good?440*(1+.12*bonds[17]):254)*(u.role===2?1.4:1)
 G.shots.push({x:u.x,y:u.y,a,vx:cos(a)*speed,vy:sin(a)*speed,projectile:true,owner:u.id,role:u.role,good:u.good,d:damage,t:1.46,k:u.k})
}
function bound(u){
 if(G.realm?.nest){
  u.x=clamp(u.x,Lodge.x-444,Lodge.x+444)
  u.y=clamp(u.y,Lodge.y-416,Lodge.y+416)
  return
 }
 const w=G.realm?Realm.width:boundX,h=G.realm?Realm.height:boundY
 u.x=clamp(u.x,-w,w);u.y=clamp(u.y,-h,h)
}
function report(k,plus){arrivals.unshift({k,plus,t:2.35});arrivals.length=min(2,arrivals.length)}
function update(dt){
 if(!armed||G.fallen)return
 wardFrame={}
 try{advanceBattle(dt)}finally{wardFrame=null;if(G.fallen)save()}
}
// Travel settles the same pacts as live play, without advancing combat.
function settleArrivals(dt){
 for(let i=G.pending.length-1;i>=0;i--){
  let a=G.pending[i];a.t-=dt
  if(a.t<=0){
   G.pending.splice(i,1);if(!G.units.some(v=>v.good&&v.hp>0&&v.k===a.u.k))report(a.u.k,true)
   a.u.arrived=G.time;G.units.push(a.u);listVeteran(a.u)
   // Flush at the end of this simulation step, after the whole group joins.
   // The stored pending list must not award a second pact on a cold restart.
   if(a.u.alpha||a.u.boss)G.hunt.checkpoint=true
   if(a.u.skyGift){
    G.skyId=a.u.id
    G.pact={id:a.u.id,k:48,at:G.time,skyGift:true}
   }
   if(a.u.reefGift){
    G.reefId=a.u.id
    G.pact={id:a.u.id,k:40,at:G.time,reefGift:true}
   }
   if(a.u.lotusGift){
    G.lotusId=a.u.id
    G.pact={id:a.u.id,k:32,at:G.time,lotusGift:true}
   }
   if(a.u.nightGift){
    G.nightId=a.u.id
    G.pact={id:a.u.id,k:24,at:G.time,nightGift:true}
   }
   if(a.u.stoneGift){
    G.stoneId=a.u.id
    G.pact={id:a.u.id,k:16,at:G.time,stoneGift:true}
   }
   if(a.u.moonGift){
    G.moonId=a.u.id
    G.pact={id:a.u.id,k:8,at:G.time,moonGift:true}
   }
   if(a.u.alpha&&!boundSoul())G.echoId=a.u.id
   if(a.u.alpha){
    legacy.hunts=(legacy.hunts||0)+1
    if(noteRite(a.u)&&G.prize?.id===a.u.id)G.prize.learned=true
    collectGifts()
    persist()
   }
   if(G.realm)Realm.enlist(a.u)
   receiveFighter(a.u)
   if(a.u.myth!=null)mythArrives(a.u)
   record(a.u.k);G.history[a.u.k]=(G.history[a.u.k]||0)+1;fx('ring',a.u.x,a.u.y,cyan,.39,40)
   if(a.u.alpha||a.u.boss||a.u.regent){
    const g=summonGrade(a.u)
    pop(a.u,summonTitles[g]+' 합류',summonColors[g],24);sound('rise')
   }else{pop(a.u,'+1',cyan);sound('up')}
   if(!touring()&&G.camps[3].won&&G.pending.length===0){
    clearFlank()
    // The last arrivals end the chapter before the regular formation count.
    const survivors=friends()
    ranks(survivors)
    G.peak=max(G.peak,survivors.length)
    if(chapter===3)finish(true)
    else{mode='pass';uiTime=0;clearInput();save()}
    return true
   }
  }
 }
 return false
}
function advanceBattle(dt){
 Terrain.ensure();Navigation.tick()
 let P=G.perks
 G.time+=dt;combat-=dt;G.recall=max(0,G.recall-dt);lossFlash-=dt
 if(G.waveGuard&&G.waveGuard.until<=G.time)delete G.waveGuard
 if(toast)toast.t-=dt
 for(let l of arrivals)l.t-=dt
 for(let i=0;i<4;i++)G.cd[i]=max(0,G.cd[i]-dt)
 for(let k of ['inv','atk','flash','chain'])H[k]=max(0,H[k]-dt)
 if(settleArrivals(dt))return
 if(G.raid){trialTick(dt);if(mode!=='play')return}
 if(G.ore||G.bastion)oreTick(dt)
 mirageTick(dt);if(G.realm)Realm.tick(dt);else wildTick(dt);magicTick(H,dt);if(mode!=='play')return
 if(G.drop&&(G.drop.t-=dt)<=0)fallSword()
 if(G.riders)rideTick(dt)
 if(G.swoop)diveTick(dt)
 if(G.footpath&&(G.footpath.until<=G.time||!livingMember(G.footpath.id)))delete G.footpath
 if(H.strike&&(H.strike.delay-=dt)<=0)landStrike()
 if(held||keys.KeyJ||((typeof mobile!=='undefined'&&mobile&&G.auto)||G.march)&&G.cd[0]<=0&&G.units.some(u=>!u.good&&u.hp>0&&dist(H,u)<(worn(9)?195:worn(11)?108:128)+G.perks[0]*12+tier()*9))use(0)
 let {x,y}=inputVec()
 if(H.dash>0){
  let len=1120*min(dt,H.dash);H.dash-=dt
  Terrain.move(H,cos(H.da)*len,sin(H.da)*len)
  // Limit the trail by distance, independent of the screen refresh rate.
  if(!quietMotion()&&floor((H.dash+dt)/.03)!==floor(max(0,H.dash)/.03))
   fx('after',H.x,H.y,'#9989ff',.25,0,{face:H.face,frost:worn(1)?legacy.ranks[1]:0})
  for(let u of G.units)if(u.hp>0&&!u.good&&!H.dashHits.includes(u.id)&&dist(u,H)<63){
    const before=u.hp
    hurt(u,(36+G.level*4)*(1+.3*P[1]+.12*bonds[16])*(hasSpirit(2)?1.25:1),H,95,true);if(worn(1)&&!u.boss)status(u,'속박',gearPower(1));H.dashHits.push(u.id)
    if(H.dashHits.length===1&&u.hp<before&&typeof bladeContact==='function')bladeContact(u,'dash')
  }
 }else{
  H.slow=max(0,(H.slow||0)-dt);let speed=(246+P[7]*14)*(1+.05*bonds[6])*(H.slow?.75:1)*(active(H,'가속')?1.23:1)*(!G.realm&&!airborne(H)&&!hasSpirit(1)&&(lakeAt(H.x,H.y)||canal(H.x,H.y))?.76:1)
  if(G.riding!=null){const ride=mounts[G.riding];speed*=1+ride.speed*(combat>0?.32:1);if(G.riding===1&&!hasSpirit(1)&&(canal(H.x,H.y)||lakeAt(H.x,H.y)))speed/=.76}
  if(G.march?.trip&&combat<=0&&!G.units.some(u=>!u.good&&u.hp>0&&dist(H,u)<400))speed*=stampCount()>=3?1.62:1.32
  if(G.realm&&combat<=0)speed*=G.riding!=null?1.95:1.45
  // Manual steering and dashes keep their direction. Preserve ward steering.
  if(G.march&&(x||y)&&abs(x*(G.march.y-H.y)-y*(G.march.x-H.x))<.01)
   Navigation.walk(H,G.march,speed*dt)
  else Terrain.move(H,x*speed*dt,y*speed*dt)
  if(x&&H.atk<=0)H.face=Math.sign(x)
 }
 moving=!!(x||y)
 bound(H)
 if(G.eclipse)eclipseTick(dt)
 if(G.footpath)stepOnLeaf(H)
 H.walk=moving?H.walk+dt*(G.riding!=null?10:13):0
 if(moving&&fxRoll()<dt*9)fx('puff',H.x-14*x,H.y,'#fff7c3',.4,8)
 let all=friends(),[allies,rear]=ranks(all,dt),party=[H,...allies]
 if(!G.campHint&&all.length>allies.length+rear.length&&!G.flank&&!G.raid&&!G.tide&&!G.siege.length&&!G.blasts.length&&(!toast||toast.t<=0)){
  G.campHint=true
  msg('정원 초과 동료는 야영지로  ·  군단에서 3명 고정',cyan,3.8)
 }
 if(!G.realm&&flankTick(dt,all,rear)){rear=rear.filter(u=>u.hp>0);all=all.filter(u=>u.hp>0)}
 G.peak=max(G.peak,all.length)
 if(!G.realm&&!touring())stormFront(dt,allies);if(mode!=='play')return
 if(!G.realm)for(let i=0;i<4;i++){
  let a=camps[i],v=G.camps[i]
  if(v.won)continue
  if(i===3&&targetCamp()!==3){
   for(let u of party)if(dist(a,u)<427){let aa=ang(a,u);u.x=a.x+cos(aa)*428;u.y=a.y+sin(aa)*428;if(u===H)msg('세 부락을 점령하면 결계가 풀립니다',gold,.8)}
   continue
  }
  if((dist(H,a)<465||G.units.some(u=>u.home===i&&u.hp<u.max))&&!v.awake){v.awake=true;msg(a.name+' 전투 시작!',gold);sound('war')}
  if(!v.awake)continue
  let boss=G.units.find(u=>u.boss&&!u.good&&u.home===i&&u.hp>0)
  if(boss&&boss.hp<=ceilHp(boss)&&v.phase<2){
   v.phase++;msg('호위병을 처치해 족장의 방어막을 깨세요!',gold,2.35)
   for(let j=0;j<4+i;j++){
     let dir=j*TAU/(4+i)+G.time
     let v1=spawn(a.army[(j+v.phase)%8],a.x+cos(dir)*215,a.y+sin(dir)*161,i)
     v1.guard=true;v1.hp=v1.max=round(v1.max*(1.32+chapter*.21+i*.11))
     burst(v1.x,v1.y-30,gold,7)
   }
  }
 }
 const turtle=chapter===1&&!G.camps[0].won&&G.camps[0].phase&&G.units.find(v=>!v.good&&v.k===32&&v.boss&&v.hp>0)
 if(turtle&&!G.sky&&!G.reef&&!G.tide&&!turtle.lotusGift&&G.camps[0].phase>(turtle.tidePhase||0)&&!(turtle.nextTide>G.time)&&dist(turtle,H)<340)summonTide(turtle,G.camps[0].phase,allies)
 if(G.tide){runTide(dt,party);if(mode!=='play')return}
 if(chapter===1&&!G.sky&&!G.tide&&!G.reef&&!G.camps[1].won&&G.camps[1].phase){
  const shark=G.units.find(v=>!v.good&&v.k===40&&v.boss&&v.hp>0)
  if(shark&&!shark.reefGift&&G.camps[1].phase>(shark.reefPhase||0)&&!(shark.nextReef>G.time)&&dist(shark,H)<355)callReef(shark,G.camps[1].phase)
 }
 if(G.reef){reefTick(dt,party);if(mode!=='play')return}
 if(chapter===1&&!G.sky&&!G.tide&&!G.reef&&!G.camps[2].won&&G.camps[2].phase){
  const hawk=G.units.find(u=>u.k===48&&!u.good&&u.boss&&u.hp>0)
  if(hawk&&!hawk.skyGift&&G.camps[2].phase>(hawk.skyPhase||0)&&!(hawk.nextSky>G.time)&&dist(hawk,H)<340)launchSky(hawk,G.camps[2].phase)
 }
 if(G.sky){skyTick(dt,party);if(mode!=='play')return}
 let unlocked=targetCamp()===3
 let enemies=G.units.filter(u=>!u.good&&u.hp>0&&(u.home!==3||unlocked)&&dist(u,H)<1070)
 detonate(dt,enemies,party,rear);if(mode!=='play')return
 let attackable=enemies.filter(v=>!(v.elder&&G.raid?.lock)&&dist(v,H)<[425,260,375][G.order]&&(!v.boss||!ward(v)))
 let t=tier(),spreading=G.siege.some(b=>b.response==='spread')
 const alert=G.blasts.length||G.siege.some(b=>!b.side)
 if(!spreading&&alert)guideTroops(allies)
 else for(const u of allies)if(u.exitRun)delete u.exitRun
 refreshBonds(allies.concat(rear))
 volley(rear,attackable)
 if(bonds[0])heal(H,bonds[0]*dt)
 for(let group of [party,enemies]){
  const tanks=group.filter(u=>u.role===4)
  for(let a of group)a.cover=tanks.some(u=>u!==a&&abs(u.x-a.x)<79&&dist(a,u)<79)
 }
 if(combat<0)heal(H,dt*4)
 for(let u of [...allies,...enemies]){
  if(u.raider&&G.flank?.id===u.id)continue
  magicTick(u,dt);if(u.hp<=0)continue
  u.cd-=dt;u.special-=dt;u.flash=max(0,u.flash-dt);u.atk=max(0,u.atk-dt)
  if(u.wounded>0)u.wounded-=dt
  if(!u.good&&u.habitatId!=null&&!u.regent){
   FieldTactics.cast(u,party,rear)
   if(u.preparing>G.time){u.moving=false;u.walk=0;continue}
  }
  if(G.footpath&&u.good)stepOnLeaf(u)
  if(G.sky?.id===u.id){u.x=G.sky.x;u.y=G.sky.y;u.vx=u.vy=0;continue}
  if(G.reef?.id===u.id){u.x=G.reef.x;u.y=G.reef.y;u.vx=u.vy=0;continue}
  if(G.tide?.id===u.id){u.x=G.tide.x;u.y=G.tide.y;u.vx=u.vy=0;continue}
  if(!u.good&&u.boss&&u.k===24){
   const phase=G.camps[u.home].phase
   if(!G.eclipse&&!u.nightGift&&phase>(u.nightPhase||0)&&!(u.nextNight>G.time)&&dist(u,H)<322)bindLanterns(u,phase)
   if(G.eclipse?.id===u.id){u.vx=u.vy=0;continue}
  }
  if(!u.good&&u.boss&&u.k===16){
   const phase=G.camps[u.home].phase
   if(!G.ore&&!G.mirage&&!u.stoneGift&&phase>(u.orePhase||0)&&!(u.nextOre>G.time)&&dist(u,H)<345)chargeOre(u,phase)
   if(G.ore?.id===u.id){u.vx=u.vy=0;continue}
  }
  if(!u.good&&u.boss&&u.k===8){
   const phase=G.camps[u.home].phase
   if(!G.mirage&&!G.ore&&!u.moonGift&&phase>(u.moonPhase||0)&&!(u.nextMoon>G.time)&&dist(u,H)<363)startMirage(u,phase)
   if(G.mirage?.id===u.id){u.vx=u.vy=0;continue}
  }
  if(u.boss&&!u.good&&u.k===0&&growingCap()){
   const b=growingCap();u.x=b.x;u.y=b.y;u.vx=u.vy=0
   continue
  }
  if((u.alpha||u.regent)&&!u.good&&(channel(u)||u.fracture>G.time)){u.face=H.x>u.x?1:-1;u.moving=false;u.walk=0;continue}
  if(!u.alpha&&(active(u,'수면')||active(u,'기절')))continue
  if(u.k>=128)u.instinct=(u.instinct??1.15)-dt
  u.age+=dt;u.slow=max(0,(u.slow||0)-dt)
  const kin=u.k>>3
  if(kin===0&&!u.boss)heal(u,u.max*.02*dt)
  let dest,speed=u.speed,stop=8,enemy,dd,regroup=u.good&&(G.recall>0||u.retreatUntil>G.time||!!u.exitRun&&!spreading)
  if(u.good){
   u.life=(u.life||0)+dt
   u.t=min(3,t+(u.life>56?1:0));speed=(205+u.speed*.45)*(1+P[5]*.1+.08*bonds[1])
   let i=allies.indexOf(u),a=i*2.4+2.84,rad=[98,77,134][G.order]+min([325,212,350][G.order],[27,19,35][G.order]*sqrt(i))
   dest={x:H.x+cos(a)*rad-H.face*32,y:H.y+sin(a)*rad*.78}
   if(u.retreatUntil>G.time)dest={x:H.x-H.face*62,y:H.y+18}
   let far=dist(u,H)
   if(G.riding!=null&&moving)speed*=1.28
   if(far>665){u.x=dest.x;u.y=dest.y;burst(u.x,u.y,cyan,4)}
   else if(far>465||regroup)speed*=1.62
   else enemy=targeting(u,attackable,G.order===0?450:345)
   if(G.hunt.pursuit?.guide===u.id&&G.hunt.pursuit.stage==='trail'&&!regroup&&!enemy){
    const goal=mythGoal(G.hunt.pursuit),a=ang(H,goal),d=min(124,dist(H,goal))
    dest={x:H.x+d*cos(a),y:H.y+d*sin(a)};speed*=1.6
   }
   if(combat<0)heal(u,dt*.83)
  }else{
   dest={x:u.ox+sin(G.time*.7+u.id)*22,y:u.oy+cos(G.time+u.id)*18}
   let awake=u.band||u.home>=0&&G.camps[u.home].awake
   if(dist(u,dest)<(u.boss?345:510))enemy=targeting(u,party,awake?610:G.realm?414:252)
   if(u.alpha){
    enemy=dist(H,u)<485&&u.escape>=6?H:null
    if(!enemy)dest={x:u.x,y:u.y}
   }
   if(u.regent&&dist(u,H)<535){
    enemy=nearest(u,allies,285)||H
   }
   if(u.pursuer&&dist(u,H)<526)enemy=H
   if(u.trial)enemy=u.elder?H:targeting(u,party,900)||H
   if(u.keeper){
    speed=0;u.vx=u.vy=0
    if(u.age>1.5&&!(u.siege>G.time)){
     u.siege=G.time+3;warn(u,u.x,u.y,142,48,1.23)
    }
   }
   if(u.boss&&awake&&dist(H,dest)<345)enemy=H
   if(u.guard&&dist(H,dest)<520&&dist(u,H)>250)enemy=H
   if(!enemy&&dist(u,dest)>90)speed*=1.36
   if(u.boss&&enemy&&awake&&allies.length>12){
    u.siege=(u.siege??2.2)-dt
    if(u.siege<=0){
     u.siege=5-.45*chapter
     let count=min(7,1+floor(allies.length/21))
     for(let j=0;j<count;j++){
       let p=allies[floor(roll()*allies.length)]
       warn(u,p.x,p.y,114+chapter*9,50+chapter*10,1.5+.25*(j%2))
     }
    }
   }
   if(u.boss&&enemy&&u.special<=0&&awake&&(u.k!==0||dist(H,u)<305)){
    let id=u.home;u.special=3.92-.32*id
    let a=ang(u,H)
    if(u.k===0){rootBloom(u);sound('warn');continue}
    if(id===0||id===2)warn(u,u.x,u.y,id===0?137:173,30+id*5,1.12)
    if(u.k===8)foxVolley(u)
    else if(id===1||id===3){
      for(let j=-1;j<=1;j++)warn(u,H.x+cos(a+PI/2)*j*128,H.y+sin(a+PI/2)*j*128,89,36+id*4,1.12+abs(j)*.24)
      u.volley=.8
    }else if(id===2)for(let j=0;j<5;j++)warn(u,u.x+cos(j*TAU/5+a)*216,u.y+sin(j*TAU/5+a)*216,86,31,1.56)
    else if(dist(u,H)>135)warn(u,H.x,H.y,91,25,1.18)
    sound('warn')
   }
  }
  if(u.volley>0){
   u.volley-=dt
   if(u.volley<=0)for(let j=0;j<12;j++){
    let a=j*PI/6+G.time
    shoot(u,{x:u.x+cos(a),y:u.y+sin(a)},u.home===3?22:15)
   }
  }
  if(u.role===3&&(!u.boss||u.good)&&u.special<=0){
   u.special=.36+roll()*.17
   let v=(u.good?party:enemies).filter(v=>v.hp>0&&v.hp<v.max*.8&&dist(u,v)<192).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]
   if(v){const prior=v.hp;heal(v,v.boss?18:12,true);if(u.good&&v.hp>prior)service(u);u.special=5.8*(u.good?1-bonds[13]*.1:1);fx('beam',u.x,u.y-20,'#b4ffab',.26,2,{to:v})}
  }
  if(u.role===1&&enemy&&!u.boss&&u.cd<.3&&!active(u,'도발')){
    enemy=nearest(u,(u.good?attackable:party).filter(a=>a.hp<a.max*.5),215)||enemy
  }
  if(u.good&&G.tide?.order&&G.tide.slots[u.id]!=null&&!spreading&&!(u.retreatUntil>G.time)){
   dest=floodSlot(G.tide,G.tide.slots[u.id]);enemy=null;stop=3;speed*=1.72
  }else if(u.good&&spreading&&u.evade&&!(u.retreatUntil>G.time)){
   dest=u.evade;enemy=null;if(!regroup)speed*=1.6;stop=2
  }else if(u.good&&u.exitRun&&!spreading&&!(u.retreatUntil>G.time)){
   dest=u.exitRun;enemy=null;stop=2
  }else if(u.good&&G.realm&&G.order===2&&!regroup&&G.mines.some(m=>!m.good&&m.zones?.some(z=>riteContains(z,u)))){
   // A scattered formation spreads perpendicular to a line or away from a disk.
   const m=G.mines.find(m=>!m.good&&m.zones?.some(z=>riteContains(z,u)))
   const z=m.zones.find(z=>riteContains(z,u))
   const a=z.len?z.dir+(sin(ang(z,u)-z.dir)>0?1:-1)*PI/2:ang(z,u)
   dest={x:u.x+cos(a)*96,y:u.y+sin(a)*96};speed*=1.08;enemy=null;regroup=true
  }else if(u.good&&alert&&!regroup){
   // Veterans, rescue, and explicit volley commands above have priority.
   // Infantry step out under their own movement rules, never by immunity.
   const danger=formationDanger(u)
   if(danger){
    const r=danger.r+26,a=ang(danger,u)
    dest={x:danger.x+cos(a)*r,y:danger.y+sin(a)*r}
    // The shortest escape can end inside a tent or behind a barricade.
    // Try the nearest clear sides of the same danger circle before routing.
    if(Terrain.blocked(u,dest)){
     for(const turn of [.35,-.35,.7,-.7,1.05,-1.05]){
      const point={x:danger.x+cos(a+turn)*r,y:danger.y+sin(a+turn)*r}
      if(!Terrain.blocked(u,point)&&!formationDanger(point)){dest=point;break}
     }
    }
    stop=3;speed*=1.24;enemy=null;regroup=true
   }
  }
  if(u.k>=128&&enemy&&!regroup&&u.instinct<=0)wildPower(u,enemy,u.good?attackable:party,u.good?party:enemies)
  if(u.hp<=0)continue
  if(active(u,'공포')&&enemy){dest={x:2*u.x-enemy.x,y:2*u.y-enemy.y};enemy=null}
  let charmed=active(u,'현혹')
  if(charmed)enemy=nearest(u,(u.good?allies:enemies).filter(a=>a!==u),238)
  // The grove telegraphs its ordinary attacks. Leaving range or switching targets cancels the wind-up.
  if(!u.good&&u.k<8&&!u.boss){
   if(!enemy||dist(u,enemy)>=u.range+(enemy.boss?16:0)+6)delete u.prep
   else if(u.cd<=.28&&u.prep!==enemy.id){u.prep=enemy.id;u.cd=.28}
  }
  if(enemy&&!regroup){
   dd=dist(u,enemy);dest=enemy;stop=u.range+(enemy.boss?16:0)
   if(u.good&&u.range>112&&dd<stop*.69&&dist(H,u)<305){
     // Casters step out of the melee, leaving room for front-line fighters.
     const dir=ang(enemy,u)
     dest={x:enemy.x+cos(dir)*stop*.81,y:enemy.y+sin(dir)*stop*.81}
     stop=12;speed*=.62
    }
   if(dd<u.range+(enemy.boss?16:0)+6&&u.cd<=0){
    if(u.prep!=null)delete u.prep
    if(u.good)service(u,true);else u.hits++
    u.cd=u.rate*(active(u,'냉각')?1.68:1)*(active(u,'가속')?.69:1)*(.87+.24*roll())*(u.good?1-.06*bonds[7]:1)*(kin===7&&u.hits%3===0?.5:1);u.atk=.29
    let d=u.dmg*(u.good?1+P[5]*.3+u.t*.17+bonds[14]*.06:1)
    if(u.role===0&&u.hits%3===0)d*=2
    if(kin===1&&(u.good?allies:enemies).some(a=>a!==u&&a.k>>3===1&&dist(u,a)<150))d*=1.18
    if(kin===8&&u.age>10)d*=1.25
    if(kin===10&&u.hits%4===0)d*=1.8
    if(kin===11)d*=1+.6*(1-u.hp/u.max)
    if(kin===13&&u.hp/u.max>.8)d*=1.25
    if(kin===14&&enemy.hp/enemy.max<.5)d*=1.28
    if(charmed){strikeArt(u,enemy,'#ff90ed');hurt(enemy,d*.55,u)}
    else if(u.range>112)shoot(u,enemy,d)
    else{
     fx('swipe',u.x,u.y-18,u.good?cyan:'#ff9258',.18,stop,{dir:ang(u,enemy)})
     impact(u,enemy,d,u.good?enemies:party,53)
     if(u.boss||u.regent&&!u.good||u.role===4)for(let a of u.good?enemies:party)if(a!==enemy&&dist(a,enemy)<(u.regent&&!u.good?116:71))hurt(a,d*(u.regent&&!u.good?.84:.43),u)
    }
    if(!charmed&&u.hp>0)spell(u,enemy,u.good?attackable:party,u.good?party:enemies)
    if(!u.good)combat=4
   }
  }
  if(active(u,'속박')&&!u.alpha)speed=0
  if(active(u,'가속'))speed*=1.34
  let d=dist(u,dest)
  if(abs(dest.x-u.x)>6)u.face=Math.sign(dest.x-u.x)
  u.moving=d>stop+2
  if(u.moving){
    Navigation.walk(u,dest,speed*dt*(u.slow?.62:1),stop);u.walk+=dt*12
  }else u.walk=0
  if(abs(u.vx)+abs(u.vy)>.01)Terrain.move(u,u.vx*dt,u.vy*dt)
  u.vx*=Math.exp(-8*dt);u.vy*=Math.exp(-8*dt)
  bound(u)
 }
 // Resolve only neighboring collision pairs. Dense armies pack more tightly.
 const bins=new Map(),spacing=max(23,48-allies.length*.16)
 for(let b of [H,...enemies,...allies]){
  let gx=floor(b.x/72),gy=floor(b.y/72)
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
   let list=bins.get(gx+di+128*(gy+dj))
   if(!list)continue
   for(let a of list){
    if(airborne(a)!==airborne(b))continue
    let dx=b.x-a.x,dy=(b.y-a.y)*1.26,limit=a===H?57:a.boss||b.boss?61:a.good&&b.good?spacing:40
    if(abs(dx)>limit||abs(dy)>limit)continue
    let d=sqrt(dx*dx+dy*dy)||.1
    if(d<limit){
      let f=min(.49,dt*12)*(limit-d)/d;dx*=f;dy*=f/1.26
      if(a!==H){let resistance=!a.good&&b.good?.06:1;a.x-=dx*resistance;a.y-=dy*resistance}
      b.x+=dx;b.y+=dy
    }
   }
  }
  let key=gx+128*gy
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push(b)
 }
 // Separation and blink skills can put a unit back inside a prop.
 for(const group of [allies,rear,enemies])for(const u of group)Terrain.resolve(u)
 for(let b of G.shots){
  if(b.sideArc)steerFox(b,enemies)
  b.t-=dt;b.x+=dt*b.vx;b.y+=dt*b.vy
  let a=nearest(b,b.good?enemies:party,26)
  if(a){impact(b,a,b.d,b.good?enemies:party);if(b.sideArc)fx('moonRing',a.x,a.y-24,cyan,.29,52);burst(b.x,b.y-24,b.good?cyan:'#ff9057',4);b.t=0}
 }
 G.shots=G.shots.filter(b=>b.t>0)
 for(let b of G.blasts){
  b.t-=dt
  if(b.t<=0&&(b.trial?G.raid&&G.raid.state!=='claim':enemies.some(v=>v.id===b.id&&v.hp>0))){
   if(b.night)fx('duskSeal',b.x,b.y,'#ff798d',.45,b.r)
   if(b.ridge)fx('ridge',b.x,b.y,'#ff9260',.59,b.r)
   if(b.cap)fx('bloom',b.x,b.y,'#ff6a50',.49,b.r)
   fx('ring',b.x,b.y,'#ff973d',.4,b.r);burst(b.x,b.y,'#ffc85c',13,1.6)
   shake=5;sound('hit')
   for(let v of party)if(dist(b,v)<b.r&&!(G.bastion&&!b.cap&&blockShell(v)))hurt(v,b.d*(v===H?1+chapter*.51:.97+chapter*.42),b,152)
  }
 }
 G.blasts=G.blasts.filter(b=>b.t>0)
 G.units=G.units.filter(u=>u.hp>0)
 if(mode==='play'&&typeof Realm!=='undefined'&&Realm.order&&Realm.checkOrder())return
 if(mode==='play'&&(!G.realm&&discover()||G.hunt.checkpoint)){
  delete G.hunt.checkpoint
  save()
 }
 if(mode==='play'&&(G.realm||!G.camps[3].won)&&!G.pending.length)levelCheck()
}
