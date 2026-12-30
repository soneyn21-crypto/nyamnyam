// Continuous 32-district playthrough. The driver only moves through portals,
// chooses training, completes the guild board, uses drops and crafts equipment.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle','games/soul-legion/guild','games/soul-legion/trails','games/soul-legion/saga','games/soul-legion/realms'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(+process.argv[2]||17);init();G.auto=true;armed=true
 const build=process.argv[3]||'mixed',fast=process.argv.includes('--fast'),hz=fast?14:30
 // For quick paired balance probes only, skip intermediate writes. The
 // default journey uses the live save path. Both end on a cold load.
 const commit=save
 if(fast)save=()=>{}
 let first757,totalMoves=0
 const rush=process.argv.includes('--story'),rebuild=process.argv.includes('--rebuild')
 let relief=0
 const nights=process.argv.includes('--skies')
 function play(){
   if(mode==='level'){uiTime=1;choose(max(0,G.choices.indexOf([0,5,6,4][G.level%4])))}
   if(mode==='defeat'){returnToCamp();armed=true}
   if(mode!=='play')throw Error(mode)
   if(sparePoints()&&build!=='none')invest((build==='hero'?0:build==='army'?2:G.level%4>1?2:0)+G.level%2)
   const b=Realm.danger()
   if(G.units.some(u=>!u.good&&u.hp>0&&dist(u,H)<190)){
    keys.KeyJ=true
    if(b&&dist(H,b)<200&&channel(b))use(1)
    if(!b||dist(b,H)<240)use(2)
    if(H.hp<.7*H.max)use(3)
    if(G.charge>99)ultimate()
    if(G.sortieReady<=G.time)launchSortie()
   }else keys.KeyJ=false
   update(1/hz)
   if(first757==null&&G.kills>=757){first757=G.lost;console.log('milestone',G.kills,'losses',first757)}
 }
 function work(w,i){
   const from=G.time,old=Guild.report(w).got[i]
   const started=Guild.go(w,i)
   assert(started,'Cannot start '+i+' '+Realm.block())
   while(G.time-from<180){
    if(mode==='defeat'){returnToCamp();armed=true;Guild.go(w,i)}
    play()
    if(mode==='play'&&!G.march&&!Realm.order&&!Realm.block()&&!G.pending.length&&Guild.report(w).got[i]>old)return
   }
   throw Error(JSON.stringify([w,i,old,G.time,H.x,H.y,G.march,Realm.order,Realm.block(),Guild.warrant(w),Guild.record(w),G.units.filter(u=>u.contract).map(u=>[u.id,u.hp,u.x,u.y]),G.realm.site]))
 }
 function explore(w,j){
  const start=G.time,record=()=>Saga.record(w)
  if(!Saga.go(w,j))throw Error('Route locked '+[w,j,Realm.block()])
  let fails=0,last=0
  while(G.time-start<(nights?1200:rebuild?650:340)){
   if(rebuild&&mode==='play'&&!Realm.order){
    if(G.realm?.resupply!=null){
     if(Realm.line()>=min(commandLimit(),32)||!Realm.gap()){
      if(!Realm.block())Saga.go(w,j)
     }else if(!G.march)Realm.follow(true)
     play();continue
    }
    if(G.realm?.duelist&&Realm.line()<6&&!Realm.block()){
     if(Saga.restock()){relief++;play();continue}
    }
   }
   if(mode==='defeat'){
    returnToCamp();armed=true;fails++
    if(rebuild&&Realm.line()<10&&Saga.restock()){relief++;play();continue}
    Saga.go(w,j)
   }
   if(mode==='play'&&record().mask&1<<j){
    if(!Realm.block()&&!G.pending.length)break
   }else if(mode==='play'&&Saga.ready(w,j)){
    const {b,s}=Saga.board(w,j),path=Trails.solve(b,s)
    assert(path?.length)
    totalMoves+=path.length
    for(const p of path)assert(Saga.press(w,j,p))
   }else if(mode==='play'&&!G.march&&!Realm.order&&G.time>last+2){
    last=G.time
    if(G.realm.trip==null)Saga.go(w,j)
    else Saga.walk(w,j)
   }
   play()
  }
  console.log('FOG',w,j,round(G.time),round(G.time-start),'s',totalMoves,'inputs',fails,'falls')
  assert(record().mask&1<<j,JSON.stringify([w,j,G.time,H.x,H.y,mode,G.march,Realm.order,G.realm.trip,G.realm.duelist,record().trips[j],Saga.point(w,j)]))
 }
 for(let w=0;w<8;w++){
 const start=G.time
 for(let j=0;j<4;j++){
  let n=w*4+j
  assert(Realm.gate(n),Realm.sites[n].name+' '+Realm.block())
  let from=G.time,first=G.lost,deaths=0
  for(let t=0;t<hz*300;t++){
   if(mode==='defeat')deaths++
   if(mode==='play'&&Realm.progress(n).wins){
    if(!Realm.block()&&G.time-G.realm.reward.at>2)break
   }else if(mode==='play'&&!G.march)Realm.follow()
   play()
  }
  console.log(n,G.kills,G.lost,Realm.line(),Realm.sites[n].name,types[Realm.sites[n].k],Math.round(G.time-from),'s, lost',G.lost-first,'falls',deaths)
  assert.equal(Realm.progress(n).wins,1,Realm.sites[n].name)
 assert(!G.camps.some(c=>c.won))
 assert(G.history[Realm.sites[n].k]>0)
 }
 assert(!Realm.open(w+1),'Boss-only route unexpectedly open')
 for(const i of rush?[5]:[5,1,2,3,0,4]){
  while(!Guild.report(w).done[i]){
   if(i===4){
    const a=Guild.record(w),piece=a.ranks.indexOf(min(...a.ranks))
    if(!Guild.craft(w,piece))work(w,3)
   }else work(w,i)
  }
  assert(Guild.claim(w,i))
  console.log('quest',w,i,round(G.time-start),Guild.tally(w).join('/'))
 }
 assert(!Realm.open(w+1),'Journal alone cannot finish a story')
 for(let j=0;j<8;j++)explore(w,j)
 assert(Saga.upgrade(w))
 for(let i=0;i<3;i++){
  if(!Guild.record(w).ranks[i])assert(Guild.craft(w,i))
  if(G.gates.guild.wear[i]!==w)assert(Guild.equip(w,i))
 }
 assert(Realm.open(w+1))
 console.log('WORLD',w,round(G.time-start),round(G.time),'s',G.kills,'kills',G.lost,'lost',friends().length,'party',encodeExpedition(G).length,'chars',G.level,'level')
 }
 if(nights){
  assert(rebuild)
  // The actual first-clear party carries on. No time jumps, new equipment,
  // gifted XP, strength overrides, or forced guide unlocks.
  const route=[0,1,2,3,4,5,6,7,1,3,5,7]
  for(const [sky,w] of route.entries()){
   const time=G.time,casualties=G.lost,falls=G.falls||0
   assert(Saga.ascend(w,sky))
   for(let j=0;j<8;j++)explore(w,j)
   assert.equal(Saga.badges(sky),1)
   if(G.gates.saga.crest!==sky)assert(Saga.select(sky))
   assert.equal(G.gates.saga.stars,sky+1)
   console.log('SKY',sky,w,round(G.time-time),'s',G.lost-casualties,'losses',(G.falls||0)-falls,'falls',totalMoves,'inputs')
   save=commit;save();assert(!saveFailed)
   init(true);armed=true;assert.equal(G.gates.saga.crest,sky)
   if(fast)save=()=>{}
  }
 }
 assert.equal(Realm.found(),32)
 save=commit
 assert(Realm.gate(-1))
 assert(!saveFailed)
 init(true)
 assert.equal(mode,'play')
 assert(!G.realm&&!G.camps.some(c=>c.won))
 assert.equal(Realm.found(),32)
 console.log('resupplies',relief)
 console.log('PASS 32 field bosses, return and reload. Level',G.level,'kills',G.kills,'lost',G.lost,'seconds',G.time)
}
