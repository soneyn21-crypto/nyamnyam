#!/usr/bin/env node
'use strict';
// Self-authored source selectors, VM adapters and candidate transformations.
// No original game function body is embedded or written to an output artifact.
// Usage: node probe_boss_identity_candidate.cjs R4_WWW OUTPUT_DIR
// This is a bounded VM comparison, not a runtime patch or a save migration.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const [sourceDir,outputDir]=process.argv.slice(2);
if(!sourceDir||!outputDir)throw Error('Usage: probe R4_WWW OUTPUT_DIR');
const outputRelative=path.relative(path.resolve(sourceDir),path.resolve(outputDir));
assert(outputRelative==='..'||outputRelative.startsWith('..'+path.sep)||path.isAbsolute(outputRelative),'Output directory must be outside the pinned source tree');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const copy=o=>JSON.parse(JSON.stringify(o));
const sources=Object.fromEntries(fs.readdirSync(sourceDir).filter(n=>n.endsWith('.js')).sort().map(n=>[n,fs.readFileSync(path.join(sourceDir,n),'utf8')]));
const inventory=Object.entries(sources).map(([file,s])=>({file,sha256:sha(s)})).sort((a,b)=>a.file<b.file?-1:a.file>b.file?1:0);
const fingerprint=sha(JSON.stringify(inventory));
assert.equal(inventory.length,23,'Unreviewed R4 script count');
assert.equal(fingerprint,'cdcf3bffc73c7aacf8b5e0cac3a2c4a5e3b3c8a88c9efe52b164cbb94a2c94a5','Unreviewed R4 source manifest');
const essentialPins={
 newRun:'060b5a444031ba3313dc2ed0959aac2b05e3f6fdc2b784aabdf7bb055b055a1d',
 startRound:'ba6f2eb641504bbd9d8b97fb486ddad1e6ddee0db857531ed861429d7dae54bd',
 mkMon:'f3bf75977453b7f2c3799f272c667781702cd4bc8a652dc1419a46260191ac69',
 kill:'762410a9209775a0f4dca7452697ef737ae4957b17e28ef13102161535230b18',
 rcvOnce:'c4cd3bf2f4e9f5aa0ee7a835fdc8d7792a6a0e61b586877df32d2991f4af61a3'
};
const provenance=[],original={};
function realFunction(name){
 const s=sources['game.js'],m=new RegExp('^function '+name+'\\s*\\(','m').exec(s);assert(m,name);
 for(let i=s.indexOf('}',m.index);i>=0;i=s.indexOf('}',i+1)){
  const code=s.slice(m.index,i+1);
  try{new vm.Script('('+code+'\n)')}catch(e){if(e instanceof SyntaxError)continue;throw e}
  if(essentialPins[name])assert.equal(sha(code),essentialPins[name],'Unreviewed function '+name);
  provenance.push({file:'game.js',function:name,line:s.slice(0,m.index).split('\n').length,sha256:sha(code)});
  original[name]=code;return code;
 }
 throw Error('Cannot parse '+name);
}
function declaration(prefix){const s=sources['game.js'].split('\n').find(x=>x.startsWith(prefix));assert(s,prefix);provenance.push({file:'game.js',declaration:prefix,sha256:sha(s)});return s}
const actual=[...['defMeta','newRun','runTag','rcvPrune','rcvOnce','settleRec','grantEnt','mkMon','startRound','kill'].map(realFunction),declaration('const mapOf='),declaration('const isBoss=')].join('\n');
const transforms=[];
function change(fn,label,from,to,count=1){
 const s=modified[fn],n=s.split(from).length-1;assert.equal(n,count,`${fn}/${label} context count`);
 modified[fn]=s.split(from).join(to);
 transforms.push({function:fn,label,matched:count,selectorSha256:sha(from),replacementSha256:sha(to)});
}
const modified={startRound:original.startRound,rcvOnce:original.rcvOnce,kill:original.kill};
change('startRound','stamp origin immediately after real boss assignment','m.boss=b;m.skT=5;','m.boss=b;candidateStampBoss(m);m.skT=5;');
change('rcvOnce','accept an explicit event identity','function rcvOnce(kind)','function rcvOnce(kind, eventIdentity)');
change('rcvOnce','default ordinary receipts stay current-round based',"k=kind+':'+G.r","k=kind+':'+(eventIdentity==null?G.r:eventIdentity)");
change('kill','boss base coin uses immutable origin','40+G.r*2','40+candidateBossInfo(m).originRound*2');
change('kill','boss receipt uses dead instance identity',"rcvOnce('b')","rcvOnce('b',candidateBossInfo(m).bossInstanceId)");
change('kill','boss class uses immutable kind','const lord=G.r%100===0;','const lord=candidateBossInfo(m).bossKind===\'map\';');
change('kill','boss hitstop follows dead boss class','G.hs=G.r%100===0?.35:.18;','G.hs=lord?.35:.18;');
change('kill','boss haptic follows dead boss class','vib(G.r%100===0?','vib(lord?');
change('kill','lifetime stats inspect killed boss','if(G.boss&&G.boss.img)','if(m&&m.img)');
change('kill','lifetime stats key belongs to killed boss','L.bossBy[G.boss.img]','L.bossBy[m.img]',2);
change('kill','preserve or select another living boss','G.boss=null;G.st.bosses++;','candidateRefreshBossRef(m);G.st.bosses++;');
change('kill','map eligibility follows dead boss class','if(G.r%100===0&&fb)','if(lord&&fb)');
change('kill','map label follows immutable map identity','MAPS[mapOf(G.r)].n','MAPS[candidateBossInfo(m).mapId].n');
change('kill','speed eligibility follows origin round','SPEED_CFG.enforce&&G.r>=SPEED_CFG.x2.v','SPEED_CFG.enforce&&candidateBossInfo(m).originRound>=SPEED_CFG.x2.v');
change('kill','speed entitlement provenance follows origin',"grantEnt(['x2'],'clear:'+G.r)","grantEnt(['x2'],'clear:'+candidateBossInfo(m).originRound)");
for(const [name,code] of Object.entries(modified))new vm.Script('('+code+'\n)',{filename:'candidate-'+name});
const transformedFunctions=Object.entries(modified).map(([name,code])=>({function:name,originalSha256:sha(original[name]),candidateSha256:sha(code)}));

// This code is self-authored. It deliberately does not provide durable claims,
// rollback, real drop/forge execution, a legacy snapshot adapter or policy upgrades.
const candidateAdapters=String.raw`
const CANDIDATE_POLICY='r4-boss-origin-vm-v1';
const candidateClaims=new Map();
const candidateDiagnostics=[];
const candidateMode=()=>G&&(G.mode||'normal');
const candidateNormal=()=>candidateMode()==='normal'&&!G.daily;
function candidateStampBoss(m){
 if(!candidateNormal())return;
 const r=G.r,tag=runTag(),mode=candidateMode();
 const origin=Object.freeze({runTag:tag,modeId:mode,entityId:m.id,
  encounterId:tag+'|'+mode+'|origin:'+r,bossInstanceId:tag+'|entity:'+m.id,
  originRound:r,bossKind:r%100===0?'map':'regular',mapId:mapOf(r),rewardPolicyVersion:CANDIDATE_POLICY});
 Object.defineProperty(m,'candidateOrigin',{value:origin,writable:false,configurable:false,enumerable:true});
}
function candidateBossInfo(m){
 const o=m&&m.candidateOrigin;
 if(!o||!Object.isFrozen(o)||o.rewardPolicyVersion!==CANDIDATE_POLICY)throw Error('CANDIDATE_UNSUPPORTED_ORIGIN');
 return o;
}
function candidateRefreshBossRef(killed){
 const live=G.mons.filter(m=>m!==killed&&m.boss&&m.hp>0);
 if(G.boss&&live.includes(G.boss))return;
 G.boss=live.reduce((a,b)=>!a||b.id>a.id?b:a,null);
}
function candidateInvokeKill(m){
 if(!m.boss)return originalKillAlias(m);
 const o=m.candidateOrigin;
 if(o&&(o.runTag!==G.st.runTag||o.modeId!==candidateMode()||o.entityId!==m.id)){
  const result={status:'blocked_stale_context'};candidateDiagnostics.push(result);return result;
 }
 if(!candidateNormal())return originalKillAlias(m);
 if(!o){const result={status:'blocked_missing_origin'};candidateDiagnostics.push(result);return result}
 candidateBossInfo(m);
 if(m.hp>0){const result={status:'ignored_alive'};candidateDiagnostics.push(result);return result}
 const prior=candidateClaims.get(o.bossInstanceId);
 if(prior){const result={status:'already_claimed_in_memory',prior};candidateDiagnostics.push(result);return result}
 // Claim before any original kill side effect. This is not a durable receipt.
 candidateClaims.set(o.bossInstanceId,'claimed');
 try{const out=candidateKillBodyAlias(m);candidateClaims.set(o.bossInstanceId,'applied_in_memory');return out}
 catch(e){candidateClaims.set(o.bossInstanceId,'exception_after_claim');throw e}
}
kill=candidateInvokeKill;
`;

const adapters=String.raw`
let M,G,state='play',FINM=null,PID=null,aiming=false,drag=null,barDown=null;
let life={},effects=[],savedMeta=null,saveCount=0,runSaveCount=0,randomCount=0,visualRandomCount=0;
const noop=()=>{},IM={};
const RealDate=Date;Date=class extends RealDate{static now(){return 1000000}};
const GR=()=>{randomCount++;return .25},VR=()=>{visualRandomCount++;return .25};Math.random=GR;
const SFX=new Proxy({},{get:()=>noop}),fmt=String;
const decoV=()=>0,hval=()=>0,DM=()=>1,eqv=()=>0,hpBase=()=>100,ppos=()=>[0,0],gfxLv=()=>0;
const boardSetup=noop,boardDims=()=>[6,4],NC=()=>24,rnd5=()=>0,putUnit=noop,emptyCell=()=>0,pickDeck=()=>'';
const coinFly=noop,fx=noop,monVfx=noop,sparks=noop,bgm=noop,toast=noop,notify=noop,banner=noop,jarRoundEnd=noop,qadd=noop;
const setTimeout=noop,later=noop;
function txt(x,y,s){if(String(s).includes('콤보!'))effects.push({type:'combo_text',text:String(s)})}
function vib(v){effects.push({type:'haptic',value:v})}
function milestone(){effects.push({type:'milestone'})}
function eqKillDrop(m){effects.push({type:'drop_adapter',entityId:m.id})}
function forgeBoss(first){effects.push({type:'forge_adapter',first:!!first})}
const LIFE=()=>life;
function saveMeta(){saveCount++;savedMeta=JSON.parse(JSON.stringify(M));effects.push({type:'meta_save_adapter',essence:M.kess||0,advancedTickets:M.tk.g,gem:M.gem});return true}
function saveRun(){runSaveCount++;return true}
function calcBuffs(){G.B={coin:0,gem:0,crit:0}}
function towerClear(){throw Error('Out-of-scope tower execution')}
function towerFloor(){throw Error('Out-of-scope tower execution')}
function dailyClear(){throw Error('Out-of-scope daily execution')}
function init(){
 M=defMeta();M.un=M.un.filter(k=>U[k]);M.tk={n:0,g:0};M.gem=0;M.kess=0;M.ent={};
 state='play';newRun(1);calcBuffs();effects=[];life={};savedMeta=null;saveCount=0;runSaveCount=0;
}
function view(){
 const tag=G.st.runTag,S=(M.settle||{})[tag]||{};
 return {round:G.r,startR:G.startR,phase:G.phase,wt:G.wt,spawnLeft:G.spawnLeft,spawnT:G.spawnT,runTag:tag,mode:G.mode||'normal',
  coins:G.coins,kills:G.kills,en:G.en||0,combo:G.cm||0,
  pearl:M.pearl,gem:M.gem,normalTickets:M.tk.n,advancedTickets:M.tk.g,essence:M.kess||0,best:M.best,maps:M.maps,
  st:{bosses:G.st.bosses,gems:G.st.gems,gemsPaid:G.st.gemsPaid||0,normalTickets:G.st.tk,advancedTickets:G.st.gtk},
  paid:G.paid||0,paidCl:G.paidCl||0,settle:{paid:S.paid||0,gems:S.gems||0,cl:S.cl||0,end:S.end||0},
  bossPointerId:G.boss?G.boss.id:null,bossPointerImage:G.boss?G.boss.img:null,
  liveBosses:G.mons.filter(m=>m.boss&&m.hp>0).map(m=>({id:m.id,image:m.img})),
  bossReceipts:((M.rcv||{})[tag]||[]).filter(x=>x.startsWith('b:')),
  otherReceipts:((M.rcv||{})[tag]||[]).filter(x=>!x.startsWith('b:')),
  lifetimeBossKills:life.bossKills||0,bossBy:JSON.parse(JSON.stringify(life.bossBy||{})),
  x2:!!M.ent.x2,x2Why:M.ent.x2&&M.ent.x2.why||null,
  saveCount,runSaveCount,lastSavedEssence:savedMeta?savedMeta.kess||0:null,
  gameRandomCalls:randomCount,visualRandomCalls:visualRandomCount};
}
const preservedKeys=['round','startR','phase','wt','spawnLeft','spawnT','runTag','mode','pearl','best','maps','paid','paidCl','otherReceipts'];
function preserved(v){const o={};for(const k of preservedKeys)o[k]=v[k];o.settlePaid=v.settle.paid;o.settleCl=v.settle.cl;o.settleEnd=v.settle.end;return o}
function lethal(m,label){
 const before=view(),at=effects.length,oldRound=G.r;const writes=[];let observedRound=oldRound;
 Object.defineProperty(G,'r',{configurable:true,enumerable:true,get(){return observedRound},set(v){writes.push(v);observedRound=v}});
 m.hp=0;let returned;
 try{returned=kill(m)}finally{Object.defineProperty(G,'r',{configurable:true,enumerable:true,writable:true,value:observedRound})}
 const after=view(),delta={};
 for(const k of ['coins','kills','en','gem','normalTickets','advancedTickets','essence','lifetimeBossKills','saveCount'])delta[k]=after[k]-before[k];
 const result={label,killedEntity:{id:m.id,image:m.img,origin:m.candidateOrigin||null},before,after,delta,roundWrites:writes,effects:effects.slice(at),returned:returned===undefined?null:returned,preservedBefore:preserved(before),preservedAfter:preserved(after)};
 return result;
}
function spawnAt(r){G.r=r-1;startRound();return G.boss}
function transitionTo(r){while(G.r<r)startRound()}
function paidFixture(){G.paid=206;G.paidCl=25;M.pearl=206;const s=settleRec();s.paid=206;s.cl=25}
function originCheck(m){
 if(!m.candidateOrigin)return {exists:false};
 const o=m.candidateOrigin,r=o.originRound;
 const fieldMutationAccepted=Reflect.set(o,'originRound',r+500);
 const replacementAccepted=Reflect.set(m,'candidateOrigin',{});
 return {exists:true,frozen:Object.isFrozen(o),fieldMutationAccepted,replacementAccepted,originUnchanged:o.originRound===r,origin:o};
}
init();
`;

function environment(candidate){
 const c=vm.createContext({});
 vm.runInContext(sources['data.js'],c,{timeout:2000});
 vm.runInContext(actual,c,{timeout:2000});
 vm.runInContext('const originalKillAlias=kill, originalStartRoundAlias=startRound;',c);
 vm.runInContext(adapters,c,{timeout:2000});
 if(candidate){
  vm.runInContext(modified.startRound+'\n'+modified.rcvOnce+'\n'+modified.kill+'\nconst candidateKillBodyAlias=kill;',c,{timeout:2000});
  vm.runInContext(candidateAdapters,c,{timeout:2000});
 }
 return c;
}
function evaluate(code,candidate){const c=environment(candidate);return copy(vm.runInContext(code,c,{timeout:2000}))}
const cases=[
 {id:'B01_native_regular_and_nonboss',external:'Begin immediately before round10; actual boss generation. A regular monster is also created with actual mkMon. Supplied lethal events; no combat execution.',code:`(()=>{const m=spawnAt(10),origin=originCheck(m);const boss=lethal(m,'native_regular');const n=mkMon('cat',10,1,10);G.mons.push(n);const nonboss=lethal(n,'nonboss_passthrough');return {origin,steps:[boss,nonboss],final:view()}})()`},
 {id:'B02_native_map_existing_x2',external:'Begin immediately before round100 with a pre-existing x2 entitlement; isolates unchanged reward and existing save-order limitation. Supplied lethal event.',code:`(()=>{M.ent.x2={why:'fixture_existing'};const m=spawnAt(100),origin=originCheck(m);paidFixture();const step=lethal(m,'native_map');return {origin,steps:[step],final:view()}})()`},
 {id:'B03_map100_killed101_combo',external:'Actual100R boss persists into101. Set combo counter14 and legitimate prior-settlement fixture206/25 to observe independent current-round combo and paid state. Supplied lethal event.',code:`(()=>{const m=spawnAt(100),origin=originCheck(m);startRound();G.cm=14;paidFixture();const step=lethal(m,'late_map');return {origin,steps:[step],final:view()}})()`},
 {id:'B04_old90_then_map100',external:'Actual90R boss persists through real startRound transitions to100, with real100R map boss also present. Supplied lethal events in old-then-map order.',code:`(()=>{const old=spawnAt(90);transitionTo(100);const map=G.boss;paidFixture();const identities=[originCheck(old),originCheck(map)];const a=lethal(old,'old90_first'),b=lethal(map,'map100_second');return {identities,oldId:old.id,mapId:map.id,steps:[a,b],final:view()}})()`},
 {id:'B05_map100_then_old90',external:'Same real two-boss construction as B04; supplied lethal events in map-then-old order.',code:`(()=>{const old=spawnAt(90);transitionTo(100);const map=G.boss;paidFixture();const identities=[originCheck(old),originCheck(map)];const a=lethal(map,'map100_first'),b=lethal(old,'old90_second');return {identities,oldId:old.id,mapId:map.id,steps:[a,b],final:view()}})()`},
 {id:'B06_duplicate_same_boss_same_and_later_round',external:'Actual100R map boss receives a supplied lethal event, a duplicate call at100, then another call after actual transition to101. No reload or durable recovery is simulated.',code:`(()=>{const m=spawnAt(100),origin=originCheck(m);const a=lethal(m,'first'),b=lethal(m,'duplicate_same_round');startRound();const c=lethal(m,'duplicate_later_round');return {origin,steps:[a,b,c],final:view()}})()`},
 {id:'B07_two_regular_bosses_one_current_round',external:'Actual10R and20R regular bosses retained through real transitions to21; supplied lethal events at the same current round.',code:`(()=>{const a=spawnAt(10);transitionTo(20);const b=G.boss;startRound();const identities=[originCheck(a),originCheck(b)];const x=lethal(a,'origin10'),y=lethal(b,'origin20');return {identities,steps:[x,y],final:view()}})()`},
 {id:'B08_originless_boss_boundary',external:'Use the actual original startRound alias to construct an unstamped boss in both variants. This is a legacy-like identity boundary fixture, not saveRun/loadRun or a v2 migration test.',code:`(()=>{G.r=9;originalStartRoundAlias();const m=G.boss;const step=lethal(m,'missing_origin');return {origin:originCheck(m),steps:[step],final:view()}})()`}
];
const comparisons=cases.map(c=>({id:c.id,externalInputs:c.external,original:evaluate(c.code,false),candidate:evaluate(c.code,true)}));
const assertions=[];
function checked(id,label,f){f();assertions.push({case:id,label,passed:true})}
const byId=Object.fromEntries(comparisons.map(c=>[c.id,c]));
const expectedDelta=(step,values)=>{for(const [k,v] of Object.entries(values))assert.equal(step.delta[k],v,k)};
for(const c of comparisons){
 for(const side of ['original','candidate'])for(const step of c[side].steps){
  checked(c.id,side+'/'+step.label+'/no_global_round_write',()=>assert.deepEqual(step.roundWrites,[]));
  checked(c.id,side+'/'+step.label+'/other_settlement_and_hud_state_preserved',()=>assert.deepEqual(step.preservedAfter,step.preservedBefore));
 }
 if(c.id!=='B08_originless_boss_boundary'){
  const checks=c.candidate.identities||[c.candidate.origin];
  for(const [i,o] of checks.entries())checked(c.id,'immutable_origin_'+i,()=>{assert(o.exists&&o.frozen&&o.originUnchanged);assert.equal(o.fieldMutationAccepted,false);assert.equal(o.replacementAccepted,false);assert.equal(o.origin.modeId,'normal');assert.equal(o.origin.rewardPolicyVersion,'r4-boss-origin-vm-v1')});
 }
}
function parityView(v){const omit=new Set(['bossReceipts']);return Object.fromEntries(Object.entries(v).filter(([k])=>!omit.has(k)))}
for(const id of ['B01_native_regular_and_nonboss','B02_native_map_existing_x2']){
 const c=byId[id];checked(id,'native_reward_and_state_parity_except_intended_receipt_key',()=>assert.deepEqual(parityView(c.candidate.final),parityView(c.original.final)));
}
checked('B01_native_regular_and_nonboss','native_regular60_and_nonboss1',()=>{const s=byId.B01_native_regular_and_nonboss.candidate.steps;expectedDelta(s[0],{coins:60,kills:1,normalTickets:2,advancedTickets:0,essence:0,gem:1});expectedDelta(s[1],{coins:1,kills:1,normalTickets:0,advancedTickets:0,essence:0,gem:0})});
checked('B02_native_map_existing_x2','native_map240_with_unfixed_save_order_visible',()=>{const c=byId.B02_native_map_existing_x2;expectedDelta(c.candidate.steps[0],{coins:240,kills:1,normalTickets:5,advancedTickets:2,essence:4,gem:1});assert.equal(c.candidate.final.lastSavedEssence,0);assert.equal(c.original.final.lastSavedEssence,0)});
checked('B03_map100_killed101_combo','rightful_origin_reward_current_round_combo_and_hud',()=>{const c=byId.B03_map100_killed101_combo;expectedDelta(c.original.steps[0],{coins:409,normalTickets:2,advancedTickets:0,essence:0,gem:1});expectedDelta(c.candidate.steps[0],{coins:407,normalTickets:5,advancedTickets:2,essence:4,gem:1});assert.equal(c.candidate.final.round,101);assert.equal(c.candidate.final.x2Why,'clear:100');assert.equal(c.candidate.steps[0].effects.find(e=>e.type==='combo_text').text,'15 콤보! +167');assert.equal(c.original.steps[0].effects.find(e=>e.type==='combo_text').text,'15 콤보! +167')});
for(const id of ['B04_old90_then_map100','B05_map100_then_old90']){
 const c=byId[id];checked(id,'distinct_identity_receipts_and_rightful_combined_reward',()=>{const a=c.candidate.steps;assert.equal(a.reduce((s,x)=>s+x.delta.coins,0),460);assert.equal(a.reduce((s,x)=>s+x.delta.normalTickets,0),7);assert.equal(a.reduce((s,x)=>s+x.delta.advancedTickets,0),2);assert.equal(a.reduce((s,x)=>s+x.delta.essence,0),4);assert.equal(a.reduce((s,x)=>s+x.delta.gem,0),2);assert.equal(c.candidate.final.bossReceipts.length,2);assert.equal(new Set(c.candidate.final.bossReceipts).size,2);assert.equal(c.original.final.bossReceipts.length,1);assert.equal(c.candidate.final.bossPointerId,null)});
 checked(id,'lifetime_record_belongs_to_each_killed_image',()=>{const expected={};for(const s of c.candidate.steps)expected[s.killedEntity.image]=(expected[s.killedEntity.image]||0)+1;assert.deepEqual(c.candidate.final.bossBy,expected)});
}
checked('B04_old90_then_map100','unrelated_current_live_boss_pointer_preserved',()=>{const c=byId.B04_old90_then_map100;assert.equal(c.original.steps[0].after.bossPointerId,null);assert.equal(c.candidate.steps[0].after.bossPointerId,c.candidate.mapId);expectedDelta(c.candidate.steps[0],{coins:220,normalTickets:2,advancedTickets:0,essence:0,gem:1})});
checked('B05_map100_then_old90','remaining_old_boss_becomes_live_reference',()=>{const c=byId.B05_map100_then_old90;assert.equal(c.original.steps[0].after.bossPointerId,null);assert.equal(c.candidate.steps[0].after.bossPointerId,c.candidate.oldId)});
checked('B06_duplicate_same_boss_same_and_later_round','duplicates_zero_all_observed_side_effects_in_current_vm',()=>{const c=byId.B06_duplicate_same_boss_same_and_later_round;for(const s of c.candidate.steps.slice(1)){for(const v of Object.values(s.delta))assert.equal(v,0);assert.equal(s.effects.length,0);assert.equal(s.returned.status,'already_claimed_in_memory')}assert.equal(c.candidate.final.bossReceipts.length,1);assert.equal(c.candidate.final.lifetimeBossKills,1);assert.equal(c.original.final.lifetimeBossKills,3)});
checked('B07_two_regular_bosses_one_current_round','two_regular_receipts_same_hud_round',()=>{const c=byId.B07_two_regular_bosses_one_current_round;assert.equal(c.candidate.final.round,21);assert.equal(c.candidate.final.bossReceipts.length,2);assert.equal(c.original.final.bossReceipts.length,1);assert.equal(c.candidate.steps.reduce((s,x)=>s+x.delta.coins,0),140);assert.equal(c.candidate.steps.reduce((s,x)=>s+x.delta.normalTickets,0),4);assert.equal(c.candidate.steps.reduce((s,x)=>s+x.delta.gem,0),2)});
checked('B08_originless_boss_boundary','missing_origin_is_not_guessed_from_current_round',()=>{const s=byId.B08_originless_boss_boundary.candidate.steps[0];assert.equal(s.returned.status,'blocked_missing_origin');for(const v of Object.values(s.delta))assert.equal(v,0);assert.equal(s.effects.length,0)});

const digestRows=comparisons.map(c=>({id:c.id,original:{steps:c.original.steps.map(s=>({label:s.label,round:s.after.round,delta:s.delta,pointer:s.after.bossPointerId,receipts:s.after.bossReceipts,bossBy:s.after.bossBy})),lastSavedEssence:c.original.final.lastSavedEssence},candidate:{steps:c.candidate.steps.map(s=>({label:s.label,round:s.after.round,delta:s.delta,pointer:s.after.bossPointerId,receipts:s.after.bossReceipts,bossBy:s.after.bossBy,returned:s.returned})),lastSavedEssence:c.candidate.final.lastSavedEssence}}));
const shared={
 basis:{r4ManifestSha256:fingerprint,scriptCount:23,essentialFunctionPins:essentialPins},
 candidateScope:'ordinary new-run boss identity and in-memory death invocation only; actual selected functions transformed in VM',
 scenarioCount:cases.length,assertionCount:assertions.length,
 sourceMutation:false,runtimeDeployment:false,publicRuntimeMutation:false,
 adapters:{hpBase:100,combatAndSurvival:false,ordinaryEnemyWaveExecution:false,clock:'fixed virtual',graphics:'no-op except aggregate events',saveMeta:'successful in-memory snapshot only',saveRun:'call counter only',eqKillDrop:'event recorder only',forgeBoss:'event recorder only',collectionEquipmentBuffs:0,board:'24-cell stub, no placements'},
 intentionalBehaviorChanges:['Boss base coin uses originRound. Late100R death at101 changes242 to240 before current-round combo; this is an explicit economic change.','Boss class/map/speed provenance and receipts use immutable killed identity.','Different bosses sharing a current round receive independent eligible rewards.','Already-claimed boss calls in this VM produce no further observed side effects.','Lifetime bossBy uses killed m.img; another live boss reference is preserved or selected.'],
 limits:['No real combat, survival, playtime, browser or persistent storage execution.','No tower/daily reward validation; their unstamped branches are outside this candidate scope.','No save atomicity, durable replay, import, cross-tab fencing, epoch recovery or v2 migration is implemented.','A metadata-free boss is blocked for an explicit compatibility decision; this is not a production legacy-save solution.','The memory claim may remain after an exception; it requires the existing atomic event/checkpoint contract before shipping.','Original map-essence save ordering remains. B02 intentionally observes memory essence4 but last saved snapshot essence0 with pre-existing x2.','endRun and its M.maps arithmetic are not changed or tested; map-progress completion is not fixed by this candidate.','Drop and forge adapter observations are invocation counts, not proof of actual item rights, gauge behavior or durable grants.','Only fixed pinned R4 policy is supported; rewardPolicyVersion does not implement live policy upgrades.','G.r is never temporarily reassigned during kill; each call is instrumented for writes.']
};
const full={...shared,provenance,transforms,transformedFunctions,assertions,comparisons};
const digest={...shared,allAssertionsPassed:true,transformedFunctions,rows:digestRows};
fs.mkdirSync(outputDir,{recursive:true});
fs.writeFileSync(path.join(outputDir,'boss_identity_candidate_results.json'),JSON.stringify(full,null,2)+'\n');
fs.writeFileSync(path.join(outputDir,'boss_identity_candidate_digest.json'),JSON.stringify(digest,null,2)+'\n');
const rows=[['case','variant','event','current_round','coin_delta','kill_delta','normal_tickets','advanced_tickets','essence','gem','boss_pointer_id','boss_receipt_count','round_write_count']];
for(const c of comparisons)for(const side of ['original','candidate'])for(const s of c[side].steps)rows.push([c.id,side,s.label,s.after.round,s.delta.coins,s.delta.kills,s.delta.normalTickets,s.delta.advancedTickets,s.delta.essence,s.delta.gem,s.after.bossPointerId??'',s.after.bossReceipts.length,s.roundWrites.length]);
const csv=rows.map(r=>r.map(x=>{const s=String(x);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}).join(',')).join('\n')+'\n';
fs.writeFileSync(path.join(outputDir,'boss_identity_candidate_comparison.csv'),csv);
process.stdout.write(JSON.stringify({cases:cases.length,assertions:assertions.length,allPassed:true,originalSourcesWritten:false,globalRoundWritesDuringKills:comparisons.flatMap(c=>['original','candidate'].flatMap(k=>c[k].steps.flatMap(s=>s.roundWrites))).length,unfixedSaveOrdering:{memory:byId.B02_native_map_existing_x2.candidate.final.essence,saved:byId.B02_native_map_existing_x2.candidate.final.lastSavedEssence}})+'\n');
