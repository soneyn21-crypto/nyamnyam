// Isolated touchscreen run. Set RITE_SHOTS to an existing directory to inspect the frames.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.env.GAME_URL||'http://127.0.0.1:8758/'
async function check(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[],ev=s=>p.evaluate(s)
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0})
  const shot=async tag=>{if(process.env.RITE_SHOTS)await p.screenshot({path:process.env.RITE_SHOTS+'/rite-'+tag+'.png'})}
  const tap=async(x,y)=>{await p.touchscreen.tap(x,y);await ev('draw()')}
  await p.goto(url)
  await ev('document.fonts.ready.then(()=>true)')
  await ev(`Math.random=rng(87);init();G.units=friends();armed=true;G.guide=false;G.auto=false;G.hunt.next=100000
    manifestRare(G.fields[0],248,2,{x:166,y:-26})
    rareEnemy().pulseAt=0;wildTick(.01);cam.zoom=.88;draw()`)
  const id=await ev('rareEnemy().id')
  await shot('enemy')
  const previous=await ev('JSON.stringify(G)')
  await tap(270,30);await tap(195,430);assert.equal(await ev('tab'),4)
  await shot('hunt')
  await tap(144,264);assert.equal(await ev('tab'),9)
  assert.equal(await ev('guideIndex'),15)
  await shot('guide')
  await tap(195,466)
  assert.ok(await ev('guideProbe&&Math.abs(guideProbe.x)<2'))
  await tap(338,261);assert.equal(await ev('guideIndex'),0)
  await tap(80,341);assert.equal(await ev('guideGrade'),0)
  await tap(309,341);assert.equal(await ev('guideGrade'),2)
  // Compare the exact painted Path2D and simulation masks, including safe ring interiors.
  const result=await ev(`(()=>{
    let n=0
    const probe=document.createElement('canvas').getContext('2d')
    for(let f=0;f<16;f++){
     guideIndex=rangeOrder.indexOf(f);guideProbe=null
     for(let g=0;g<3;g++){
      guideGrade=g
      const m=riteShape(f,{x:-164,y:0},{x:35,y:0},g)
      for(const z of m){
       const endX=z.len?z.x+z.len*Math.cos(z.dir):z.x,endY=z.len?z.y+z.len*Math.sin(z.dir):z.y
       if((Math.max(Math.abs(z.x),Math.abs(endX))+z.r)*.535>268||
          (Math.max(Math.abs(z.y),Math.abs(endY))+z.r)*.535>153)return {clipped:true,f,g}
      }
      for(let z of m)for(let x=-300;x<300;x+=11)for(let y=-220;y<220;y+=10){
       const hit=probe.isPointInPath(ritePath(z),x,y)
       if(hit!==riteContains(z,{x,y})){
        // Ignore subpixel contour rounding by the browser.
        if([[-1,0],[1,0],[0,-1],[0,1]].every(([a,b])=>riteContains(z,{x:x+a,y:y+b})!==hit))return {f,g,x,y}
       }
       n++
      }
     }
     draw()
    }
    return n
  })()`)
  assert.ok(result>200000,JSON.stringify(result))
  assert.equal(await ev('JSON.stringify(G)===localStorage.getItem(saveKey)'),true)
  assert.equal(await ev('JSON.stringify(G)===('+JSON.stringify(previous)+')'),true)
  await p.keyboard.press('ArrowRight');assert.equal(await ev('guideIndex'),0)
  await tap(254,176);assert.equal(await ev('tab'),4)
  await tap(346,176)
  await tap(236,788);await ev('for(let j=0;j<10;j++)update(.016);draw()')
  assert.ok(await ev('rareEnemy().secret&&rareEnemy().seals===2&&!channel(rareEnemy())'))
  await shot('interrupted')
  // Deliberately strike the warning, then check that the side step survives a reload.
  await ev('G.time+=1.7;G.cd[1]=0;H.dash=0;draw()')
  assert.ok(await ev('sealRisk(rareEnemy())'))
  await shot('risk')
  await tap(236,788);await ev('for(let j=0;j<13;j++)update(.016);draw()')
  assert.ok(await ev('rareEnemy().seals===3&&rareEnemy().reboundAt>0'))
  await shot('rebound')
  // Resume the same ID and finish breaking all three seals.
  await p.reload();await ev('document.fonts.ready.then(()=>true)')
  assert.equal(await ev('rareEnemy().id'),id)
  assert.ok(await ev('rareEnemy().secret'))
  assert.equal(await ev('rareEnemy().seals'),3)
  await ev(`armed=true;G.time+=1.2;dashBreak(rareEnemy());G.time+=3.6;dashBreak(rareEnemy());G.time+=3.6;dashBreak(rareEnemy())
   hurt(rareEnemy(),1e6,H);for(let j=0;j<78;j++)step(.02);draw()`)
  assert.equal(await ev('boundSoul().id'),id)
  await shot('recruited')
  await tap(270,30);await tap(195,430);await shot('bound')
  await ev('command(-1);window.dummy=spawn(0,H.x+125,H.y);dummy.hp=1e5;G.echoTime=0;echoSkill([dummy]);draw()')
  assert.ok(await ev('G.mines.some(m=>m.good&&m.rite===15)'))
  await ev('detonate(.39,[dummy],[H,...friends()]);draw()')
  await shot('echo')
  await p.setViewportSize({width:320,height:480})
  await ev('resize();openRites();draw()');await shot('small')
  await p.setViewportSize({width:844,height:390})
  await ev('resize();draw()');await shot('wide')
  assert.deepEqual(errors,[])
  console.log('Rite guide, 16 legendary portraits, 48 masks, touch interruption, reload, capture and ally echo OK',result,'geometry samples')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
