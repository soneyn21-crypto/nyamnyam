// Touch integration with small deterministic combat fixtures. Full unscripted
// damage and travel through Act II are separately covered by --atlas.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const ev=s=>p.evaluate(s),dir=process.env.RPG_DIR
  const shot=async name=>{if(dir)await p.screenshot({path:dir+'/'+name+'.png'})}
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8896/')
  const draw=async()=>{await ev('document.fonts.ready.then(()=>true)');await ev('muted=true;resize();draw()')}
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
  await draw();await tap('optManual')
  await ev(`G.units=friends();G.guide=false;G.hunt.next=999;G.hunt.tier=3;G.nextWave=999
   window.tick=n=>{for(let i=0;i<n;i++)step(1/60);draw()}
   window.first=spawn(3,76,0);window.foe=spawn(7,170,0)
   foe.hp=foe.max=10000;armed=true;hurt(first,9000,H);tick(51)`)
  assert(await ev('G.leadId===first.id&&!!livingMember(first.id)'))
  await shot('first')
  await ev('for(let k of [5,6,2,1])hurt(spawn(k,70,0),10000,H);tick(47)')
  assert.equal(await ev('newBlood(sortieLeader()).length'),4)
  await shot('squad')
  const hp=await ev('foe.hp')
  await tap('joined')
  assert(await ev('!!G.strikeBanner&&G.sortieReady>G.time&&foe.hp<'+hp))
  assert.equal(await ev('G.strikeBanner.helpers'),4)
  await ev('tick(20)');await shot('power')
  await ev(`G.units=friends();G.xp=0;G.time=12;G.level=20;G.sortieReady=0;effects=[]
   for(let i=0;i<174;i++)spawn(1+i%6,-145+(i%13)*22,105+Math.floor(i/13)*18,-1,true)
   window.fort=spawn(10,256,35);fort.hp=fort.max=50000
   tick(18);save()`)
  assert(await ev('!!ambusher()'))
  const id=await ev('G.flank.id')
  await reload();await ev('window.tick=n=>{for(let i=0;i<n;i++)step(1/60);draw()}');assert.equal(await ev('G.flank.id'),id)
  for(const size of [[320,568],[844,390],[390,844]]){
   await p.setViewportSize({width:size[0],height:size[1]});await p.waitForTimeout(100);await draw()
   await shot('flank'+size[0])
   assert(await ev(`['flank','sortie'].every(id=>{const t=targets.find(t=>t.id===id);return t&&targets.find(a=>t.x+t.w/2>=a.x&&t.x+t.w/2<a.x+a.w&&t.y+t.h/2>=a.y&&t.y+t.h/2<a.y+a.h)===t})`))
  }
  await tap('flank');await ev('tick(22)')
  assert(await ev('!G.flank&&G.flankResult.saved>0'))
  await ev('keys.KeyJ=true;tick(91);keys.KeyJ=false')
  assert.equal(await ev('sortieLeader().id'),id)
  await shot('taken')
  await tap('sortie')
  assert.equal(await ev('G.strikeBanner.id'),id)
  assert(await ev("effects.some(f=>f.kind==='rite'&&f.good)"))
  await shot('reverse')
  await ev('save()');await reload()
  assert(await ev('G.sortieReady>G.time&&sortieLeader().raider'))
  const desktop=await b.newPage({viewport:{width:1280,height:800}})
  await desktop.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await desktop.goto(process.env.GAME_URL||'http://127.0.0.1:8896/')
  await desktop.evaluate('muted=true;G.guide=false;receiveFighter(spawn(2,0,80,-1,true));spawn(7,100,0);resize();draw()')
  assert(await desktop.evaluate(`[4,'sortie'].every(id=>{
   const t=targets.find(t=>t.id===id)
   return t&&targets.find(a=>t.x+t.w/2>=a.x&&t.x+t.w/2<a.x+a.w&&t.y+t.h/2>=a.y&&t.y+t.h/2<a.y+a.h)===t
  })`))
  await desktop.keyboard.press('y')
  assert(await desktop.evaluate('!!G.strikeBanner&&G.charge<100'))
  assert.deepEqual(errors,[])
  console.log('Recruit, tap to cast, reload during ambush, 3 viewport sizes, dash, recruit raider, reverse rite and cooldown reload passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
