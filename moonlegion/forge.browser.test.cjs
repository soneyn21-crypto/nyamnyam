// Run with a private Playwright profile against the source server or an isolated packed build.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[],ev=s=>p.evaluate(s)
  const shot=async name=>{if(process.env.FORGE_SHOTS)await p.screenshot({path:process.env.FORGE_SHOTS+'/'+name+'.png'})}
  const tap=async(x,y)=>{await p.touchscreen.tap(x,y);await ev('draw()')}
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0})
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8758/')
  await ev('document.fonts.ready.then(()=>true)')
  // Play from an untouched expedition to the first chief via the armory.
  // This seed also recruits a rare enemy. Its banner must not suppress the armor drop.
  await ev('muted=true;Math.random=rng(888);init();draw()')
  await tap(45,821);assert.equal(await ev('G.auto'),true)
  await tap(220,29);await tap(237,221);await tap(193,655)
  assert.equal(await ev('G.march.fort'),0)
  const result=await ev(`(()=>{
 for(let i=0;i<3150;i++){
  if(mode==='level'){uiTime=1;choose(Math.max(0,G.choices.indexOf(0)))}
  if(mode!=='play')break
  const boss=G.units.find(u=>u.boss&&u.home===0)
  if(G.camps[0].won&&friends().some(u=>u.boss))break
  if(G.hunt.lead)takeScout()
  const prey=rareEnemy()
  if(prey){
   pad.x=pad.y=0
   if(dist(H,prey)<202&&prey.seals&&!(prey.open>G.time))use(1)
  }else if(!G.march||dist(H,camps[0])<175){
   const to=nearest(H,G.units.filter(u=>u.guard&&u.home===0),710)||boss||camps[0]
   let a=ang(H,to)
   pad.x=dist(H,to)>58?cos(a):0;pad.y=dist(H,to)>58?sin(a):0
   if(G.charge>=100)ultimate()
  }
  if(nearest(H,G.units.filter(u=>!u.good),167))use(2)
  if(H.hp<H.max*.62||G.blasts.some(b=>b.t<.32))use(3)
  if(G.blasts.some(b=>b.t<.21&&dist(b,H)<b.r))use(1)
  step(1/30)
 }
 // Re-display both actual rewards together even when the detour ended earlier.
 if(G.prize)G.prize.at=G.time
 let seen=false,original=txt
 txt=(label,...args)=>{if(G.loot&&label===G.loot.text)seen=true;original(label,...args)}
 try{draw()}finally{txt=original}
 return [mode,legacy.equip[1],legacy.ranks[3],seen,friends().some(u=>u.boss),!!G.prize]
})()`)
  assert.deepEqual(result,['play',3,1,true,true,true])
  await shot('chief')
  await ev('localStorage.clear()')
  await p.reload()
  await ev('document.fonts.ready.then(()=>true)')
  await ev('Math.random=rng(55);init();muted=true;draw()')
  await tap(221,29)
  assert.ok(await ev("mode==='command'&&tab===3"))
  await tap(193,655)
  assert.equal(await ev('legacy.ranks[0]'),1)
  const before=await ev('JSON.stringify([G,legacy,clock,localStorage.getItem("legion-forge")])')
  await tap(305,320)
  assert.equal(await ev('forgeRoute(pick).open'),false)
  await tap(195,654)
  assert.equal(await ev('mode'),'command')
  await tap(218,601)
  assert.equal(await ev('fitting.preview'),5)
  await shot('blood')
  await tap(110,602)
  assert.equal(await ev('fitting.effect'),'slash')
  await ev('for(const t of [5,540,1120])animateForge(fitting.start+t)')
  await shot('sweep')
  assert.ok(await ev('animateForge(fitting.start+1600);!fitting.effect'))
  assert.equal(await ev('JSON.stringify([G,legacy,clock,localStorage.getItem("legion-forge")])'),before)
  await tap(195,654)
  await tap(195,321)
  await tap(195,654)
  assert.ok(await ev("mode==='play'&&G.march.fort===1&&dist(G.march,camps[1])===0"))
  await ev('for(let i=0;i<18;i++)step(.016);draw()')
  assert.ok(await ev('H.y>0&&H.x>0'))
  await shot('route')
  await p.keyboard.down('a')
  await ev('step(.016)')
  await p.keyboard.up('a')
  assert.equal(await ev('G.march'),null)
  await ev('loot(1);legacy.ore=45;persist();draw()')
  await shot('drop')
  await tap(225,29);await tap(195,320)
  await tap(195,653)
  assert.deepEqual(await ev('[legacy.equip[0],legacy.ranks[1],legacy.ore]'),[1,1,45])
  await tap(195,653) // acknowledgement
  await tap(195,653)
  assert.deepEqual(await ev('[legacy.ranks[1],legacy.ore]'),[2,30])
  await tap(195,653)
  assert.deepEqual(await ev('[legacy.ranks[1],legacy.ore]'),[2,30])
  await tap(195,653)
  // The former +3 cost no longer buys the upgrade or consumes any ore.
  assert.deepEqual(await ev('[legacy.ranks[1],legacy.ore]'),[2,30])
  await ev('legacy.ore+=5;persist();draw()')
  await tap(195,653)
  assert.deepEqual(await ev('[legacy.ranks[1],legacy.ore]'),[3,0])
  await tap(345,173)
  await p.reload()
  await ev('document.fonts.ready.then(()=>true)')
  assert.deepEqual(await ev('[legacy.equip[0],legacy.ranks[1],legacy.ore]'),[1,3,0])
  // Compare the pixels of the actual knight at fixed pose, time, level and backdrop.
  const counts=await ev(`(()=>{
   const old=c,b=document.createElement('canvas');b.width=232;b.height=158
   c=b.getContext('2d');c.lineJoin=c.lineCap='round'
   const count=[]
   try{
    for(let k=0;k<9;k++){
     const pictures=new Set()
     for(let r=1;r<=5;r++){
      fitGear(k,r);c.clearRect(0,0,232,158)
      withAt(116,140,1,0,()=>hero(1,0,0,1,fitting.b))
      pictures.add(b.toDataURL())
     }
     count.push(pictures.size)
    }
   }finally{c=old}
   return count
  })()`)
  assert.deepEqual(counts,Array(9).fill(5))
  await ev(`init();G.level=8;legacy.ore=900;legacy.ranks.fill(5);legacy.equip=[1,4,8]
    command(3);draw()`)
  await shot('frost')
  await tap(195,654)
  assert.deepEqual(await ev('[legacy.ranks[1],legacy.ore]'),[5,900])
  await tap(237,221)
  assert.equal(await ev('pick'),4)
  await tap(320,221)
  assert.equal(await ev('pick'),8)
  await shot('eye')
  await tap(345,174)
  await ev(`G.units=friends();G.guide=false;G.auto=false;armed=true
   window.testFoe=spawn(5,H.x+110,H.y);testFoe.hp=testFoe.max=1e5;draw()`)
  await tap(326,772)
  await ev('for(let i=0;i<20&&H.strike;i++)step(1/60);draw()')
  assert.ok(await ev("effects.some(f=>f.kind==='slash'&&f.rank===5&&f.weapon===1)"))
  await tap(237,787)
  await ev('hitstop=0;for(let i=0;i<12;i++)step(.016);draw()')
  const trails=await ev("effects.filter(f=>f.kind==='after'&&f.frost===5).length")
  assert.ok(trails>=4&&trails<=6)
  assert.ok(await ev("active(testFoe,'속박')"))
  await shot('dash')
  await ev('G.charge=100;ultimate();effects.find(f=>f.kind==="judgement").t=.77;draw()')
  await shot('ultimate')
  assert.ok(await ev(`[0,1,2,3,4,5,6,7,8].every(k=>{
   legacy.ranks[k]=1;legacy.equip[floor(k/3)]=k;legacy.ore=290
   for(let i=1;i<5;i++)if(!forge(k))return false
   return legacy.ore===0&&legacy.ranks[k]===5&&!forge(k)
  })`))
  for(const [width,height] of [[320,480],[844,390]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(150)
   await ev('resize();command(3);draw()')
   assert.ok(await ev('targets.every(t=>t.x>=0&&t.y>=0&&t.x+t.w<=W&&t.y+t.h<=B)'))
   await shot('view'+width)
  }
  await tap(287,88)
  assert.equal(await ev('pick'),5)
  await tap(740,292)
  assert.equal(await ev('fitting.preview'),1)
  await tap(498,291)
  assert.ok(await ev('animateForge(fitting.start+400);fitting.effect==="slash"'))
  await tap(746,41)
  assert.equal(await ev('mode'),'play')
  await ev('quiet=true;command(3);draw()')
  await tap(657,291)
  assert.equal(await ev('fitting.preview'),1)
  assert.ok(await ev('!fitting.effect'))
  assert.deepEqual(errors,[])
  console.log('9 × 5 distinct rank renders, route and cancellation, locked preview, cost, reload, dash, ultimate, 3 layouts OK. Trail count',trails)
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
