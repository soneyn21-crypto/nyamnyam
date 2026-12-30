// Real mobile taps. Frontier fixtures isolate each region without awarding a win.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const ev=s=>p.evaluate(s),dir=process.env.SAGA_DIR
  const shot=async name=>{if(dir)await p.screenshot({path:dir+'/'+name+'.png'})}
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8940/')
  const draw=async()=>{await p.waitForFunction(()=>!pendingWrites,null,{polling:20});await ev('document.fonts.ready.then(()=>true)');await ev('muted=true;resize();draw()')}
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
  const advance=async (condition,limit=1100)=>{
   const ok=await ev(`(()=>{
    for(let t=0;t<${limit};t++){
     if(mode==='level'){uiTime=1;choose(max(0,G.choices.indexOf(0)))}
     if(${condition}){draw();return true}
     if(mode==='defeat'&&G.realm?.trip!=null){returnToCamp();armed=true;Saga.walk(G.realm.w,G.realm.trip)}
     if(G.realm?.duelist){use(0);use(2);if(G.charge>99)ultimate();if(H.hp<.88*H.max)use(3)}
     if(mode==='defeat'&&G.realm&&G.gates.guild.areas[0]?.active){returnToCamp();armed=true;Guild.go(0,3)}
     if(mode!=='play')break
     if(G.march?.warrant&&G.units.some(u=>!u.good&&dist(H,u)<180)){use(2);if(H.hp<.8*H.max)use(3);if(G.charge>99)ultimate()}
     step(1/30)
    }
    draw();return false
   })()`)
   if(!ok){await shot('failed');throw Error(condition+' '+JSON.stringify(await ev('[mode,G.time,H.x,H.y,H.hp,G.hunt.pursuit,rareEnemy()?.hp,G.march,G.kills,armed]')))}
  }
  const fits=async()=>assert.ok(await ev('targets.every(t=>t.x>=0&&t.y>=0&&t.x+t.w<=W&&t.y+t.h<=B)'))
  await draw()
  for(let w=0;w<8;w++){
   await ev('Math.random=rng(37);init();draw()')
   if(w)await ev('G.gates={frontier:7,route:2,log:{},slots:{},total:0};Realm.init()')
   await tap('portal');await tap('world'+w);await tap('journey');await shot('map'+w)
   assert.equal(await ev('sagaUI.w'),w)
   await tap('case7');await tap('sagaGo')
   assert.equal(await ev('sagaUI.j'),0)
   await tap('sagaGo')
   await advance('Saga.ready('+w+',0)',1900)
   await shot('field'+w)
   await tap('realmAction');await fits();await shot('board'+w)
   const plan=await ev('(()=>{const {b,s}=Saga.board('+w+',0);return Trails.solve(b,s)})()')
   await tap('hint');assert.equal(await ev('sagaUI.hint'),plan[0])
   if(plan.length>1){
    await tap('tile'+plan[0]);await tap('undo')
    assert.equal(await ev('Saga.board('+w+',0).t.moves.length'),0)
   }
   if(!w){
    for(const [width,height] of [[320,480],[844,390],[390,844]]){
     await p.setViewportSize({width,height});await draw();await fits();await shot('touch'+width)
    }
    await tap('tile'+plan.shift());await tap('panelClose');await reload()
    assert.equal(await ev('Saga.board(0,0).t.moves.length'),1)
    await tap('realmAction')
   }
   for(const i of plan)await tap('tile'+i)
   assert.ok(await ev('G.realm.duelist&&mode==="play"'))
   await shot('fight'+w)
   if(!w){
    await reload();await ev('armed=true;G.auto=true;draw()')
    await ev('(()=>{const duel=Realm.danger();duel.hp=duel.max*.39;Saga.tick();G.march=null;combat=0;draw()})()')
    await tap('leaveTrail')
    assert.ok(await ev('G.realm.resupply===0&&G.march.forage'))
    await reload();await ev('armed=true;draw()')
    await tap('returnTrail')
    assert.ok(await ev('Realm.danger().switched&&Math.abs(Realm.danger().hp/Realm.danger().max-.39)<.0001'))
    await advance('G.realm.memory&&livingMember(G.realm.memory.id)',3000)
    await shot('bind')
    await tap('realmAction');await tap('sagaTab1')
    await tap('upgradeStar');await shot('skills')
    assert.ok(await ev('G.gates.saga.ranks[0]===1&&G.gates.saga.wear[0]===0'))
   }
   // Completed first edition for the second-sky selection test.
   await ev('Saga.ensure('+w+').mask=255;delete G.realm.trip;delete G.realm.duelist;command(14);openSaga('+w+');draw()')
   await tap('sagaGo');await tap('sky'+(w+2));await shot('deep'+w)
   await tap('skyNext');await tap('skyNext')
   assert.ok(await ev('Saga.record('+w+').loop===1&&Saga.record('+w+').sky==='+(w+2)))
   if(!w){
    await tap('sagaGo')
    await advance('Saga.ready(0,0)',1400)
    await tap('realmAction');await shot('guide')
    await tap('trailGuide')
    assert.ok(await ev('G.march.targetKind===Saga.guide(0,0).k'))
    await advance('Saga.guide(0,0).u&&!Realm.block()&&!G.pending.length',3600)
    await tap('portal');await tap('journey');await tap('sagaGo')
    await advance('Saga.ready(0,0)',1400)
    await tap('realmAction')
    await tap('trailGuide');await shot('guideAccept')
    await tap('trailGuide')
    assert.ok(await ev('G.realm.scout&&G.realm.duelist&&G.realm.scout===Saga.guide(0,0).u.id'))
    await advance('G.realm.memory&&livingMember(G.realm.memory.id)',4200)
    await shot('skyVictory')
   }else await tap('panelClose')
  }
  assert.deepEqual(errors,[])
  console.log('PASS 8 regions, map, hint, reversible input, all 8 boards by touch, 3 layouts, reload during tracking and duel, resupply, binding, skill, deep sky, live guide hunt and shortcut.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
