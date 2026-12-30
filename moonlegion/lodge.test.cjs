// Exercise each optional encounter from a legal party with staged unlock records.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle','games/soul-legion/guild','games/soul-legion/trails','games/soul-legion/saga','games/soul-legion/realms','games/soul-legion/lodge'].map(n=>fs.readFileSync(process.cwd()+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 function cold(){
  save();assert(!saveFailed);init(true);assert.equal(mode,'play');armed=true
 }
 for(let w=0;w<8;w++){
  Math.random=rng(14+w);init();armed=true
  const a=Lodge.lords[w]
  assert(!Lodge.trail(w))
  assert(!Lodge.start(w,[2,1],1))
  G.gates={log:{[w*4]:{kills:10,wins:0,until:0,stage:1}},route:2,frontier:w,slots:{},total:0}
  assert(Lodge.trail(w))
  assert(!Lodge.start(w,[1,2],1))
  assert(!Lodge.start(w,[2,1],2))
  const seen=new Set()
  for(let rank=1;rank<=3;rank++){
   assert(Lodge.start(w,[2,1],rank))
   assert(!Realm.gate(-1))
   const id=G.realm.nest.id
   assert(!seen.has(id));seen.add(id)
   cold()
   let u=G.units.find(u=>u.id===id)
   assert(!u.good&&u.k===a.k&&u.crown===w+1)
   const maxHp=u.hp
   assert.equal(riteFamily(u),a.rite)
   G.time+=2;Lodge.tick(.03)
   const q=G.realm.nest
   assert(q.mark&&channel(u))
   Object.assign(H,q.mark);Lodge.tick(.03)
   assert.equal(q.breaks,1)
   assert(!channel(u)&&u.fracture>G.time)
   u.hp=u.max*.45;G.time=q.next+.1;Lodge.tick(.03)
   assert.equal(channel(u).rite,a.second)
   hurt(u,1e8,H)
   G.units=G.units.filter(u=>u.hp>0)
   assert.equal(G.pending.length,1)
   cold()
   Lodge.leave();cold()
   const v=livingMember(id)
   assert(v&&v.crown===w+1&&v.hp<maxHp&&v.crownRank===rank)
   assert.equal(sortieName(v),a.skill)
   assert.equal(Lodge.record(w).best,rank)
   assert(!Lodge.start(w,[2,1],rank))
   assert.equal(Realm.found(),0)
   // Issue the enemy's signature as an allied sortie.
   const foe=spawn(6,H.x+90,H.y);foe.hp=foe.max=30000
   assert.equal(sortieLeader().id,v.id)
   launchSortie()
   assert(foe.hp<foe.max&&G.strikeBanner.id===id&&G.strikeBanner.name===a.skill)
   hurt(v,1e8,foe)
   G.units=G.units.filter(o=>o.good&&o.hp>0)
   cold();assert(!livingMember(id))
   G.time+=121;G.gates.field=2;G.shots=[];G.blasts=[];G.mines=[];combat=0
  }
  assert.equal(Lodge.record(w).won,3)
  assert.equal(G.lost,3)
  // Restore the line by hunting, then test retreat and rally after defeat.
  const u=spawn(4,H.x+12,H.y)
  Object.assign(u,{habitatId:w*4,slot:'refill'})
  hurt(u,1e8,H);settleArrivals(Infinity)
  assert(Lodge.start(w,[2,1],1))
  Lodge.leave();cold();assert(!G.realm.nest&&!Lodge.wait(w))
  assert(Lodge.start(w,[2,1],1))
  finish(false);returnToCamp();cold()
  assert(!G.realm.nest&&G.units.every(v=>!v.crown))
 }
 console.log('PASS. 8 lairs, 24 ranks, secondary patterns, allied signatures, no duplicate pacts, permanent loss, timers, retreat, defeat and recovery.')
}
