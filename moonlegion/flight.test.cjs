// Run with node flight.test.cjs. No art fixtures or generated paths are saved.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle','games/soul-legion/guild','games/soul-legion/trails','games/soul-legion/saga','games/soul-legion/realms','games/soul-legion/power'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n;('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(17);init()
 for(const k of [10,48,57,73,78,90,111,136,140,143,152,159,197,244])assert(airKinds[k],types[k])
 for(const k of [1,5,11,54,58,60,68,91,128,135,144,184,240])assert(!airKinds[k],types[k])
 const c=camps[0]
 Terrain.ensure()
 const wall=Terrain.solids.get(Terrain.cell(c.x+206,c.y-190)).find(o=>o.k==='barricade')
 const start={x:wall.x,y:wall.y-50},goal={x:wall.x,y:wall.y+40}
 // A paired flight and infantry column on each side must separate on
 // approach and all reach the courtyard, even under a shared search budget.
 const troops=[]
 for(let id=0;id<64;id++)troops.push({...start,id,good:id%2===0,k:[68,1,10,136][id%4],detour:0})
 for(let i=0;i<120;i++){
  G.time+=1/30;Navigation.tick()
  for(const u of troops){
   Navigation.walk(u,goal,5,1)
   u.detour=max(u.detour,abs(u.x-wall.x))
   if(airborne(u))assert.equal(u.x,start.x)
   else{
    const dx=max(0,abs(u.x-wall.x)-wall.half),dy=(u.y-wall.y)/.7
    assert(dx*dx+dy*dy>=(wall.r+10)**2-.01)
   }
  }
 }
 for(const u of troops){
  assert(dist(u,goal)<4,u.id+' missing')
  if(!airborne(u))assert(u.detour>=wall.half)
 }
 // Every species uses the same logic on recruitment and after loading.
 for(let k=0;k<256;k++){
  const u=spawn(k,start.x,start.y)
  const flying=airborne(u)
  assert.equal(Terrain.blocked(u,goal),!flying)
  convert(u);assert.equal(airborne(u),flying)
  assert.equal(Terrain.blocked(u,goal),!flying)
 }
 init()
 const bat=spawn(10,H.x+40,H.y);hurt(bat,1e6,H)
 armed=true
 for(let i=0;i<36;i++)update(.02)
 assert(airborne(livingMember(bat.id)))
 save();init(true)
 const ally=livingMember(bat.id)
 assert(ally&&airborne(ally))
 hurt(ally,1e6,H);save();init(true);assert(!livingMember(bat.id))
 // Only the sky mount crosses the entire wall on a straight dash.
 for(const id of [null,0,1,2,3]){
  G.riding=id;Object.assign(H,start);Terrain.ensure()
  Terrain.move(H,0,90)
  assert.equal(H.y>wall.y,id===3)
 }
 G.riding=null;init()
 const rnd=rng(59)
 let nt=0
 for(let j=0;j<12;j++){
  if(j<4){configure(j);G.posts=[];initWar()}
  else G.realm={w:j-4}
  Terrain.ensure()
  const site=j<4?camps[0]:Realm.sites[4*(j-4)].gate
  for(let n=0;n<90;n++){
   const a=rnd()*TAU,d=240+rnd()*290
   const q={x:site.x+(rnd()-.5)*640,y:site.y+(rnd()-.5)*410}
   const u={x:q.x+d*cos(a),y:q.y+d*sin(a),k:0,id:3,good:n%2===0,boss:n%5===0}
   const v={x:q.x-d*cos(a),y:q.y-d*sin(a),k:0,boss:u.boss}
   Terrain.resolve(u);Terrain.resolve(v)
   const r=Terrain.foot(u)
   for(let t=0;t<480&&dist(u,v)>9;t++){
    G.time+=1/30;Navigation.tick()
    Navigation.walk(u,v,6,3)
    assert(!Terrain.crosses(u.x,u.y,0,0,r-.03))
   }
   assert(dist(u,v)<=9,'Blocked path '+j+'/'+n)
   nt++
  }
 }
 // Test the real targeting loop as well. No scripted detour or waypoint.
 for(const allied of [true,false])for(const k of [10,68]){
  init();armed=true;G.guide=G.auto=false;G.units=[];G.nextWave=G.hunt.next=9999
  const tree=Terrain.collect(3400,-1500,200,300).find(o=>o.k==='tree'&&floor(o.x)===3541)
  H.x=tree.x+109;H.y=tree.y+(allied?150:3)
  const u=spawn(k,tree.x-109,tree.y+3,-1,allied)
  u.pursuer=!allied
  const victim=allied?spawn(1,tree.x+109,tree.y+3):H
  if(allied){victim.keeper=true;victim.cd=9999}
  victim.max=victim.hp=2000
  let drift=0,high=false
  for(let i=0;i<180;i++){
   update(1/60)
   drift=max(drift,abs(u.y-tree.y-3))
   if(dist(u,tree)<9)high=true
   if(victim.hp<victim.max)break
  }
  assert(victim.hp<victim.max)
  assert.equal(high,k===10)
  if(k===68)assert(drift>21)
 }
 legacy.saddles={3:true}
 rideMount(3)
 const tree=Terrain.collect(3400,-1500,200,300).find(o=>o.k==='tree'&&floor(o.x)===3541)
 H.x=tree.x;H.y=tree.y
 assert(airborne(H));rideMount(3)
 assert(!airborne(H));assert(!Terrain.crosses(H.x,H.y,0,0,17))
 console.log('PASS.',airKinds.reduce((a,b)=>a+b),'flying species, 64 troops, recruitment, loss, mounts and',nt,'ground routes')
}
