const fs=require('fs')
new Function(['art','games/soul-legion/trails'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+'\n('+run.toString()+')()')()
function run(){
for(let w=0;w<8;w++){
 let steps=0,count=0,hi=0,slow=0
 for(let cycle=0;cycle<10;cycle++)for(let j=0;j<8;j++)for(let k=0;k<3;k++){
  const start=performance.now(),b=Trails.build(w,j,k,cycle)
  let s=Trails.initial(b),p=Trails.solve(b,s)
  if(!p||!p.length)throw Error(JSON.stringify(b))
  for(let a of p)s=Trails.move(b,s,a)
  if(!s||!Trails.won(b,s))throw Error('invalid '+[w,j,k,cycle])
  steps+=p.length;hi=max(hi,p.length);count++;slow=max(slow,performance.now()-start)
 }
 console.log(w,steps/count,hi,slow)
}}
// Portal-specific round trips with injected combat and an isolated save.
const assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle','games/soul-legion/guild','games/soul-legion/trails','games/soul-legion/saga','games/soul-legion/realms'].map(n=>fs.readFileSync(process.cwd()+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+depth.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function depth(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(17);init()
 assert(Realm.gate(0))
 const cold=()=>{save();assert(!saveFailed);init(true);assert.equal(mode,'play');armed=true}
 const arrive=(w,j)=>{
  const pos=Saga.point(w,j)
  H.x=pos.x;H.y=pos.y;Saga.tick()
  assert(Saga.ready(w,j))
 }
 const solve=(w,j)=>{
  const {b,s}=Saga.board(w,j),path=Trails.solve(b,s)
  assert(path?.length)
  for(const i of path)assert(Saga.press(w,j,i))
 }
 const kill=()=>{
  const u=G.units.find(v=>v.id===G.realm.duelist)
  u.hp=u.max*.4;const first=u.markRite;Saga.tick()
  assert.notEqual(u.markRite,first)
  hurt(u,1e10,H)
  assert(u.hp<=0);const id=u.id
  G.units=G.units.filter(v=>v.hp>0)
  assert(!G.realm.duelist)
  const before=G.gates.saga.gems
  Saga.win(u);assert.equal(G.gates.saga.gems,before)
  settleArrivals(Infinity)
  assert(livingMember(id)?.sentinel)
  return id
 }
 // Actual moves and treasure. An interrupted trail must not reopen a cache.
 assert(!Saga.go(0,7));assert(Saga.go(0,0))
 const treasure=Saga.cachePoint(0,0);Object.assign(H,treasure);Saga.tick()
 assert.equal(G.gates.saga.gems,3)
 cold();assert(!Saga.cachePoint(0,0));arrive(0,0)
 const {b,s}=Saga.board(0,0)
 assert(Saga.press(0,0,Trails.solve(b,s)[0]));cold()
 assert.equal(Saga.board(0,0).t.moves.length,1)
 const damaged=JSON.parse(JSON.stringify(G))
 damaged.gates.saga.zones[0].trips[0].moves=[b.a]
 assert.throws(()=>checkExpedition(damaged),/sky/)
 solve(0,0);cold()
 const original=Realm.danger()
 original.hp*=.28;Saga.tick()
 const mark=original.markRite
 assert(Saga.restock());cold()
 assert.equal(G.realm.resupply,0)
 assert(Saga.go(0,0));cold()
 assert.equal(Realm.danger().markRite,mark)
 assert.equal(Realm.danger().hp,original.hp)
 assert(!Realm.danger().shield)
 Realm.danger().switched=false

 Realm.order={n:0,k:{resupply:0},until:G.time+10}
 const hero=kill()
 assert.equal(Realm.order,null)
 assert.equal(G.gates.saga.gems,10)
 assert(Saga.upgrade(0));ranks(friends());assert(Saga.linked(0))
 let u=livingMember(hero);u.hp=u.max/2;const old=u.hp
 Saga.trigger(2,[]);assert(u.hp>old)
 hurt(u,1e8,{good:false,x:u.x,y:u.y});G.units=G.units.filter(v=>v.hp>0)
 cold();assert(!livingMember(hero)&&!Saga.linked(0))
 assert.equal(G.gates.saga.ranks[0],1)
 assert(Saga.go(0,1))
 arrive(0,1);solve(0,1);arrive(0,1)
 assert(!Saga.guidePath(0,1))
 const k=Saga.guide(0,1).k,mate=spawn(k,H.x,H.y,-1,true)
 mate.denKind=2;G.gates.field=3
 const gems=G.gates.saga.gems
 assert(Saga.guidePath(0,1));assert(G.realm.duelist)
 assert.equal(G.gates.saga.gems,gems);ranks(friends());assert(!mate.reserve&&!mate.rear)
 kill();assert(!Saga.ascend(0))
 G.level=33;G.xp=618;levelCheck()
 assert.equal(G.xp,18)
 // One genuine last-chapter duel from each constellation. Only earlier
 // chapters are prefilled. Each reward must survive a fresh load.
 const allyCount=friends().length
 for(let i=0;i<12;i++){
  Saga.ensure(0).mask=255
  assert(Saga.ascend(0,i));assert(Saga.complete(0))
  assert.equal(Saga.record(0).mask,0)
  assert(!Saga.ascend(0,i))
  Saga.ensure(0).mask=127
  assert(Saga.go(0,7))
  for(let j=0;j<3;j++){
   arrive(0,7);if(j===1)assert.notEqual(Saga.board(0,7).b.w,0)
   solve(0,7)
  }
  const u=G.units.find(v=>v.id===G.realm.duelist)
  assert.equal(u.skyLaw,i)
  const zones=[];Saga.hazard(u,zones,[])
  if([5,7,8,9].includes(i))assert(zones.length)
  for(const v of [true,false])assert(Saga.ward(u,v,true)>0)
  kill();assert.equal(Saga.badges(i),1)
  if(G.gates.saga.crest!==i)assert(Saga.select(i))
  cold();assert.equal(G.gates.saga.crest,i)
  assert.equal(G.gates.saga.stars,i+1)
  assert.equal(G.gates.saga.rate,.08)
 }
 assert.equal(friends().length,allyCount+12)
 assert.equal(Saga.record(0).medals,4095)
 // Validate all puzzle configurations reachable through the first twelve
 // deep chapters of each region, independently of the combat driver.
 let count=0
 for(let w=0;w<8;w++){
  for(let loop=0;loop<=12;loop++)for(let j=0;j<8;j++)for(let room=0;room<Saga.stages[j];room++){
   const k=Saga.rule(w,j,room,loop)
   const b=Trails.build(k,j,room,loop?loop*8+w:0)
   let state=Trails.initial(b)
   const path=Trails.solve(b,state)
   assert(path?.length&&path.length<256)
   for(const step of path)state=Trails.move(b,state,step)
   assert(Trails.won(b,state));count++
  }
 }
 assert.equal(count,1976)
 // Old journal migration. The portal stays open even before the first new book.
 delete G.gates.saga
 for(let i=0;i<4;i++)G.gates.log[i]={kills:200,wins:1,seen:65535,until:0}
 G.gates.total=4;G.gates.relics=Array(12).fill(true)
 const g=Guild.ensure(0);g.ranks=[2,2,2];g.contracts=16;g.clears.fill(1)
 assert(Guild.report(0).pass);cold()
 assert(Realm.open(1)&&!Realm.open(2)&&!Saga.complete(0))
 console.log('PASS 1920 seed cases and 1976 scheduled boards, cache, illegal-move recovery check, guide, oath, permadeath, 12 deep skies, max-level XP & old portal migration.')
}
