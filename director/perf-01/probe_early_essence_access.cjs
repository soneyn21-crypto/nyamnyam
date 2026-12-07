#!/usr/bin/env node
'use strict';
// Self-authored, read-only source probe. No source text or live profile is written.
// Usage: node probe_early_essence_access.cjs R4_WWW PUBLIC_WWW OUTPUT_DIR
// Runs selected real reward/shop/draw handlers with explicit UI, event-state,
// clock and successful in-memory persistence adapters. It is not a playthrough.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const [r4Dir, publicDir, outputDir] = process.argv.slice(2);
if (!r4Dir || !publicDir || !outputDir) throw Error('Usage: probe R4_WWW PUBLIC_WWW OUTPUT_DIR');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const copy = o => JSON.parse(JSON.stringify(o));
const read = dir => Object.fromEntries(fs.readdirSync(dir).filter(n=>n.endsWith('.js')).sort().map(n=>[n,fs.readFileSync(path.join(dir,n),'utf8')]));
const src = read(r4Dir), pub = read(publicDir);
const inventory = Object.entries(src).map(([file,s])=>({file,sha256:sha(s)})).sort((a,b)=>a.file<b.file?-1:a.file>b.file?1:0);
const r4Fingerprint = sha(JSON.stringify(inventory));
assert.equal(inventory.length,23,'R4 script inventory changed');
assert.equal(r4Fingerprint,'cdcf3bffc73c7aacf8b5e0cac3a2c4a5e3b3c8a88c9efe52b164cbb94a2c94a5','Unreviewed R4 basis');
const publicCommit='05c082e749a6320d30a4b40028b61b09e98c0d78';
const publicPins={
 'data.js':'329cebaab70524b5f731f125b714930211eb1a7295ec0a947a116917f9d646f9',
 'game.js':'d400449a1583257a2bce90feba671c21bb282636e970e9731d27eaeb2a71f6d4',
 'home.js':'9ffc45d61f4f3773c08c8ef14a99610fb3a321b6c87eb805034c27530dcd2043',
 'ftue.js':'d769ce36f98a85a5af5caa00d76da7a7eecc3c630f4688e7ebb34d23fdc25cca'
};
for(const [f,h] of Object.entries(publicPins))assert.equal(sha(pub[f]),h,`Unreviewed public ${f}`);
const provenance=[],comparisons=[];
function extract(s,name){
 const m=new RegExp('^function '+name+'\\s*\\(','m').exec(s);
 if(!m)return null;
 for(let i=s.indexOf('}',m.index);i>=0;i=s.indexOf('}',i+1)){
  const code=s.slice(m.index,i+1);
  try{new vm.Script('('+code+'\n)')}catch(e){if(e instanceof SyntaxError)continue;throw e}
  return {code,line:s.slice(0,m.index).split('\n').length};
 }
 throw Error('Cannot parse '+name);
}
function fn(file,name,execute=true){
 const a=extract(src[file],name),b=extract(pub[file]||'',name);assert(a,`${file}:${name}`);
 provenance.push({file,function:name,line:a.line,sha256:sha(a.code),executed:execute});
 comparisons.push({file,function:name,r4_sha256:sha(a.code),public_sha256:b?sha(b.code):null,identical:!!b&&a.code===b.code});
 return a.code;
}
function span(file,start,end,label){
 const take=s=>{const a=s.indexOf(start);assert(a>=0,label);const b=s.indexOf(end,a);assert(b>a,label);return s.slice(a,b)};
 const a=take(src[file]),b=take(pub[file]);
 provenance.push({file,declaration:label,line:src[file].slice(0,src[file].indexOf(start)).split('\n').length,sha256:sha(a),executed:true});
 comparisons.push({file,declaration:label,r4_sha256:sha(a),public_sha256:sha(b),identical:a===b});return a;
}
function line(file,prefix){
 const a=src[file].split('\n').find(s=>s.startsWith(prefix)),b=pub[file].split('\n').find(s=>s.startsWith(prefix));assert(a,prefix);
 provenance.push({file,declaration:prefix,sha256:sha(a),executed:true});comparisons.push({file,declaration:prefix,identical:a===b,r4_sha256:sha(a),public_sha256:b?sha(b):null});return a;
}
const boot=span('game.js','if(M.deck.length===4)','function saveMeta()','startup bonus and deck normalization');
const shop=span('home.js','const SHOP=','function shopPanel()','SHOP');
const functions=[
 ...['defMeta','newRun','pearlFor','settleCl','canSettle','runTag','rcvPrune','rcvOnce','settleRec','settleNow','cardPower','startRound','mkMon','kill','grantEnt'].map(n=>fn('game.js',n)),
 ...['gachaOddsText','rollGacha','gachaPanel','shopPanel','endSaveStatus','endSaveNotice','endRun','pausePanel','startPanel','afterLogin','myTeam','bestTeam','teamFull','idleTeam','idleHP','idleRW','idleHit','stageAnim'].map(n=>fn('home.js',n)),
 fn('ftue.js','ftueFresh'),
 line('home.js','const GPITY='),line('home.js','const IDLE_K='),
 line('game.js','const ulv='),line('game.js','const lvMul='),line('game.js','const PMUL='),line('game.js','const mapOf='),line('game.js','const isBoss='),shop
].join('\n');
// Source comparison only: do not rerun previous boss/fruit/mission scenarios.
for(const n of ['fruitReward','checkMissions','giveMission','saveRun'])fn('game.js',n,false);
for(const n of ['home','unlockAll','questPanel','eventGift','mailPanel'])fn('home.js',n,false);
const publicCtx=vm.createContext({});vm.runInContext(pub['data.js'],publicCtx,{timeout:2000});
const ctx=vm.createContext({});vm.runInContext(src['data.js'],ctx,{timeout:2000});
vm.runInContext(functions,ctx,{timeout:2000});
vm.runInContext(`
let M,G,state='home',paused=true,FINM=null,PID=null,aiming=false,drag=null,barDown=null,CLOSE=null;
let bindings={},lastHTML='',savedMeta=null,saveCalls=0,runSaveCalls=0,clock=1000000;
const RealDate=Date;Date=class extends RealDate {static now(){return clock}};
Math.random=()=>0.02;
const noop=()=>{},SFX=new Proxy({}, {get:()=>noop}),AC=null,UC_ART=[];
const SAVE={locked:false,ro:false,suspend:0,fails:0,metaFail:false};
const storage=new Map(),KR=()=> 'probe-run',KM=()=> 'probe-meta';
const store={get:k=>storage.has(k)?JSON.parse(storage.get(k)):null,set:(k,v)=>{storage.set(k,JSON.stringify(v));return true},del:k=>storage.delete(k)};
const localStorage={getItem:k=>storage.get(k)||null};
function saveMeta(){savedMeta=JSON.parse(JSON.stringify(M));saveCalls++;store.set(KM(),M);return true}
function saveRun(){runSaveCalls++;if(!G||state!=='play'||G.r<1)return false;return store.set(KR(),G)}
function home(){state='home';paused=true}
function play(){state='play';paused=false}
function show(s){lastHTML=s;return undefined}
function bind(m){bindings=m}
const today=()=> 'probe-day',dayKey=today,todayDaily=()=>({n:'fixture',d:'fixture'});
const boardSetup=noop,boardDims=()=>[5,4],NC=()=>20,rnd5=()=>0,VR=()=>.25,GR=()=>.25;
const decoV=()=>0,hval=()=>0,colBonus=()=>({}),eqv=()=>0,putUnit=noop,emptyCell=()=>0,pickDeck=()=>'';
const DM=()=>1,hpBase=()=>100,ppos=()=>[0,0],coinFly=noop,eqKillDrop=noop,monVfx=noop,gfxLv=()=>0,sparks=noop;
const jarRoundEnd=noop,notify=noop,banner=noop,toast=noop,later=noop,forgeBoss=noop,milestone=noop;
function calcBuffs(){G.B={coin:0,gem:0,crit:0}}
const fx=noop,txt=noop,vib=noop,toast2=noop,popFx=noop,au=noop,fmt=String;
const curHTML=()=>'',TKI=()=>'',src=()=>'',gxSrc=()=>'',icH=()=>'',slot=noop,bigcv=()=>null;
const goalBind=x=>x,goalCardHTML=()=>'',mvpHTML=()=>'',cardHTML=()=>'',fillCards=noop,cardPanel=noop,skinPanel=noop;
const hide=noop,resume=noop,howPanel=noop,sndPanel=noop,savePanel=noop,bgm=noop,ftueWelcome=noop,contPrompt=noop,newDaily=noop;
const qadd=noop;let life={};const LIFE=()=>life;
const setTimeout=noop,clearTimeout=noop,requestAnimationFrame=noop,performance={now:()=>clock},devicePixelRatio=1;
const IMRAW={},IM={},ov={classList:{contains:()=>false}};
function element(){return {children:[],style:{},classList:{add:noop,toggle:noop},getBoundingClientRect:()=>({width:400,height:240}),appendChild(e){this.children.push(e)},getContext:()=>new Proxy({},{get:()=>noop})}}
const document={getElementById:()=>null,querySelector:()=>null,createElement:()=>element()};
function clean(){M=defMeta();${boot}
 M.gskip=true;G=null;state='home';paused=true;bindings={};lastHTML='';savedMeta=null;storage.clear();saveCalls=0;runSaveCalls=0;life={};clock+=1000;
}
function economicsZero(){M.pearl=0;M.gem=0;M.tk={n:0,g:0};M.kess=0}
function view(){return {pearl:M.pearl,gem:M.gem,normalTickets:M.tk.n,advancedTickets:M.tk.g,essence:M.kess||0,owned:M.un.length,best:M.best,maps:M.maps,runs:M.runs,saveCalls}}
function click(k){if(typeof bindings[k]!=='function')throw Error('Missing binding '+k);bindings[k]()}
`,ctx,{timeout:2000});
const run=s=>vm.runInContext(s,ctx,{timeout:2000});
const get=s=>copy(run(s));
const results=[];
function test(id,classification,externalInputs,body,check){run('clean()');const result=get(body);check(result);results.push({id,classification,externalInputs,result,assertionsPassed:true})}

test('E01_startup_and_mail','actual startup statements + actual afterLogin; UI home is a stub',
 'Empty ordinary-profile fixture; no source of reward is injected.',
 `(()=>{const before=view();afterLogin();return {before,after:view(),mailTypes:(M.mail||[]).map(x=>x.k),ownedGradeMax:Math.max(...M.un.map(k=>U[k].g)),rawDefMeta:{normalTickets:defMeta().tk.n,advancedTickets:defMeta().tk.g,gem:defMeta().gem}}})()`,
 r=>{assert.equal(r.before.advancedTickets,2);assert.equal(r.before.normalTickets,20);assert.equal(r.before.gem,15);assert.equal(r.before.essence,0);assert.equal(r.after.pearl,0);assert.equal(r.after.owned,18);assert.equal(r.ownedGradeMax,2);assert.deepEqual(r.mailTypes,['evt','daily'])});

test('E02_finite_startup_draws','actual shop and gacha button handlers',
 'Only actual startup balances; deterministic low-grade RNG for output independence. No daily, mail or idle reward claimed.',
 `(()=>{const before=view();shopPanel();click('s_g1');gachaPanel();click('ggA');return {before,after:view(),persisted:{essence:savedMeta.kess,gem:savedMeta.gem,advancedTickets:savedMeta.tk.g}}})()`,
 r=>{assert.equal(r.after.essence,3);assert.equal(r.after.gem,3);assert.equal(r.after.advancedTickets,0);assert.equal(r.after.best,0);assert.equal(r.after.maps,0);assert.equal(r.persisted.essence,3)});

test('E03_failed_run_repeat_scope','actual newRun and endRun; externally supplied pre-boss failure state',
 'Starting one-time currencies set to zero to isolate recurring rewards. Each failure fixture is round10 with a living boss and startR1; survival/combat was not executed. Reusing the same object under state=play models receipt re-entry, not a real reload.',
 `(()=>{economicsZero();newRun(1);state='play';G.phase='wave';G.r=10;G.boss={hp:1};const firstTag=G.st.runTag;endRun(false);const first=view();state='play';endRun(false);const sameReceipt=view();clock+=100;newRun(1);state='play';G.phase='wave';G.r=10;G.boss={hp:1};const differentTag=G.st.runTag!==firstTag;endRun(false);return {first,sameReceipt,secondRun:view(),differentTag,pearlFor9:pearlFor(9),persistedPearl:savedMeta.pearl}})()`,
 r=>{assert.equal(r.pearlFor9,70);assert.equal(r.first.pearl,70);assert.equal(r.sameReceipt.pearl,70);assert.equal(r.secondRun.pearl,140);assert.equal(r.persistedPearl,140);assert.equal(r.secondRun.maps,0);assert.equal(r.secondRun.essence,0);assert(r.differentTag)});

test('E04_pre_map_conversion','actual shop and gacha button handlers with existing prices',
 'A labelled external budget of 1200 account pearls; no claim these pearls were earned in this execution. All other currencies zero, only starter cards, best0/maps0.',
 `(()=>{economicsZero();M.pearl=1200;const before=view();shopPanel();click('s_pg');click('s_pg');click('s_pg');const afterPearlExchange=view();click('s_g1');const beforeDraw=view();gachaPanel();click('gg1');const after=view();shopPanel();click('s_g1');gachaPanel();click('gg1');return {before,afterPearlExchange,beforeDraw,after,afterUnaffordableAttempts:view(),persistedEssence:savedMeta.kess}})()`,
 r=>{assert.equal(r.afterPearlExchange.gem,15);assert.equal(r.beforeDraw.essence,0);assert.equal(r.beforeDraw.advancedTickets,1);assert.equal(r.after.essence,1);assert.equal(r.after.gem,3);assert.equal(r.after.pearl,0);assert.equal(r.after.best,0);assert.equal(r.after.maps,0);assert.deepEqual(r.after,r.afterUnaffordableAttempts);assert.equal(r.persistedEssence,1)});

test('E05_home_and_new_run_do_not_settle','actual pause/start button handlers; home/play/saveRun are declared adapters',
 'Externally supplied ordinary run at round26; there is eligible partial settlement, but the fixture selects Home then New Run. No combat or real storage was executed.',
 `(()=>{economicsZero();newRun(1);state='play';G.phase='wave';G.r=26;const eligible=canSettle();pausePanel();click('gohome');const atHome={...view(),savedRun:!!store.get(KR())};startPanel();click('s1');return {eligible,atHome,afterNewRun:{...view(),round:G.r,savedRun:!!store.get(KR())}}})()`,
 r=>{assert(r.eligible);assert.equal(r.atHome.pearl,0);assert(r.atHome.savedRun);assert.equal(r.afterNewRun.pearl,0);assert.equal(r.afterNewRun.round,0);assert.equal(r.afterNewRun.savedRun,false)});

test('E06_partial_then_failure','actual canSettle/settleNow/endRun; successful persistence adapter',
 'Externally supplied ordinary run states round25/26, then round30 with a living boss. No combat or elapsed time was simulated.',
 `(()=>{economicsZero();newRun(1);state='play';G.phase='wave';G.r=25;const beforeThreshold=canSettle();G.r=26;const atThreshold=canSettle();const partial=settleNow();const paidBeforeEnd=M.pearl;G.r=30;G.boss={hp:1};endRun(false);return {beforeThreshold,atThreshold,partial,paidBeforeEnd,totalPearl:M.pearl,pearlFor29:pearlFor(29),endIncrement:M.pearl-paidBeforeEnd,persistedPearl:savedMeta.pearl}})()`,
 r=>{assert.equal(r.beforeThreshold,false);assert.equal(r.atThreshold,true);assert.equal(r.partial.cl,25);assert.equal(r.partial.status,'saved');assert.equal(r.totalPearl,r.pearlFor29);assert.equal(r.persistedPearl,r.pearlFor29)});

test('E07_existing_idle_offline_and_claim','actual stageAnim initialization/offline/claim handlers; no animation frames run',
 'Ordinary starter profile and actual cardPower/idleTeam. Virtual clock advances 61 seconds between stage openings; this is an explicit time input, not measured live throughput. No high card, daily, run or map progress.',
 `(()=>{economicsZero();state='home';const a=element();stageAnim(a);const first={pearl:M.pearl,bank:M.idle.bank,team:idleTeam()};clock+=61000;const b=element();stageAnim(b);const beforeClaim={pearl:M.pearl,bank:M.idle.bank};const bank=b.children.find(x=>x.className==='bank');bank.onclick({stopPropagation:noop});return {first,beforeClaim,after:view(),bankAfter:M.idle.bank,teamGradeMax:Math.max(...first.team.map(k=>U[k].g)),persistedPearl:savedMeta.pearl}})()`,
 r=>{assert.equal(r.first.bank,0);assert.equal(r.first.pearl,0);assert.equal(r.first.team.length,5);assert(r.teamGradeMax<=2);assert(r.beforeClaim.bank>0);assert.equal(r.beforeClaim.pearl,0);assert.equal(r.after.pearl,r.beforeClaim.bank);assert.equal(r.bankAfter,0);assert.equal(r.persistedPearl,r.after.pearl);assert.equal(r.after.best,0);assert.equal(r.after.maps,0)});

test('E08_map_boss_killed_next_round','actual startRound/mkMon/kill/receipt handlers; supplied lethal event',
 'Ordinary run fixture begins just before round100. Actual startRound creates the map boss, then advances to101 with that boss alive. Its hp is externally set to zero and kill is called. No combat, survival, enemy-wave update or real duration was executed; hpBase and combat bonuses are explicit stubs.',
 `(()=>{economicsZero();newRun(1);state='play';G.r=99;startRound();const m=G.boss;const spawnHasRoundField=Object.hasOwn(m,'spawnRound');const atSpawn={round:G.r,mapBoss:m.boss===MAPS[0].boss};startRound();const persistedIntoNext=G.boss===m&&G.mons.includes(m)&&m.hp>0;const before=view();m.hp=0;kill(m);return {atSpawn,spawnHasRoundField,persistedIntoNext,killRound:G.r,delta:{essence:(M.kess||0)-before.essence,advancedTickets:M.tk.g-before.advancedTickets,normalTickets:M.tk.n-before.normalTickets,gem:M.gem-before.gem},receiptKeys:M.rcv[G.st.runTag],x2:!!(M.ent||{}).x2}})()`,
 r=>{assert.equal(r.atSpawn.round,100);assert(r.atSpawn.mapBoss);assert(!r.spawnHasRoundField);assert(r.persistedIntoNext);assert.equal(r.killRound,101);assert.equal(r.delta.essence,0);assert.equal(r.delta.advancedTickets,0);assert.equal(r.delta.normalTickets,2);assert.equal(r.delta.gem,1);assert(r.receiptKeys.includes('b:101'));assert.equal(r.x2,false)});

test('E09_old_normal_boss_killed_at_map_round','actual repeated startRound/mkMon plus one kill; supplied lethal event',
 'Ordinary run fixture begins just before round90. Actual startRound advances90..100 without invoking combat or wave updates; the old regular boss remains in the monster list while a new map boss spawns. Externally supplied lethal event kills only the old boss at100. This demonstrates legal state transitions in selected functions, not survived gameplay.',
 `(()=>{economicsZero();newRun(1);state='play';G.r=89;startRound();const old=G.boss;const atSpawn={round:G.r,mapBoss:old.boss===MAPS[0].boss};while(G.r<100)startRound();const mapBoss=G.boss;const twoBossesBefore=old!==mapBoss&&G.mons.includes(old)&&old.hp>0&&mapBoss.hp>0;const before=view();old.hp=0;kill(old);return {atSpawn,twoBossesBefore,killRound:G.r,delta:{essence:(M.kess||0)-before.essence,advancedTickets:M.tk.g-before.advancedTickets,normalTickets:M.tk.n-before.normalTickets,gem:M.gem-before.gem},receiptKeys:M.rcv[G.st.runTag],liveMapBossStillInList:G.mons.includes(mapBoss)&&mapBoss.hp>0,trackedBossAfterKill:G.boss===null?'null':'present',x2:!!(M.ent||{}).x2}})()`,
 r=>{assert.equal(r.atSpawn.round,90);assert.equal(r.atSpawn.mapBoss,false);assert(r.twoBossesBefore);assert.equal(r.killRound,100);assert.equal(r.delta.essence,4);assert.equal(r.delta.advancedTickets,2);assert.equal(r.delta.normalTickets,5);assert.equal(r.delta.gem,1);assert(r.receiptKeys.includes('b:100'));assert(r.liveMapBossStillInList);assert.equal(r.trackedBossAfterKill,'null');assert(r.x2)});

const projections='({buildKind:BUILD_CFG.kind,startUnlock:START_UNLOCK,essence:UNLOCK_CFG.essence,advancedWeights:GACHA.g.p,achievements:ACH,fruitAdvanced:FRUIT_RW[10].gtk,board:BOARD_CFG})';
const r4Data=get(projections),publicData=copy(vm.runInContext(projections,publicCtx));
const projectionComparison=Object.keys(r4Data).map(key=>({key,identical:JSON.stringify(r4Data[key])===JSON.stringify(publicData[key]),r4:r4Data[key],public:publicData[key]}));
const balance={
 noBonusPearlConversion:{pearlPerExchange:400,gemsPerExchange:5,gemsPerSingleTicket:12,gemsPerFiveTickets:55,firstSingleFromZero:{pearl:1200,essence:1,gemsLeft:3},fivePackFromZero:{pearl:4400,essence:5,gemsLeft:0}},
 firstFailureFixture:{clearedCount:9,pearl:70,essence:0},
 formula:'E=E_start+D+4B-C_spent. D counts completed advanced draws, not purchases. In CURRENT code, B counts successful boss receipt claims while current G.r is a multiple of100; it must not be substituted with genuine map-boss kills (E08/E09). A corrected design must bind B to actual boss spawn identity and commit confirmation. No target acquisition timing or new balance price is inferred.',
 existingShopIntegerCost:'For q additional advanced tickets, Cg(q)=55*floor(q/5)+12*(q mod5). With G spendable existing gems, incremental pearl outlay is400*ceil(max(0,Cg(q)-G)/5). Ticket rewards, drawn cards/shards, pity changes and leftover gems must all remain; this is not a new direct pearl-to-essence item.'
};
const transitionLine=src['game.js'].split('\n').find(s=>s.includes("if(G.wt<=0){if(isBoss(G.r)&&G.boss)"));
assert(transitionLine&&transitionLine.includes('startRound()'));
const publicTransitionLine=pub['game.js'].split('\n').find(s=>s.includes("if(G.wt<=0){if(isBoss(G.r)&&G.boss)"));
const result={
 basis:{r4ManifestSha256:r4Fingerprint,r4ScriptCount:23,publicCommit,publicFilePins:publicPins},
 scope:{newScenarios:results.length,old19and24NotRerun:true,realBrowser:false,combat:false,liveTime:false,storage:'successful in-memory adapter; no durability/failure claim',sourceUnchanged:true,board:'20-cell stub; no placement operations. Actual normal R4 starter board is24 cells from BOARD_CFG/boardDims.',combatAdapters:'hpBase100; no buffs, equipment or collection modifiers; no enemy-wave/combat update loop',publicExecution:'data projection only; functions compared by exact extracted source hash'},
 results,projectionComparison,comparisons,provenance,balance,
 staticTransitionEvidence:{function:'logicStep',normalTimerWithLiveBossWarnsThenAdvances:true,r4Line:src['game.js'].split('\n').indexOf(transitionLine)+1,r4Sha256:sha(transitionLine),publicIdentical:transitionLine===publicTransitionLine},
 limitations:[
  'A positive recurring source and a gate-free conversion graph establish structural non-circularity only; they do not establish enjoyable onboarding, survival, time-to-target or finite gameplay time.',
  'Startup gifts are finite; claims of a repeat source must exclude these gifts and daily/mail rewards.',
  'Ordinary run failure and intermediate settlement are different operations from Home/save and New Run.',
  'The existing endRun normal non-boss formula includes the current round; the probe deliberately uses a living boss boundary and does not promote quitting incomplete waves as a progression design.',
  'The public captured build is family; its normal default home initialization may invoke privileges. Equal economy functions do not make it an ordinary new-player runtime baseline.',
  'Current unowned g2..6 target exchange and owned60 shard exchange remain design contracts; they are not present in these sources.',
  'Previously reported map-boss essence persistence ordering and unchecked shop/draw save acknowledgement remain; this success-only probe does not repair or revalidate them.',
  'Map-boss rewards are currently keyed to current G.r, not boss spawn identity. E08/E09 demonstrate misclassification across round boundaries; the nominal +4 rule is not reliable for every actual map-boss kill.'
 ]
};
fs.mkdirSync(outputDir,{recursive:true});fs.writeFileSync(path.join(outputDir,'early_essence_access_results.json'),JSON.stringify(result,null,2)+'\n');
process.stdout.write(JSON.stringify({scenarios:results.length,passed:results.length,identicalSelectedSourceEntries:comparisons.filter(x=>x.identical).length,totalCompared:comparisons.length,publicBuild:publicData.buildKind,idleFixture:results.find(x=>x.id==='E07_existing_idle_offline_and_claim').result.beforeClaim})+'\n');
