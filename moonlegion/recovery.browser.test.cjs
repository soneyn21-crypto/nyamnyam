// Isolated browser profile only. Exercise real storage, pagehide, cold starts and touch.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[],url=process.env.GAME_URL||'http://127.0.0.1:8894/'
  ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
  await ctx.addInitScript(()=>window.requestAnimationFrame=()=>0)
  const p=await ctx.newPage(),ev=s=>p.evaluate(s)
  await p.goto(url,{timeout:90000})
  await p.waitForFunction(()=>!pendingWrites,null,{polling:20})
  assert.equal(await ev('for(let j=0;j<240;j++)step(1/60);localStorage.getItem(saveKey)'),null)
  const cuts=await ev(`(()=>{
   G.kills=777;G.time=100;save()
   const raw=localStorage.getItem(saveKey)
   if(localStorage.getItem(backupKey)!==raw)throw Error('missing mirror')
   const rand=rng(212)
   for(let i=0;i<100;i++){
    const key=saveKey+'-damaged',broken=raw.slice(0,Math.floor(rand()*raw.length))
    localStorage.setItem(saveKey,broken);init(true)
    if(mode!=='play'||G.kills!==777||localStorage.getItem(saveKey)!==raw||localStorage.getItem(key)!==broken)throw Error('cut '+i)
    localStorage.removeItem(key)
   }
   localStorage.removeItem(backupKey)
   const keys=Object.keys(JSON.parse(raw))
   for(const k of keys){
    localStorage.removeItem(backupKey)
    const g=JSON.parse(raw);delete g[k]
    const data=JSON.stringify(g)
    localStorage.setItem(saveKey,data);init(true)
    try{armed=true;step(.02);draw()}catch(e){throw Error(k+' '+e.message)}
    if(mode==='recovery'&&localStorage.getItem(saveKey)!==data)throw Error(k+' overwritten')
   }
   const g=JSON.parse(raw);delete g.camps
   const data=JSON.stringify(g)
   localStorage.setItem(saveKey,data);localStorage.setItem(backupKey,'{')
   init(true);draw()
   for(let i=0;i<310;i++)step(.02)
   dispatchEvent(new Event('pagehide'))
   if(mode!=='recovery'||localStorage.getItem(saveKey)!==data)throw Error('pagehide')
   localStorage.setItem(forgeKey,'{"ore":17}')
   return keys.length
  })()`)
  await p.reload()
  await ev('document.fonts.ready.then(()=>true)')
  assert.equal(await ev('draw();mode'),'recovery')
  await p.keyboard.press('Escape')
  assert.equal(await ev('mode'),'recovery')
  if(process.env.RECOVERY_SHOT)await p.screenshot({path:process.env.RECOVERY_SHOT})
  const xy=await ev('targets.slice(-1).map(t=>[(t.x+t.w/2)*canvas.clientWidth/W,(t.y+t.h/2)*canvas.clientHeight/B])[0]')
  await p.touchscreen.tap(...xy)
  assert.deepEqual(await ev(`draw();[mode,G.kills,JSON.parse(localStorage.getItem(saveKey+'-damaged')).kills,
   localStorage.getItem(saveKey+'-damaged-1'),legacy.ore,legacy.equip[0]]`),['play',0,777,'{',17,0])
  const old=await ctx.newPage()
  await old.goto(url,{timeout:90000})
  await old.waitForFunction(()=>!pendingWrites,null,{polling:20})
  if(await old.evaluate('!!navigator.locks'))assert.equal(await old.evaluate('recovery?.reason'),'busy')
  await ev('G.kills=888;save()')
  // The second tab is already blocked before the asynchronous storage event.
  await old.waitForFunction(()=>JSON.parse(localStorage.getItem(saveKey)).kills===888,null,{polling:20})
  await old.evaluate('G.kills=12;save();dispatchEvent(new Event("pagehide"));draw()')
  assert.deepEqual(await old.evaluate('[mode,JSON.parse(localStorage.getItem(saveKey)).kills]'),['recovery',888])
  assert.equal(await ev('JSON.parse(localStorage.getItem(saveKey)).kills'),888)
  await old.close()
  await ev('finish(false)')
  assert.equal(await ev('localStorage.getItem(saveKey)===localStorage.getItem(backupKey)&&decodeExpedition(localStorage.getItem(saveKey)).fallen'),true)
  await p.reload()
  assert.deepEqual(await ev('[mode,G.kills]'),['defeat',888])
  await ev('restartExpedition()')
  // Simulate a browser refusing backup writes, then denying all writes.
  assert.deepEqual(await ev(`(()=>{
   G.kills=1;save()
   const write=Storage.prototype.setItem
   Storage.prototype.setItem=function(k,v){
    if(k===backupKey||G.kills===3)throw new DOMException('quota','QuotaExceededError')
    write.call(this,k,v)
   }
   G.kills=2;save();G.kills=3;save()
   Storage.prototype.setItem=write
   return [saveFailed,JSON.parse(localStorage.getItem(saveKey)).kills,localStorage.getItem(backupKey)]
  })()`),[true,2,null])
  assert.deepEqual(errors,[])
  console.log('100 cuts,',cuts,'missing top-level keys, dual corruption, cold start, touch archive, partial forge, stale tab, defeat OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
