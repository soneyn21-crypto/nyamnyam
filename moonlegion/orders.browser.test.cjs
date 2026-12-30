// Real pointer/key input in a clean Chromium profile. No player saves accessed.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const errors=[]
  for(const [width,height,touch] of [[320,480,true],[390,844,true],[844,390,true],[1280,800,false]]){
   const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
   const ev=s=>p.evaluate(s)
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
   await p.goto(process.env.GAME_URL||'http://127.0.0.1:8879/',{timeout:100000})
   const shot=async n=>{if(process.env.ORDER_SHOTS)await p.screenshot({path:process.env.ORDER_SHOTS+'/'+width+'-'+n+'.png'})}
   const render=async()=>{await ev('document.fonts.ready.then(()=>true)');await ev('muted=true;resize();draw()')}
   const hit=async id=>{
    const xy=await p.evaluate(id=>{
     const t=targets.find(v=>v.id===id)
     if(!t||t.x<0||t.y<0||t.x+t.w>W||t.y+t.h>B)throw Error('Missing or clipped '+id)
     if(targets.some(a=>a!==t&&a.x<t.x+t.w&&t.x<a.x+a.w&&a.y<t.y+t.h&&t.y<a.y+a.h))throw Error('Overlap '+id)
     return [(t.x+t.w/2)*canvas.clientWidth/W,(t.y+t.h/2)*canvas.clientHeight/B]
    },id)
    if(touch)await p.touchscreen.tap(...xy);else await p.mouse.click(...xy)
    await ev('draw()')
   }
   await render();await shot('start')
   if(touch){
    assert.equal(await ev('G.auto'),false)
    await hit('optAuto')
    assert.deepEqual(await ev('[G.auto,G.attackChosen,armed]'),[true,true,false])
    const old=await ev('G.auto')
    await hit('auto');assert.equal(await ev('G.auto'),!old)
    await hit('auto')
   }
   await hit('formation')
   assert.deepEqual(await ev('[G.order,G.orderSeen,armed,H.hp]'),[1,true,false,155])
   await shot('escort')
   await ev('G.camps[0].awake=true;launchBattery(0,friends());G.units[0].hp=1;G.units[0].wounded=3;G.guide=false;armed=true;draw()')
   await shot('siege')
   if(touch)await hit('formation');else await p.keyboard.press('q')
   assert.deepEqual(await ev('[mode,G.order,!!siegeLead(),G.auto]'),['play',2,true,touch])
   await ev('save()')
   await p.reload({timeout:100000});await render()
   assert.deepEqual(await ev('[G.order,G.orderSeen,armed,!!siegeLead()]'),[2,true,false,true])
   await hit('formation')
   assert.equal(await ev('G.order'),0)
   await ev('command(0);draw()')
   await p.keyboard.press('q')
   assert.equal(await ev('G.order'),0)
   await p.close()
   console.log('Orders + siege + reload',width,height)
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
