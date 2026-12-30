// Regression for species-shared cooldowns on every supply evolution.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(45)
 init()
 let routes=0,total=0
 for(const t of techniques)for(let j=0;j<4;j++){
  const k=t.k
  G.paths[k]=j;G.mastery[k]=finalEvolution
  const [b,end]=routeOf(k)
  total++
  if([t.base,b.effect,end].includes('급양'))routes++
  G.units=[];G.spellTime={};G.casts={};G.castAt={}
  const team=Array.from({length:8},(_,i)=>spawn(k,i,0,-1,true)),v=spawn(9,15,12)
  v.hp=v.max=1e8
  for(let i=0;i<600;i++){
   G.time=i/30
   spell(team[i%8],v,[v],team)
   effects=[]
   if(i===59)assert.equal(G.casts['a'+k],1,k+'/'+j)
  }
  assert.equal(G.casts['a'+k],5,k+'/'+j)
 }
 assert.equal(total,1024);assert.equal(routes,58)
 G.time=0;G.spellTime={a1:4.2,a2:4.2,a3:4.2};G.castAt={a1:0,a2:0,a3:0}
 const [u,a,b,c,d]=[1,2,2,2,3].map(k=>spawn(k,0,0,-1,true)),v=spawn(0,10,0)
 G.cd[2]=5
 const supply=()=>affect('급양',u,v,[v],[u,a,b,c,d,H],10,true)
 supply()
 assert.deepEqual(G.spellTime,{a1:4.2,a2:2.6,a3:2.6})
 assert.equal(G.cd[2],4.4)
 for(let i=0;i<10;i++)supply()
 assert.deepEqual(G.spellTime,{a1:4.2,a2:2,a3:2})
 G.time=1.99;spell(a,v,[v],[a]);assert.equal(G.spellTime.a2,2)
 console.log(total,'paths OK,',routes,'supply routes OK: 1 cast in 2s, 5 in 20s. Different species supported once per spell.')
}
