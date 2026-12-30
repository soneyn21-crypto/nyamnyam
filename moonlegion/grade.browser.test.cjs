// Isolated mobile combat fixture with real touch gestures and Web Audio output.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const ev=s=>p.evaluate(s),wait=n=>p.waitForTimeout(n),dir=process.env.GRADE_DIR
  const shot=async name=>{if(dir)await p.screenshot({path:dir+'/'+name+'.png'})}
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  const draw=async()=>{await ev('document.fonts.ready.then(()=>true)');await ev('resize();draw()')}
  const tap=async id=>{
   const xy=await p.evaluate(id=>{
    const t=targets.find(a=>a.id===id)
    if(!t)throw Error('Missing '+id+' '+targets.map(a=>a.id).join())
    return [(t.x+t.w/2)*canvas.clientWidth/W,(t.y+t.h/2)*canvas.clientHeight/B]
   },id)
   await p.touchscreen.tap(...xy);await ev('draw()')
  }
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8879/',{timeout:90000})
  await draw()
  await tap('optManual')
  assert.deepEqual(await ev('[G.auto,G.attackChosen]'),[false,true])
  await ev('mixer.ready')
  assert.deepEqual(await ev('[audioCtx.state,mixer.errors,mixer.playing.length,!!mixer.bank]'),['running',[],2,true])
  await ev(`window.probe=audioCtx.createAnalyser();mixer.master.connect(probe)
  window.peak=()=>{const d=new Float32Array(probe.fftSize);probe.getFloatTimeDomainData(d);return Math.max(...d.map(Math.abs))}`)
  if(dir)await ev(`window.stream=audioCtx.createMediaStreamDestination();mixer.master.connect(stream)
   window.rec=new MediaRecorder(stream.stream);window.buffers=[];rec.ondataavailable=e=>buffers.push(e.data);rec.start()`)
  await wait(1120)
  const field=await ev('peak()')
  assert(field>.0001,'missing field music')
  assert.deepEqual(await ev('[0,6,18,42,82,145].map(hits=>summonGrade({hits}))'),[0,1,2,3,4,5])
  assert.deepEqual(await ev('[{boss:true,k:8},{boss:true,k:24},{alpha:true,grade:0},{alpha:true,grade:2},{vanguard:true}].map(summonGrade)'),[3,4,2,4,1])
  await ev('friends()[0].hits=5')
  await tap('roster')
  await tap('gradesLog');await tap('grades');await tap('grade0')
  await tap('ally1');await tap('chooseCaptain')
  assert.equal(await ev('G.standardId'),1)
  await shot('ranks')
  await p.keyboard.press('v')
  await ev('G.units=friends();G.guide=false;window.foe=spawn(2,H.x+72,H.y);foe.hp=foe.max=10000;draw()')
  for(let i=0;i<3;i++){
   await ev('G.cd[0]=0;hitstop=0')
   await tap(0)
   await ev('balanceMusic(true);for(let j=0;j<14&&H.strike;j++)step(1/60);draw()')
   assert.equal(await ev('H.combo'),i)
   assert.equal(await ev('accent.kind'),i===2?'finisher':'cut')
   if(i===2){await shot('finisher');assert((await ev('hitstop'))>.05)}
   await wait(350)
  }
  assert.deepEqual(await ev('[summonGrade(friends()[0]),friends()[0].service,mixer.intense,!!mixer.last.thud]'),[1,1,true,true])
  await wait(1450)
  const fight=await ev('peak()')
  assert(fight>.0001,'missing battle music')
  console.log({field,fight,war:await ev('mixer.tracks[1].gain.value')})
  if(dir){
   const data=await ev(`new Promise(r=>{rec.onstop=async()=>r([...new Uint8Array(await new Blob(buffers).arrayBuffer())]);rec.stop()})`)
   fs.writeFileSync(dir+'/mix.webm',Buffer.from(data))
  }
  await tap('speaker');await wait(260)
  assert.equal(await ev('muted&&peak()<.0001'),true)
  await tap('speaker');await wait(300)
  assert.equal(await ev('!muted&&peak()>.0001'),true)
  await ev('save()')
  await p.reload();await draw()
  assert.deepEqual(await ev('[G.standardId,summonGrade(livingMember(1)),muted]'),[1,1,false])
  await ev('hurt(livingMember(1),1e6,G.units.find(v=>!v.good));save()')
  assert.deepEqual(await ev('[G.standardId,!!livingMember(1),G.comrades[1].finalGrade]'),[null,false,1])
  await p.reload();await draw()
  assert.deepEqual(await ev('[!!G.standardId,!!livingMember(1),G.lost]'),[false,false,1])
  assert.deepEqual(errors,[])
  console.log('PASS: music, mute, manual combo, promotion, appointment, save, permanent loss')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
