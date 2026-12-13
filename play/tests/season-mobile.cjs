// Run node tests/season-mobile.cjs [optional screenshot directory] from play/.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'});
  const cdp=await page.context().newCDPSession(page),errors=[],images=new Set();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{if(req.url().includes('evo-hq-'))images.add(req.url())});
  await page.addInitScript(()=>{
   window.stdTurnInTest=true;
   localStorage.setItem('nyamnyam.play.tutorial.v1','done');
   localStorage.setItem('nyamnyam.play.helper.v1','off');
   if(!localStorage.getItem('nyam.recipeJournal.v1'))localStorage.setItem('nyam.recipeJournal.v1','["eggRice","sushi","bulgogi","tteok","pudding"]');
  });
  await page.goto('http://127.0.0.1:3000/index.html');
  await page.waitForSelector('#boot',{state:'detached'});
  const heap=async()=>{await cdp.send('HeapProfiler.collectGarbage');return Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/10485.76)/100};
  const start=await heap(),initial=images.size;
  await page.click('#guest');
  await page.evaluate(()=>{
   beginGame('solo');if(modal)close();
   document.querySelectorAll('dialog.filmScreen').forEach(d=>d.close());
   openRecipeBook();
  });
  await page.locator('[data-category="한식"]').click();
  assert.match(await page.innerText('#recipeCount'),/한식 .*%/);
  if(process.argv[2])await page.screenshot({path:process.argv[2]+'/season.png'});
  await page.locator('[data-category="히든"]').click();
  assert.match(await page.innerText('#recipeResults'),/노른자/);
  assert.doesNotMatch(await page.innerText('#recipeResults'),/즉석떡볶이/);
  if(process.argv[2])await page.screenshot({path:process.argv[2]+'/secret.png'});
  for(const width of [568,844]){
   await page.setViewportSize({width,height:width===568?320:390});
   for(const b of await page.locator('[data-category]').all()){
    await b.click();
    assert.equal(await b.getAttribute('aria-pressed'),'true');
    assert(await page.evaluate(()=>$('dialog').scrollWidth<=$('dialog').clientWidth+1));
   }
  }
  await page.evaluate(()=>{
   close();
   const s=player;
   s.hand=[2,4,1,3,0];render();cookSelected('bulgogi');
   for(let i=1;i<12;i++)s.board[i]=makeUnit(dish(['friedEgg','riceBowl','steak','grilledFish'][i%4]),2,0);
   for(let i=0;i<25;i++)spawn(s,'normal');
   for(const u of s.board)if(u)u.mergeLocked=true;
   render();stdTurn.start();
  });
  await page.waitForTimeout(600);
  const frame=await page.evaluate(async()=>{
   const delta=[],before=player.time;
   let t=await new Promise(requestAnimationFrame);
   for(let i=0;i<120;i++){
    const next=await new Promise(requestAnimationFrame);
    delta.push(next-t);t=next;
   }
   return {fps:Math.round(120000/delta.reduce((a,b)=>a+b)),p95:Math.round(delta.sort((a,b)=>a-b)[113]),battleSeconds:player.time-before};
  });
  assert(frame.battleSeconds>0);
  const end=await heap();
  const newImages=await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>season.recipes.some(x=>r.name.endsWith('r08-'+x.id+'.webp'))).length);
  if(!await page.evaluate(()=>season.active.length))assert.equal(newImages,0);
  assert.deepEqual(errors,[]);
  console.log({start,end,initial,sheets:images.size,newImages,...frame});
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
