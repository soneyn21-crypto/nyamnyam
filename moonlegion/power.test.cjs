// Full-health ratings and collision geometry across campaign mirrors and portal worlds.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle','games/soul-legion/guild','games/soul-legion/trails','games/soul-legion/saga','games/soul-legion/realms','games/soul-legion/power'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n;('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(17);init()
 const read=()=>BattleRating.read()
 const score=read()
 assert.equal(score.total,score.hero+score.army)
 assert.equal(score.count,2)
 const state=JSON.stringify([G,legacy])
 for(let i=0;i<10;i++)assert.deepEqual(read(),score)
 assert.equal(state,JSON.stringify([G,legacy]))
 const a=friends()[0]
 a.hp=H.hp=1
 assert.deepEqual(read(),score)
 a.hp=a.max;H.hp=H.max
 a.reserve=true
 const smaller=read()
 assert.equal(smaller.count,1)
 assert.equal(smaller.army+BattleRating.companion(a,BattleRating.context()),score.army)
 a.reserve=false;a.hp=0;assert.deepEqual(read(),smaller)
 a.hp=a.max;a.hits=150
 const promoted=read()
 assert.ok(promoted.army>score.army)
 G.mastery[a.k]=finalEvolution
 assert.ok(read().army>promoted.army)
 G.level=12
 for(let i=0;i<4;i++){
  const prev=read()
  assert(invest(i))
  assert.ok(read().total>prev.total)
 }
 const active=read()
 save();init(true)
 assert.deepEqual(read(),active)
 // Every species has a finite contribution, including each captured boss.
 for(let k=0;k<256;k++){
  const u=spawn(k,0,0,-1,true,k%8===0)
  const n=BattleRating.companion(u,BattleRating.context())
  assert.ok(Number.isSafeInteger(n)&&n>0)
 }
 init()
 function clear(o,u,foot){
  const dx=max(0,abs(u.x-o.x)-o.half),dy=(u.y-o.y)/.7
  assert.ok(dx*dx+dy*dy>=(o.r+foot)**2-.01,o.k+' in '+Terrain.key)
 }
 for(let j=0;j<4;j++){
  configure(j);Terrain.ensure()
  const c=camps[0],y=c.y+(j>=2?190:-190)
  const wall=Terrain.solids.get(Terrain.cell(c.x+206,y)).find(o=>o.k==='barricade')
  assert.equal(wall.y,y)
  H.x=wall.x;H.y=y-90
  assert(Terrain.blocked(H,{x:wall.x,y:y+90}))
  Terrain.move(H,0,113)
  assert.ok(H.y<y);clear(wall,H,17)
  H.x=c.x;H.y=y-45;Terrain.move(H,0,90)
  assert.ok(H.y>y)
  const objects=Terrain.collect(-980,-720,1960,1440)
  for(const kind of ['tree','rock','tent','sign','fence']){
   const o=kind==='tent'?Terrain.collect(c.x-300,c.y-220,600,440).find(a=>a.k===kind):objects.find(a=>a.k===kind)
   if(!o&&j>0&&(kind==='sign'||kind==='fence'))continue // Landmark site replaces this prop.
   assert(o,kind+j)
   for(const u of [H,...friends()]){
    u.x=o.x;u.y=o.y;Terrain.resolve(u)
    if(airborne(u))assert(u.x===o.x&&u.y===o.y)
    else clear(o,u,u===H?17:10)
   }
  }
  assert.ok(objects.some(o=>o.k==='shrub'&&!o.r))
 }
 init()
 const posts=G.posts
 const nearby=()=>Terrain.collect(posts[0].x-100,posts[0].y-150,200,230).some(o=>o.k==='watch')
 assert(nearby())
 G.posts=[]
 assert(!nearby())
 assert(!(Terrain.solids.get(Terrain.cell(posts[0].x,posts[0].y-65))||[]).some(o=>o.k==='watch'))
 G.posts=posts;assert(nearby())
 init();Realm.init()
 for(let w=0;w<8;w++){
  G.realm={w};Terrain.ensure()
  const gate=Realm.sites[w*4].gate
  const area=Terrain.collect(gate.x-1500,gate.y-1500,3000,3000)
  assert.ok(area.some(o=>o.k==='portal'))
  const tree=area.find(o=>o.k==='field'&&o.big)
  assert(tree&&tree.r>0)
  H.x=tree.x;H.y=tree.y-46
  for(let j=0;j<30;j++){Terrain.move(H,0,7);clear(tree,H,17)}
  assert.ok(H.y>tree.y)
 }
 console.log('PASS. Power, 256 species, save, 4 fort mirrors, high-speed collisions and 8 worlds')
}
