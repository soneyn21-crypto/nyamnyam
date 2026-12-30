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
  await ev('G.units=friends();G.guide=false;G.hunt.next=999;G.hunt.tier=3;G.nextWave=999;window.enemy=spawn(3,74,0);enemy.hp=enemy.max=1000;draw()')
  await tap(0)
  assert.equal(await ev('!!H.strike&&enemy.hp===1000'),true)
  await ev('for(let i=0;i<4;i++)step(1/60);draw()')
  await shot('guard')
  await ev('for(let i=0;i<10&&H.strike;i++)step(1/60);draw()')
  assert(await ev('!H.strike&&enemy.hp<enemy.max'));await shot('contact')
  await ev('G.units=friends();for(let i=0;i<12;i++)hurt(spawn(1,0,0),1000,H);G.pending.forEach(v=>v.t=.03);step(.08);step(.08);uiTime=1;draw()')
  assert.equal(await ev('mode'),'level')
  await shot('training');await tap('train5')
  assert.equal(await ev('G.perks[5]'),1)
  await tap('camp');await shot('camp')
  assert.deepEqual(await ev('[G.riding,legacy.ranks[9],legacy.ore]'),[0,1,15])
  await tap('reward9');await shot('armory');await tap('forge')
  assert.equal(await ev('legacy.equip[0]'),9)
  await tap('forge');await tap('forge')
  assert.deepEqual(await ev('[legacy.ranks[9],legacy.ore]'),[2,0])
  await p.keyboard.press('Escape');await ev('save();draw()');await reload()
  assert.deepEqual(await ev('[G.riding,G.perks[5],legacy.equip[0],legacy.ranks[9]]'),[0,1,9,2])
  await ev('legacy.hunts=1;legacy.conquests=7;legacy.stamps={0:true,1:true};collectGifts();draw()')
  await tap('camp');await tap('camp1');await shot('stable')
  await tap('ride2');await tap('campClose');await shot('wolf')
  for(const k of [0,1,2,9,10,11]){
   await ev('G.units=friends();legacy.ranks['+k+']=3;legacy.equip[0]='+k+';mode="play";armed=true;H.atk=H.chain=hitstop=G.cd[0]=0;effects=[];G.xp=0;draw()')
   await tap(0);await ev('for(let i=0;i<8;i++)step(.016);draw()')
   await shot('weapon'+k)
  }
  await ev('init();G.region=3;configure(3);G.camps.forEach(a=>a.won=true);initWar();initTravel();mode="victory";uiTime=1;draw()')
  await shot('liberation')
  await ev('changeProvince(3,true);G.travel.seen[18]=true;draw()')
  await tap('camp');await tap('camp2');await shot('atlas')
  await tap('trial18');await tap('launch')
  assert.equal(await ev('G.raid.wave'),1)
  await ev('for(const u of G.units.filter(v=>v.trial))hurt(u,1e6,H);draw();save()')
  await shot('seal');await reload()
  assert(await ev('G.raid.beacon&&G.raid.state==="seal"'))
  await ev('armed=true;for(let i=0;i<120&&G.raid.beacon;i++){const d=dist(H,G.raid.beacon),a=ang(H,G.raid.beacon);pad.x=d>25?cos(a):0;pad.y=d>25?sin(a):0;step(.016)}draw()')
  assert.equal(await ev('G.raid.wave'),2)
  await ev('H.inv=0;hurt(livingMember(1),1e6,H);hurt(H,1e6,G.units.find(v=>v.trial));draw()')
  await reload();await shot('down')
  assert.deepEqual(await ev('[mode,G.lost,!!livingMember(1)]'),['defeat',1,false])
  await ev('restartExpedition();draw()')
  assert(await ev('!G.raid&&G.travel.complete&&G.travel.seen[18]&&!livingMember(1)&&H.hp===H.max'))
  await ev(`G.atlasWins={5:1,11:1,17:1,23:1};G.stars=4;collectGifts()
   G.pending=[];G.recall=0;combat=0;G.guide=false;draw()`)
  await tap('camp');await tap('camp1');await tap('ride3')
  await tap('camp2');await tap('trial24');await tap('launch')
  assert(await ev('G.raid.k===24&&G.riding===3'))
  // Verify an environmental blast still lands after its source wave is gone.
  assert(await ev(`H.inv=0;G.raid.shot=0;trialTick(.01)
   const hp=H.hp;G.blasts[0].x=H.x;G.blasts[0].y=H.y;G.blasts[0].t=.001
   update(.016);H.hp<hp`))
  const advance=`(()=>{
   let q=G.raid
   if(q.beacon){
    H.x=q.beacon.x;H.y=q.beacon.y
    if(q.rule===4){H.da=0;H.dash=.1;H.dashHits=[]}
    trialTick(3);H.dash=0
   }else{
    for(const u of G.units.filter(v=>v.trial&&v.hp>0))hurt(u,1e7,H)
    trialTick(.01)
   }
   draw();return !!G.raid?.guards
  })()`
  for(let f=0;f<25&&await ev('G.raid.state!=="claim"');f++){
   if(await ev(advance))await shot('keepers')
  }
  assert(await ev('G.raid.state==="claim"'))
  await ev('G.pending.forEach(a=>a.t=.001);armed=true;update(.02);draw()')
  await shot('coronation')
  const end=await ev('[mode,G.legendEnd,G.stars,legacy.ore,friends().find(a=>a.oathRank===5).id]')
  assert.deepEqual(end.slice(0,3),['report',true,5])
  await reload()
  assert.deepEqual(await ev('[mode,G.legendEnd,G.stars,legacy.ore,friends().find(a=>a.oathRank===5).id]'),end)
  await tap('reportCamp');await tap('camp4');await tap('sigil5')
  await shot('sigils');await tap('campClose')
  assert(await ev('G.sigil===5&&sigilBonus(5)===20'))
  await reload();assert(await ev('G.sigil===5&&G.riding===3'))
  for(const [width,height] of [[320,480],[844,390]]){
   await p.setViewportSize({width,height});await ev('resize();draw()')
   await tap('camp')
   for(const i of [0,1,2,3,4]){
    await tap('camp'+i)
    assert(await ev('targets.every(t=>t.x>=0&&t.y>=0&&t.x+t.w<=W&&t.y+t.h<=B)'))
   }
   await tap('campClose')
  }
  assert.deepEqual(errors,[])
  console.log('PASS: windup, hit, training, gear, mounted arms, province, trial seals, death, cold restart, hazard, coronation, sigils, 3 touch layouts')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
