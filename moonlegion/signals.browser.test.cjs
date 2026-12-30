// Review scenes are fixtures, never a substitute for an independent playthrough.
const assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--disable-gpu']})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const ev=s=>p.evaluate(s),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const shot=async tag=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+tag+'.png'})}
  await p.addInitScript(()=>window.requestAnimationFrame=()=>0)
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8879/')
  await ev('document.fonts.ready.then(()=>true)')
  const reset='Math.random=rng(4);init();muted=true;G.guide=false;G.time=21;G.auto=false;armed=true;'
  for(const [w,h] of [[390,844],[320,480],[844,390]]){
   await p.setViewportSize({width:w,height:h})
   await ev(reset+'resize();draw()')
   const buttons=await ev('targets.map(t=>[t.id,t.x,t.y,t.w,t.h])')
   await ev('Object.assign(livingMember(1),{x:H.x-1500,y:H.y+20,wounded:3,hp:3});draw()')
   assert.equal(await ev('veteranCrisis().id'),1)
   assert.deepEqual(await ev('targets.map(t=>[t.id,t.x,t.y,t.w,t.h])'),buttons)
   await shot('risk-'+w)
   const pos=await ev('targets.filter(a=>a.id===3).map(a=>[(a.x+a.w/2)*canvas.clientWidth/W,(a.y+a.h/2)*canvas.clientHeight/B])[0]')
   await p.touchscreen.tap(...pos)
   assert.ok(await ev('draw();G.recall>0&&livingMember(1).hp>3&&dist(H,livingMember(1))<125'))
   await ev('G.recall=0;Object.assign(livingMember(1),{x:H.x+1500,y:H.y-70,wounded:3,hp:3});draw()')
   await ev('warn(G.units.find(v=>!v.good),livingMember(2).x,livingMember(2).y,83,20,1);draw()')
   assert.ok(await ev('dangerCount()>0&&veteranCrisis().id===1'))
   await shot('wait-'+w)
   await p.touchscreen.tap(...pos)
   assert.ok(await ev('G.recall===0&&livingMember(1).hp===3'))
   await ev("hurt(livingMember(1),5000,{side:false,x:30,y:40});draw()")
   assert.ok(await ev("G.comrades[1].fallen&&G.comrades[1].by==='성채 포격'&&!livingMember(1)"))
   await shot('lost-'+w)
   await ev("save();init(true);draw()")
   assert.ok(await ev("G.lost===1&&!livingMember(1)&&G.comrades[1].fallen"))
   await ev(reset+'G.hunt.tier=1;manifestRare(G.fields[1],184,0,{x:H.x+100,y:H.y-105});G.hunt.seen=19;rareEnemy().escape=5.8;rareEnemy().hp=rareEnemy().max*.2;draw()')
   assert.ok(await ev('!soulPreview(rareEnemy())'))
   await ev('rareEnemy().seals=0;rareEnemy().open=G.time+1.4;draw()')
   assert.ok(await ev('soulPreview(rareEnemy())'))
   await shot('preview-'+w)
   assert.ok(await ev("rareEnemy().open===G.time+1.4"))
   assert.ok(await ev('G.mines.push({rite:7,source:rareEnemy().id,t:1});!soulPreview(rareEnemy())'))
   assert.ok(await ev('G.mines.pop();rareEnemy().hp+=1;!soulPreview(rareEnemy())'))
  }
  assert.deepEqual(errors,[])
  console.log('PASS – wounded, cooldown, loss after reload, preview gate, 3 touch layouts')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
