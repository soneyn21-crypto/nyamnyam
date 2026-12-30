// Paired direct assaults. Same input policy and initial RNG for all six arms per seed.
// node formation-study.cjs SEED ORDER SKILLS [HZ] where 0/1/2 = charge/escort/scatter.
const fs=require('node:fs'),assert=require('node:assert/strict')
const [seed,order,skills,hz=30]=process.argv.slice(2).map(Number)
assert(Number.isInteger(seed)&&[0,1,2].includes(order)&&[0,1].includes(skills)&&[15,20,30,60].includes(hz))
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert','seed','order','skills','hz',source+'\n('+campaign.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert,seed,order,skills,hz)
function campaign(){
 globalThis.punch=globalThis.sound=()=>{}
 globalThis.clearInput=()=>{keys={};held=false;pad.x=pad.y=0}
 Math.random=rng(seed)
 init();armed=true;G.order=order
 let damage=0,lowest=1,choices=0
 const chapters=[]
 for(let i=0;i<hz*600;i++){
  if(mode==='level'){
   assert(!G.blasts.length&&!G.siege.some(b=>!b.side))
   uiTime=1;choose(max(0,G.choices.indexOf(0)));choices++
  }
  if(mode==='pass'||mode==='victory'){
   chapters.push([+G.time.toFixed(2),G.lost])
   const ids=friends().map(a=>a.id)
   save();init(true)
   assert.deepEqual(friends().map(a=>a.id),ids)
   assert.equal(G.order,order)
   if(mode==='pass'){uiTime=1;voyage();armed=true}
  }
  if(mode!=='play')break
  const id=targetCamp(),boss=G.units.find(u=>u.boss&&u.home===id&&u.hp>0)
  const dest=nearest(H,G.units.filter(u=>u.guard&&u.home===id),710)||boss||camps[id]
  const d=dist(H,dest),aa=ang(H,dest)
  pad.x=d>70?cos(aa):0;pad.y=d>70?sin(aa):0
  keys.KeyJ=true
  if(skills){
   if(d<200||nearest(H,G.units.filter(u=>!u.good),165))use(2)
   if(H.hp/H.max<.6||G.blasts.some(b=>b.t<.32))use(3)
   if(G.blasts.some(b=>b.t<.22&&dist(b,H)<b.r))use(1)
  }
  effects=[];clock+=1/hz
  const hp=H.hp
  update(1/hz)
  damage+=max(0,hp-H.hp);lowest=min(lowest,H.hp/H.max)
  if(i%hz===0)assert.equal(friends().length+G.pending.length,G.kills+2-G.lost)
 }
 console.log(JSON.stringify({seed,order,skills,hz,mode,chapters,time:+G.time.toFixed(2),kills:G.kills,lost:G.lost,
  alive:friends().length,damage:round(damage),lowest:+lowest.toFixed(3),choices,evolved:Object.values(G.mastery).filter(n=>n>=finalEvolution).length}))
}
