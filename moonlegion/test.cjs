// Run with node test.cjs. Same simulation as the browser, driven by an automated player.
const fs=require('fs'),assert=require('node:assert/strict')
const files=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle']
const disk=new Map()
const memory={setItem:(k,v)=>disk.set(k,v),getItem:k=>disk.get(k),removeItem:k=>disk.delete(k)}
const strategic=process.argv.includes('--strategy')
new Function('localStorage','assert','strategic',fs.readFileSync(__dirname+'/atlas-driver.cjs','utf8')+'\n'+files.map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')+'\n('+suite.toString()+')()')(memory,assert,strategic)
function suite(){
 globalThis.punch=()=>{};function sound(){} function clearInput(){keys={};held=false;pad.x=pad.y=0}
 globalThis.sound=sound;globalThis.clearInput=clearInput
 Math.random=rng(193)
 init()
 assert.equal(techniques.length,256)
 assert.equal(new Set(techniques.map(t=>t.name)).size,256)
 assert.equal(new Set(techniques.map(t=>t.shape+' '+t.base)).size,256)
 assert.equal(new Set(techniques.flatMap(t=>t.branches.map(b=>b.name))).size,512)
 for(let t of techniques){
  assert.ok(reachText[t.shape]&&traits[t.base]&&tint[t.element])
  assert.notEqual(t.branches[0].effect,t.branches[1].effect)
  for(let b of t.branches){
   assert.equal(new Set([t.base,b.effect,...b.ends]).size,4)
   assert.ok(traits[b.effect]&&b.ends.every(e=>traits[e]))
  }
  for(let j=0;j<4;j++){
   G.units=[];G.spellTime={};effects=[]
   const u=spawn(t.k,0,0,-1,true),foes=Array.from({length:6},(_,i)=>spawn(i,72+24*i,0))
   u.hp*=.61
   for(let v of foes)v.hp=v.max=10000
   G.mastery[t.k]=finalEvolution;G.paths[t.k]=j
   let [branch,end]=routeOf(t.k)
   assert.equal(branch,t.branches[j>>1]);assert.equal(end,branch.ends[j%2])
   spell(u,foes[0],foes,[H,u])
   assert.ok(foes.some(v=>v.hp<v.max),t.name)
   assert.ok(foes.every(v=>Number.isFinite(v.hp+v.x+v.y+v.vx+v.vy+v.cd)))
  }
 }
 assert.equal(G.uses,1024)
 for(let [i,[a,b]] of recipes.entries()){
  let caster=e=>spawn(techniques.findIndex(t=>t.element===e),0,0,-1,true)
  let u=caster(a),v=caster(b),target=spawn(9,15,13)
  target.max=target.hp=1000
  for(let x of [u,v])weave(x,target,[target],[u,v],20)
  assert.equal(G.chains[i],1)
 }
 assert.equal(affinity('물','불'),1.32);assert.equal(affinity('불','물'),.81)
 let p=G.posts[0],armor=fortArmor(0)
 p.ours=true;assert.ok(fortArmor(0)<armor)
 loot(0);legacy.ore=16;forge(3);assert.equal(legacy.ranks[3],2)
 init();assert.equal(legacy.ranks[3],2)
 legacy={ranks:[1,0,0,0,0,0,0,0,0],equip:[0,-1,-1],ore:0,conquests:0}
 console.log('256 skills, 512 branches, 1024 final routes, 6 reactions, siege armor and forging verified')
 Math.random=rng(105)
 assert.equal(atlas.length,256)
 assert.equal(new Set(types).size,256)
 for(let f=0;f<32;f++){
  let family=atlas.filter(a=>a.f===f)
  assert.equal(new Set(family.map(a=>a.role)).size,8)
  assert.equal(family.length,8)
 }
 init();armed=true
 let first=G.units.find(u=>!u.good&&u.k===0),n=first.id
 hurt(first,1000,H);assert.equal(G.pending.length,1);assert.equal(friends().length,2)
 save();init(true);armed=true
 for(let i=0;i<40;i++)update(1/60)
 assert.ok(friends().some(u=>u.id===n))
 let v=friends().find(u=>u.id===n)
 hurt(v,9000,H);heal(v,9000,true);use(3)
 assert.equal(G.lost,1);assert.equal(G.pending.length,0)
 save();init(true);assert.ok(!friends().some(u=>u.id===n))
 for(let i=1;i<8;i++)spawn(i,-120,10,-1,true)
 refreshBonds(friends());assert.equal(bonds[0],2)
 friends().filter(u=>[5,6,7].includes(u.k)).forEach(u=>hurt(u,10000,H))
 refreshBonds(friends());assert.equal(bonds[0],1)
 H.inv=0;hurt(H,100000,v);assert.equal(mode,'defeat')
 init(true);assert.equal(mode,'defeat');restartExpedition();assert.equal(G.kills,1);assert.equal(G.lost,4);assert.ok(!livingMember(n))
 for(let i=0;i<4;i++){
  G.region=i;G.units=[];settle()
  let species=new Set(G.units.map(u=>u.k))
  for(let k=i*32;k<i*32+32;k++)assert.ok(species.has(k))
 }
 console.log('256 species, 8 roles per family, conversion, permanent death, bonds and all garrisons verified')
 if(process.env.CAMPAIGN_SEED)Math.random=rng(Number(process.env.CAMPAIGN_SEED))
 init();armed=true
 let passed=0,countersUsed=0
 const counter=process.argv.includes('--counter')
 // Allow the slower leveling curve a 15-minute window. Still require the full ending.
 for(let i=0;i<30*900;i++){
  if(mode==='level'){uiTime=1;let j=G.choices.indexOf(0);choose(j>=0?j:0);assert.equal(mode,'play')}
  if(mode==='pass'){
   let ids=friends().map(u=>u.id).join()
   save();init(true);assert.equal(mode,'pass')
   uiTime=1;voyage();armed=true;passed++
   assert.equal(friends().map(u=>u.id).join(),ids)
  }
  if(mode!=='play')break
  let id=targetCamp(),boss=G.units.find(u=>u.boss&&u.home===id&&u.hp>0)
  let dest=nearest(H,G.units.filter(u=>u.guard&&u.home===id),710)||boss||camps[id]
  if(strategic){
   G.order=2
   if(G.charge>99&&G.camps[id].awake)ultimate()
   dest=G.posts.filter(p=>!p.claimed&&p.home===id).sort((p,q)=>dist(H,p)-dist(H,q))[0]||dest
  }
  if(counter&&siegeLead()?.t<.47){answerSalvo(false);countersUsed++}
  let d=dist(H,dest),aa=ang(H,dest)
  pad.x=d>70?cos(aa):0;pad.y=d>70?sin(aa):0
  keys.KeyJ=true
  if(d<200||nearest(H,G.units.filter(u=>!u.good),165))use(2)
  if(H.hp/H.max<.6||G.blasts.some(b=>b.t<.32))use(3)
  if(G.blasts.some(b=>b.t<.22&&dist(b,H)<b.r))use(1)
  effects=[];clock+=1/30;update(1/30)
  assert.equal(friends().length+G.pending.length,G.kills+2-G.lost)
  if(i%300===0)console.log(i/30,chapter+1,id,G.level,G.kills,G.lost,friends().length)
 }
 if(counter){assert.ok(countersUsed>0);console.log('Counter volleys:',countersUsed)}
 console.log(mode,passed,chapter+1,G.kills,G.lost,friends().length,'level',G.level,'time',round(G.time),'evolutions',Object.keys(G.mastery).filter(k=>tierOf(k)>0).length,'final',Object.keys(G.mastery).filter(k=>tierOf(k)===2).length)
 assert.equal(mode,'victory');assert.equal(passed,3)
 // Simulate an OS killing the tab without a final pagehide event.
 const survivors=friends().map(u=>u.id),deaths=G.lost,finalRoster=JSON.stringify(G.comrades)
 const previous=G.cycle,finalLegacy=JSON.stringify(legacy)
 init(true);assert.equal(mode,'victory')
 assert.equal(G.lost,deaths);assert.deepEqual(friends().map(u=>u.id),survivors)
 assert.equal(JSON.stringify(G.comrades),finalRoster);assert.equal(JSON.stringify(legacy),finalLegacy)
 assert.ok(changeProvince(3,true))
 init(true);assert.ok(touring()&&G.travel.complete)
 assert.deepEqual(friends().map(u=>u.id),survivors)
 assert.equal(G.lost,deaths);assert.equal(JSON.stringify(G.comrades),finalRoster)
 if(process.argv.includes('--atlas')){atlasJourney();return}
 mode='confirm';restartExpedition();init(true)
 assert.equal(G.cycle,previous+1);assert.equal(G.kills,survivors.length+deaths-2);assert.equal(G.lost,deaths)
 assert.deepEqual(friends().map(u=>u.id),survivors);assert.equal(JSON.stringify(legacy),finalLegacy)
}
