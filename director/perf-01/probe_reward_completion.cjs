#!/usr/bin/env node
'use strict';
// Self-authored read-only harness. No original game function body is embedded.
// Usage: node probe_reward_completion.cjs R4_WWW PHASE5_PROBE OUTPUT_DIR
// Reuses only the pinned Phase5 environment factory; its8 cases are not rerun.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [sourceDir,helperFile,outputDir]=process.argv.slice(2);
if(!sourceDir||!helperFile||!outputDir)throw Error('Usage: probe R4_WWW PHASE5_PROBE OUTPUT_DIR');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const copy=x=>JSON.parse(JSON.stringify(x));
const helper=fs.readFileSync(helperFile,'utf8');
const helperSha=sha(helper);
assert.equal(helperSha,'8ce53df34274e213100c5cae2cab0365aac433e21395939ba52a64c69bcae272','Unreviewed Phase5 helper');
const cut=helper.indexOf('const cases=[');assert(cut>0);
const library=vm.createContext({require,SyntaxError,process:{argv:['node','phase5-factory',sourceDir,outputDir]}});
vm.runInContext(helper.slice(0,cut)+'\nglobalThis.lib={environment,sources,fingerprint,provenance,transformedFunctions};',library,{timeout:4000});
const lib=library.lib,sources=lib.sources;
const provenance=[];
function actualFunction(file,name){
 const s=sources[file],m=new RegExp('^function '+name+'\\s*\\(','m').exec(s);assert(m,name);
 for(let i=s.indexOf('}',m.index);i>=0;i=s.indexOf('}',i+1)){
  const code=s.slice(m.index,i+1);
  try{new vm.Script('('+code+'\n)')}catch(e){if(e instanceof SyntaxError)continue;throw e}
  provenance.push({file,function:name,line:s.slice(0,m.index).split('\n').length,sha256:sha(code)});return code;
 }
 throw Error('Cannot extract '+name);
}
function actualSpan(file,start,end,label){const s=sources[file],a=s.indexOf(start),b=s.indexOf(end,a);assert(a>=0&&b>a,label);const code=s.slice(a,b);provenance.push({file,declaration:label,sha256:sha(code)});return code}
function actualLine(file,prefix){const code=sources[file].split('\n').find(x=>x.startsWith(prefix));assert(code,prefix);provenance.push({file,declaration:prefix,sha256:sha(code)});return code}
const additional=[
 actualFunction('game.js','saveMeta'),actualFunction('game.js','pearlFor'),
 ...['endSaveStatus','endSaveNotice','endRun','startPanel'].map(n=>actualFunction('home.js',n)),
 actualFunction('eq.js','petGain'),actualLine('eq.js','const petLv='),
 actualSpan('forge.js','const FGC=','function autoGoal','FGC and associated declarations'),
 actualFunction('forge.js','fgAdd'),actualFunction('forge.js','forgeBoss'),
 actualSpan('game.js','const MOUNTS=','// ---------- 탈것·날개 실제 모습','MOUNTS/WINGS/GEAR/gearCheck')
].join('\n');
// Read, fingerprint and describe these boundaries without executing their I/O.
for(const [file,n] of [['eq.js','eqKillDrop'],['eq.js','eqAdd'],['save.js','writeMetaSafe'],['game.js','saveRun'],['game.js','settleNow'],['home.js','profileStats']])actualFunction(file,n);

const commonAdapters=String.raw`
let paused=false,lastHTML='',bindings={},persistMode='ok',dropMode='none',metaAttempts=[],closeResult=null;
const SAVE={locked:false,ro:false,suspend:0,metaFail:0};
const memoryStore=new Map(),KM=()=> 'reward-probe-meta',KR=()=> 'reward-probe-run';
const clone=x=>JSON.parse(JSON.stringify(x));
const stable=x=>JSON.stringify((function sort(v){if(Array.isArray(v))return v.map(sort);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,sort(v[k])]));return v})(x));
const store={get:k=>memoryStore.has(k)?JSON.parse(memoryStore.get(k)):null,
 set(k,v){if(k!==KM()){memoryStore.set(k,JSON.stringify(v));return true}
  saveCount++;const snap=clone(v);metaAttempts.push({request:saveCount,mode:persistMode,snapshot:metaSummary(snap)});
  if(persistMode==='false_before_write'){SAVE.metaFail=1;return false}
  memoryStore.set(k,JSON.stringify(snap));savedMeta=snap;SAVE.metaFail=0;return true},
 del:k=>memoryStore.delete(k)};
const localStorage={getItem:k=>memoryStore.get(k)||null};
const PT=432,fixturePet={id:'fixture_pet',n:'Fixture pet',g:0};
const myPet=()=>fixturePet,eqDirty=noop,toast2=noop,heroLv=()=>1;
function fgFire(){throw Error('OUT_OF_SCOPE_FULL_FORGE')}
const originalForgeBoss=forgeBoss;
forgeBoss=function(first){effects.push({type:'actual_forgeBoss_call',first:!!first});return originalForgeBoss(first)};
function eqKillDrop(m){
 effects.push({type:'drop_selection_adapter',entityId:m.id,mode:dropMode});
 if(dropMode==='max_pet'||dropMode==='pet_then_throw'){
  petGain(fixturePet,true);
  if(dropMode==='pet_then_throw')throw Error('FIXTURE_DROP_DOMAIN_EXCEPTION');
 }
}
function show(s){lastHTML=s;return undefined}
function bind(m){bindings=m}
function home(){state='home'}
const slot=noop,bigcv=()=>null,TKI=()=>'',src=()=>'',gxSrc=()=>'',mvpHTML=()=>'',icH=()=>'',goalCardHTML=()=>'',goalBind=x=>x;
const dayKey=()=> 'fixture-day',todayDaily=()=>({n:'fixture',d:'fixture'}),ftueFresh=()=>false,hide=noop,newDaily=noop,play=noop;
function saveRun(){runSaveCount++;memoryStore.set(KR(),JSON.stringify({fixture:true,round:G.r,runTag:G.st.runTag}));return true}
life={kills:0,merges:0,basket:0,combo:0,basketRun:0};M.life=life;
const rawMetaRequest=saveMeta;
function metaSummary(m){if(!m)return null;return {pearl:m.pearl,gem:m.gem,normalTickets:m.tk.n,advancedTickets:m.tk.g,essence:m.kess||0,
 maps:m.maps,best:m.best,runs:m.runs,bossKills:(m.life||{}).bossKills||0,bossBy:(m.life||{}).bossBy||{},
 x2:!!(m.ent||{}).x2,receipts:Object.values(m.rcv||{}).flat().filter(k=>k.startsWith('b:')),
 settled:Object.values(m.settle||{}).map(s=>({paid:s.paid||0,gems:s.gems||0,end:s.end||0,cl:s.cl||0})),
 fixturePetLevel:(m.pets||{}).fixture_pet||0,mapMounts:{mt5:!!(m.gear||{}).mt5,mt8:!!(m.gear||{}).mt8,mt9:!!(m.gear||{}).mt9},eqMt:m.eqMt||null}}
function runObservation(){return {r:G.r,startR:G.startR,phase:G.phase,wt:G.wt,spawnLeft:G.spawnLeft,spawnT:G.spawnT,runTag:G.st.runTag,coins:G.coins,kills:G.kills,en:G.en||0,fg:G.fg||0,
 paid:G.paid||0,paidCl:G.paidCl||0,st:clone(G.st),bossPointer:G.boss?G.boss.id:null,
 liveBossIds:G.mons.filter(x=>x.boss&&x.hp>0).map(x=>x.id)}}
function inspect(){return {meta:metaSummary(M),run:runObservation(),stored:metaSummary(store.get(KM())),metaAttempts:clone(metaAttempts),runPresent:memoryStore.has(KR())}}
function arm(options){options=options||{};persistMode=options.persistMode||'ok';dropMode=options.dropMode||'none';
 if(dropMode!=='none'){M.pets={fixture_pet:5};M.pet='fixture_pet'}
 memoryStore.set(KM(),JSON.stringify(M));memoryStore.set(KR(),JSON.stringify({fixture:true,round:G.r,runTag:G.st.runTag}));
 savedMeta=clone(M);metaAttempts=[];saveCount=0;effects=[];
}
function invoke(m,label){const before=inspect(),offset=effects.length;let result=null,error=null,r=G.r;const roundWrites=[];
 Object.defineProperty(G,'r',{configurable:true,enumerable:true,get(){return r},set(v){roundWrites.push(v);r=v}});
 m.hp=0;try{const x=kill(m);if(x!==undefined)result=x}catch(e){error=String(e.message)}finally{Object.defineProperty(G,'r',{configurable:true,enumerable:true,writable:true,value:r})}
 return {label,before,after:inspect(),result,error,roundWrites,effects:clone(effects.slice(offset))};
}
function consumers(){startPanel(true);const starts=Object.keys(bindings).filter(k=>/^s\d+$/.test(k)).map(k=>+k.slice(1)).sort((a,b)=>a-b);
 const progress=Object.fromEntries(['mt5','mt8','mt9'].map(k=>{const m=MOUNTS.find(x=>x.id===k);return [k,m.p()]}));
 const before=clone(M.gear||{});const granted=gearCheck().map(x=>x.id);return {starts,mapMountProgress:progress,ownedBefore:before,granted,ownedAfter:clone(M.gear||{}),equipped:M.eqMt||null}}
function closeRun(){const before=inspect();state='play';endRun(false);return {before,after:inspect(),consumers:consumers(),state,warningShown:lastHTML.includes('저장')&&lastHTML.includes('확인')}}
`;

const completionAdapter=String.raw`
let activeRewardScope=null;const rewardPlans=new Map();const domainFailures=[];
const previousKill=kill;
function changedPaths(a,b,p=''){const paths=[];for(const k of new Set([...Object.keys(a||{}),...Object.keys(b||{})])){
 const x=a&&a[k],y=b&&b[k],q=p?p+'.'+k:k;if(stable(x)===stable(y))continue;
 if(x&&y&&typeof x==='object'&&typeof y==='object'&&!Array.isArray(x)&&!Array.isArray(y))paths.push(...changedPaths(x,y,q));else paths.push(q)
 }return paths}
function domainDigest(){return hashText(stable({meta:M,run:runObservation()}))}
saveMeta=function(){if(activeRewardScope){activeRewardScope.deferredRequests.push(metaSummary(M));return undefined}return rawMetaRequest()};
function planView(p){return {eventId:p.eventId,digest:p.digest,status:p.status,origin:p.origin,
 deferredRequestCount:p.deferredRequests.length,deferredRequestStates:p.deferredRequests,
 before:p.before,after:p.after,writeSet:p.writeSet,completionEvidence:p.completionEvidence,
 attempts:p.attempts,saveResult:p.saveResult}}
function requestPlan(p){
 if(domainDigest()!==p.digest){p.status='requires_rebase';return planView(p)}
 p.attempts++;p.saveResult=rawMetaRequest();p.status=p.saveResult===true?'meta_request_acknowledged':'meta_request_unconfirmed';return planView(p);
}
function retryReward(eventId){const p=rewardPlans.get(eventId);if(!p)return {status:'no_complete_plan'};return requestPlan(p)}
kill=function(m){
 if(!m.boss||!m.candidateOrigin||candidateMode()!=='normal'||G.daily)return previousKill(m);
 const info=m.candidateOrigin,id='bossReward:'+info.bossInstanceId;
 const beforeMeta=clone(M),beforeRun=runObservation(),scope={deferredRequests:[]};activeRewardScope=scope;
 let returned;
 try{returned=previousKill(m)}catch(e){activeRewardScope=null;const f={eventId:id,status:'calculation_failed_partial_memory',error:String(e.message),deferredRequestCount:scope.deferredRequests.length,
  before:{meta:metaSummary(beforeMeta),run:beforeRun},after:{meta:metaSummary(M),run:runObservation()},requestedFinalSave:false};domainFailures.push(f);return f}
 finally{activeRewardScope=null}
 if(returned&&returned.status){const p=rewardPlans.get(id);return {status:returned.status,completePlan:p?planView(p):null}}
 const afterRun=runObservation();
 const p={eventId:id,origin:clone(info),deferredRequests:scope.deferredRequests,attempts:0,saveResult:null,status:'domain_complete_in_memory',
  before:{meta:metaSummary(beforeMeta),run:beforeRun},after:{meta:metaSummary(M),run:afterRun},
  writeSet:{profilePaths:changedPaths(beforeMeta,M),runObservationPaths:changedPaths(beforeRun,afterRun),runObservationIsResumableCheckpoint:false},
  completionEvidence:info.bossKind==='map'?{catalogVersion:'pinned-r4-maps-v1',mapId:info.mapId,originRound:info.originRound,bossInstanceId:info.bossInstanceId}:null};
 p.digest=domainDigest();rewardPlans.set(id,p);return requestPlan(p);
};
`;

function environment(variant){
 const c=lib.environment(variant!=='original');c.hashText=sha;
 vm.runInContext(additional,c,{timeout:2000});vm.runInContext(commonAdapters,c,{timeout:2000});
 if(variant==='completed')vm.runInContext(completionAdapter,c,{timeout:2000});
 c.probeVariant=variant;return c;
}
function execute(code,variant){return copy(vm.runInContext(code,environment(variant),{timeout:3000}))}
const rewardCases=[
 {id:'R01_existing_x2_success',conditions:'Actual100R spawn and supplied lethal HP; x2 already held. Success-only store.set adapter.',code:`(()=>{M.ent.x2={why:'fixture-existing'};const m=spawnAt(100);arm();return {steps:[invoke(m,'boss')],final:inspect()}})()`},
 {id:'R02_new_x2_success_control',conditions:'Actual100R spawn; no prior x2. Actual grantEnt makes a second early-version save request.',code:`(()=>{const m=spawnAt(100);arm();return {steps:[invoke(m,'boss')],final:inspect()}})()`},
 {id:'R03_nested_pet_save',conditions:'Controlled drop-selection adapter calls actual petGain with a synthetic already-level5 pet. Its real nested save precedes its pearl100 addition. Drop RNG/equipment not executed.',code:`(()=>{M.ent.x2={why:'fixture-existing'};const m=spawnAt(100);arm({dropMode:'max_pet'});return {steps:[invoke(m,'boss')],final:inspect()}})()`},
 {id:'R04_save_false_duplicate_and_explicit_retry',conditions:'Adapter returns false before writing; memory stays mutated. Same-object kill re-entry, then explicit save retry without rerunning domain calculation. Not a browser durability test.',code:`(()=>{M.ent.x2={why:'fixture-existing'};const m=spawnAt(100);arm({persistMode:'false_before_write'});const a=invoke(m,'first'),b=invoke(m,'duplicate');persistMode='ok';const beforeRetry=inspect();const retry=probeVariant==='completed'?retryReward('bossReward:'+m.candidateOrigin.bossInstanceId):rawMetaRequest();return {steps:[a,b],beforeRetry,retry,final:inspect()}})()`},
 {id:'R05_late_map_and_close_difference',conditions:'Actual100R boss advances to101 alive. Supplied lethal HP; pre-existing x2 and external prior25-completed settlement206. Actual endRun then closes.',code:`(()=>{M.ent.x2={why:'fixture-existing'};const m=spawnAt(100);startRound();paidFixture();arm();const a=invoke(m,'late_boss');const close=closeRun();return {steps:[a],close,final:inspect()}})()`},
 {id:'R06_nested_save_then_domain_exception',conditions:'Drop-selection adapter calls actual petGain then deliberately throws before boss tickets/essence. This is an injected domain exception, not a natural drop failure.',code:`(()=>{M.ent.x2={why:'fixture-existing'};const m=spawnAt(100);arm({dropMode:'pet_then_throw'});const a=invoke(m,'throwing_boss'),b=invoke(m,'repeat_after_exception');return {steps:[a,b],final:inspect()}})()`}
];
const variants=['original','prior_identity','completed'];
const rewards=rewardCases.map(c=>({id:c.id,conditions:c.conditions,variants:Object.fromEntries(variants.map(v=>[v,execute(c.code,v)]))}));
const mapCases=[
 {id:'M01_live_map100_at101_exit',conditions:'Actual100R map boss still alive at101; no lethal event. Exit/settlement is allowed. No combat survival simulated.',code:`(()=>{const m=spawnAt(100);startRound();arm();return {trueCompletedMapIds:[],liveMapBossId:m.id,close:closeRun()}})()`},
 {id:'M02_old90_dead_map100_alive_exit100',conditions:'Actual90R and100R bosses coexist. Kill only90R, then actual endRun at100.',code:`(()=>{const old=spawnAt(90);transitionTo(100);const map=G.boss;arm();const step=invoke(old,'old_boss');return {trueCompletedMapIds:[],step,liveMapBossId:map.id,close:closeRun()}})()`},
 {id:'M03_map100_dead_old90_alive_exit100',conditions:'Same actual two-boss setup; kill only100R map boss, then endRun while90R remains alive.',code:`(()=>{const old=spawnAt(90);transitionTo(100);const map=G.boss;arm();const step=invoke(map,'map_boss');return {trueCompletedMapIds:[0],step,remainingRegularBossId:old.id,close:closeRun()}})()`},
 {id:'M04_existing_legacy_progress_preserved',conditions:'External existing maps6, owned mt5/mt8 and equipped mt8; ordinary10R boss alive at exit. Prior actual map kills are not inferred from that count.',code:`(()=>{M.maps=6;M.gear={mt5:1,mt8:1};M.eqMt='mt8';spawnAt(10);arm();return {newTrueCompletedMapIds:[],legacyRecognizedCount:6,close:closeRun()}})()`},
 {id:'M05_only_map_index2_known_completed',conditions:'External state immediately before300; actual300R map boss generated and killed. Only this observed completion is asserted, not a survived path through previous maps.',code:`(()=>{const m=spawnAt(300);arm();const step=invoke(m,'map_index2');return {trueCompletedMapIds:[2],step,origin:m.candidateOrigin||null,close:closeRun()}})()`}
];
const maps=mapCases.map(c=>({id:c.id,conditions:c.conditions,variants:Object.fromEntries(variants.map(v=>[v,execute(c.code,v)]))}));
const assertions=[];
function check(id,label,f){f();assertions.push({id,label,passed:true})}
const R=Object.fromEntries(rewards.map(x=>[x.id,x.variants])),C=Object.fromEntries(maps.map(x=>[x.id,x.variants]));
check('R01','completion_request_captures_essence_and_lifetime',()=>{for(const v of ['original','prior_identity']){assert.equal(R.R01_existing_x2_success[v].final.meta.essence,4);assert.equal(R.R01_existing_x2_success[v].final.stored.essence,0);assert.equal(R.R01_existing_x2_success[v].final.stored.bossKills,0)}const n=R.R01_existing_x2_success.completed;assert.equal(n.final.stored.essence,4);assert.equal(n.final.stored.bossKills,1);assert.equal(n.final.run.fg,30);assert.equal(n.final.metaAttempts.length,1);assert.equal(n.steps[0].result.status,'meta_request_acknowledged')});
check('R02','new_x2_old_second_save_masks_gap',()=>{for(const v of variants)assert.equal(R.R02_new_x2_success_control[v].final.stored.essence,4);assert.equal(R.R02_new_x2_success_control.original.final.metaAttempts.length,2);assert.equal(R.R02_new_x2_success_control.prior_identity.final.metaAttempts.length,2);assert.equal(R.R02_new_x2_success_control.completed.final.metaAttempts.length,1)});
check('R03','nested_request_deferred_until_pet_rebate_and_boss_rewards_complete',()=>{const c=R.R03_nested_pet_save;assert.equal(c.original.final.metaAttempts.length,2);assert.equal(c.original.final.metaAttempts[0].snapshot.pearl,0);assert.equal(c.original.final.stored.pearl,100);assert.equal(c.original.final.stored.essence,0);assert.equal(c.completed.final.metaAttempts.length,1);assert.equal(c.completed.final.stored.pearl,100);assert.equal(c.completed.final.stored.essence,4);assert.equal(c.completed.steps[0].result.deferredRequestCount,2)});
check('R04','unconfirmed_is_not_replayed_or_called_atomic',()=>{const c=R.R04_save_false_duplicate_and_explicit_retry.completed;assert.equal(c.steps[0].result.status,'meta_request_unconfirmed');assert.equal(c.steps[0].after.meta.essence,4);assert.equal(c.steps[0].after.stored.essence,0);assert.equal(c.steps[1].result.status,'already_claimed_in_memory');assert.equal(c.steps[1].after.run.coins,c.steps[1].before.run.coins);assert.equal(c.retry.attempts,2);assert.equal(c.final.stored.essence,4);assert.equal(c.final.meta.bossKills,1);assert.equal(c.final.run.fg,30)});
check('R05','late_reward_corrected_and_close_pays_only_remaining',()=>{const c=R.R05_late_map_and_close_difference;assert.equal(c.original.steps[0].after.meta.essence,0);assert.equal(c.prior_identity.steps[0].after.meta.essence,4);assert.equal(c.prior_identity.steps[0].after.stored.essence,0);assert.equal(c.completed.steps[0].after.stored.essence,4);assert.equal(c.completed.close.after.meta.gem-c.completed.close.before.meta.gem,3);assert.equal(c.completed.close.after.meta.pearl,926);assert.equal(c.completed.close.before.meta.pearl,206);assert.equal(c.completed.close.after.runPresent,false)});
check('R06','exception_leaves_partial_memory_but_no_completed_candidate_save',()=>{const c=R.R06_nested_save_then_domain_exception;assert(c.original.steps[0].error);assert.equal(c.original.steps[0].after.stored.receipts.length,1);assert.equal(c.original.steps[0].after.stored.pearl,0);assert.equal(c.original.steps[0].after.meta.pearl,100);const n=c.completed;assert.equal(n.steps[0].result.status,'calculation_failed_partial_memory');assert.equal(n.steps[0].after.meta.pearl,100);assert.equal(n.steps[0].after.meta.receipts.length,1);assert.equal(n.steps[0].after.stored.receipts.length,0);assert.equal(n.final.metaAttempts.length,0);assert.equal(n.steps[1].result.status,'already_claimed_in_memory');assert.equal(n.steps[1].result.completePlan,null)});
check('M01','living_map_boss_does_not_prevent_false_count_at101',()=>{for(const v of variants){const x=C.M01_live_map100_at101_exit[v];assert.equal(x.close.after.meta.maps,1);assert.equal(x.close.after.run.liveBossIds.length,1);assert.deepEqual(x.close.consumers.starts,[1,101])}});
check('M02','identity_pointer_fix_prevents_this_false_positive_only',()=>{assert.equal(C.M02_old90_dead_map100_alive_exit100.original.close.after.meta.maps,1);for(const v of ['prior_identity','completed'])assert.equal(C.M02_old90_dead_map100_alive_exit100[v].close.after.meta.maps,0)});
check('M03','remaining_old_boss_suppresses_true_completion_in_endRun',()=>{assert.equal(C.M03_map100_dead_old90_alive_exit100.original.close.after.meta.maps,1);for(const v of ['prior_identity','completed']){assert.equal(C.M03_map100_dead_old90_alive_exit100[v].close.after.meta.maps,0);assert.equal(C.M03_map100_dead_old90_alive_exit100[v].close.after.run.liveBossIds.length,1)}});
check('M04','legacy_count_access_and_owned_mounts_preserved',()=>{for(const v of variants){const c=C.M04_existing_legacy_progress_preserved[v].close;assert.equal(c.after.meta.maps,6);assert.deepEqual(c.consumers.starts,[1,101,201,301,401,501,601]);assert(c.consumers.ownedAfter.mt5&&c.consumers.ownedAfter.mt8);assert.equal(c.consumers.equipped,'mt8')}});
check('M05','highest_round_count_is_not_unique_completed_set',()=>{for(const v of variants){const c=C.M05_only_map_index2_known_completed[v].close;assert.equal(c.after.meta.maps,3);assert.deepEqual(c.consumers.starts,[1,101,201,301]);assert(c.consumers.ownedAfter.mt5)}assert.equal(C.M05_only_map_index2_known_completed.completed.origin.mapId,2);assert.equal(C.M05_only_map_index2_known_completed.completed.origin.originRound,300)});
for(const c of [...rewards,...maps])for(const [v,x] of Object.entries(c.variants))for(const s of x.steps||x.step?[...(x.steps||[]),...(x.step?[x.step]:[])]:[])check(c.id,v+'/'+s.label+'/no_round_rewind',()=>assert.deepEqual(s.roundWrites,[]));
const root={
 basis:{r4ManifestSha256:lib.fingerprint,phase5HelperSha256:helperSha,phase5CasesRerun:false},
 scope:{rewardConditions:rewardCases.length,mapConditions:mapCases.length,variants,assertions:assertions.length,realCombat:false,browser:false,atomicMemory:false,atomicStorage:false,sourceMutation:false,fullMatrix:false},
 adapters:{storage:'Actual saveMeta calls controlled store.set; writeMetaSafe source inspected but not executed here. false fixture is false-before-write only.',drop:'Drop selection/equipment are adapters; nested max-pet path executes actual petGain with synthetic level5 pet.',forge:'Actual forgeBoss and fgAdd, starting gauge0; full-gauge fgFire is an explicit out-of-scope error.',run:'Observation only, not a resumable checkpoint. saveRun is a marker adapter.',clock:'Fixed virtual; no playtime claims'},
 provisionalContract:{mapOf:'min(9,floor((r-1)/100))',cataloguedMapBossOrigins:[100,200,300,400,500,600,700,800,900,1000],zeroBasedMapIds:[0,1,2,3,4,5,6,7,8,9],nextStarts:[101,201,301,401,501,601,701,801,901,null],catalogVersion:'pinned-r4-maps-v1',repeatRewardIdentity:'runTag+bossInstanceId',uniqueMapCompletionIdentity:'catalogVersion+mapId',completionProjectionImplemented:false,oldMapCountIsHistoricalKillProof:false,post1000Policy:'Unverified boundary: normal logicStep can advance beyond1000 while a boss reference remains; mapOf stays capped at9. Catalogued origin mapping is not proof the loop always ends at1000.'},
 limits:['Request coalescing is not rollback, a transaction, browser durability or complete replay recovery.','Domain exception leaves partial M/G and an in-memory claim; no complete reward plan is available.','Retry in this unchanged-memory fixture repeats the save request without re-running the reward; concurrency requires the separate revision/fence transaction contract.','endRun M.maps arithmetic is unchanged and demonstrated defective; access, display, mount eligibility and export consumers must migrate together.','Boss-pointer changes also change source endRun pearl gross (906 vs916 in observed100R cases); this is a settlement-eligibility rule issue, not a storage-atomicity fix.','Normal logicStep uses r>=1000&&!G.boss for victory and otherwise may start another round. Victory timing,1001+ progression and settlement eligibility are not executed or redesigned here.','Existing counts/starts/owned mounts/equipped rights must be preserved without fabricating historical boss kills.','Original save false can have more outcomes than the selected false-before-write adapter; no absent-write inference is made for real storage.','Original source bodies, patched function bodies and private input paths are not emitted.'],
 provenance,assertions,rewards,maps
};
fs.mkdirSync(outputDir,{recursive:true});fs.writeFileSync(path.join(outputDir,'reward_completion_results.json'),JSON.stringify(root,null,2)+'\n');
const rewardDigest=rewards.map(c=>({id:c.id,conditions:c.conditions,variants:Object.fromEntries(Object.entries(c.variants).map(([v,x])=>[v,{
 steps:x.steps.map(s=>({label:s.label,error:s.error,status:s.result&&s.result.status,memoryEssence:s.after.meta.essence,storedEssence:s.after.stored.essence,memoryPearl:s.after.meta.pearl,storedPearl:s.after.stored.pearl,memoryBossKills:s.after.meta.bossKills,storedBossKills:s.after.stored.bossKills,
  immediateGemDelta:s.after.meta.gem-s.before.meta.gem,runGemGross:s.after.run.st.gems,runGemConfirmedPaid:s.after.run.st.gemsPaid||0,
  coins:s.after.run.coins,forgeGauge:s.after.run.fg,writeAttempts:s.after.metaAttempts.length,deferredRequests:s.result&&s.result.deferredRequestCount,
  duplicatePlanStatus:s.result&&s.result.completePlan?s.result.completePlan.status:null})),
 retry:x.retry&&typeof x.retry==='object'?{status:x.retry.status,attempts:x.retry.attempts}:x.retry||null,
 close:x.close?{pearlDelta:x.close.after.meta.pearl-x.close.before.meta.pearl,gemDelta:x.close.after.meta.gem-x.close.before.meta.gem,finalPearl:x.close.after.meta.pearl,settled:x.close.after.meta.settled,maps:x.close.after.meta.maps}:null,
 final:{memoryEssence:x.final.meta.essence,storedEssence:x.final.stored.essence,writeAttempts:x.final.metaAttempts.length}
 }]))}));
const mapDigest=maps.map(c=>({id:c.id,conditions:c.conditions,variants:Object.fromEntries(Object.entries(c.variants).map(([v,x])=>[v,{assertedNewMapIds:x.trueCompletedMapIds||x.newTrueCompletedMapIds,origin:x.origin||null,before:x.close.before.meta,after:x.close.after.meta,liveBossIds:x.close.after.run.liveBossIds,consumers:x.close.consumers}]))}));
fs.writeFileSync(path.join(outputDir,'reward_completion_digest.json'),JSON.stringify({...root,provenance:undefined,assertions:undefined,rewards:rewardDigest,maps:mapDigest},null,2)+'\n');
const rows=[['condition','variant','maps_before','maps_after','observed_new_map_ids','starts','map_mount_mt5','live_bosses_at_exit']];
for(const c of maps)for(const [v,x] of Object.entries(c.variants))rows.push([c.id,v,x.close.before.meta.maps,x.close.after.meta.maps,(x.trueCompletedMapIds||x.newTrueCompletedMapIds).join('|'),x.close.consumers.starts.join('|'),!!x.close.consumers.ownedAfter.mt5,x.close.after.run.liveBossIds.length]);
fs.writeFileSync(path.join(outputDir,'map_progress_observations.csv'),rows.map(x=>x.join(',')).join('\n')+'\n');
const example=R.R01_existing_x2_success.completed.steps[0].result;
const contract={
 schema:'phase6-reward-write-set-contract-v1',basis:root.basis,implementation:'read-only VM candidate and integration contract; not a production transaction',
 rewardPlanExample:{eventId:example.eventId,origin:example.origin,writeSet:example.writeSet,
  accountDelta:{normalTickets:5,advancedTickets:2,essence:4,gemImmediate:1,bossKills:1},
  runDelta:{coins:240,kills:1,energy:15,forgeGauge:30,gemGross:4,gemConfirmedPaid:1,gemAwaitingSettlement:3},completionEvidence:example.completionEvidence},
 gemLedger:{wallet:'M.gem is spendable account balance, never a paid counter',gross:'G.st.gems includes both immediate and deferred run earnings',confirmedPaid:'G.st.gemsPaid and M.settle[runTag].gems track run earnings already transferred; source code takes their max',
  regularBoss:{walletDelta:1,grossDelta:1,paidDelta:1},mapBossDefault:{walletDelta:1,grossDelta:4,paidDelta:1,settlementDelta:3},optionalBossGemBuff:'G.B.gem adds1 to gross only',
  intermediateSettlement:'Actual settleNow transfers unpaid delta then updates G.st.gemsPaid and S.gems',
  endSettlement:'Actual endRun transfers unpaid delta and sets S.end; it does not advance S.gems to gross. Legacy closed records need end-marker interpretation.',
  newContract:'Use confirmed paid for the same run and reward type, plus receipt/checkpoint. If gross<paid, reconcile rather than silently treating delta as0; wallet spending is not negative earning.'},
 closeWriteSet:['wallet pearl/gem delta','same-run earned/confirmed-paid/end receipt','best/runs and lifetime/quest effects','versioned unique map-completion evidence','preserved legacy recognized prefix and starts','new explicit allowed-start set','mount ownership/equipment preservation and new eligibility','complete resumable checkpoint or verified run-close marker'],
 repeatRewardIdentity:'runTag + bossInstanceId (eligible repeat runs still reward)',uniqueProgressIdentity:'catalogVersion + mapId (same map counted once)',
 mapMapping:root.provisionalContract,
 notImplemented:['atomic profile+run transaction','complete tick checkpoint','exception rollback','durable replay','legacy migration','map consumer projection migration','real equipment drop/full forge rights']
};
fs.writeFileSync(path.join(outputDir,'reward_plan_contract.json'),JSON.stringify(contract,null,2)+'\n');
process.stdout.write(JSON.stringify({rewardConditions:rewardCases.length,mapConditions:mapCases.length,assertions:assertions.length,allPassed:true,originalSourcesWritten:false})+'\n');
