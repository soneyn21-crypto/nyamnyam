// Serve play/ on localhost:3000. node tests/recipes.cjs [games] [baseline index.html]
const {chromium}=require('playwright');
const path=require('node:path');
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
  const page=await browser.newPage();
  if(process.env.SEASON)await require('./season-fixture.cjs')(page);
  // Cinematic pauses use wall-clock timers and cannot advance in a synchronous simulation.
  await page.route('**/ui-std.js*',r=>r.fulfill({contentType:'text/javascript',body:''}));
  await page.addInitScript(()=>{localStorage.setItem('nyamnyam.play.tutorial.v1','done');window.stdTurnInTest=true});
  if(process.argv[3])await page.route('**/index.html',r=>r.fulfill({path:path.resolve(process.argv[3]),contentType:'text/html'}));
  await page.goto('http://127.0.0.1:3000/index.html');
  await page.waitForFunction(()=>!document.querySelector('#gameScripts'));
  console.log(JSON.stringify(await page.evaluate(simulate,{n:Number(process.argv[2]||1000),focus:!process.env.NO_TARGET})));
 }finally{await browser.close()}
}
function simulate({n,focus}){
 const direct=[...RECIPE_POOL,...PANTRY],all=[...direct,...guardians,dish('hiddenTteok')];
 const catalog=all.map(r=>({id:r.id,name:r.name,need:recipeDeficit(r,[]).map(i=>M[i][0]),sources:r.sources,
  stage:window.soloCatalog?opensAt(r):1,tier:recipeRarity(r)}));
 const counts={},targets={},hits={};
 let wins=0,total=0,royal=0,advanced=0;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 check(stdTurn.on()&&!tutorialActive,'Turn mode required');
 if(window.soloCatalog){
  check(all.length===196+(window.seasonKitchen?.active.length||0)&&new Set(all.map(r=>r.id)).size===all.length,'Catalog changed');
  for(const id of [...actorFrames.keys(),...dishFrames.keys()])check(all.some(r=>r.id===id),id);
  for(const r of direct){
   const s=state(1),stage=opensAt(r);
   s.stageNo=Math.ceil(stage/10);s.levelNo=(stage-1)%10+1;
   s.hand=recipeDeficit(r,[]);while(s.hand.length<5)s.hand.push(0);
   if(r.hidden){
    check(!options(s).includes(r),'early '+r.id);
    s.wave=2;check(!options(s).includes(r),'streak '+r.id);
    s.recipeCombo=true;
   }
   check(s.hand.length===5&&s.hand.every(i=>marketAllows(s,i))&&cook(s,r.id),r.id);
  }
  for(let stage=1;stage<=100;stage++){
   const s=Object.assign(state(2),{stageNo:Math.ceil(stage/10),levelNo:(stage-1)%10+1});
   const odds=marketOdds(s,1);
   check(Math.abs(odds.weights.reduce((a,b)=>a+b)-1)<1e-9,'Probability mass');
   for(const [i] of odds.entries)check(!soloCatalog.ingredients[i].seasoning&&ingredientStage[i]<=stage,'Locked ingredient');
   for(const r of direct)check((r.pantry?marketAllows(s,r.need[0]):cookingPool(s).includes(r))===(opensAt(r)<=stage),r.id);
  }
 }
 for(let k=0;k<n;k++){
  const s=player=Object.assign(state(20261213+k),{stageNo:10,levelNo:1});
  const seen=new Set(),goal=all[k%all.length];
  // Hold a guardian's G2 source until a second copy is ready.
  const source=goal.sources?.[0];
  const target=source?dish(source):goal.id==='hiddenTteok'?dish('tteok'):goal;
  const add=id=>{if(!id.startsWith('raw'))seen.add(id)};
  targets[goal.id]=(targets[goal.id]||0)+1;
  step(s,0,false);
  for(let round=0;round<8&&s.status==='live';round++){
   let offer;
   while((offer=nextOffer(s)))check(applyJoker(s,offer.choices[0].id),'Joker');
   while(free(s)>=0){
    pinned=!focus||seen.has(goal.id)||target.hidden&&!secretReady(s,target)?null:target.id;
    if(!s.hand&&!roll(s))break;
    if(pinned){
     const keep=()=>{
      const needs=recipeDeficit(target,[]);
      s.hold=[];
      s.hand.forEach((m,i)=>{const j=needs.indexOf(m);if(j>=0){needs.splice(j,1);s.hold.push(i)}});
      return needs;
     };
     let missing=keep();
     if(missing.length>1&&s.hold.length&&s.coins>=rerollCost(s)&&reroll(s))missing=keep();
     if(missing.length===1)exchange(s,s.hand.findIndex((_,i)=>!s.hold.includes(i)),missing[0]);
    }
    // For a secret order build the preceding G3 with one ordinary exchange if possible.
    if(focus&&goal.hidden&&!seen.has(goal.id)&&!pinned&&RANK_GRADE[rankKey(s.hand)]<3){
     const plan=bestExchangeRank(s,0);
     if(plan&&plan.method===0)exchange(s,plan.slot,plan.material,0);
    }
    const choices=options(s);
    const score=r=>r.id===pinned?1000:r.id==='raw1'&&s.board.some(u=>u?.id==='tteok')?500:
      r.id==='tteok'&&s.board.some(u=>u?.id==='raw1')?500:r.power+(seen.has(r.id)?0:10)+r.need.length*4;
    const r=choices.sort((a,b)=>score(b)-score(a))[0];
    check(r&&cook(s,r.id),'Cook '+s.hand);add(r.id);
    for(;;){
     const pairs=pairOptions(s);
     const save=i=>focus&&s.board[i].id===source&&s.board[i].grade===2&&!seen.has(goal.id);
     const pair=pairs.find(({p})=>p.hidden||dish(p.id).sources)||
      pairs.find(({a,b,p})=>!save(a)&&!save(b)&&(p.grade>=3||free(s)<0));
     if(!pair)break;
     check(merge(s,pair.a,pair.b,pair.p),'Merge');add(pair.p.id);
    }
   }
   stdTurn.start();
   for(let tick=0;tick<800&&s.status==='live'&&stdTurn.phase==='fight';tick++){step(s,.1,false);s.shots.length=0}
  }
  check(s.status!=='live','Incomplete match '+[k,s.cooks,s.time,s.wave,s.turnExtra,stdTurn.phase,s.status,s.coins]);
  wins+=Number(s.status==='won');
  total+=seen.size;
  if(seen.has(goal.id))hits[goal.id]=(hits[goal.id]||0)+1;
  if([...seen].some(id=>ROYAL_RECIPE_IDS.has(id)))royal++;
  if([...seen].some(id=>dish(id).need.length>=4))advanced++;
  for(const id of seen)counts[id]=(counts[id]||0)+1;
 }
 return {n,focus,total,wins,advanced,royal,counts,targets,hits,catalog};
}
main().catch(e=>{console.error(e);process.exitCode=1});
