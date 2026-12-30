const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+check.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function check(){
 globalThis.punch=globalThis.sound=()=>{}
 globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(319)
 init();armed=true
 for(let i=0;i<1800;i++)spawn(i%256,40,20,-1,true)
 const list=friends(),ids=list.map(u=>u.id)
 const verify=(cap)=>{
  assert.equal(commandLimit(),cap)
  const [front,rear]=ranks(friends())
  assert.equal(front.length+rear.length,cap)
  assert.equal(new Set(front.concat(rear)).size,cap)
  assert.equal(marching().length,cap)
  assert(front.length<=88&&rear.length<=48)
  assert(front.every(u=>!u.rear&&!u.reserve)&&rear.every(u=>u.rear&&!u.reserve))
  assert(friends().filter(u=>u.reserve).every(u=>u.rear))
  return [front,rear]
 }
 verify(8)
 for(const u of list){delete u.reserve;u.rear=false}
 delete G.retinue;save();init(true)
 verify(8);assert.deepEqual(friends().map(u=>u.id),ids)
 const captain=ids.at(-1),pins=ids.slice(-4,-1)
 const reserve=livingMember(pins[0]);assert(reserve.reserve);reserve.hp=7
 G.standardId=captain;G.retinue=pins.slice()
 const elite=livingMember(ids.at(-6));elite.hits=145
 for(let t of [1,12,24,77,139]){
  G.time=t
  const [front]=verify(8)
  for(const id of [captain,elite.id,...pins])assert(front.includes(livingMember(id)))
 }
 assert.equal(reserve.hp,7)
 // A rare recruit must still be available after four common kills.
 G.welcome={id:ids[201],at:G.time};G.joiners=ids.slice(205,209)
 verify(8);assert(!livingMember(G.welcome.id).reserve);assert(canDeploy(sortieLeader()))
 delete G.welcome;delete G.joiners
 save();init(true)
 assert.deepEqual(G.retinue,pins)
 const dead=livingMember(pins[0]);assert(!dead.reserve)
 hurt(dead,1e6,G.units.find(u=>!u.good))
 assert.equal(G.lost,1);assert.deepEqual(G.retinue,pins.slice(1))
 verify(8);save();init(true)
 assert(!livingMember(dead.id));assert.equal(friends().length,1801)
 assert.deepEqual(G.retinue,pins.slice(1))
 for(let n=1;n<=33;n++){G.level=n;verify(8+2*(n-1))}
 G.camps[0].won=true;verify(75)
 G.travel.far=2;G.travel.frontier={camps:G.camps};verify(99)
 G.travel.complete=true;verify(120)
 G.stars=16
 assert.deepEqual(verify(136).map(l=>l.length),[88,48])
 G.cycle=2;G.travel.complete=false;verify(136)
 console.log('1802 allies: legacy migration, 8–136 deployment, 3 pins, rank priority, travel, permanent loss and automatic replacement OK')
}
