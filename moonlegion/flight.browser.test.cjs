// Controlled crossings in the live renderer. Use FLIGHT_DIR for proof images.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1.6,isMobile:true,hasTouch:true})
  const errors=[],dir=process.env.FLIGHT_DIR,ev=s=>p.evaluate(s)
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8970/')
  await p.waitForFunction(()=>!pendingWrites,null,{polling:20})
  await ev('document.fonts.ready.then(()=>true)')
  const shot=async name=>{if(dir)await p.screenshot({path:dir+'/'+name+'.png'})}
  for(const team of [true,false]){
   const tag=team?'allies':'enemies'
   await p.evaluate(team=>{
    muted=true;resize();Math.random=rng(992);init();G.guide=false;G.auto=false;armed=true;toast=null
    G.units=[]
    const props=Terrain.collect(3400,-1500,200,300)
    const o=props.find(o=>o.k==='tree'&&floor(o.x)===3541)
    const sign=team?1:-1
    cam.x=o.x;H.x=o.x+94;H.y=o.y+151;cam.y=o.y+4;cam.zoom=1.41
    const a=spawn(team?10:136,o.x-163*sign,o.y-48,-1,team)
    const g=spawn(team?68:128,o.x-163*sign,o.y+4,-1,team)
    a.face=g.face=sign
    window.crossing={o,a,g,sign}
    window.travelFrame=i=>{
     G.time=clock=i/30+12
     Navigation.tick()
     for(const u of [a,g]){
      const goal={x:o.x+163*sign,y:o.y+(u===a?-48:4)}
      u.moving=i>=9&&dist(u,goal)>2
      if(u.moving){
       u.walk+=.4;Navigation.walk(u,goal,4.3,1)
      }else u.walk=0
     }
     draw()
    }
   },team)
   let maxDeviation=0
   for(let i=0;i<118;i++){
    const [air,dy,gap,frame]=await p.evaluate(([i,capture])=>{
     travelFrame(i)
     const {o,a,g}=crossing
     return [a.y-o.y,g.y-o.y,dist(g,o),capture?canvas.toDataURL('image/png').split(',')[1]:null]
    },[i,!!process.env.FLIGHT_FRAMES])
    if(frame)fs.writeFileSync(process.env.FLIGHT_FRAMES+'/'+String((team?0:118)+i).padStart(4,'0')+'.png',Buffer.from(frame,'base64'))
    assert.equal(air,-48);assert(gap>24)
    maxDeviation=Math.max(maxDeviation,dy)
    if(i===47){
     const order=await ev(`(()=>{
      const terrain=paintTerrain,actor=minion,list=[]
      try{
       paintTerrain=o=>{if(o===crossing.o)list.push('tree');terrain(o)}
       minion=(k,...args)=>{list.push(travelMode(k));actor(k,...args)}
       world() // Exclude the duplicate portrait on the sortie button.
      }finally{paintTerrain=terrain;minion=actor;draw()}
      return list
     })()`)
     assert.deepEqual(order,['tree','지상','비행'])
    }
    if([9,47,108].includes(i))await shot(tag+i)
   }
   assert(maxDeviation>24)
   assert(await ev('[crossing.a,crossing.g].every(u=>(u.x-crossing.o.x)*crossing.sign>158)'))
  }
  assert.deepEqual(errors,[])
  console.log('PASS. Both sides reach the far side. Air paths stay level, ground troops go around the trunk.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
