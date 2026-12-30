// Exercise the natural seal, recruitment and touch controls on an isolated field.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[],ev=s=>p.evaluate(s)
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  const shot=async name=>{if(process.env.DUEL_SHOTS)await p.screenshot({path:process.env.DUEL_SHOTS+'/'+name+'.png'})}
  const tap=async id=>{
   const pos=await p.evaluate(id=>{
    const a=targets.find(t=>t.id===id)
    if(!a||a.x<0||a.y<0||a.x+a.w>W||a.y+a.h>B)throw Error('Invalid target '+id)
    const x=a.x+a.w/2,y=a.y+a.h/2
    if(targets.find(z=>x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h)!==a)throw Error('Overlap '+id)
    return [x*canvas.clientWidth/W,y*canvas.clientHeight/B]
   },id)
   await p.touchscreen.tap(...pos);await ev('draw()')
  }
  const advance=async condition=>{
   const ok=await ev(`(()=>{
    for(let t=0;t<850;t++){
     if(mode==='level'){uiTime=1;choose(max(0,G.choices.indexOf(0)))}
     if(${condition}){draw();return true}
     if(mode!=='play')break
     step(.033)
    }
    draw();return false
   })()`)
   if(!ok){await shot('fail');console.log(await ev('[mode,H.hp,G.time,G.march,G.hunt,rareEnemy()?.hp,G.prize]'));throw Error(condition)}
  }
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8774/',{timeout:90000})
  await ev('document.fonts.ready.then(()=>true)')
  await ev(`muted=true;Math.random=rng(579);init();G.units=friends();armed=true;G.guide=false
   G.hunt.tier=0;G.kills=4;G.hunt.visits=[0];G.hunt.next=999;G.nextWave=999
   G.level=9;G.perks[0]=4;G.perks[7]=2;H.max=H.hp=390
   manifestRare(G.fields[0],146,0,{x:140,y:0});draw()`)
  const first=await ev('rareEnemy().id')
  await tap('auto');assert.equal(await ev('G.auto'),true)
  await tap('quarry')
  await advance('channel(rareEnemy())')
  await tap(1)
  await advance('rareEnemy()?.secret')
  await advance('G.prize?.learned')
  assert.ok(await ev('livingMember('+first+')?.secret&&legacy.rites[2]===1'))
  await shot('learned')
  await tap('trophy')
  assert.ok(await ev('tab===9&&guideIndex===0&&guideGrade===2'))
  for(const [width,height] of [[320,568],[844,390],[390,844]]){
   // The test disables animation frames. Draw only after the resize handler
   // resets the backing canvas so the first capture is never blank.
   await ev("window.resized=false;addEventListener('resize',()=>window.resized=true,{once:true})")
   await p.setViewportSize({width,height})
   await p.waitForFunction(()=>window.resized,null,{polling:20})
   await ev('resize();command(4);draw()')
   await shot('hunt'+width)
   await tap('invite2')
   await shot('guide'+width)
   const before=await ev('JSON.stringify(G)')
   await tap('album')
   await shot('album'+width)
   assert.ok(await ev('tab===10&&legacy.riteSpecies[2]===146&&targets.filter(t=>t.id?.startsWith("medal")).length===16'))
   await tap('medal15')
   assert.ok(await ev('guideIndex===15&&!targets.some(t=>t.id==="duel")'))
   await tap('album')
   await tap('medal2')
   assert.equal(await ev('JSON.stringify(G)'),before)
   await tap('duel')
   assert.ok(await ev('mode==="play"&&G.march.duel===2&&!G.hunt.duels'))
   await p.reload({timeout:90000})
   assert.equal(await ev('muted=true;G.march.duel'),2)
   if(width!==390){
    await p.keyboard.down('a');await ev('armed=true;step(.03)');await p.keyboard.up('a')
    assert.ok(await ev('!G.march&&!G.hunt.duels'))
   }
  }
  await ev('armed=true')
  await advance('rareEnemy()')
  const id=await ev('rareEnemy().id')
  assert.notEqual(first,id)
  assert.ok(await ev('rareEnemy().k===144&&rareEnemy().seals===3&&rareEnemy().escape===22&&G.hunt.duels[0]===2'))
  await shot('arrival')
  await tap('quarry')
  for(let j=0;j<3;j++){
   await advance('rareEnemy()&&dist(rareEnemy(),H)<180&&G.cd[1]<=.001&&!(rareEnemy().open>G.time)'+(j===0?'&&channel(rareEnemy())':''))
   await tap(1)
   await advance('rareEnemy()?.seals==='+ (2-j)+'||G.prize?.id==='+id)
   if(j===0)await shot('intercept')
  }
  await advance('legacy.rites[2]===3')
  await shot('legend')
  assert.ok(await ev('livingMember('+id+')?.secret&&livingMember('+first+')'))
  await tap('trophy')
  assert.ok(await ev('tab===10&&legacy.riteSpecies[2]===144'))
  await shot('king')
  await ev('save()');await p.reload({timeout:90000})
  await ev('muted=true;showFamily(2);draw()')
  await shot('used')
  assert.ok(await ev('legacy.rites[2]===3&&!targets.some(t=>t.id==="duel")&&!challengeDen(2)'))
  await ev('rangeOrder.forEach((f,i)=>noteRite({k:128+8*f+(i%8),grade:i%3,secret:true}));command(10);draw()')
  await shot('complete')
  for(const f of await ev('rangeOrder')){
   await tap('medal'+f)
   assert.ok(await ev('rangeOrder[guideIndex]==='+f+'&&tab===9'))
   await tap('album')
  }
  assert.deepEqual(errors,[])
  console.log('Tap interrupt, rare ally, three layouts, legend invitation, cancel/reload, 3 seals, oath, lock OK',await ev('[G.time,G.kills,G.lost]'))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
