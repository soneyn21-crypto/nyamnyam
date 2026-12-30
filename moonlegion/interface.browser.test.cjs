// Exercise the mobile HUD and command panels with real pointer events, independently of the battle clock.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const ev=s=>p.evaluate(s)
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8920/')
  const draw=async()=>{await ev('document.fonts.ready.then(()=>true)');await ev('muted=true;resize();draw()')}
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
  await draw();await tap('optManual')
  const check=async title=>{
   const errors=await ev(`targets.flatMap((a,i)=>{
    const r=[]
    if(a.x<0||a.y<0||a.x+a.w>W||a.y+a.h>B)r.push('clipped '+a.id)
    for(const b of targets.slice(i+1)){
     if(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>.1&&
        Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>.1)r.push(a.id+' overlaps '+b.id)
    }
    return r
   })`)
   assert.deepEqual(errors,[],title+' '+JSON.stringify(p.viewportSize())+' '+errors)
  }
  const key=async k=>{await p.keyboard.press(k);await ev('draw()')}
  await ev(`G.units=friends();G.guide=false;G.hunt.next=999;G.nextWave=999;armed=true
   for(let j=0;j<256;j++)spawn(j,15,12,-1,true)
   G.units[0].hits=145;G.units[1].hp=1;G.retinue=[1];reassemble();draw()`)
  const routes={squad:8,bag:3,camp:11,map:0,hunt:4,voyage:6,evo:1,bond:2,codex:'book',log:8,saddle:11,career:5}
  for(const [id,k] of Object.entries(routes)){
   await tap('menu');await check('hall');await tap('menu-'+id)
   assert.equal(await ev("mode==='command'?tab:mode"),k,id)
   if(id==='saddle')assert.equal(await ev('campPage'),1)
   await key('Escape');assert.equal(await ev('mode'),'play')
  }
  for(const [width,height] of [[320,480],[390,844],[844,390],[1280,800]]){
   await p.setViewportSize({width,height});await draw()
   await tap('menu');await check('hall')
   const before=await ev('G.time')
   await ev('for(let i=0;i<120;i++)step(1/60)')
   assert.equal(await ev('G.time'),before)
   await tap('returnPlay');await tap('roster');await check('squad')
   await tap('nextPage');await tap('skipAhead');assert.equal(await ev('archivePage'),11)
   await key('ArrowLeft');assert.equal(await ev('archivePage'),10)
   await tap('skipBack');assert.equal(await ev('archivePage'),0)
   await tap('sort');await tap('sort')
   assert.equal(await ev("targets.find(t=>/^ally/.test(t.id)).id"),'ally2')
   await tap('filter1');assert.equal(await ev('squadPages'),1)
   await tap('filter2');assert.ok(await ev('squadPages>10'))
   await tap('filter3');await tap('grade5');await tap('ally1');await check('detail')
   await tap('previewGrade0');await tap('honorBack')
   assert.deepEqual(await ev('[squadFilter,archiveGrade]'),[3,5])
   await tap('panelClose');await tap('armory')
   const original=await ev('JSON.stringify([legacy.equip,legacy.ore,legacy.ranks])')
   for(const [slot,k] of [[3,11],[1,4],[2,7],[0,0]]){
    await tap('slot'+slot);await tap('gear'+k);await check('forge')
    assert.equal(await ev('pick'),k)
    await tap('previewUp')
   }
   assert.equal(await ev('JSON.stringify([legacy.equip,legacy.ore,legacy.ranks])'),original)
   await tap('forgeClose');assert.equal(await ev('mode'),'play')
  }
  await key('Tab');assert.equal(await ev('tab'),12)
  await key('Tab');assert.equal(await ev('mode'),'play')
  await ev('step(1/60)');assert.ok(await ev('G.time>0'))
  assert.deepEqual(errors,[])
  console.log('PASS 12 menu routes, frozen clock, 258 allies, sort/filter/page, preview, 4 touch layouts')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
