// Serve play/ at 127.0.0.1:3000. VIDEO_DIR optionally records all 14 results.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const hands={
 '2,1,1,1':[1,0,4,1,7], '2,2,1':[0,3,1,3,0],
 fourStep:[0,3,1,2,10], '3,1,1':[0,3,0,1,0],
 straight:[7,0,1,10,3], pairStraight:[0,0,3,1,10],
 flush:[3,4,5,12,13], pairFlush:[3,3,5,12,17],
 '3,2':[1,0,1,0,1], fullFlush:[3,12,3,12,3], '4,1':[7,7,0,7,7],
 straightFlush:[14,3,5,12,17], '5':[8,8,8,8,8], royal:[15,16,17,0,10]
};
async function integration(page){
 await page.evaluate(()=>{
  reset();
  player.hand=ROYAL_COURSES[0].slice();
  player.joker='gold';
  render();
  revealHand();
  player.hand=null;
  player.joker=null;
  player.cooks++;
 });
 await page.waitForSelector('.rfx[data-rank=royal]',{timeout:3000});
 const tick=()=>page.evaluate(()=>{
  const before=[player.time,ai.time];
  step(player,.01,false);
  step(ai,.01,true);
  return [player.time-before[0],ai.time-before[1]];
 });
 assert.deepEqual(await tick(),[0,0]);
 await page.waitForFunction(()=>document.querySelector('.rf-title span')?.textContent==='공격 +180%',null,{timeout:2000});
 await page.mouse.click(20,20);
 assert.equal(await page.locator('.rfx').count(),0);
 assert.deepEqual(await tick(),[.01,.01]);
 assert.equal(await page.evaluate(()=>{
  stdRankFx('royal',false,ROYAL_COURSES[0]);
  const duration=document.querySelector('.rfx').getAnimations()[0].effect.getTiming().duration;
  stdRankFx.cancel();
  return duration;
 }),2500);
 await page.evaluate(()=>{
  reset();
  stdRankFx('3,2',false,[0,1,1,1,0]);
 });
 await page.waitForFunction(()=>stdRankPaused(),null,{timeout:1500});
 assert.deepEqual(await tick(),[0,0]);
 await page.waitForFunction(()=>!stdRankPaused(),null,{timeout:2200});
 assert.deepEqual(await tick(),[.01,.01]);
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await page.evaluate(()=>{
  stdRankFx.cancel();
  stdRankFx("royal",false,ROYAL_COURSES[0]);
  const root=document.querySelector(".rfx");
  return !!root && root.getAnimations({subtree:true}).every(a=>a.playState==="paused");
 }),true);
 console.log('PASS: gold snapshot, skip, both clocks, repeat, reduced motion');
}
async function run(browser,width,height){
 const dir=process.env.VIDEO_DIR,viewport={width,height};
 const page=await browser.newPage({viewport,recordVideo:dir?{dir,size:viewport}:undefined});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('nyamnyam.play.tutorial.v1','done');
  window.stdRankFxInTest=true;
 });
 await page.goto('http://127.0.0.1:3000/index.html');
 await page.waitForFunction(()=>window.stdRankFx&&window.stdJuice&&window.combatAudio);
 if(width<height)await page.addStyleTag({content:`
  html body>.rfx[data-rank]:not(#rotateNotice),html body>.wrap:not(#rotateNotice){display:block!important}
  html body>#rotateNotice{display:none!important}
 `});
 await page.evaluate(()=>{
  tutorialActive=false;
  mode='solo';
  document.getElementById('homeScreen').hidden=true;
  reset();
 });
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForTimeout(600);
 for(const [key,hand] of Object.entries(hands).sort(([a],[b])=>a==='royal'?1:b==='royal'?-1:a==='5'?1:b==='5'?-1:0)){
  const result=await page.evaluate(([key,hand])=>{
   // Each fixture starts a separate match to exercise the full reveal.
   reset();
   player.hand=hand;
   render();
   const k=rankKey(hand),bonus=rank(hand)[1];
   if(k!==key)throw Error(key+' resolved as '+k);
   if(!stdRankFx(k,false,hand,bonus))throw Error('missing '+key);
   const root=document.querySelector('.rfx');
   window.lastRoot=root;
   const label=root.querySelector('.rf-title b');
   if(!/^[A-Z 0-9]+$/.test(label.textContent))throw Error(label.textContent);
   if(label.offsetHeight>parseFloat(getComputedStyle(label).lineHeight)+1)throw Error('wrapped '+key);
   const duration=root.getAnimations()[0].effect.getTiming().duration;
   return {duration,bonus,cards:[...root.querySelectorAll('.rf-card')].map(el=>+el.dataset.ingredient)};
  },[key,hand]);
  assert.deepEqual(result.cards.sort(),hand.slice().sort());
  await page.waitForTimeout(result.duration*.75);
  const value=await page.evaluate(()=>lastRoot.querySelector('.rf-title span').textContent);
  assert.equal(value,'공격 +'+Math.round(result.bonus*100)+'%');
  if(result.duration===2000)assert.equal(await page.evaluate(()=>stdRankPaused()),true);
  await page.waitForSelector('.rfx',{state:'detached',timeout:2500});
  assert.equal(await page.evaluate(()=>stdRankPaused()),false);
  console.log(width,key,result.duration,value);
  await page.waitForTimeout(240);
 }
 if(width===1280&&!dir)await integration(page);
 const video=page.video();
 assert.deepEqual(errors,[]);
 await page.close();
 if(dir)await video.saveAs(dir+'/'+width+'.webm');
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  for(const [w,h] of [[390,844],[844,390],[1280,720]])await run(b,w,h);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
