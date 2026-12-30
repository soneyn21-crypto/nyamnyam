// New expedition. Simulated stick, fixed ticks, real touch controls and cold restarts.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const ev=s=>p.evaluate(s),dir=process.env.REALM_DIR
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
     if(mode==='defeat'&&G.realm?.trip!=null){returnToCamp();armed=true;Saga.walk(0,G.realm.trip)}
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
  await draw();await ev('Math.random=rng(17);init();draw()')
  await shot('start');await tap('optAuto');await tap('portal')
  await shot('atlas');await tap('world7');await shot('guideLast');await tap('warp');await tap('zone3');await shot('last')
  await tap('warp');assert.equal(await ev('mode'),'command')
  for(const [width,height] of [[320,480],[844,390],[390,844]]){
   await p.setViewportSize({width,height});await draw()
   await tap('world0');await tap('route');await shot('route'+width)
   assert.ok(await ev('targets.every(a=>a.x>=0&&a.y>=0&&a.x+a.w<=W&&a.y+a.h<=B)'))
   await tap('routeBack');await tap('zone1');await shot('atlas'+width)
   assert.ok(await ev('targets.every(a=>a.x>=0&&a.y>=0&&a.x+a.w<=W&&a.y+a.h<=B)'))
  }
  await tap('zone0');await tap('chief2');await tap('guide');await tap('kind14');await shot('guide')
  for(const [width,height] of [[320,480],[844,390],[390,844]]){
   await p.setViewportSize({width,height});await draw();await tap('kind12');await shot('guide'+width)
   assert.ok(await ev('targets.every(a=>a.x>=0&&a.y>=0&&a.x+a.w<=W&&a.y+a.h<=B)'))
  }
  await tap('guideBack');await tap('chief0')
  const original=await ev('G.units.filter(u=>!u.good).map(u=>u.id)')
  await tap('warp')
  await shot('entry')
  await tap('gateArt');await tap('panelClose')
  await tap('map');await tap('district3');await shot('chart')
  await tap('walkRelic0')
  assert.equal(await ev('G.march.relic'),9)
  await ev('pad.x=1;step(1/30);pad.x=0;draw()')
  assert.equal(await ev('G.march'),null)
  await tap('realmAction')
  await advance('G.kills>0');await shot('battle')
  for(let i=0;i<2;i++){
   await advance('Realm.boss(0,'+i+')&&dist(H,Realm.boss(0,'+i+'))<355')
   await shot('officer'+i)
   await advance('Realm.stage(0)>'+i)
   await advance('livingMember(G.realm.reward.id)')
   await shot('oath'+i)
   if(i===0){
    await tap('stats');await tap('stat2');await shot('stats');await tap('statsDone')
    assert.equal(await ev('G.talents[2]'),1)
   }
   if(!await ev('!!G.march'))await tap('realmAction')
  }
  await advance('Realm.ready(0)')
  await shot('tracking')
  if(!await ev('!!G.march'))await tap('huntZone')
  await advance('Realm.boss(0)&&dist(H,Realm.boss(0))<255')
  await shot('boss')
  await advance('channel(Realm.boss(0))')
  const id=await ev('Realm.boss(0).id')
  await shot('windup')
  await tap('realmAction')
  await advance('!channel(Realm.boss(0))')
  await tap(2)
  await advance('G.realm.reward&&!G.realm.reward.officer&&livingMember(G.realm.reward.id)')
  await shot('reward');await ev('save()');await reload()
  assert.equal(await ev('G.realm.reward.id'),id)
  assert.ok(await ev('Realm.wait(0)>80&&livingMember(G.realm.reward.id).hp<=Realm.stats(0).pactHp&&!Realm.open(1)&&G.talents[2]===1'))
  await tap('realmAction');await tap('realmAction');await shot('hero');await tap('panelClose')
  await advance('!Realm.block()')
  await tap('portal');await shot('return')
  await tap('world0');await tap('zone1');await tap('guide');await tap('kind1');await tap('guideHunt')
  assert.equal(await ev('G.realm.site'),1)
  await advance('(Realm.progress(1).seen&2)&&!G.march')
  await advance('!Realm.block()')
  await tap('portal');await tap('warp')
  await tap('stats');await tap('respec');await tap('respec');await shot('respec')
  assert.equal(await ev('sparePoints()===G.level-1'),true)
  await tap('statsDone')
  await tap('portal');await tap('guide');await tap('kind10');await shot('secret')
  await tap('guideHunt')
  await advance('G.realm.boon',1800)
  await shot('boon');await ev('save()');await reload()
  assert.equal(await ev('G.realm.boon.i'),0)
  assert.ok(await ev('livingMember(G.realm.boon.id).denKind===1'))
  await ev('armed=true;draw()')
  await advance('!Realm.block()')
  await tap('portal');await tap('backHome')
  assert.equal(await ev('!!G.realm'),false)
  await reload();assert.deepEqual(await ev('G.units.filter(u=>!u.good).map(u=>u.id)'),original)
  assert.ok(await ev('G.camps.every(c=>!c.won)&&!!livingMember('+id+')'))
  // A new player selecting the last world gets a route in the first one.
  await ev('Math.random=rng(17);init();draw()')
  await tap('portal');await tap('world7');await tap('routeBoss')
  assert.ok(await ev('G.realm.site===0&&G.march.targetKind===Realm.sites[0].k'))
  await advance('Realm.progress(0).wins',3200)
  assert.ok(await ev('G.pending.some(p=>p.u.id===G.realm.reward.id)'))
  const won=await ev('G.realm.reward.id')
  await shot('won')
  await tap('portal');await shot('pending')
  if(await ev('!!Realm.block()')){
   await tap('backHome');await shot('queued')
   assert.ok(await ev('Realm.order.n===-1&&!!G.realm'))
   await tap('cancelGate');assert.ok(await ev('!Realm.order&&!!G.realm'))
   await tap('portal')
  }
  await tap('backHome')
  await advance('!G.realm',650)
  assert.ok(await ev('!Realm.order&&!G.pending.length'))
  await reload()
  assert.equal(await ev('friends().filter(u=>u.id==='+won+').length'),1)
  await tap('portal');await tap('route');await tap('routeRare0')
  await advance('G.realm.boon?.i===0',2200)
  await advance('!Realm.block()')
  await tap('portal');await tap('route');await shot('collected')
  assert.equal(await ev('Realm.signs(0)'),1)
  await tap('boons');await tap('boon0')
  assert.ok(await ev('Realm.partner().id===G.realm.boon.id'))
  const partner=await ev('G.gates.partner')
  for(const [width,height] of [[320,480],[844,390],[390,844]]){
   await p.setViewportSize({width,height});await draw();await shot('boon'+width)
   assert.ok(await ev('targets.every(a=>a.x>=0&&a.y>=0&&a.x+a.w<=W&&a.y+a.h<=B)'))
  }
  await tap('boonBack');await tap('routeRare1')
  assert.ok(await ev('G.realm.boon.id==='+partner+'&&!Realm.partner().reserve'))
  await reload()
  assert.ok(await ev('Realm.partner().id==='+partner+'&&G.realm.boon.id==='+partner))
  await ev('armed=true;draw()')
  await advance('Realm.signs(0)===3',2000)
  await advance('!Realm.block()&&!G.pending.length')
  await tap('portal');await tap('route');await tap('routeRare2')
  await advance('Realm.signs(0)===7',2400)
  await advance('!Realm.block()&&!G.pending.length')
  assert.ok(await ev('!Realm.open(1)&&Realm.credit(0)===1&&Realm.found()===1'))
  await tap('portal');await tap('route');await shot('key')
  await tap('routeBoss')
  await advance('Realm.found()===2',3600)
  assert.ok(await ev('!Realm.open(1)&&Guild.bossDone(0)'))
  await advance('!Realm.block()&&!G.pending.length')
  await tap('portal');await tap('journal')
  assert.ok(await ev('!!journal'))
  for(const i of [1,3,0]){
   for(let guard=0;guard<8&&!await ev('Guild.report(0).done['+i+']');guard++){
    const got=await ev('Guild.report(0).got['+i+']')
    await tap('job'+i)
    if(i===3)await tap('goBounty')
    await advance('Guild.report(0).got['+i+']>'+got+'&&!Realm.block()&&!G.pending.length&&!G.march',5100)
    await tap('fieldJournal')
   }
   assert.ok(await ev('Guild.report(0).done['+i+']'))
  }
  await tap('guildTab2')
  for(let i=0;i<3;i++){
   await tap('part'+i)
   if(!await ev('Guild.record(0).ranks['+i+']'))await tap('smith')
  }
  await tap('panelClose')
  assert.ok(!await ev('Realm.open(1)'))
  for(const j of [0,1,3,4,5,6]){
   await tap('fieldJournal');await tap('guildTab3');await tap('case'+j);await tap('sagaGo')
   for(let room=0;room<await ev('Saga.stages['+j+']');room++){
    await advance('Saga.ready(0,'+j+')',1700)
    await tap('realmAction')
    const last=await ev('(()=>{const {b,s}=Saga.board(0,'+j+'),path=Trails.solve(b,s),last=path.pop();for(const i of path)Saga.press(0,'+j+',i);draw();return last})()')
    await tap('tile'+last)
   }
   await advance('(Saga.record(0).mask&(1<<'+j+'))&&!G.pending.length&&!Realm.block()',3200)
  }
  assert.ok(await ev('Realm.open(1)'))
  assert.equal(await ev('Realm.found()'),2)
  await advance('!Realm.block()&&!G.pending.length')
  await tap('portal');await tap('world1');await shot('coast');await tap('warp')
  await reload()
  assert.ok(await ev('G.realm.w===1&&Realm.open(1)&&Realm.signs(0)===7&&Realm.found()===2'))
  // Stop on a safe gate during a three-recruit animation. The menu is
  // paused: one press must grant all pacts, even across a cold restart.
  const joins=await ev(`(()=>{
   const targets=G.units.filter(u=>!u.good&&!u.regent).slice(0,3)
   for(const target of targets)hurt(target,1e8,H)
   draw()
   return targets.map(u=>u.id)
  })()`)
  assert.equal(joins.length,3)
  await tap('portal');await shot('settle')
  assert.ok(await ev('!Realm.block()&&G.pending.length===3'))
  await tap('backHome');await reload()
  assert.ok(await ev('!G.realm&&!G.pending.length'))
  for(const uid of joins)assert.equal(await ev('friends().filter(u=>u.id==='+uid+').length'),1)
  assert.deepEqual(errors,[])
  console.log('PASS. 3 layouts, locked portal, real party, first hunt, windup, boss conversion, reload, species tracking, stats, return, combat order / cancellation, partner, coast via two bosses, three signs, regional quests and six adventures.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
