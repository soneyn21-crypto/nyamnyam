// Serve play/ on port 3000, then run node tests/motion-frames.cjs.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   localStorage.setItem('nyamnyam.play.tutorial.v1','done');
   localStorage.setItem('nyamnyam.play.power.v1','normal');
   window.stdBattleFxInTest=true;
   const raf=requestAnimationFrame;
   window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
  });
  await page.goto(process.argv[2]||'http://127.0.0.1:3000/index.html');
  await page.waitForFunction(()=>window.stdBattleFx);
  await page.evaluate(()=>{
   mode='solo';tutorialActive=false;reset();player.stageNo=2;
   $('homeScreen').hidden=true;playing=true;paused=ended=false;
   player.nextSpawn=999;player.bossSpawn=true;
   for(let i=0;i<32;i++){spawn(player,'fast');player.enemies.at(-1).d=i/32}
   render();
  });
  await page.waitForFunction(()=>laneWidth>400&&enemySheets.get('fast')&&enemySheets.get('boss:2'));
  const fps=await page.evaluate(async()=>{
   const s=player;
   paintEnemyMotion(s,1);
   const nodes=[...mobNodes.values()];
   if(new Set(nodes.map(n=>n.phase)).size<30)throw Error('synchronized phases');
   if(nodes.some(n=>n.layers.filter(l=>l.style.visibility==='visible').length!==1))throw Error('layer count');
   if(nodes[0].facing===nodes[16].facing)throw Error('direction');
   const n=nodes[0],e=s.enemies[0];
   n.phase=0;
   for(const expected of [0,1,2,1,0]){
    paintEnemyMotion(s,1);
    if(n.frame!==expected)throw Error('cycle '+n.frame);
    e.d+=15.1/(laneWidth*3.36);s.time+=.1;
   }
   e.d=1.001;paintEnemyMotion(s,1);
   if(n.frame!==3)throw Error('lap attack');
   dealDamage(e,1);
   s.shots.push({enemy:e,loss:1,cadence:"area"});syncHits(s);
   if(!n.flash||!n.flash.effect.getKeyframes()[0].filter.includes('brightness(3) saturate(0.15)'))throw Error('hit');
   const stamps=[];
   await new Promise(resolve=>{
    function tick(now){
     frame(now);stamps.push(now);
     if(now-stamps[0]<5500)requestAnimationFrame(tick);else resolve();
    }
    requestAnimationFrame(tick);
   });
   if(s.enemies.length!==32||s.time<5||modal)throw Error('battle stalled');
   const rate=a=>((a.length-1)*1000/(a.at(-1)-a[0])).toFixed(1);
   return {full:rate(stamps),afterFirstSecond:rate(stamps.filter(t=>t-stamps[0]>=1000))};
  });
  console.log('32 fast enemies, Chromium 844x390, mean rAF fps',fps);
  await page.evaluate(()=>{
   const s=player;
   s.enemies.length=0;spawn(s,'boss');
   const boss=s.enemies[0];boss.d=.1;
   render();s.time=150;stageTick(s);paintEnemyMotion(s,1);
   const n=mobNodes.get(boss);
   if(n.frame!==3||!n.layers[3].src.endsWith('boss-370-attack.webp'))throw Error('boss skill');
   for(let i=0;i<7;i++)s.board[i]=makeUnit(dish('roastCarrot'),i+1,0);
   s.board[7]=makeUnit(dish('ramen'),3,0);render();
   // The square range check requires a legal target for each grade.
   for(let i=0;i<8;i++){
    boss.d=i===7?.75+(92-unitCenter(i)[1])/336:(unitCenter(i)[0]-8)/336;
    if(!inUnitRange(i,s.board[i],boss))throw Error('pose fixture out of range '+i);
    queuePose(s,i,s.board[i],boss);
   }
   for(let i=0;i<7;i++)if(!grids[i].querySelector('.bfPose'))throw Error('grade '+(i+1));
   const a=grids[7].querySelector('.food').getAnimations().find(a=>a.id==='bf');
   if(!a||a.effect.getKeyframes().some(k=>k.rotate||k.scale))throw Error('lunge');
   dealDamage(boss,boss.hp);
   // Only confirmed removals emit death FX. They share a bounded canvas.
   step(s,.001,false);
   if(!document.querySelector('.killLayer'))throw Error('death fade');
  });
  await page.waitForFunction(()=>!document.querySelector('.bfPose'));
  assert.deepEqual(errors,[]);
  console.log('PASS motion frames');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
