#!/usr/bin/env node
'use strict';
// Read-only source probe. Usage: node r4_economy_routes_probe.cjs SOURCE_WWW OUTPUT_DIR
// Executes selected real business functions in an isolated VM with explicit UI,
// combat, persistence and board-placement stubs. Never launches or modifies a game.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');

const [sourceDir, outputDir] = process.argv.slice(2);
if (!sourceDir || !outputDir) throw new Error('Usage: node probe.cjs SOURCE_WWW OUTPUT_DIR');
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const copy = value => JSON.parse(JSON.stringify(value));
const sources = Object.fromEntries(fs.readdirSync(sourceDir).filter(n => n.endsWith('.js')).sort().map(n => [n, fs.readFileSync(path.join(sourceDir, n), 'utf8')]));
const pinnedManifest = Object.entries(sources).map(([file,s])=>({file,sha256:sha(s)})).sort((a,b)=>a.file<b.file?-1:a.file>b.file?1:0);
const sourceFingerprint=sha(JSON.stringify(pinnedManifest));
const expectedR4Fingerprint='cdcf3bffc73c7aacf8b5e0cac3a2c4a5e3b3c8a88c9efe52b164cbb94a2c94a5';
if(pinnedManifest.length!==23||sourceFingerprint!==expectedR4Fingerprint){
  throw new Error('R4 manifest mismatch: this probe is pinned to the reviewed23-script R4 manifest. Review adapters and assign a new basis before testing another candidate.');
}
const provenance = [];
function realFunction(file, name) {
  const s = sources[file];
  const needle = new RegExp('^function ' + name + '\\s*\\(', 'm');
  const m = needle.exec(s);
  if (!m) throw new Error(`Missing actual function ${file}:${name}`);
  // A complete function expression is the first closing-brace prefix accepted
  // by the JavaScript parser. Nested templates/comments/braces remain parsed by
  // V8, rather than by an ad hoc brace-counting scanner.
  for (let i = s.indexOf('}', m.index); i >= 0; i = s.indexOf('}', i + 1)) {
    const code = s.slice(m.index, i + 1);
    try { new vm.Script('(' + code + '\n)'); }
    catch (e) { if (e instanceof SyntaxError) continue; throw e; }
    provenance.push({ file, function: name, line: s.slice(0, m.index).split('\n').length, sha256: sha(code) });
    return code;
  }
  throw new Error(`Unparseable actual function ${file}:${name}`);
}
function realLine(file, prefix) {
  const lines = sources[file].split('\n');
  const line = lines.findIndex(s => s.startsWith(prefix));
  if (line < 0) throw new Error(`Missing actual line ${file}:${prefix}`);
  provenance.push({ file, declaration: prefix, line: line + 1, sha256: sha(lines[line]) });
  return lines[line];
}

const ctx = vm.createContext({});
vm.runInContext(sources['data.js'], ctx, { timeout: 2000, filename: 'data.js' });
const selected = [
  ...['rollGacha','essOK','essClaim','shardNeed','lvCost','lvAllPlan','towerTickets'].map(n => realFunction('home.js', n)),
  ...['defMeta','deckOf','pickDeck','unlockFirst','canCraft','craft','kill','runTag','rcvPrune','rcvOnce','settleRec','grantEnt','fruitReward','boardIds','checkMissions','giveMission','towerReward'].map(n => realFunction('game.js', n)),
  ...['autoGoal','goalRecipe','_have','goalScan','goalLeaves','canCraftFree','craftFree','forgePick','fgFire'].map(n => realFunction('forge.js', n)),
  realLine('home.js','const GPITY='),
  realLine('home.js','const TT_MAX='),
  realLine('game.js','const ulv='),
  realLine('game.js','const mapOf='),
  realLine('game.js','const recipeOK='),
].join('\n');
vm.runInContext(selected, ctx, { timeout: 2000, filename: 'selected-real-functions.js' });
vm.runInContext(`
let M, G, state='play', T=0;
let saved = null, saveCalls = [], saveSucceeds = true, randomQueue = [], life = {};
const noop=()=>{}, SFX=new Proxy({}, {get:()=>noop});
const GR=()=>randomQueue.length?randomQueue.shift():0.25, VR=()=>0.25;
Math.random=GR;
function saveMeta(){saveCalls.push(JSON.parse(JSON.stringify(M))); if(saveSucceeds)saved=JSON.parse(JSON.stringify(M)); return saveSucceeds;}
function putUnit(i,k){if(i<0)return -1;G.cells[i]={k,mana:0,st:1};return i;}
function emptyCell(){return G.cells.findIndex(x=>!x)}
const cellC=()=>[0,0], ppos=()=>[0,0], decoV=()=>0, eqv=()=>0, DM=()=>1,
  eqKillDrop=noop, coinFly=noop, fx=noop, monVfx=noop, gfxLv=()=>1, sparks=noop,
  txt=noop, vib=noop, banner=noop, toast=noop, milestone=noop, later=noop,
  bgm=noop, setTimeout=noop, forgeBoss=noop, LIFE=()=>life, fmt=String;
function reset(){M=defMeta();M.un=M.un.filter(k=>U[k]);M.deck=GN.map((_,g)=>M.un.filter(k=>U[k].g===g).slice(0,3));M.kess=0;M.ent={x2:1};M.goal=null;
 G={mode:'normal',r:100,startR:1,cells:Array(30).fill(null),coins:0,kills:0,en:0,cm:0,B:{coin:0,gem:0},boss:{img:'fixture'},mons:[],
 st:{runTag:'fixture-run-a',merges:0,summons:0,bosses:0,gems:0,tk:0,gtk:0}};
 saved=JSON.parse(JSON.stringify(M));saveCalls=[];saveSucceeds=true;randomQueue=[];life={};state='play';}
reset();
globalThis.api={get M(){return M},set M(v){M=v},get G(){return G},set G(v){G=v}, get saved(){return saved},get saves(){return saveCalls},
 get failure(){return !saveSucceeds},set failure(v){saveSucceeds=!v},set random(v){randomQueue=v.slice()},
 reset, saveMeta, rollGacha,essOK,essClaim,shardNeed,lvCost,lvAllPlan,deckOf,pickDeck,unlockFirst,
 canCraft,craft,craftFree,recipeOK,kill,fruitReward,checkMissions,goalRecipe,goalScan,goalLeaves,fgFire,towerTickets,
 metadata:{GN,UD:UD.map(u=>({id:u.id,name:u.n,grade:u.g,tag:u.t,signature:u.sk})),registryIds:Object.keys(U),RECIPES,GACHA,SHARD_DUP,UNLOCK_CFG,START_UNLOCK,SUMMON_P,DECK_SLOTS,LEG,HID,GPITY,BUILD_CFG,TT_MAX,TT_MIN},
 missionInfo:()=>MISSIONS.map(m=>({id:m.id,name:m.n,reward:m.rw,satisfiableWithAllActiveUnits:!!m.ok(UD.map(u=>u.id),new Set(UD.map(u=>u.id)))}))};
`, ctx, { timeout: 2000, filename: 'explicit-fixtures-and-stubs.js' });
const a=ctx.api, d=copy(a.metadata);
const U=Object.fromEntries(d.UD.map(u=>[u.id,u]));
const visualContext=vm.createContext({});
vm.runInContext(sources['ult_registry.js'],visualContext,{timeout:2000,filename:'ult_registry.js'});
const visualRegistry=copy(visualContext.UltimateRegistry.units);
const allIds=d.UD.map(u=>u.id);
const tests=[];
function check(id, title, f) {
  a.reset();
  try { const evidence=f(); tests.push({id,title,status:'observed_as_expected',evidence:copy(evidence===undefined?{}:evidence)}); }
  catch(e){ tests.push({id,title,status:'unexpected',error:e.message}); }
}
function drawFor(unit,type,owned) {
  a.reset(); a.M.un=owned?[unit.id]:[];a.M.sh={};
  const p=d.GACHA[type].p, total=p.reduce((x,y)=>x+y,0);
  const lower=p.slice(0,unit.grade).reduce((x,y)=>x+y,0);
  const pool=d.UD.filter(u=>u.grade===unit.grade), idx=pool.findIndex(u=>u.id===unit.id);
  a.random=[(lower+p[unit.grade]/2)/total,(idx+.5)/pool.length];
  return copy(a.rollGacha(type));
}
check('R01','All 49 draw-eligible active units: first ownership and duplicate shards use actual rollGacha',()=>{
  const rows=[];
  for(const u of d.UD){const type=(d.GACHA.n.p[u.grade]||0)>0?'n':(d.GACHA.g.p[u.grade]||0)>0?'g':null;if(!type)continue;
    const first=drawFor(u,type,false);assert.equal(first.k,u.id);assert.equal(first.isNew,true);assert.equal(a.M.sh[u.id]||0,0);
    const dup=drawFor(u,type,true);assert.equal(dup.k,u.id);assert.equal(dup.isNew,false);assert.equal(a.M.sh[u.id],d.SHARD_DUP[u.grade]);
    rows.push({id:u.id,grade:u.grade,type,firstUnlockShards:0,duplicateShards:a.M.sh[u.id]});}
  assert.equal(rows.length,49);return{cases:rows.length,rows};
});
check('R02','All 60 units: only seven unowned genesis units accept essence120',()=>{
 const rows=[];
 for(const u of d.UD){a.reset();a.M.un=[];a.M.kess=d.UNLOCK_CFG.essence.cost;const ok=a.essClaim(u.id);const expected=d.UNLOCK_CFG.essence.grades.includes(u.grade);assert.equal(ok,expected);assert.equal(a.M.kess,expected?0:120);assert.equal(a.M.un.includes(u.id),expected);rows.push({id:u.id,grade:u.grade,accepted:ok});}
 return{cases:rows.length,accepted:rows.filter(r=>r.accepted).map(r=>r.id)};
});
check('R03','All seven owned genesis units reject repeat essence exchange without providing shards',()=>{
 const rows=[];
 for(const u of d.UD.filter(u=>u.grade===7)){a.reset();a.M.un=[u.id];a.M.kess=120;assert.equal(a.essClaim(u.id),false);assert.equal(a.M.kess,120);assert.equal(a.M.sh[u.id]||0,0);rows.push(u.id);}
 return{cases:rows.length,units:rows};
});
check('R04','All 24 recipes: first-craft eligibility versus two repeated crafts and shard income',()=>{
 const rows=[];
 for(const r of d.RECIPES){const u=U[r.k];a.reset();a.M.un=r.need.slice();a.G.coins=r.c*3;a.G.cells=r.need.map(k=>({k}));const eligible=!!a.canCraft(r);assert.equal(eligible,u.grade>=7);
  if(eligible){a.craft(r);assert.equal(a.M.un.includes(r.k),true);assert.equal(a.M.found.includes(r.k),u.grade===8);}
  else {a.craft(r);assert.equal(a.M.un.includes(r.k),false);a.M.un.push(r.k);}
  a.M.sh={};for(let i=0;i<2;i++){a.G.cells=r.need.map(k=>({k}));a.G.coins=r.c;a.craft(r);assert.equal(a.G.cells.some(c=>c&&c.k===r.k),true);assert.equal(a.M.sh[r.k]||0,0);}
  rows.push({id:r.k,grade:u.grade,unownedFirstCraftEligible:eligible,repeatedCrafts:2,shards:0});}
 return{cases:rows.length,rows};
});
check('R05','All 24 automatic-craft functions grant zero repeated shards',()=>{
 for(const r of d.RECIPES){a.reset();a.M.un=allIds.slice();a.G.coins=r.c;a.G.cells=r.need.map(k=>({k}));assert.equal(a.craftFree(r),true);assert.equal(a.M.sh[r.k]||0,0);}
 return{cases:d.RECIPES.length,shardsPerRepeatedCraft:0};
});
check('R06','All 11 genesis/taegeuk units acquired but without shards cannot upgrade',()=>{
 a.M.un=d.UD.filter(u=>u.grade>=7).map(u=>u.id);a.M.sh={};const plan=a.lvAllPlan();assert.equal(plan.n,0);
 return{owned:a.M.un,upgrades:plan.n};
});
check('R07','Level10 preview is not a maximum: Lv10 can become11 and a batch can reach501',()=>{
 const k=d.UD[0].id;a.M.un=[k];a.M.lv={[k]:10};a.M.sh={[k]:22};let p=a.lvAllPlan();assert.equal(p.lv[k],11);assert.equal(p.n,1);
 a.M.lv={};a.M.sh={[k]:1e9};p=a.lvAllPlan();assert.equal(p.n,500);assert.equal(p.lv[k],501);
 a.M.lv={};a.M.sh={[k]:108};p=a.lvAllPlan();assert.equal(p.lv[k],10);assert.equal(p.sh[k],0);
 return{level10to11Shards:22,batchGuard:500,levelReached:501,level1to10Shards:108,noMaximumRuleObserved:true};
});
check('R08','120 legal forced low-grade draws produce six duplicate-or-new g5 pity hits, no g6, and essence120',()=>{
 a.M.un=[];a.M.tk.g=120;const gradeCounts={};for(let i=0;i<120;i++){a.random=[0.01,0];const res=a.rollGacha('g');gradeCounts[U[res.k].grade]=(gradeCounts[U[res.k].grade]||0)+1;}
 assert.equal(gradeCounts[5],6);assert.equal(gradeCounts[6]||0,0);assert.equal(a.M.kess,120);
 const distinct5=a.M.un.filter(k=>U[k].grade===5);assert.equal(distinct5.length,1);
 return{draws:120,gradeCounts,distinctG5Owned:1,essence:a.M.kess,wrapperAffordabilityNotExecuted:true};
});
check('R09','Repeat-map clear: essence added after persisted receipt and tickets',()=>{
 a.M.maps=1;a.M.best=100;const boss={boss:1,p:0,sz:50};a.kill(boss);assert.equal(a.M.kess,4);assert.equal(a.saved.kess,0);assert.equal(a.saved.tk.g,3);assert.deepEqual(copy(a.saved.rcv['fixture-run-a']),['b:100']);
 const first={memoryEssence:a.M.kess,persistedEssence:a.saved.kess,persistedAdvancedTicketsDelta:a.saved.tk.g-1,saveCalls:a.saves.length,receipt:copy(a.saved.rcv)};
 a.M=copy(a.saved);a.G.boss={img:'fixture'};a.kill(boss);assert.equal(a.M.kess,0);assert.equal(a.M.tk.g,3);
 return{afterFirstKill:first,afterReloadAndSameBossReceipt:{memoryEssence:a.M.kess,advancedTickets:a.M.tk.g},interpretation:'Synthetic interruption after kill before any later meta save; no real process crash exercised.'};
});
check('R10','Control: first x2 entitlement grants an extra save after map essence',()=>{
 a.M.ent={};a.kill({boss:1,p:0,sz:50});assert.equal(a.M.kess,4);assert.equal(a.saved.kess,4);assert.equal(a.saves.length,2);
 return{memoryEssence:a.M.kess,persistedEssence:a.saved.kess,saveCalls:a.saves.length,x2:!!a.M.ent.x2};
});
check('R11','Two different runTags pay two map rewards; same receipt does not',()=>{
 a.kill({boss:1,p:0,sz:50});a.saveMeta();a.G.st.runTag='fixture-run-b';a.G.boss={img:'fixture'};a.kill({boss:1,p:0,sz:50});a.saveMeta();
 assert.equal(a.M.kess,8);assert.equal(Object.keys(a.M.rcv).length,2);
 a.G.boss={img:'fixture'};a.kill({boss:1,p:0,sz:50});assert.equal(a.M.kess,8);
 return{distinctRunTags:2,mapRewards:2,essence:8,thirdSameReceiptEssence:8,accountFirstMapFlagNotUsed:true};
});
check('R12','Save failure: essence claim returns success and spends in memory despite failure',()=>{
 const k=d.UD.find(u=>u.grade===7).id;a.M.kess=120;a.saveMeta();a.failure=true;const result=a.essClaim(k);
 assert.equal(result,true);assert.equal(a.M.kess,0);assert.equal(a.saved.kess,120);assert.equal(a.M.un.includes(k),true);assert.equal(a.saved.un.includes(k),false);
 return{returnedSuccess:result,memory:{essence:a.M.kess,owned:true},persisted:{essence:a.saved.kess,owned:false},saveReturn:false};
});
check('R13','Fruit top reward tickets are first per run, repeatable in a new run',()=>{
 a.G.r=1;a.G.cells=Array(30).fill(null);const n=a.M.tk.n,g=a.M.tk.g;
 a.fruitReward(10);a.fruitReward(10);assert.equal(a.M.tk.n-n,3);assert.equal(a.M.tk.g-g,1);
 a.G.made={};a.fruitReward(10);assert.equal(a.M.tk.n-n,6);assert.equal(a.M.tk.g-g,2);
 return{twoSameRunCompletions:{normal:3,advanced:1},oneNewRunCompletion:{normal:3,advanced:1},accountOnceOnly:false};
});
check('R14','Rainbow mission is per run; discovery flag does not suppress next run payout',()=>{
 a.G.cells=[0,1,2,3,4].map(g=>({k:d.UD.find(u=>u.grade===g).id}));const old=a.M.tk.g;
 a.checkMissions();assert.equal(a.M.tk.g-old,1);a.checkMissions();assert.equal(a.M.tk.g-old,1);
 a.G.ms={};a.checkMissions();assert.equal(a.M.tk.g-old,2);assert.equal(a.M.msFound.m_rainbow,1);
 return{sameRunPayouts:1,twoRunPayouts:2,discoveryFlag:1};
});
check('R15','Four-beast mission references absent IDs in final active unit data',()=>{
 const info=copy(a.missionInfo());const m=info.find(x=>x.id==='m_four');assert.equal(m.satisfiableWithAllActiveUnits,false);
 assert.equal(['L20','L21','L22','L23'].some(id=>d.registryIds.includes(id)),false);
 return{mission:m.id,advertisedAdvancedTickets:m.reward.gtk,advertisedGems:m.reward.gem,all60CannotSatisfy:true,absentIds:['L20','L21','L22','L23']};
});
check('R16','Goal selection for unowned g6 is blocked; owning g7 cannot bypass missing g6 craft ownership',()=>{
 const g6=d.RECIPES.find(r=>U[r.k].grade===6);a.M.un=g6.need.slice();a.M.goal=g6.k;assert.equal(a.goalRecipe(),null);
 const g7=d.RECIPES.find(r=>U[r.k].grade===7);a.M.un=[g7.k];a.M.goal=g7.k;assert.ok(a.goalRecipe());
 const need6=g7.need.find(k=>U[k].grade===6),sub=d.RECIPES.find(r=>r.k===need6);a.G.coins=sub.c;a.G.cells=sub.need.map(k=>({k}));assert.equal(a.canCraft(sub),null);
 return{unownedG6GoalAllowed:false,ownedG7GoalAllowed:true,g6MaterialAccountOwnershipStillRequired:true,exampleG7:g7.k,blockedG6:need6};
});
check('R17','Forge leaf production can create an unowned run ingredient without unlocking its account card',()=>{
 const r=d.RECIPES.find(r=>U[r.k].grade===5);a.M.un=[r.k];a.M.goal=r.k;a.G.cells=Array(30).fill(null);const leaves=copy(a.goalLeaves());assert.ok(leaves.length);
 a.fgFire();const generated=a.G.cells.find(Boolean).k;assert.equal(a.M.un.includes(generated),false);assert.equal(a.M.sh[generated]||0,0);
 return{goal:r.k,generated,runUnit:true,accountOwned:false,shards:0,boardPackingWasStubbed:true};
});
check('R18','First-grade helper unlocks one random card, then ordinary pool picks do not unlock the rest',()=>{
 a.M.un=d.START_UNLOCK.slice();a.pickDeck(3);const after1=a.M.un.filter(k=>U[k].grade===3);assert.equal(after1.length,1);
 for(let i=0;i<40;i++)a.pickDeck(3);const after41=a.M.un.filter(k=>U[k].grade===3);assert.equal(after41.length,1);
 return{calls:41,distinctGrade3Cards:1,firstHelperIsNotTargetSelector:true};
});
check('R19','After all genesis cards are owned, essence keeps accruing with no eligible sink',()=>{
 a.M.un=allIds.slice();a.M.kess=120;a.random=[0.01,0];a.rollGacha('g');a.kill({boss:1,p:0,sz:50});
 const eligible=d.UD.filter(u=>a.essOK(u.id)).map(u=>u.id);assert.equal(a.M.kess,125);assert.equal(eligible.length,0);
 return{ownedGenesisCards:7,essenceBefore:120,essenceAfter:125,eligibleExchangeTargets:eligible,existingEssenceToShardConversion:false};
});

// All 60 account/run/upgrade rows. The classifications are traceable source
// interpretations, supplemented by the function branch tests above.
const rates=(u,type)=>{const p=d.GACHA[type].p,w=p[u.grade]||0;return w? w/p.reduce((x,y)=>x+y,0)/d.UD.filter(v=>v.grade===u.grade).length:0};
const routes=d.UD.map(u=>{
 const r=d.RECIPES.find(r=>r.k===u.id),start=d.START_UNLOCK.includes(u.id),g=u.grade;
 const initial=[];if(start)initial.push('startup_owned');if(rates(u,'n'))initial.push('normal_gacha_random');if(rates(u,'g'))initial.push('advanced_gacha_random');
 if(g===3||g===4)initial.push('one_time_event_random_two_of_grade','first_of_empty_grade_random_helper');
 if(g===7)initial.push('essence_target_exchange','craft_if_all_account_materials_owned');if(g===8)initial.push('hidden_craft_from_board_materials');
 const definite=start?'startup_exact_card':g===7?'essence120_exact_unowned_card':'no_finite_exact_account_unlock_guarantee_observed';
 const grade6Deps=[];function walk(k,seen=new Set()){if(seen.has(k))return;seen.add(k);const v=U[k];if(v.grade===6)grade6Deps.push(k);const rr=d.RECIPES.find(x=>x.k===k);if(rr)rr.need.forEach(n=>walk(n,seen));}if(r)r.need.forEach(k=>walk(k));
 return{
  id:u.id,name:u.name,grade:g,gradeName:d.GN[g],startupOwned:start,firstUnlockRoutes:initial,
  targetGuaranteedAccountRoute:definite,targetGuaranteeConditional:g===7?'Requires earning120 essence and successful durable claim; source route exists, playability/time not proven.':g===8?'Exact craft result is conditional on board materials; transitive g6 ownership has no finite target guarantee.':g>=5?'Exact in-run recipe is not first account-card guarantee.':null,
  normalTargetProbability:rates(u,'n'),advancedTargetProbabilityBase:rates(u,'g'),advancedPityCaveat:g>=5?'20-draw pity ensures some g5-or-higher, not this unit or g6.':null,
  runSummon:g<=5?'Owned grade pool used when grade selected; g3/4 empty-pool helper and summon fallback apply.':'Not in SUMMON_P; specific recipe required for ordinary run production.',
  runRecipe:r?{needs:r.need,coin:r.c,hidden:!!r.hid,unownedResultAllowed:g>=7,accountMaterialGate:g===7?'All three owned unless result already owned.':g===8?'No account-card gate; exact three board ingredients required.':'Result card must already be owned; exact three board ingredients required.',firstAccountUnlock:g>=7}:null,
  forgeSemantics:r?'Changes in-run material targeting; does not itself grant account cards or shards.':null,
  transitiveGrade6Ingredients:[...new Set(grade6Deps)].sort(),
  repeatedShardSupply:g<=6?'Duplicate gacha; repeatable free ticket/gem sources, random target, no finite target-pity bound.':'No earning path observed in all23 R4 scripts: no gacha grade, repeated crafts grant zero, owned essence exchange rejected.',
  duplicateShardAmountDefined:d.SHARD_DUP[g],duplicateShardAmountReachable:g<=6?d.SHARD_DUP[g]:null,
  unownedHandling:'First successful unlock records ownership; first gacha unlock grants0 shards; shard upgrading iterates owned cards only.',
  maxHandling:'No card level maximum observed; shard cost2+2*currentLevel; lvAllPlan guard500 bounds one operation, not level.',
  evidenceStatus:'R4_source_and_narrow_VM_confirmed; current_c14_requires_reaudit',
 };
});
const sourceInventory=Object.entries(sources).map(([file,s])=>({file,sha256:sha(s),bytes:Buffer.byteLength(s)}));
const writerRefs=[];
for(const [file,s] of Object.entries(sources))s.split('\n').forEach((line,i)=>{
 if(/M\.kess\s*=|M\.kess\s*[-+]\=|M\.sh\[/.test(line))writerRefs.push({file,line:i+1,containsEssence:/M\.kess/.test(line),containsUnitShards:/M\.sh\[/.test(line),kind:file==='home.js'&&/SHARD_DUP/.test(line)?'positive_shard_writer':/M\.kess/.test(line)?'essence_read_or_mutation':'shard_read_or_spend'});
});
const report={
 schemaVersion:1,basis:'R4 available source; not latest integrated c14; not full-game or device test',
 sourceFingerprint,expectedR4Fingerprint,probeSha256:sha(fs.readFileSync(__filename)),runtime:process.version,
 sourceInventory,extractedFunctions:provenance,
 method:{executed:'Full final data.js plus selected actual business functions; deterministic random inputs and snapshot persistence.',stubs:['UI and sound','combat modifiers/visuals','board placement with unlimited-size logical cells','equipment drops disabled','forge boss side effects disabled for kill reward ordering','saveMeta success/failure and cloned snapshots'],excluded:['Real browser/Android lifecycle','Store implementation durability','Board footprint packing','Combat success probabilities','Real player time','Ticket-spending gacha UI wrapper','Full startup and family overrides'],sourceUnaffected:true},
 summary:{activeUnits:routes.length,startupOwned:routes.filter(r=>r.startupOwned).length,gachaEligible:routes.filter(r=>r.grade<=6).length,essenceExactUnlock:routes.filter(r=>r.grade===7).length,noRepeatShardRoute:routes.filter(r=>r.grade>=7).length,noExactFiniteUnlockGuaranteeObserved:routes.filter(r=>r.targetGuaranteedAccountRoute==='no_finite_exact_account_unlock_guarantee_observed').length,tests:tests.length,unexpected:tests.filter(t=>t.status==='unexpected').length},
 configuration:{grades:d.GN,gacha:d.GACHA,pity:d.GPITY,essence:d.UNLOCK_CFG.essence,craftUnlock:d.UNLOCK_CFG.craftUnlock,shardDup:d.SHARD_DUP,upgrade:{formula:'2+2*currentLevel',pearlCost:0,oneToTen:108,maxLevel:null},buildKind:d.BUILD_CFG.kind},
 supplySemantics:[
  {source:'advanced_gacha',amount:1,currency:'essence',frequency:'each paid advanced draw; ticket affordability in go wrapper',durable:'wrapper saveMeta after draws; result unchecked'},
  {source:'normal_run_map_boss',amount:4,currency:'essence',frequency:'once per runTag and boss round; repeatable across new runs; not first account map only',durable:'boss receipt save precedes +4; later save required unless first x2 entitlement adds a save'},
  {source:'top_fruit_completion',amount:1,currency:'advanced_ticket',frequency:'first tier10 completion in each run'},
  {source:'rainbow_mission',amount:1,currency:'advanced_ticket',frequency:'once in each run; discovery flag not reward gate'},
  {source:'map_boss',amount:2,currency:'advanced_ticket',frequency:'once per runTag and boss round'},
  {source:'boss_tower',amount:1,currency:'advanced_ticket',frequency:'every fifth newly cleared floor through100; normal home UI advances towerBest+1 and disables after100;20 milestone tickets, not unlimited repeat wins'},
  {source:'four_beast_mission',amount:2,currency:'advanced_ticket',frequency:'Unavailable for active60 because old IDs remain; do not count in attainable supply'},
  {source:'shop_g5',amount:5,currency:'advanced_ticket',cost:{gems:55},frequency:'repeat purchase; gems from free rewards or400 pearls for5gems; tradeoffs and time unmeasured'},
 ],
 fourBeastIdentity:{status:'Current unit definitions verified in final data and UltimateRegistry; old-to-current alias is NOT present in R4. Canonical mission mapping below is a proposed explicit director decision.',
  inactiveLegacyIds:['L20','L21','L22','L23'],
  proposedCanonicalIds:{azure_dragon:'u59',white_tiger:'u53',vermilion_bird:'u44',black_tortoise:'u55'},
  definitions:['u59','u53','u44','u55','u54'].map(id=>{const u=U[id],v=visualRegistry.find(x=>x.id===id);assert.equal(u.name,v.name);assert.equal(u.signature,v.signature);return{id,finalDataName:u.name,grade:u.grade,signature:u.signature,registryName:v.name,registrySignature:v.signature};}),
  distinction:'u44 is explicitly renamed to 신수 주작 by RN; u54 remains a separate 딸기 아기주작 with berry signature. Proposed mission chooses u44 explicitly; no fuzzy name matching.'},
 writerRefs,tests,routes,
 latestCandidateRequired:['Repeat all function tests on c14 actual source','Inspect all new shard/target unlock writers','Verify achievement/mail/tower progression and event lifetime in normal nonprivileged profile','Interruption and storage-failure cases in real device runtime','Measure active play and calendar earning distributions before setting new target costs']
};
fs.mkdirSync(outputDir,{recursive:true});
fs.writeFileSync(path.join(outputDir,'r4_economy_routes.json'),JSON.stringify(report,null,2)+'\n');
const columns=['id','name','grade','gradeName','startupOwned','firstUnlockRoutes','targetGuaranteedAccountRoute','targetGuaranteeConditional','normalTargetProbability','advancedTargetProbabilityBase','runSummon','runRecipe','forgeSemantics','transitiveGrade6Ingredients','repeatedShardSupply','duplicateShardAmountDefined','duplicateShardAmountReachable','unownedHandling','maxHandling','evidenceStatus'];
const cell=v=> '"'+(typeof v==='string'?v:JSON.stringify(v??'')).replaceAll('"','""')+'"';
fs.writeFileSync(path.join(outputDir,'r4_economy_routes.csv'),'\ufeff'+columns.join(',')+'\n'+routes.map(r=>columns.map(k=>cell(r[k])).join(',')).join('\n')+'\n');
console.log(JSON.stringify({summary:report.summary,tests:tests.map(t=>({id:t.id,status:t.status,...(t.error?{error:t.error}:{})})),sourceHashes:sourceInventory.filter(x=>['data.js','game.js','home.js','forge.js'].includes(x.file))},null,2));
if(report.summary.unexpected)process.exitCode=1;
