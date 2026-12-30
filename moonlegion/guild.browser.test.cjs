// New expedition. Simulated stick, fixed ticks, real touch controls and cold restarts.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const errors=[],p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const ev=s=>p.evaluate(s),dir=process.env.GUILD_DIR
  const shot=async name=>{if(dir)await p.screenshot({path:dir+'/'+name+'.png'})}
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8911/')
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
  const advance=async (condition,limit=3200)=>{
   const ok=await ev(`(()=>{
    for(let t=0;t<${limit};t++){
     if(mode==='level'){uiTime=1;choose(max(0,G.choices.indexOf(0)))}
     if(${condition}){draw();return true}
     if(mode!=='play')break
     step(1/30)
    }
    draw();return false
   })()`)
   if(!ok){await shot('failed');throw Error(condition+' '+JSON.stringify(await ev('[mode,G.time,H.x,H.y,H.hp,G.hunt.pursuit,rareEnemy()?.hp,G.march,G.kills,armed]')))}
  }
  await draw();await ev('Math.random=rng(17);init();draw()')
  await tap('optAuto');await tap('portal');await shot('portal')
  await tap('journal');await shot('jobs')
  await tap('panelClose');await shot('start')
  await tap('beginHunt')
  await advance('Guild.beginner()&&!G.march')
  await shot('early')
  await tap('fieldJournal');await tap('firstQuest')
  await shot('craft')
  await tap('smith')
  assert.equal(await ev('Guild.rank(0)'),1)
  await tap('seekGear');await shot('lands')
  await tap('goBounty');await advance('G.units.some(v=>v.contract)')
  await shot('waves')
  await advance('Guild.record(0).down>0')
  const mask=await ev('save();Guild.record(0).down')
  await reload();assert.equal(await ev('Guild.record(0).down'),mask)
  await ev('armed=true;draw()')
  await advance('G.units.some(v=>v.outlaw&&!v.good)')
  await shot('wanted')
  await advance('Guild.record(0).contracts===1&&!G.pending.length')
  assert.ok(await ev('Guild.record(0).drops===1&&Guild.sealRank(0)===1&&G.gates.guild.seal===0&&friends().some(u=>u.outlaw)'))
  await shot('prize')
  await advance('!Realm.block()')
  await tap('fieldJournal')
  await tap('guildTab1');await tap('sector0');await tap('denPick0');await tap('wearSeal')
  assert.equal(await ev('G.gates.guild.seal'),-1)
  await tap('wearSeal')
  await tap('goBounty')
  await advance('Guild.record(0).contracts===2&&!G.pending.length&&!Realm.block()')
  assert.ok(await ev('Guild.report(0).got[3]===1&&Guild.sealRank(0)===2'))
  await tap('fieldJournal')
  await tap('job1')
  await advance('Guild.report(0).got[1]===1&&!Realm.block()')
  await tap('fieldJournal')
  await tap('job2')
  await advance('Guild.report(0).got[2]===1&&!Realm.block()')
  await tap('fieldJournal')
  await tap('guildTab1');await tap('sector3');await tap('denPick3');await tap('goBounty')
  assert.ok(await ev('G.realm.site===3&&G.march.warrant&&Guild.pick(0)===15'))
  await advance('Guild.sealRank(15)===1&&!Realm.block()')
  await tap('fieldJournal')
  for(const [width,height] of [[320,480],[844,390],[390,844]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(140);await draw()
   for(let i=0;i<3;i++){
    await tap('guildTab'+i)
    await shot('tab'+i+'-'+width)
    assert.ok(await ev('targets.every(a=>a.x>=0&&a.y>=0&&a.x+a.w<=W&&a.y+a.h<=B)'))
    if(i===1)for(let j=0;j<4;j++){await tap('sector'+j);await tap('denPick'+j)}
   }
  }
  const equipped=await ev('Guild.rank(0)')
  assert.ok(equipped>=1)
  await tap('journalBack');await tap('backHome')
  await reload()
  assert.ok(await ev('!G.realm&&Guild.sealRank(15)===1&&Guild.record(0).contracts===3&&Guild.rank(0)==='+equipped))
  assert.deepEqual(errors,[])
  console.log('PASS. First request, crafted gear, bounty restart, repeat and alternate camp, individual seal, exploration, rare hunt, three layouts and return.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
