// New expedition. Simulated stick, fixed ticks, real touch controls and cold restarts.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const ev=s=>p.evaluate(s),dir=process.env.LODGE_DIR
  const shot=async name=>{if(dir)await p.screenshot({path:dir+'/'+name+'.png'})}
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8940/')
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
  await draw();await ev('Math.random=rng(17);init();draw()')
  await shot('home');await tap('optAuto');await tap('lodgeShortcut')
  for(const [width,height] of [[320,480],[844,390],[390,844]]){
   await p.setViewportSize({width,height});await draw();await shot('camp'+width)
   assert.ok(await ev('targets.every(a=>a.x>=0&&a.y>=0&&a.x+a.w<=W&&a.y+a.h<=B)'))
  }
  await tap('den7');await shot('stars')
  await tap('den0');await tap('explore')
  await advance('Lodge.trail(0)&&!G.pending.length&&!Realm.block()',1600)
  await tap('portal');await tap('lodge');await shot('ready')
  await tap('explore')
  assert.ok(await ev('G.realm.nest&&G.realm.nest.rank===1'))
  await shot('den')
  await advance('G.realm.nest.mark');await shot('mark')
  await ev('save()');await reload()
  assert.ok(await ev('G.realm.nest.mark'))
  await tap('denAct')
  await advance('G.realm.nest.breaks>0');await shot('fracture')
  for(let i=0;i<90;i++){
   await ev(`(()=>{
    for(let j=0;j<18&&mode==='play'&&!G.realm.nest.done;j++)step(1/30)
    if(mode==='level'){uiTime=1;choose(0)}
    draw()
   })()`)
   if(await ev('G.realm.nest.done||mode==="defeat"'))break
   await tap('denAct')
   if(await ev('G.cd[2]<=0&&!G.realm.nest.mark'))await tap(2)
  }
  await shot('king')
  assert.ok(await ev('G.realm.nest.done'),JSON.stringify(await ev('[mode,G.realm.nest,H.hp]')))
  const id=await ev('G.realm.nest.id')
  await tap('denAct');await reload()
  assert.ok(await ev('!G.realm.nest&&Lodge.record(0).best===1&&Lodge.wait(0)>110&&sortieLeader().id==='+id))
  await ev('armed=true;draw()');await shot('team')
  await tap('portal');await tap('lodge');await shot('next')
  assert.deepEqual(errors,[])
  console.log('PASS. Touch layouts, first officer, live workers, mark, cold reload, interrupt, king, transfer, signature and respawn.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
