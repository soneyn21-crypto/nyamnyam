// Single fresh Chromium expedition. No imported save, rewards, teleports or modified stats.
// Drive the game through its input vector and abilities, advance fixed ticks, render snapshots.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[],report=[],dir=process.env.ENDING_DIR||'run-ending'
  fs.mkdirSync(dir,{recursive:true})
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   window.requestAnimationFrame=()=>0
   let seed=105
   Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  })
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8796/moonlegion/',{timeout:90000})
  const ev=s=>p.evaluate(s)
  await ev('document.fonts.ready.then(()=>true)')
  await ev('muted=true;draw()')
  assert.deepEqual(await ev('[chapter,G.kills,G.lost,friends().length]'),[0,0,0,2])
  const shot=async name=>p.screenshot({path:dir+'/'+name+'.png'})
  await shot('start')
  await p.keyboard.down('j')
  let passed=0,won=0
  for(let batch=0;batch<220;batch++){
   const r=await p.evaluate(()=>{
    const count=()=>G.camps.filter(a=>a.won).length
    const start=count()
    for(let i=0;i<300;i++){
     if(mode==='level'&&uiTime>=.24)choose(max(0,G.choices.indexOf(0)))
     if(mode==='play'){
      // Equivalent to selecting 산개 and holding J while steering the left stick.
      G.order=2;keys.KeyJ=true
      let id=targetCamp(),boss=G.units.find(u=>u.boss&&u.home===id&&u.hp>0)
      let dest=G.posts.filter(a=>!a.claimed&&a.home===id).sort((a,b)=>dist(a,H)-dist(b,H))[0]||
       nearest(H,G.units.filter(u=>u.guard&&u.home===id),710)||boss||camps[id]
      let d=dist(H,dest),angle=ang(H,dest)
      pad.x=d>70?cos(angle):0;pad.y=d>70?sin(angle):0
      if(G.charge>99&&G.camps[id].awake)ultimate()
      if(!G.cd[2]&&(d<200||nearest(H,G.units.filter(u=>!u.good),165)))use(2)
      if(H.hp/H.max<.6||G.blasts.some(b=>b.t<.32))use(3)
      if(G.blasts.some(b=>b.t<.22&&dist(b,H)<b.r))use(1)
     }
     step(1/60)
     if(friends().length+G.pending.length!==G.kills+2-G.lost)throw Error('Roster mismatch at '+G.time)
     if(!['level','play'].includes(mode)||start!==count())break
    }
    if(marching().length>commandLimit())throw Error('Over deployment cap at '+G.time)
    draw()
    return {chapter:chapter+1,mode,time:+G.time.toFixed(2),forts:count(),level:G.level,kills:G.kills,lost:G.lost,alive:friends().length,pending:G.pending.length,hp:Math.ceil(H.hp)}
   })
   report.push(r)
   fs.writeFileSync(dir+'/summary.json',JSON.stringify(report,null,2))
   const total=passed*4+r.forts
   if(total!==won||!['play','level'].includes(r.mode)){
    won=total;console.log(JSON.stringify(r));await shot(r.mode+'-'+r.chapter+'-'+r.forts)
   }
   if(r.mode==='pass'){
    assert.equal(r.forts,4)
    await ev('for(let i=0;i<30;i++)step(1/60)')
    await p.keyboard.press('Enter');await p.keyboard.up('j');await p.keyboard.down('j')
    passed++;assert.equal(await ev('chapter'),passed)
   }else if(!['play','level'].includes(r.mode))break
  }
  assert.equal(passed,3);assert.equal(won,16);assert.equal(report.at(-1).mode,'victory')
  const roster=await ev('friends().map(u=>u.id)')
  await p.reload({timeout:90000})
  await ev('draw()');await shot('victory-reload')
  assert.equal(await ev('mode'),'victory')
  assert.deepEqual(await ev('friends().map(u=>u.id)'),roster)
  assert.deepEqual(errors,[])
  console.log('PASS – 4 chapters, 16 strongholds, victory and reload')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
