// New expedition. Simulated stick, fixed ticks, real touch controls and cold restarts.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const ev=s=>p.evaluate(s),dir=process.env.MYTH_DIR
  const shot=async name=>{if(dir)await p.screenshot({path:dir+'/'+name+'.png'})}
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8930/')
  const draw=async()=>{await p.waitForFunction(()=>!pendingWrites,null,{polling:20});await ev('document.fonts.ready.then(()=>true)');await ev('muted=true;resize();draw()')}
  const reload=async()=>{await p.reload();await draw()}
  const tap=async id=>{
   const xy=await p.evaluate(id=>{
    const t=targets.find(a=>a.id===id)
    if(!t)throw Error('Missing '+id+' '+targets.map(a=>a.id))
    const x=t.x+t.w/2,y=t.y+t.h/2
    if(x<0||y<0||x>W||y>B||targets.find(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)!==t)throw Error('Covered '+id)
    return [x*canvas.clientWidth/W,y*canvas.clientHeight/B]
   },id)
   await p.touchscreen.tap(...xy);await ev('draw()')
  }
  const advance=async (condition,limit=1100)=>{
   const ok=await ev(`(()=>{
    for(let t=0;t<${limit};t++){
     if(mode==='level'){uiTime=1;choose(max(0,G.choices.indexOf(0)))}
     if(${condition}){draw();return true}
     if(mode!=='play')break
     step(1/30)
    }
    draw();return false
   })()`)
   if(!ok){await shot('failed');throw Error(condition+' '+JSON.stringify(await ev('[mode,G.time,H.x,H.y,H.hp,G.hunt.pursuit,rareEnemy()?.hp,G.march,G.kills,armed]')))}
  }
  // The other starting path uses only touch buttons with auto-swing disabled.
  if(process.argv.includes('--manual')){
   await draw();await ev('Math.random=rng(56);init();draw()')
   await tap('optManual')
   await tap('myth');await tap('poster1');await tap('startMyth')
   assert.equal(await ev('G.auto'),false)
   await advance("G.hunt.pursuit.stage==='sign'")
   await advance("G.hunt.pursuit.stage==='trail'|| !G.march")
   for(let i=0;i<10&&await ev("G.hunt.pursuit.stage==='sign'");i++){
    await tap(0); await ev('for(let j=0;j<15;j++)step(1/30);draw()')
   }
   assert.equal(await ev('G.hunt.pursuit.stage'),'trail')
   await tap('mythAction')
   await advance("G.hunt.pursuit.stage==='spring'")
   await tap('mythAction')
   await advance('rareEnemy()&&H.dash<=0')
   await advance('G.time-G.hunt.seen>.65')
   assert.ok(await ev('G.hunt.pursuit.ambush'))
   for(let i=0;i<50&&await ev('!!rareEnemy()');i++){
    if(await ev('rareEnemy().seals && !(rareEnemy().open>G.time)&& G.cd[1]<=0'))await tap(1)
    else if(await ev('G.cd[2]<=0&&rareEnemy().open>G.time'))await tap(2)
    else await tap(0)
    await ev('for(let j=0;j<11;j++)step(1/30);draw()')
   }
   await advance('G.prize?.joined')
   assert.equal(await ev('G.prize.myth'),1)
   await tap('mythAction')
   assert.deepEqual(await ev('[livingMember(G.prize.id).mythUses,G.camps.some(a=>a.won),G.auto]'),[1,false,false])
   assert.deepEqual(errors,[]);console.log('Manual, silk and debut passed',await ev('[G.time,G.kills,G.lost]'))
   return
  }
  await draw();await ev('Math.random=rng(35);init();draw()')
  await tap('myth');await tap('startMyth')
  assert.equal(await ev('G.hunt.pursuit.stage'),'scout')
  await tap('myth');await tap('stopMyth');await tap('panelClose');await tap('auto')
  await ev('pad.x=1;armed=true')
  await advance('G.kills>=3')
  await shot('invitation')
  await tap('myth');await shot('posters')
  await tap('mythPreview');await shot('preview')
  assert.equal(await ev('showPact&&G.trophies.length===0'),true)
  await tap('mythPreview')
  await tap('poster3');await tap('startMyth');assert.equal(await ev('mode'),'command')
  await tap('poster1');await shot('silk')
  for(const [width,height] of [[320,480],[844,390],[390,844]]){
   await p.setViewportSize({width,height});await draw()
   await tap('poster2');await tap('poster1')
   await shot('album'+width)
   assert.ok(await ev('targets.every(a=>a.x>=0&&a.y>=0&&a.x+a.w<=W&&a.y+a.h<=B)'))
  }
  await tap('poster0');await tap('startMyth')
  await advance("G.hunt.pursuit?.guide&&mythGuide(G.hunt.pursuit)&&dist(H,mythGuide(G.hunt.pursuit))<218")
  await shot('scout')
  await advance("G.hunt.pursuit?.stage==='trail'")
  const guide=await ev('G.hunt.pursuit.guide')
  assert.equal(await ev('livingMember(G.hunt.pursuit.guide).good'),true)
  await shot('guide');await reload()
  assert.equal(await ev('G.hunt.pursuit.guide'),guide)
  await tap('mythAction')
  await advance("G.hunt.pursuit.stage==='spring'")
  await shot('spring')
  await tap('mythAction')
  await advance('rareEnemy()&&H.dash<=0')
  const id=await ev('rareEnemy().id')
  assert.ok(await ev('G.hunt.pursuit.ambush&&rareEnemy().escape>21'))
  await advance('G.time-G.hunt.seen>.65')
  await shot('boss')
  await tap(1)
  await advance('rareEnemy()?.seals===0')
  await tap(2)
  await advance('G.prize?.joined')
  assert.equal(await ev('livingMember(G.prize.id).id'),id)
  await advance('G.time-G.prize.at>.29')
  await shot('joined');await reload()
  assert.deepEqual(await ev('[G.trophies.filter(t=>t.myth===0).length,G.units.filter(u=>u.pursuer===G.prize.id).length]'),[1,6])
  await tap('mythAction')
  await advance('livingMember(G.prize.id).mythUses===1')
  await shot('debut')
  await tap('mythInfo');await shot('captured')
  await tap('startMyth');await tap('chooseCaptain');await tap('pinFollower')
  assert.deepEqual(await ev('[G.standardId,G.retinue]'),[id,[id]])
  await shot('hero')
  await tap('panelClose');await reload()
  assert.ok(await ev('G.camps.every(c=>!c.won)&&!mythLock(myths[2])&&G.standardId===G.prize.id'))
  assert.deepEqual(errors,[])
  console.log('PASS. No strongholds, tracker, ambush, seals, recruitment, one sortie, appointment, 3 reloads, 3 layouts.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
