// Focused simulation checks for rare hunts. Nothing is written to the player's save.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 const tick=(n=1)=>{for(let i=0;i<n;i++)update(1/30)}
 const reload=()=>{
  G.units=G.units.filter(u=>u.hp>0)
  save();init(true)
  assert.equal(mode,'play');armed=true
  return G.hunt.pursuit
 }
 assert.equal(new Set(myths.map(m=>m.k)).size,16)
 assert.equal(new Set(myths.map(m=>m.skill)).size,16)
 // Both opening choices can start before the first kill. No scripted drops or stat overrides.
 for(let first=0;first<2;first++){
  Math.random=rng(35+first);init();G.auto=true
  assert.equal(chooseMyth(3),false)
  assert.ok(chooseMyth(first))
  assert.equal(G.hunt.pursuit.stage,'scout')
  for(let i=0;i<30*300;i++){
   if(mode==='level'){uiTime=1;choose(max(0,G.choices.indexOf(0)))}
   assert.equal(mode,'play')
   if(!G.hunt.pursuit&&!rareEnemy()){
    if(G.prize?.myth!=null&&G.time-G.prize.at<2){
     if(G.prize.joined&&livingMember(G.prize.id)&&!livingMember(G.prize.id).mythUses)launchSortie()
    }else{
     if(mythCount()===4)break
     const next=[first,1-first,2,3].find(n=>!mythRecord(n))
     assert.ok(chooseMyth(next))
    }
   }
   const q=G.hunt.pursuit
   if(q?.stage==='trail'&&!G.march)followMyth(q)
   if(q?.stage==='spring')use(1)
   if(q?.stage==='escaped')followMyth(q)
   const u=rareEnemy()
   keys.KeyJ=!!u
   if(u){
    if(u.seals&&dist(H,u)<256&&!(u.open>G.time))use(1)
    if(dist(H,u)<195&&u.open>G.time)use(2)
    if(H.hp<H.max*.55)use(3)
   }
   tick()
  }
  assert.equal(mythCount(),4)
  assert.ok(G.camps.every(c=>!c.won))
  assert.ok(G.trophies.every(t=>livingMember(t.id)?.mythUses===1))
  console.log('First',first,'time',round(G.time),'kills',G.kills,'lost',G.lost)
 }
 // Isolate each distinct encounter on a liberated map. Move directly to checkpoints
 // and inject hits so every retry, sealed state, pending recruitment and death is covered.
 for(const m of myths){
  Math.random=rng(70+m.n);init();G.units=friends();combat=-1;G.travel.far=3;G.travel.complete=true
  if(m.n<4)assert.ok(changeProvince(1))
  assert.ok(changeProvince(floor(m.n/4)))
  assert.ok(touring()&&chooseMyth(m.n))
  let q=G.hunt.pursuit
  Object.assign(H,mythGoal(q));wildTick(.01)
  const guide=mythGuide(q)
  dismissMyth();assert.ok(chooseMyth(m.n));q=G.hunt.pursuit
  assert.equal(mythGuide(q),guide)
  hurt(guide,1e7,H);tick(21)
  assert.equal(q.stage,'trail')
  assert.ok(livingMember(guide.id))
  if(m.i===0){
   hurt(livingMember(guide.id),1e7,H);tick()
   assert.equal(q.stage,'sign');assert.ok(!livingMember(guide.id))
   tick();const other=mythGuide(q);assert.notEqual(other.id,guide.id)
   hurt(other,1e7,H);tick(21);assert.equal(q.stage,'trail')
  }
  Object.assign(H,mythGoal(q));wildTick(.01)
  assert.equal(q.stage,'spring')
  G.time+=3.3;wildTick(.01)
  assert.equal(q.stage,'battle');assert.ok(!q.ambush)
  const id=rareEnemy().id
  rareEnemy().escape=.001;wildTick(.01);q=reload()
  assert.equal(q.stage,'escaped');assert.ok(!mythRecord(m.n))
  followMyth(q);Object.assign(H,mythGoal(q));wildTick(.01)
  H.dash=.05;wildTick(.01);H.dash=0
  assert.ok(q.ambush);q=reload()
  const foe=rareEnemy()
  assert.equal(foe.id,id);assert.equal(foe.k,m.k)
  hurt(foe,1e7,H);assert.equal(foe.hp,barrier(foe))
  for(let j=0;j<=m.grade;j++){G.time+=3.5;hurt(foe,1e7,H,0,true)}
  assert.equal(foe.hp,0);assert.ok(!reload())
  assert.equal(mythRecord(m.n).id,id);assert.equal(G.pending.filter(p=>p.u.id===id).length,1)
  tick(20);reload()
  const ally=livingMember(id)
  assert.equal(ally.myth,m.n);assert.equal(G.units.filter(u=>u.pursuer===id).length,6)
  assert.equal(sortieLeader(),ally);launchSortie()
  assert.equal(ally.mythUses,1);assert.equal(G.strikeBanner.name,m.skill)
  const lost=G.lost
  cleanMagic(ally);hurt(ally,1e8,H);reload()
  assert.equal(G.lost,lost+1)
  assert.ok(!livingMember(id)&&!chooseMyth(m.n))
  assert.equal(G.comrades[id].myth,m.n)
  assert.equal(mythCount(),1)
 }
 console.log('PASS 16 hunts, rerouting, reloads, sorties and permanent losses')
}
