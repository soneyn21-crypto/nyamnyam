// Real canvas, deterministic party and camera. Verify touch targets and inspect foreground occlusion.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const ev=s=>p.evaluate(s),dir=process.env.POWER_DIR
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
  await draw()
  await ev(`Math.random=rng(827);init();G.guide=false;G.auto=true;armed=true;muted=true;G.time=12;toast=null
   G.level=9;legacy.ore=50;Terrain.ensure()
   window.tree=Terrain.collect(-800,-550,1700,1300).find(o=>o.k==='tree'&&o.x===29)
   H.x=tree.x;H.y=tree.y+45;H.inv=0;cam.x=tree.x;cam.y=tree.y-45;cam.zoom=1.23
   friends().forEach((u,i)=>{u.x=tree.x+(i?1:-1)*117;u.y=tree.y+88})
   draw()`)
  await shot('front')
  await ev('H.y=tree.y-72;draw()')
  await shot('back')
  assert.equal(await ev('!!canopyLayer'),true)
  await ev('H.x=cam.x=-617;H.y=cam.y=-178;moving=true;draw()')
  await shot('lake')
  await ev('H.x=cam.x=tree.x;H.y=tree.y-72;cam.y=tree.y-45;moving=false;draw()')
  const rating=()=>ev('BattleRating.read()')
  const old=await rating()
  await tap('power');await tap('stat0')
  assert.ok((await rating()).hero>old.hero)
  await tap('stat2')
  assert.ok((await rating()).army>old.army)
  await shot('stats');await tap('statsDone')
  await tap('armory');await tap('slot0');await tap('gear0')
  const [before,after]=await ev('fitting.scores')
  assert.equal(before,(await rating()).total);assert.ok(after>before)
  await shot('forge');await tap('forge')
  assert.equal(after,(await rating()).total)
  await tap('forgeClose')
  await ev('save()');await draw();await reload()
  assert.equal(after,(await rating()).total)
  await ev(`for(let i=0;i<6;i++){
    const u=spawn(2+i,H.x+160,H.y,-1,true)
    u.hits=i*30
   }
   armed=true;G.guide=false;draw()`)
  await tap('roster')
  for(let i=0;i<3;i++)await tap('sort')
  assert.equal(await ev('squadSort'),3)
  const first=await ev("targets.find(t=>/^ally/.test(t.id)).id")
  assert.equal(await ev(`(()=>{
   const ctx=BattleRating.context(),score=u=>BattleRating.companion(u,ctx)
   return score(livingMember(${first.slice(4)}))===max(...friends().map(score))
  })()`),true)
  await shot('roster');await tap(first);await shot('detail');await tap('honorBack');await tap('panelClose')
  for(const [width,height] of [[320,480],[844,390]]){
   await p.setViewportSize({width,height});await draw()
   await tap('power');await shot('stats'+width);await tap('statsDone')
   await tap('armory');await shot('forge'+width);await tap('forgeClose')
  }
  assert.deepEqual(errors,[])
  console.log('PASS. Front and back, 3 layouts, stat split, forge projection, save, squad sorting')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
