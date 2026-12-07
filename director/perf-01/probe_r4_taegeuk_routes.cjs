#!/usr/bin/env node
'use strict';
// Self-authored read-only adapter and recipe planner. Original source is loaded,
// parsed and executed in a restricted VM; no original source body is emitted.
// Usage: node probe_r4_taegeuk_routes.cjs SOURCE_WWW OUTPUT_DIR
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [srcDir,outDir,publicDir,publicManifestPath]=process.argv.slice(2);if(!srcDir||!outDir)throw Error('Expected SOURCE_WWW OUTPUT_DIR [PUBLIC_WWW PUBLIC_MANIFEST]');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),clone=x=>JSON.parse(JSON.stringify(x));
const src=Object.fromEntries(fs.readdirSync(srcDir).filter(f=>f.endsWith('.js')).sort().map(f=>[f,fs.readFileSync(path.join(srcDir,f),'utf8')]));
const manifest=Object.entries(src).map(([file,s])=>({file,sha256:sha(s)})).sort((a,b)=>a.file<b.file?-1:a.file>b.file?1:0);
const sourceFingerprint=sha(JSON.stringify(manifest));
if(sourceFingerprint!=='cdcf3bffc73c7aacf8b5e0cac3a2c4a5e3b3c8a88c9efe52b164cbb94a2c94a5')throw Error('R4 manifest mismatch; review adapters and use a separate basis for another source');
const functions=[];
function extract(file,name){const s=src[file],m=new RegExp('^function '+name+'\\s*\\(','m').exec(s);if(!m)throw Error(file+':'+name);
 for(let i=s.indexOf('}',m.index);i>=0;i=s.indexOf('}',i+1)){const code=s.slice(m.index,i+1);try{new vm.Script('('+code+'\n)')}catch(e){if(e instanceof SyntaxError)continue;throw e}functions.push({file,function:name,line:s.slice(0,m.index).split('\n').length,sha256:sha(code)});return code}throw Error('Unparseable '+name)}
function declaration(file,prefix){const lines=src[file].split('\n'),i=lines.findIndex(l=>l.startsWith(prefix));if(i<0)throw Error(prefix);functions.push({file,declaration:prefix,line:i+1,sha256:sha(lines[i])});return lines[i]}
function arrow(file,marker){const s=src[file],i=s.indexOf(marker);if(i<0)throw Error(marker);const start=i+marker.length;
 for(let end=s.indexOf('}',start);end>=0;end=s.indexOf('}',end+1)){const code=s.slice(start,end+1);try{new vm.Script('('+code+'\n)')}catch(e){if(e instanceof SyntaxError)continue;throw e}functions.push({file,function:'recipePanel.fgc',line:s.slice(0,start).split('\n').length,sha256:sha(code)});return code}throw Error('Unparseable arrow')}
const ctx=vm.createContext({});vm.runInContext(src['data.js'],ctx,{timeout:2000});
const actual=[
 ...['defMeta','boardSetup','boardDims','shapeOf','spanCells','occMap','ownerAt','spanFree','findSpan','waitPush','waitTick','emptyCell','putUnit','canCraft','craft','craftLockUse','arrange','moveGiant','deckOf','pickDeck','unlockFirst','rnd5','newRun','pearlFor','fruitReward','mergeFruit','fruitComp','kill','runTag','rcvPrune','rcvOnce','settleRec','grantEnt'].map(n=>extract('game.js',n)),
 declaration('game.js','let GX='),declaration('game.js','const NC='),declaration('game.js','const cellR='),declaration('game.js','const cellC='),declaration('game.js','const recipeOK='),declaration('game.js','const sellVal='),declaration('game.js','const mapOf='),declaration('game.js','const upgCost='),declaration('game.js','const sumCost='),
 src['forge.js'],
 'const chargeByUi='+arrow('home.js','fgc:')+';',
].join('\n');
vm.runInContext(actual,ctx,{timeout:3000});
functions.push({file:'forge.js',evaluated:'definitions',sha256:sha(src['forge.js'])});
vm.runInContext(`
let M,G=null,T=0,state='play',speed=1,FINM,PID,aiming,drag,barDown;
let rng=0,seed=1,life={},saveCount=0,immediate=[];
const rand=()=>{if(rng===0)return 0;if(rng===1)return .999999;seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
const GR=rand,VR=()=>.5,noop=()=>{},SFX=new Proxy({},{get:()=>noop});
const fx=noop,txt=noop,banner=noop,notify=noop,later=noop,milestone=noop,cutin=noop,landImpact=noop,draw=noop,toast=noop,bgm=noop,vib=noop,coinFly=noop,monVfx=noop,sparks=noop;
const setTimeout=(fn,ms)=>{if(ms===0)immediate.push(fn);return 0};
const decoV=()=>0,hval=()=>0,eqv=()=>0,themeV=()=>0,DM=()=>1,eqKillDrop=noop,gfxLv=()=>1,ppos=()=>[0,0],LIFE=()=>life,fmt=String;
const PT=432;
// mergeFruit's damage, visual, combo, physics-finale side effects are separated
// from its exact coin arithmetic for per-completion resource-unit observations.
const jy=x=>x,comboHit=noop,snackFx=noop,skillMana=noop,finStart=()=>false,hurt=noop,chainPop=noop,ring=noop;
function saveMeta(){saveCount++;return true}
function reset(size,owned,round,randomMode,randomSeed){M=defMeta();M.un=[...new Set(START_UNLOCK.concat(owned||[]))];M.ent={x2:1};M.best=size===30?150:0;M.goal=null;M.autoCraft='off';M.lowfx=true;
 BOARD_CFG.giant=size!==20;state='play';speed=1;rng=randomMode||0;seed=randomSeed||1;life={basketRun:0};saveCount=0;immediate=[];newRun(1);G.mode='normal';G.r=round;G.B={coin:0,gem:0,disc:0};G.fg=0;G.cm=0;return {columns:GCOL,rows:GROW,startCoins:G.coins};}
globalThis.api={reset,get M(){return M},get G(){return G},get saves(){return saveCount},set randomMode(v){rng=v},
 shapeOf,spanCells,occMap,ownerAt,spanFree,findSpan,waitPush,waitTick,emptyCell,putUnit,canCraft,craft,craftLockUse,canCraftFree,craftFree,arrange,moveGiant,recipeOK,
 goalRecipe,goalScan,goalLeaves,fgCoinCost,fgAdd,fgFire,forgeBoss,offerUnit,chargeByUi,pearlFor,fruitReward,mergeFruit,kill,upgCost,sumCost,flushImmediate:()=>{while(immediate.length)immediate.shift()()},
 data:{GN,UD:UD.map(u=>({id:u.id,name:u.n,grade:u.g})),RECIPES,FGC,BOARD_CFG,FRUIT_RW,FCOIN,SPEED_CFG,UNLOCK_CFG,START_UNLOCK}};
`,ctx,{timeout:2000});
const a=ctx.api,d=clone(a.data),U=Object.fromEntries(d.UD.map(x=>[x.id,x])),R=Object.fromEntries(d.RECIPES.map(x=>[x.k,x]));
const targets=['u63','u64','u65','u42'];
function tree(k){const r=R[k];if(!r)return {id:k,grade:U[k].grade};return {id:k,grade:U[k].grade,cost:r.c,children:r.need.map(tree).sort((x,y)=>y.grade-x.grade||x.id.localeCompare(y.id))}}
function inventory(t){const x={crafts:0,craftCoins:0,leafCount:0,byGrade:{},leafIds:{},requiredOwned:[]};const visit=n=>{if(n.children){x.crafts++;x.craftCoins+=n.cost;x.byGrade[n.grade]=(x.byGrade[n.grade]||0)+1;if(n.grade===5||n.grade===6)x.requiredOwned.push(n.id);n.children.forEach(visit)}else{x.leafCount++;x.leafIds[n.id]=(x.leafIds[n.id]||0)+1}};visit(t);x.requiredOwned=[...new Set(x.requiredOwned)].sort();return x}
const plans=targets.map(k=>({target:k,name:U[k].name,tree:tree(k),...inventory(tree(k))}));
function snapshot(){const used=new Set(),units=[];a.G.cells.forEach((c,i)=>{if(!c)return;const span=clone(a.spanCells(i,c.w||1,c.h||1));assert.ok(span,'Out-of-board unit');for(const j of span){assert.ok(!used.has(j),'Overlapping occupied cells');used.add(j)}units.push({id:c.k,anchor:i,w:c.w||1,h:c.h||1,locked:!!c.lock,cells:span})});return{coins:a.G.coins,gauge:a.G.fg||0,occupied:used.size,units,waiting:clone(a.G.wait||[])}}
function replay(plan,size,{guardRows=0,round=1,randomMode=0,randomSeed=1,ownership='required',coins=null,guardIngredient=null,trace=true}={}){
 const own=ownership==='required'?plan.requiredOwned:ownership==='g7_only'?R[plan.target].need.filter(k=>U[k].grade===7):[];
 const dims=a.reset(size,own,round,randomMode,randomSeed),unitCharge=a.fgCoinCost(),modelBudget=plan.craftCoins+plan.leafCount*10*unitCharge;
 const startCoins=a.G.coins,credit=coins===null?Math.max(0,modelBudget-startCoins):Math.max(0,coins-startCoins);a.G.coins+=credit;
 const guardObjects=[],actions=[],summary={charges:0,forgeUnits:0,crafts:0,craftCoins:0,chargeCoins:0,arranges:0,goalChanges:0,peakOccupied:0,peakWorkspace:0,maxWaiting:0};
 for(let i=0;i<guardRows*dims.columns;i++){const j=a.putUnit(i,'u07',true);assert.equal(j,i);a.G.cells[j].lock=1;guardObjects.push(a.G.cells[j])}
 if(guardIngredient){const j=a.putUnit(a.emptyCell(),guardIngredient,true);assert.ok(j>=0);a.G.cells[j].lock=1;guardObjects.push(a.G.cells[j])}
 function record(kind,detail={}){const s=snapshot();summary.peakOccupied=Math.max(summary.peakOccupied,s.occupied);summary.peakWorkspace=Math.max(summary.peakWorkspace,s.occupied-guardObjects.length);summary.maxWaiting=Math.max(summary.maxWaiting,s.waiting.length);
  for(const obj of guardObjects)assert.ok(a.G.cells.includes(obj),'Protected formation object consumed or lost');if(trace)actions.push({step:actions.length,kind,...detail,after:s});}
 record('fixture',{accountPreowned:own,startCoins,externalCoinCredit:credit,protectedInitialUnits:guardObjects.length,initialUnitsAreExogenous:true});
 function setGoal(k){assert.ok(!R[k].hid,'First hidden result must not be selected as a known goal');if(a.M.goal!==k){a.M.goal=k;assert.ok(a.goalRecipe(),'Goal not permitted');summary.goalChanges++;record('select_goal',{target:k})}}
 function craftNode(n){if(!n.children)throw Error('Planner leaf called directly');const r=R[n.id];if(!a.recipeOK(r))throw Object.assign(Error('account_ownership_gate'),{detail:{target:n.id,missingOwn:r.need.filter(k=>!a.M.un.includes(k)),resultOwned:a.M.un.includes(n.id)}});
  for(const child of n.children)if(child.children)craftNode(child);
  if(!r.hid)setGoal(n.id);
  for(let guard=0;guard<8;guard++){
   const use=a.canCraft(r);if(use&&!use.some(i=>guardObjects.includes(a.G.cells[i])))break;
   const leaves=clone(a.goalLeaves());if(!leaves.length)throw Object.assign(Error('protected_ingredient_counts_as_available_to_forge'),{detail:{target:n.id,manualUse:use&&clone(use),blockedProtected:use?use.filter(i=>guardObjects.includes(a.G.cells[i])):[],scan:clone(a.goalScan())}});
   const beforeUnits=a.G.cells.filter(Boolean),beforeCoins=a.G.coins;
   let calls=0;for(;calls<10;calls++){
    const prevCoins=a.G.coins,prevGauge=a.G.fg;a.chargeByUi();if(a.G.coins===prevCoins&&a.G.fg===prevGauge)throw Object.assign(Error('insufficient_coin_or_full_gauge'),{detail:{target:n.id,coins:a.G.coins,cost:a.fgCoinCost(),gauge:a.G.fg}});summary.charges++;
    if(a.G.cells.some(c=>c&&!beforeUnits.includes(c)))break;
   }
   const newUnits=a.G.cells.map((c,i)=>c&&!beforeUnits.includes(c)?{id:c.k,anchor:i}:null).filter(Boolean);assert.equal(newUnits.length,1,'Exactly one new forge material expected');summary.forgeUnits++;summary.chargeCoins+=beforeCoins-a.G.coins;record('forge_material',{goal:n.id,paid10PercentUnits:calls+1,cost:beforeCoins-a.G.coins,created:newUnits[0]});
  }
  const use=clone(a.canCraft(r));if(!use)throw Object.assign(Error('craft_not_available'),{detail:{target:n.id}});if(use.some(i=>guardObjects.includes(a.G.cells[i])))throw Error('protected_material_consumption_forbidden');
  const inputs=use.map(i=>({id:a.G.cells[i].k,anchor:i}));a.craft(r);summary.crafts++;summary.craftCoins+=r.c;record('craft',{target:n.id,inputs,cost:r.c});
  if(a.G.wait.length){a.waitTick();summary.arranges++;record('resolve_wait',{target:n.id});if(a.G.wait.length)throw Object.assign(Error('unresolved_packing_wait'),{detail:{target:n.id,waiting:clone(a.G.wait)}})}
 }
 let success=false,failure=null;try{craftNode(plan.tree);success=a.G.cells.some(c=>c&&c.k===plan.target)&&a.M.un.includes(plan.target)&&a.M.found.includes(plan.target);assert.ok(success);assert.equal(summary.forgeUnits,plan.leafCount);assert.equal(summary.crafts,plan.crafts);assert.equal(summary.craftCoins,plan.craftCoins);assert.equal(summary.chargeCoins,plan.leafCount*10*unitCharge);assert.equal(a.G.coins,0)}catch(e){failure={reason:e.message,detail:e.detail||null}}
 return{target:plan.target,size,round,randomMode,randomSeed,guardRows,protectedInitialUnits:guardObjects.length,ownership,accountPreowned:own,dimensions:dims,resources:{startCoins,externalCoinCredit:credit,modelBudget,pricePer10Percent:unitCharge,classification:'Exogenous same-run resource envelope; not earned by this replay'},success,failure,summary,final:snapshot(),account:{targetOwned:a.M.un.includes(plan.target),targetFound:a.M.found.includes(plan.target)},...(trace?{actions}:{})};
}
const routes=[];for(const p of plans)for(const size of [20,24,30]){routes.push(replay(p,size));routes.push(replay(p,size,{guardRows:size===20?2:size===24?2:3}));}
const sensitivity=[];for(const p of plans)for(const size of [20,24,30])for(let seed=1;seed<=8;seed++)sensitivity.push(replay(p,size,{guardRows:size===20?2:size===24?2:3,randomMode:2,randomSeed:seed,trace:false}));
const blockers=[];for(const p of plans){blockers.push(replay(p,24,{ownership:'g7_only',trace:false}));blockers.push(replay(p,24,{ownership:'required',coins:130,trace:false}));const firstLeaf=Object.keys(p.leafIds)[0];blockers.push(replay(p,24,{guardIngredient:firstLeaf,trace:true}));}
// A legal but fragmented final-craft fixture: six free material cells do not
// imply any 2x2 output site. Use actual putUnit/craft/waitTick and preserve guards.
const fragmented=[];let recovery=null;for(const p of plans)for(const size of [24,30]){
 a.reset(size,p.requiredOwned.concat(R[p.target].need),100,0,1);a.G.coins=R[p.target].c;const open=[0,1,9,10,(size===24?18:24),(size===24?19:25)],locked=[];
 for(let i=0;i<size;i++)if(!open.includes(i)){const j=a.putUnit(i,'u07',true);assert.equal(j,i);a.G.cells[j].lock=1;locked.push(a.G.cells[j])}
 const anchors=[0,9,size===24?18:24];R[p.target].need.forEach((k,i)=>{const j=a.putUnit(anchors[i],k,true);assert.ok(j>=0)});
 const before=snapshot(),eligible=!!a.canCraft(R[p.target]);assert.ok(eligible);a.craft(R[p.target]);const afterCraft=snapshot();a.waitTick();const afterWait=snapshot();locked.forEach(c=>assert.ok(a.G.cells.includes(c)));
 assert.equal(afterWait.units.some(c=>c.id===p.target),false);assert.equal(afterWait.waiting[0].k,p.target);assert.equal(a.M.un.includes(p.target),true);assert.equal(a.M.found.includes(p.target),true);
 fragmented.push({target:p.target,size,fixture:'Explicit exogenous final ingredients and locked blocking formation; not earned',before,eligible,afterCraft,afterWait,accountOwned:true,accountFound:true,unitPreservedInQueue:true});
 if(p.target==='u63'&&size===24){const coins=a.G.coins,saves=a.saves;
  // Deliberate user-directed relocation of two preserved guards, using the real
  // placement helper. No sale, deletion, additional coin or ingredient input.
  a.moveGiant(6,9);a.moveGiant(7,10);const afterMoves=snapshot();a.waitTick();const afterDrain=snapshot();
  assert.equal(a.G.wait.length,0);assert.equal(a.G.cells.filter(c=>c&&c.k===p.target).length,1);assert.equal(a.G.coins,coins);assert.equal(a.saves,saves);locked.forEach(c=>assert.ok(a.G.cells.includes(c)));
  recovery={target:p.target,size,moves:[{from:6,to:9},{from:7,to:10}],movement:'Real moveGiant helper; browser drag handler not executed',afterMoves,afterDrain,additionalCoins:0,additionalIngredients:0,additionalMetaSaves:a.saves-saves,preservedGuards:locked.length,duplicateTargetCount:a.G.cells.filter(c=>c&&c.k===p.target).length};
 }
}
// Exact reward arithmetic for completed events. Input completions/kill events
// are supplied; their physics, time and combat feasibility are not simulated.
const rewardUnits=[];
for(const round of [1,25,100])for(const outputTier of [8,9,10]){
 a.reset(24,[],round,0,1);const input={t:outputTier-1,x:100,y:500,vx:0,vy:0};
 for(const occurrence of ['first_this_run','second_this_run']){const before={coins:a.G.coins,n:a.M.tk.n,g:a.M.tk.g};a.mergeFruit(input,input);const baseMergeCoins=a.G.coins-before.coins;a.flushImmediate();rewardUnits.push({action:'fruit_merge_completion',round,outputTier,occurrence,baseMergeCoins,completionBonusCoins:a.G.coins-before.coins-baseMergeCoins,totalCoins:a.G.coins-before.coins,normalTickets:a.M.tk.n-before.n,advancedTickets:a.M.tk.g-before.g,profile:'No equipment/deco/theme/gold bonuses; speed1',completionWasExogenous:true});}
}
for(const round of [1,25,100]){a.reset(24,[],round,0,1);const c=a.G.coins,input={t:10,x:100,y:500,vx:0,vy:0};a.mergeFruit(input,input);a.flushImmediate();rewardUnits.push({action:'merge_two_existing_tier10',round,totalCoins:a.G.coins-c,advancedTickets:0,completionWasExogenous:true});}
for(const round of [1,25,100,1000]){a.reset(24,[],round,0,1);const c=a.G.coins;a.kill({k:'bean',boss:false,p:0,sz:20});rewardUnits.push({action:'normal_single_kill',round,totalCoins:a.G.coins-c,profile:'No bonuses, thief, gold or combo; supplied successful kill'});}
for(const round of [10,100,200]){a.reset(24,[],round,0,1);a.G.st.bosses=round/10-1;const before={coins:a.G.coins,n:a.M.tk.n,g:a.M.tk.g,essence:a.M.kess||0};a.kill({boss:1,p:0,sz:50});rewardUnits.push({action:'boss_kill',round,totalCoins:a.G.coins-before.coins,normalTickets:a.M.tk.n-before.n,advancedTickets:a.M.tk.g-before.g,essence:(a.M.kess||0)-before.essence,gauge:a.G.fg,profile:'No bonuses or combo; supplied successful kill; prior bosses counted; receipt durability not covered'});}
const competition=(()=>{a.reset(24,[],1,0,1);return{initialSummon:a.sumCost(),initialBattleUpgrades:[0,1,2].map(i=>a.upgCost(i)),summonGrowth:'base+4 each summon to600, then apply current discount',battleUpgradeGrowth:'base30/80/200 times1.13^currentLevel, rounded',overflow:'floor(current run coins * .15) per overflow; not simulated',runCurrencyReset:'newRun(1) starts130 plus eligible start bonuses; prior-run coins do not carry into the next normal run'}})();
let publicComparison=null;
if(publicDir||publicManifestPath){
 if(!publicDir||!publicManifestPath)throw Error('Both PUBLIC_WWW and PUBLIC_MANIFEST required');
 const pm=JSON.parse(fs.readFileSync(publicManifestPath,'utf8'));
 assert.equal(pm.head,'05c082e749a6320d30a4b40028b61b09e98c0d78','Unexpected public source basis');
 const ps={};for(const file of ['data.js','game.js','home.js','forge.js']){ps[file]=fs.readFileSync(path.join(publicDir,file),'utf8');assert.equal(sha(ps[file]),pm.files.find(x=>x.path==='play/'+file).sha256,'Public file does not match supplied fixed-commit manifest');}
 const parse=(s,start)=>{for(let e=s.indexOf('}',start);e>=0;e=s.indexOf('}',e+1)){const code=s.slice(start,e+1);try{new vm.Script('('+code+'\n)')}catch(err){if(err instanceof SyntaxError)continue;throw err}return code}throw Error('Public function parse error')};
 const comparisons=functions.map(f=>{let code=null;const s=ps[f.file];if(f.evaluated)code=s;else if(f.declaration)code=s.split('\n').find(x=>x.startsWith(f.declaration));else if(f.function==='recipePanel.fgc'){const i=s.indexOf('fgc:');if(i>=0)code=parse(s,i+4)}else{const m=new RegExp('^function '+f.function+'\\s*\\(','m').exec(s);if(m)code=parse(s,m.index)}return{file:f.file,item:f.function||f.declaration||f.evaluated,r4Sha256:f.sha256,publicSha256:code?sha(code):null,same:!!code&&sha(code)===f.sha256}});
 const projection=s=>{const c=vm.createContext({});vm.runInContext(s+'\nglobalThis.e={units:UD.map(u=>({id:u.id,g:u.g,rc:u.rc,sk:u.sk})),RECIPES,BOARD_CFG,START_UNLOCK,UNLOCK_CFG,FRUIT_RW,FCOIN,SPEED_CFG};',c,{timeout:2000});return clone(c.e)};
 const pd=projection(ps['data.js']),rd=projection(src['data.js']);
 const dataComparisons=Object.keys(rd).map(key=>({key,same:JSON.stringify(rd[key])===JSON.stringify(pd[key]),r4Sha256:sha(JSON.stringify(rd[key])),publicSha256:sha(JSON.stringify(pd[key]))}));
 const dataDifferences=dataComparisons.filter(x=>!x.same).map(x=>({key:x.key,fields:Object.keys(rd[x.key]).filter(k=>JSON.stringify(rd[x.key][k])!==JSON.stringify(pd[x.key][k])).map(k=>({field:k,r4:rd[x.key][k],public:pd[x.key][k]}))}));
 publicComparison={commit:pm.head,scope:'Function-body and final rule projection comparison only; public commit is separate from R4 and from unreceived private c14',files:Object.entries(ps).map(([file,s])=>({file,sha256:sha(s)})),functions:comparisons,data:dataComparisons,dataDifferences,sameFunctions:comparisons.filter(x=>x.same).length,totalFunctions:comparisons.length,sameDataFields:dataComparisons.filter(x=>x.same).length,totalDataFields:dataComparisons.length};
}
const priceGrid=[0,1,25,50,100,200,500,1000].map(round=>{a.reset(24,[],round,0,1);return{round,per10Percent:a.fgCoinCost(),forge41:a.fgCoinCost()*410,craft20:11400,total:a.fgCoinCost()*410+11400}});
const summary={plannedTargets:plans.length,detailedRoutes:routes.length,routeSuccess:routes.filter(x=>x.success).length,seededAdditionalRoutes:sensitivity.length,seededSuccess:sensitivity.filter(x=>x.success).length,ownershipCoinAndLockBlockers:blockers.length,blockersObserved:blockers.filter(x=>!x.success).length,fragmentedQueuedOutcomes:fragmented.length,queueRecoveryCases:1,rewardArithmeticCases:rewardUnits.length};
const out={schemaVersion:1,basis:'Pinned R4 actual recipe/forge/footprint/placement functions; no combat or earned-income journey executed',sourceFingerprint,manifest,functions,probeSha256:sha(fs.readFileSync(__filename)),runtime:process.version,
 priorValidation:{artifact:'r4_economy_routes.json',sameSourceFingerprint:sourceFingerprint,existingScenarios:19,reusedAsPriorEvidence:true,rerunByThisProbe:false},
 scope:{actual:['final data.js','shapeOf/spanCells/occMap/spanFree/findSpan','emptyCell/putUnit/waitPush/waitTick/arrange','recipeOK/canCraft/craft','goalRecipe/goalScan/fgCoinCost/fgAdd/fgFire','actual recipePanel.fgc handler'],stubbed:['UI/audio/VFX','combat and survival','later/timer callbacks','meta storage persistence','account target acquisition','source of credited coins','initial protected battle formation'],notClaims:['Unconditional free journey','Play duration','Combat success','All random traces','Minimum possible coin route','Latest private c14']},
 plans,summary,routes,sensitivity,blockers,fragmented,recovery,rewardUnits,competition,priceGrid,publicComparison,
 chargingSemantics:{paid10PercentUnits:410,notClaimedAsMandatoryManualClicks:true,existingAutomaticPath:'forgeAuto can buy10% on a full and idle board with reserve constraints',existingFreeGauge:'forgeBoss +30 first boss and +10 others; offerUnit consumes nonrequired unlocked g3..7 for grade-specific gauge',excludes:'No free boss/sacrifice gauge, random summons, mission/fruit units or initial material credit used in successful construction witnesses'},
 assumptions:['Round is fixed to isolate pricing; real progression raises fgCoinCost','Protected fixture guards use starter u07, absent from every expanded recipe','Each intermediate result is crafted before its ancestors; protected guards remain unchanged','g5/g6 prerequisite cards are an explicit account input representing future guaranteed acquisition, not a current first-unlock proof','No unowned hidden goal is selected; public intermediate goals are selected, then final hidden craft is performed'],
};
fs.mkdirSync(outDir,{recursive:true});fs.writeFileSync(path.join(outDir,'r4_taegeuk_routes.json'),JSON.stringify(out,null,2)+'\n');
const compact=r=>({target:r.target,size:r.size,round:r.round,guards:r.protectedInitialUnits,success:r.success,failure:r.failure,accountPreowned:r.accountPreowned,resources:r.resources,summary:r.summary,account:r.account});
const digest={schemaVersion:1,basis:out.basis,sourceFingerprint,probeSha256:out.probeSha256,runtime:out.runtime,scope:out.scope,priorValidation:out.priorValidation,summary,
 plans:plans.map(({tree,...p})=>p),routes:routes.map(compact),seededRuns:{count:sensitivity.length,success:sensitivity.filter(x=>x.success).length,seeds:[1,2,3,4,5,6,7,8],sampleOnly:true},blockers:blockers.map(compact),fragmented:fragmented.map(x=>({target:x.target,size:x.size,freeCellsAfterCraft:x.size-x.afterCraft.occupied,eligible:x.eligible,queued:x.afterWait.waiting,targetOwned:x.accountOwned,targetFound:x.accountFound,unitPreservedInQueue:x.unitPreservedInQueue})),recovery,priceGrid,rewardUnits,competition,chargingSemantics:out.chargingSemantics,assumptions:out.assumptions,publicComparison,
 classifications:{successWitnesses:'Same-run construction with explicit external account/coins/initial guards, not earned free journey',blockers:'12 separate scenarios, not part of24 successful routes: ownership4, initial coins4, protected ingredient4',fragmented:'8 separate final-craft fixtures, not part of24 routes; one queue recovery case',prices:'Existing formula observations; no new price selected'},
};
fs.writeFileSync(path.join(outDir,'r4_taegeuk_route_digest.json'),JSON.stringify(digest,null,2)+'\n');
const rows=[];for(const r of routes)for(const e of r.actions)rows.push({route:r.target+'_'+r.size+'_guards'+r.protectedInitialUnits,step:e.step,kind:e.kind,target:e.target||e.goal||'',chargeUnits:e.paid10PercentUnits||0,cost:e.cost||0,externalCoinCredit:e.externalCoinCredit||0,created:e.created?e.created.id+'@'+e.created.anchor:'',inputs:e.inputs?e.inputs.map(i=>i.id+'@'+i.anchor).join('|'):'',occupied:e.after.occupied,gauge:e.after.gauge,coins:e.after.coins,waiting:e.after.waiting.map(x=>x.k).join('|')});
const columns=Object.keys(rows[0]),csv=v=>'"'+String(v).replaceAll('"','""')+'"';
fs.writeFileSync(path.join(outDir,'r4_taegeuk_actions.csv'),'\ufeff'+columns.join(',')+'\n'+rows.map(r=>columns.map(k=>csv(r[k])).join(',')).join('\n')+'\n');
console.log(JSON.stringify({summary,peakWorkspaceByBoard:[20,24,30].map(size=>({size,peak:Math.max(...routes.filter(x=>x.size===size).map(x=>x.summary.peakWorkspace))})),queueRecovered:recovery&&recovery.duplicateTargetCount===1,publicComparison:publicComparison&&{commit:publicComparison.commit,sameFunctions:publicComparison.sameFunctions,totalFunctions:publicComparison.totalFunctions,differentFunctions:publicComparison.functions.filter(x=>!x.same).map(x=>x.item),sameDataFields:publicComparison.sameDataFields,totalDataFields:publicComparison.totalDataFields},actionRows:rows.length,outputDigestBytes:fs.statSync(path.join(outDir,'r4_taegeuk_route_digest.json')).size},null,2));
if(routes.some(x=>!x.success)||sensitivity.some(x=>!x.success))process.exitCode=1;
