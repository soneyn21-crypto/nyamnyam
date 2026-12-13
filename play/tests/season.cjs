// Serve play/ at localhost:3000. No battle state or development bypass is shipped.
const {chromium}=require('playwright');
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   localStorage.setItem('nyamnyam.play.tutorial.v1','done');
   localStorage.setItem('nyam.recipeJournal.v1','["eggRice","omelet"]');
   window.stdTurnInTest=true;
  });
  await page.route('**/ui-std.js*',r=>r.fulfill({contentType:'text/javascript',body:''}));
  if(!process.env.LIVE)await require('./season-fixture.cjs')(page);
  await page.goto('http://127.0.0.1:3000/index.html');
  await page.waitForFunction(()=>!document.querySelector('#gameScripts'));
  const result=await page.evaluate(measure);
  if(errors.length)throw Error(errors.join(', '));
  console.log(JSON.stringify(result));
 }finally{await browser.close()}
}
function measure(){
 const check=(x,message)=>{if(!x)throw Error(message)};
 const {active,recipes}=season;
 check(recipes.length===64&&recipes.filter(r=>r.hidden).length===10,'catalog');
 check(new Set([...recipes,...R].map(r=>r.signature.title)).size===86,'unique signatures');
 check(recipeJournal.has('eggRice')&&recipeJournal.has('omelet'),'legacy journal');
 const names=new Set(),combos=new Set();
 for(const r of [...RECIPE_POOL.filter(r=>!r.season),...recipes]){
  const key=r.need.slice().sort().join();
  if(r.season)check(!combos.has(key)&&!names.has(r.name)&&r.need.length>=2&&r.need.length<=5,r.id);
  names.add(r.name);combos.add(key);
  check(r.enabled!==false||!RECIPE_POOL.includes(r)&&!EXTRA_MAP.has(r.id)&&!collectionLab.list.includes(r),'disabled '+r.id);
 }
 const stats=[],byWorld=[],effects=new Set();
 const s0=()=>Object.assign(state(16),{stageNo:10,levelNo:1,wave:4,time:120,hand:[0,1,2,3,4]});
 for(const r of active){
  for(const economy of ['kill','fixed']){
   for(const j of JOKERS){
    const s=s0();s.economy=economy;
    s.board[0]=makeUnit(r,2,0);s.board[0].cd=1;
    spawn(s,'normal');spawn(s,'boss');
    if(!eligible(s).includes(j))continue;
    s.offer={choices:[j]};
    check(applyJoker(s,j.id)&&Number.isFinite(attackPower(s.board[0])),j.id);
    effects.add(j.id);
   }
  }
  const key=r.need.slice().sort().join();
  check(r.need.every(i=>!soloCatalog.ingredients[i].seasoning&&ingredientStage[i]<=opensAt(r)),key);
  check(Math.ceil(opensAt(r)/30)===r.region,'region '+r.id);
  const s=s0();
  s.board[0]=makeUnit(r,2,0);s.board[1]=makeUnit(r,2,0);
  const pair=preview(s,0,1);
  check(pair?.id===r.id&&pair.grade===3&&merge(s,0,1,pair),'pair '+r.id);
  if(r.hidden)check(!cardAvailable(r)&&protectedMerge(s,1,2),'secret '+r.id);
 }
 for(let w=1;w<=10;w++){
  pinned=null;
  const s=Object.assign(state(w+75),{stageNo:w,levelNo:10,wave:3});
  const odds=marketOdds(s,3);
  let ready=0;
  for(let i=0;i<2000;i++){
   s.hand=drawBasket(s);
   ready+=Number(options(s).some(r=>!r.id.startsWith('raw')));
  }
  byWorld.push({w,materials:odds.entries.length,ready:ready/2000});
 }
 for(const r of [...R,...active]){
  const dps=[];
  for(const type of ['normal','armor','boss','group']){
   const s=player=Object.assign(state(112),{stageNo:1,levelNo:1,nextSpawn:999,cooks:1});
   step(s,0,false);
   s.board[0]=makeUnit(r,2,0);
   for(let k=0;k<(type==='group'?4:1);k++){
    spawn(s,type==='group'?'normal':type);
    const e=s.enemies.at(-1);e.hp=e.max=1e7;
   }
   stdTurn.start();
   for(let t=0;t<600;t++){
    s.enemies.forEach((e,k)=>e.d=.04+k*.01);
    step(s,.05,false);s.shots.length=0;
   }
   check(s.board[0].signatureHits>0&&s.time>29.99,'strike '+r.id);
   dps.push(s.enemies.reduce((a,e)=>a+1e7-e.hp,0)/30);
  }
  const results=[0,0,0];
  for(let k=0;k<500;k++){
   const s=Object.assign(state(50000+k),{stageNo:10,levelNo:1,wave:3,coins:16,recipeCombo:!!r.hidden});
   pinned=null;s.hand=drawBasket(s);
   if(options(s).includes(r))results[0]++;
   pinned=r.id;s.hand=drawBasket(s);
   if(options(s).includes(r))results[1]++;
   const keep=()=>{
    const needs=r.need.slice();s.hold=[];
    s.hand.forEach((m,i)=>{if(needs.includes(m)){s.hold.push(i);needs.splice(needs.indexOf(m),1)}});
    return needs;
   };
   let missing=keep();
   if(missing.length>1){reroll(s);missing=keep()}
   if(missing.length===1)exchange(s,s.hand.findIndex((_,i)=>!s.hold.includes(i)),missing[0],0);
   if(options(s).includes(r))results[2]++;
  }
  stats.push({id:r.id,role:r.role,size:r.need.length,hidden:!!r.hidden,season:!!r.season,dps,results});
 }
 const odds=Object.keys(collectionLab.slots).map(slot=>{
  const pool=collectionLab.odds(slot);
  check(pool.reduce((a,x)=>a+x.ppm,0)===1000000,'ppm');
  check(pool.every(x=>!dish(x.id).hidden&&cardAvailable(dish(x.id))),'hidden card');
  return pool.length;
 });
 return {stats,byWorld,odds,effects:[...effects],excluded:JOKERS.filter(j=>!effects.has(j.id)).map(j=>j.id),
  grades:[1,2,3,4,5,6].map(unitGradeFactor),K:stdTurn.K};
}
main().catch(e=>{console.error(e);process.exitCode=1});
