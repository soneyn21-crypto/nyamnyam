// Portal-specific round trips with injected combat and an isolated save.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle','games/soul-legion/guild','games/soul-legion/trails','games/soul-legion/saga','games/soul-legion/realms'].map(n=>fs.readFileSync(process.cwd()+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(17);init()
 const species=Realm.sites.flatMap(s=>[s.k,...s.pack])
 assert.equal(species.length,256)
 assert.equal(new Set(species).size,256)
 assert.equal(Realm.gate(4),false)
 for(let w=0;w<8;w++)assert.equal(new Set(Realm.sites.slice(4*w,4*w+4).flatMap(s=>[...s.pool,...s.chiefs.map(b=>b.k)])).size,64)
 const ids=G.units.map(u=>u.id)
 const allBosses=new Set()
 const cold=()=>{
  save();assert(!saveFailed);init(true)
  assert.equal(mode,'play');armed=true
 }
 function settleSoul(){
  G.units=G.units.filter(u=>u.good&&u.hp>0);G.realm.next=G.time+2
  cold()
  assert.equal(G.pending.length,1)
  for(let j=0;j<21;j++)update(1/30)
  if(mode==='level'){uiTime=1;choose(0)}
  assert(!G.pending.length,JSON.stringify([Realm.current().n,mode,G.pending.map(p=>[p.u.id,p.t]),G.time]))
 }
 for(const s of Realm.sites){
  const n=s.n
  assert(Realm.gate(n),'warp '+n+' '+Realm.block())
  assert.equal(Realm.current(),s)
  assert.equal(Realm.zone(s.den),n)
  for(const a of s.relics){
   assert.equal(Realm.zone(a),n)
   const ore=legacy.ore
   Object.assign(H,{x:a.x,y:a.y});Realm.tick(.03);Realm.tick(.03)
   assert.equal(legacy.ore,ore+4)
  }
  Object.assign(H,s.gate);Realm.refresh()
  const small=G.units.find(u=>!u.good)
  const slot=small.slot
  hurt(small,1e8,H)
  if(n===0){
   assert(!Realm.gate(4)&&G.pending.length===1,'locked transfer must not touch recruits')
   assert(!Realm.gate('0'))
   assert(Realm.gate(-1))
   assert(!G.pending.length&&friends().filter(v=>v.id===small.id).length===1)
   cold();assert(Realm.gate(n))
  }else settleSoul()
  assert(livingMember(small.id))
  G.time=G.gates.slots[slot]-.1;Realm.refresh()
  assert(!G.units.some(u=>u.slot===slot))
  G.time+=.2;Realm.refresh()
  assert(G.units.some(u=>u.slot===slot&&u.id!==small.id))
  assert.equal(Realm.count(n),1)
  for(const c of s.chiefs.slice(0,2)){
   assert.equal(Realm.stage(n),c.i)
   assert(!Realm.ready(n))
   G.gates.log[n].kills=c.need
   Object.assign(H,{x:c.x,y:c.y});Realm.refresh()
   const mid=Realm.boss(n,c.i)
   assert(mid&&mid.k===c.k&&mid.officer===c.i+1)
   hurt(mid,1e8,H);settleSoul()
   assert.equal(Realm.stage(n),c.i+1)
   assert.equal(Realm.wait(n,c.i),64)
   const v=livingMember(mid.id)
   assert.equal(v.max,Realm.stats(n,c.i).pactHp)
   assert.equal(sortieName(v),riteNames[c.rite])
  }
  const entry=G.gates.log[n]
  // Skip the kill quota in this fixture only. The browser test plays it.
  entry.kills=s.need-1;Object.assign(H,s.den);Realm.refresh()
  assert(!Realm.boss(n));entry.kills++;Realm.refresh()
  const b=Realm.boss(n),id=b.id,v=Realm.stats(n)
  assert.equal(b.k,s.k)
  assert(b.hp===v.max&&b.dmg===v.dmg)
  assert(b.hp>v.pactHp&&b.dmg>v.pactDmg)
  b.pulse=0;Realm.tick(.04);assert(channel(b))
  hurt(b,1,H,0,true);assert(!channel(b))
  hurt(b,1e8,H)
  assert.equal(Realm.wait(n),90)
  settleSoul()
  const a=livingMember(id)
  assert(a&&a.max===v.pactHp&&a.dmg===v.pactDmg)
  assert.equal(sortieName(a),riteNames[s.rite])
  assert.equal(Realm.found(),n+1)
  assert(!allBosses.has(id));allBosses.add(id)
  if(!n){
   hurt(a,1e8,{x:H.x,y:H.y,good:false,k:0})
   G.units=G.units.filter(u=>u.hp>0);cold();assert(!livingMember(id))
   assert.equal(G.lost,1)
  }
  G.time=G.gates.log[n].until-.1;Realm.refresh()
  assert(!Realm.boss(n))
  G.time+=.2;Realm.refresh();assert(Realm.boss(n)&&Realm.boss(n).id!==id)
  assert.equal(G.units.filter(u=>!u.good&&u.regent===n+1&&!u.officer).length,1)
  G.shots=[];G.blasts=[];G.mines=[];combat=0
  if(n%4===3){
   // Boss-only clears no longer open a new world. Fill other counters
   // for the portal fixture. guild.test exercises the actual waves.
   assert(!Realm.open(s.w+1))
   const a=Guild.ensure(s.w)
   a.clears.fill(1);a.contracts=16;a.ranks=[3,3,3]
   for(let j=n-3;j<=n;j++){G.gates.log[j].kills+=300;G.gates.log[j].seen|=7<<10}
   assert(!Realm.open(s.w+1))
   Saga.ensure(s.w).mask=127
   assert(Realm.open(s.w+1))
  }
 }
 assert.equal(Realm.found(),32);assert(Realm.open(8))
 assert.equal(Object.keys(G.gates.relics).length,96)
 assert(Realm.gate(-1));cold()
 assert(!G.realm&&!G.camps.some(c=>c.won))
 assert.deepEqual(G.units.filter(u=>!u.good||u.id<=2).map(u=>u.id).sort((a,b)=>a-b),ids.sort((a,b)=>a-b))
 assert.equal(friends().filter(u=>u.regent&&!u.officer).length,31)
 assert.equal(friends().filter(u=>u.officer).length,64)
 // A full set of hidden species can stand in for one boss, never the crown.
 for(let w=0;w<8;w++){
  const n=w*4,q=Realm.quotas[w]
  for(let j=0;j<4;j++)G.gates.log[n+j]={wins:j<q-1?1:0,kills:j<q-1?1000:0,seen:0}
  assert.equal(Realm.open(w+1),false)
  G.gates.log[n].seen=1<<10;G.gates.log[n+1].seen=1<<10
  G.gates.log[n+2].seen=1<<11
  assert.equal(Realm.signs(w),3);assert(!Realm.open(w+1))
  const route=Realm.route(w+1)
  assert.equal(route.from,w);assert.equal(route.boss.n,n+q-1)
  G.gates.log[n+2].seen|=1<<12
  assert.equal(Realm.credit(w),w<7?1:0)
  for(let j=0;j<4;j++)G.gates.log[n+j].seen|=7<<10
  assert.equal(Realm.open(w+1),w<7)
  G.gates.log[n+q-1].wins=1
 }
 assert(Realm.open(8))
 console.log('PASS 256 species, 64 officers, all 32 bosses and pacts, interruption, 96 relics, permadeath, respawn clocks, cold saves and campaign return.')
}
