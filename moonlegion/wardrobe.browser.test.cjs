// Store preview and isolated fake provider only. Never contacts an ad or store network.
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
  await draw();await tap('optManual');await tap('camp');await tap('wardrobe')
  await tap('look4')
  assert(await ev('!targets.some(t=>["own","try","wear"].includes(t.id))'))
  await tap('look1');assert(await ev('!targets.some(t=>t.id==="wear")'))
  await ev('G.kills=12;collectGifts();draw()')
  await tap('wear');await tap('campClose');await reload()
  assert.equal(await ev('boutique.look()'),1)
  const snapshot='[G.kills,G.lost,G.time,G.level,H.hp,H.max,G.perks,G.stars||0,legacy.equip,legacy.ranks,legacy.ore,friends().map(u=>[u.id,u.dmg,u.max])]'
  const ref=await ev(snapshot)
  const url=new URL(p.url());url.searchParams.set("shop","demo")
  await p.goto(url.href);await draw();await tap('camp');await tap('wardrobe')
  await tap('look4');await shot('closet')
  await tap('try');await tap('cancelOffer')
  assert.equal(await ev('boutique.look()'),1)
  await tap('try');await ev('window.retryAction=targets.find(t=>t.id==="finishOffer").act')
  await tap('finishOffer')
  const item='localStorage.getItem(saveKey+"-wardrobe-demo-v1")',before=await ev(item)
  await ev('retryAction()')
  assert.equal(await ev(item),before)
  assert.equal(await ev('boutique.look()'),4)
  await reload();assert.equal(await ev('boutique.look()'),4)
  await ev('window.realNow=Date.now;Date.now=()=>realNow()+86400001')
  assert.equal(await ev('boutique.look()'),0)
  await ev('Date.now=realNow')
  await tap('camp');await tap('wardrobe');await tap('look5');await shot('butterfly')
  await tap('own');await shot('offer');await tap('cancelOffer')
  assert.equal(await ev(item),before)
  await tap('own');await tap('finishOffer')
  assert.equal(await ev('boutique.look()'),5)
  await tap('campClose');await shot('dressed')
  await reload();await tap('camp');await tap('wardrobe');await tap('restore')
  assert(await ev('boutique.look()===5&&!targets.some(t=>t.id==="own")'))
  assert.deepEqual(await ev(snapshot),ref)
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8896/');await draw()
  assert.equal(await ev('boutique.look()'),0)
  assert.deepEqual(await ev(snapshot),ref)
  assert.deepEqual(errors,[])
  console.log('Free grant, no real payment, opt-in, cancel, duplicate, expiry, mock ownership, restore and zero power changes OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
