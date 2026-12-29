// Reload a stalled hunt in a clean, isolated mobile browser. Exercise the real frame loop.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const p=await b.newPage({viewport:{width:384,height:700},hasTouch:true,isMobile:true})
  const errors=[],ev=s=>p.evaluate(s)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8774/')
  await p.evaluate(()=>{
   Math.random=rng(4);init();G.time=21;G.kills=27;G.lost=6;G.guide=false;G.level=4;H.max=197;H.hp=192
   H.x=415;H.y=264;G.hunt.next=100;G.nextWave=99
   for(let i=0;i<21;i++)spawn(i%8,80+cos(i)*120,20+sin(i)*100,-1,true)
   G.hunt.tier=1;manifestRare(G.fields[1],184,0,{x:H.x-481,y:H.y+77})
   rareEnemy().escape=5.85;rareEnemy().hp*=.5;rareEnemy().leapAt=G.time+2.5
   G.cd[2]=G.cool[2]=6;save()
  })
  await p.reload()
  await ev('muted=true;draw()')
  assert.deepEqual(await ev('[G.kills,G.lost,friends().length,G.cd[2],rareEnemy().k,armed]'),[27,6,23,6,184,false])
  const tap=async id=>p.touchscreen.tap(...await p.evaluate(id=>{
   const a=targets.find(t=>t.id===id)
   return [(a.x+a.w/2)*canvas.clientWidth/W,(a.y+a.h/2)*canvas.clientHeight/B]
  },id))
  if(process.env.HUNT_SHOT)await p.screenshot({path:process.env.HUNT_SHOT})
  await tap('quarryArrow')
  await p.waitForFunction('armed && G.hunt.tracking && G.time>21.2 && H.x<405',null,{timeout:5000})
  assert.ok(await ev('G.cd[2]<6'))
  await ev('save()')
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.reload()
  await ev('muted=true;draw();window.startX=H.x')
  const cd=await p.context().newCDPSession(p)
  const pt=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:3}]})
  await pt('touchStart',76,590);await pt('touchMove',135,595)
  assert.ok(await ev('step(.016);draw();armed&&!G.hunt.tracking&&H.x>startX'))
  await pt('touchEnd')
  await ev('G.cd[2]=0;draw()')
  await tap(2)
  assert.ok(await ev('step(.016);draw();G.cd[2]>0&&!pad.x&&!pad.y'))
  for(const [width,height] of [[320,480],[384,700],[844,390]]){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>{
    resize()
    const u=rareEnemy()
    for(const prize of [null,{at:G.time-6,k:146,grade:0,id:55}]){
     G.prize=prize
     for(const [x,y] of [[-1,0],[0,-1],[1,0],[0,1],[0,0]]){
      u.x=cam.x+x*W/cam.zoom;u.y=cam.y+y*B/cam.zoom
      targets=[];huntHud()
      const a=targets.find(t=>t.id==='quarryArrow')
      if(!!a!==!!(x||y)||a&&(a.x<0||a.y<0||a.x+a.w>W||a.y+a.h>B))throw Error('Invalid marker at '+[x,y,W,B])
     }
    }
   })
  }
  assert.deepEqual(errors,[])
  console.log('PASS: two reloads, 23 allies, real-time pursuit, joystick override, storm, four edges + center at three viewport sizes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
