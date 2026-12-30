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
   for(let i=0;i<22;i++)spawn(1,-60,103,-1,true)
   G.units[0].hits=145;reassemble();draw()`)
  assert.deepEqual(await ev('[marching().length,friends().length,commandLimit()]'),[8,24,8])
  await tap('roster');await tap('grades');await shot('roster');await tap('ally1')
  for(let g=0;g<6;g++){
   await tap('previewGrade'+g);await shot('rank'+g)
   assert.deepEqual(await ev('[inspectGrade,summonGrade(livingMember(inspectAlly))]'),[g,5])
  }
  await tap('pinFollower');await tap('honorBack');await tap('grade0')
  await ev('archivePage=2;draw()')
  const id=await ev('targets.filter(t=>/^ally[0-9]/.test(t.id)).map(t=>+t.id.slice(4)).find(id=>livingMember(id).reserve)')
  assert(id)
  await tap('ally'+id);await tap('pinFollower')
  assert.deepEqual(await ev('[G.retinue,marching().length,unitStation(livingMember(inspectAlly))]'),[[1,id],8,'전열'])
  for(const [width,height] of [[320,568],[844,390],[390,844]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(80);await draw()
   await tap('previewGrade5');await shot('myth'+width)
   await tap('previewGrade0');await tap('pinFollower');await tap('pinFollower')
   assert.deepEqual(await ev('G.retinue'),[1,id])
  }
  await reload()
  assert.deepEqual(await ev('[G.retinue,marching().length,friends().length,G.retinue.every(id=>!livingMember(id).rear)]'),[[1,id],8,24,true])
  await ev(`for(const [i,u] of marching().entries()){
   u.hits=honorSteps[[5,0,1,2,3,4,1,0][i]]
   u.x=H.x+[-158,-43,62,172,-172,163,-58,55][i]
   u.y=H.y+[-95,-122,-121,-106,134,158,174,175][i]
  }
  reassemble();draw()`)
  await shot('party')
  assert.deepEqual(errors,[])
  console.log('Six grades, reserve to pinned vanguard, 3 mobile viewports, reload passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
