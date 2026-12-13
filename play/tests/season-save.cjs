// Isolated browser profile. Verify the old collection, artwork gates, and achievements across reloads.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>localStorage.setItem('nyamnyam.play.tutorial.v1','done'));
  const boot=()=>p.waitForFunction(()=>!document.querySelector('#gameScripts'));
  await p.goto('http://127.0.0.1:3000/index.html');await boot();
  await p.evaluate(async()=>{
   const st=collectionLab.state;
   st.cards.eggRice=8;st.levels.eggRice=1;st.mileage=100;
   collectionLab.setTrialGrowth(true);await collectionLab.whenSaved();
   localStorage.setItem('nyam.recipeJournal.v1','["eggRice","sushi","bulgogi","tteok","pudding"]');
   localStorage.setItem('nyamnyam.play.recipeJournal.v1','["omelet"]');
   localStorage.setItem('nyam.recipe.solo.progress.v1',JSON.stringify({cleared:99,worn:0}));
  });
  await require('./season-fixture.cjs')(p);
  await p.reload();await boot();
  const info=await p.evaluate(async()=>{
   const c=collectionLab,st=c.state;
   const check=(x,msg)=>{if(!x)throw Error(msg)};
   check(st.cards.eggRice===8&&st.levels.eggRice===1&&st.trialGrowth,'old cards');
   check(discoveryCount()===6,'union');
   const standard=c.list.filter(r=>!r.season);
   check(standard.length===191&&new Set(c.list.map(r=>r.id)).size===c.list.length,'standard card catalog');
   check(c.list.length===standard.length+64&&c.odds('me').length===standard.length+54,'regional pool');
   check(!c.exchange('royalBowl'),'undiscovered');
   check(discoverDish('royalBowl')&&!discoverDish('royalBowl'),'one discovery');
   check(c.odds('me').length===standard.length+55&&c.exchange('royalBowl'),'unlock');
   for(let i=0;i<4;i++)check(c.exchange('appleChip'),'exchange');
   check(c.upgrade('appleChip')&&st.cards.appleChip===1,'upgrade');
   await c.whenSaved();
   const achievement=JSON.parse(localStorage.getItem('nyamnyam.play.daily.v1')).stat.recipes;
   check(achievement===7,'achievement');
   const old=localStorage.getItem('nyam.recipeJournal.v1');
   check(!old.includes('royalBowl'),'legacy modified');
   const s=state(1);
   mode='ai';player=s;ai=state(3);spawn(s,'normal');
   const j=JOKERS.find(r=>r.id==='send');s.offer={choices:[j]};
   check(applyJoker(s,j.id)&&s.enemies.length===0,'AI send');
   return {achievement,cards:st.cards,levels:st.levels};
  });
  await p.route('**/season-art.js*',r=>r.fulfill({contentType:'text/javascript',body:'globalThis.seasonArt={};'}));
  await p.reload();await boot();
  assert.equal(await p.evaluate(()=>season.active.length),0);
  const restored=await p.evaluate(()=>({cards:collectionLab.state.cards,levels:collectionLab.state.levels}));
  assert.deepEqual(restored.cards,info.cards);assert.deepEqual(restored.levels,info.levels);
  assert.deepEqual(errors,[]);console.log(info);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
