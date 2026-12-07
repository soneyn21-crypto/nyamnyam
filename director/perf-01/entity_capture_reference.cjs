'use strict';
// Self-authored ENTITY-SLICE reference. It is deliberately NOT a whole-run codec.
// No private source, storage, reward mutation, combat engine or legacy migration.
const SCHEMA='nyam-entity-slice-reference-v1';
const RULES='r4-new-run-entity-reference-v1';
const POLICY='r4-boss-origin-vm-v1';
const STAGE='post-step-death-effects-settled';
const CORE=['id','k','img','p','hp','mh','spd','sz','slow','sv','stun','ar','hit','inv','hid','t','fly','armor','burn','psn'];
const OPTIONAL_NUMBERS=['bdm','pdm','mark','crys','dash','rev','ht','hj','dt2','dt3','skT','skN','splits','shield','shMax','lu','enr','frz','child','minib','fk','fs','_sig','vh'];
const OPTIONAL_FLAGS=['digging','fogged'];
const ENTITY_KEYS=new Set([...CORE,...OPTIONAL_NUMBERS,...OPTIONAL_FLAGS,'boss','captureIdentity']);
const EXTERNAL_UNVERIFIED=['global-rng-stream','combat-and-wave-clocks','board-and-unit-skill-state','hero-and-user-skill-state','global-buffs-and-growth','fruit-and-finale-state','reward-claims-and-account-revision','external-timer-registry'];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function fail(code,detail){const e=new Error(code+(detail?': '+detail:''));e.code=code;throw e;}
function record(o,where){if(!o||Object.prototype.toString.call(o)!=='[object Object]')fail('INVALID_RECORD',where);if(Object.getOwnPropertySymbols(o).length)fail('SYMBOL_FIELD',where);for(const d of Object.values(Object.getOwnPropertyDescriptors(o)))if(d.get||d.set)fail('ACCESSOR_FIELD',where);}
function exact(o,keys,where){record(o,where);const all=Object.keys(o);if(all.length!==keys.length||all.some(k=>!keys.includes(k)))fail('UNKNOWN_OR_MISSING_FIELD',where);}
function finite(n,key){if(typeof n!=='number'||!Number.isFinite(n))fail('NONFINITE_NUMBER',key);}
function integer(n,key,min=0){if(!Number.isSafeInteger(n)||n<min)fail('INVALID_INTEGER',key);}
function nonempty(s,key){if(typeof s!=='string'||!s.length||s.length>256)fail('INVALID_STRING',key);}
function flag(v,key){if(v!==true&&v!==false&&v!==0&&v!==1)fail('INVALID_FLAG',key);}
function clone(o){return JSON.parse(JSON.stringify(o));}
function freeze(o){if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o)}return o;}
function validateContext(c){
 exact(c,['runTag','simulationEpoch','modeId','startPolicy','rulesVersion','contentHash','spawnCounter'],'context');
 nonempty(c.runTag,'runTag');integer(c.simulationEpoch,'simulationEpoch');
 if(c.modeId!=='normal'||c.startPolicy!=='new-run-only'||c.rulesVersion!==RULES)fail('UNSUPPORTED_RUN_POLICY');
 if(!/^[a-f0-9]{64}$/.test(c.contentHash))fail('INVALID_CONTENT_HASH');integer(c.spawnCounter,'spawnCounter');
}
function validateIdentity(o,state,c){
 exact(o,['runTag','modeId','entityId','encounterId','instanceId','bossInstanceId','originRound','bossKind','mapId','rewardPolicyVersion'],'identity');
 if(o.runTag!==c.runTag||o.modeId!==c.modeId||o.entityId!==state.id)fail('IDENTITY_SCOPE_MISMATCH');
 integer(o.originRound,'originRound',1);
 if(o.instanceId!==c.runTag+'|entity:'+state.id||o.encounterId!==c.runTag+'|'+c.modeId+'|origin:'+o.originRound)fail('INVALID_STABLE_ID');
 if(o.rewardPolicyVersion!==POLICY)fail('UNSUPPORTED_REWARD_POLICY');
 if(state.boss){
  if(!['regular','map'].includes(o.bossKind)||o.bossInstanceId!==o.instanceId)fail('INVALID_BOSS_IDENTITY');integer(o.mapId,'mapId');
  if(o.mapId>9)fail('INVALID_BOSS_MAP');
  if(o.originRound%10!==0)fail('INVALID_BOSS_ORIGIN_ROUND');
  if(o.bossKind!==(o.originRound%100===0?'map':'regular'))fail('BOSS_KIND_ORIGIN_MISMATCH');
  const expectedMap=Math.min(9,Math.ceil(o.originRound/100)-1);
  if(o.mapId!==expectedMap)fail('BOSS_MAP_ORIGIN_MISMATCH');
 }
 else if(o.bossKind!==null||o.mapId!==null||o.bossInstanceId!==null)fail('NORMAL_WITH_BOSS_IDENTITY');
}
function validateState(s,c){
 record(s,'entity state');for(const k of Object.keys(s))if(!ENTITY_KEYS.has(k)||k==='captureIdentity')fail('UNKNOWN_ENTITY_FIELD',k);
 for(const k of CORE)if(!own(s,k))fail('MISSING_ENTITY_FIELD',k);
 for(const k of [...CORE.filter(k=>!['k','img','fly'].includes(k)),...OPTIONAL_NUMBERS])if(own(s,k))finite(s[k],k);
 integer(s.id,'entity id',1);if(s.id>c.spawnCounter)fail('COUNTER_BELOW_ENTITY');
 nonempty(s.k,'k');nonempty(s.img,'img');flag(s.fly,'fly');for(const k of OPTIONAL_FLAGS)if(own(s,k))flag(s[k],k);
 if(s.hp<=0)fail('UNSETTLED_DEAD_ENTITY');if(s.mh<=0||s.hp>s.mh||s.spd<0||s.sz<=0||s.armor<0||s.armor>1)fail('INVALID_COMBAT_VALUE');
 if((s._sig||0)!==0)fail('IN_RECURSIVE_HIT');if((s.fk||0)!==0)fail('FINALIZED_LIVING_ENTITY');
 if(s.burn>0&&(!own(s,'bdm')||s.bdm<0))fail('MISSING_DOT_POWER','burn');
 if(s.psn>0&&(!own(s,'pdm')||s.pdm<0))fail('MISSING_DOT_POWER','poison');
 if(s.slow>0&&(s.sv<0||s.sv>1))fail('INVALID_SLOW_VALUE');
 if(own(s,'lu'))integer(s.lu,'last attacker cell');
 for(const k of ['skN','splits'])if(own(s,k))integer(s[k],k);
 if(s.boss){record(s.boss,'boss definition');for(const k of Object.keys(s.boss))if(!['n','img','sk','sk2'].includes(k))fail('UNKNOWN_BOSS_FIELD',k);for(const k of ['n','img','sk'])nonempty(s.boss[k],'boss '+k);if(own(s.boss,'sk2'))nonempty(s.boss.sk2,'boss sk2');if(s.boss.img!==s.img)fail('BOSS_IMAGE_MISMATCH');if(!own(s,'skT'))fail('MISSING_BOSS_SKILL_TIMER');}
 else if(own(s,'boss'))fail('INVALID_BOSS_DEFINITION');
}
function validateBoundary(b){exact(b,['stage','tickIndex','unsettledDeaths','unsettledMutations'],'boundary');if(b.stage!==STAGE)fail('UNSUPPORTED_CAPTURE_BOUNDARY');integer(b.tickIndex,'tickIndex');if(b.unsettledDeaths!==0||b.unsettledMutations!==0)fail('UNSETTLED_EVENTS');}
function pendingEvidence(G){
 const queues={};for(const [name,key]of [['unitProjectiles','shots'],['heroProjectiles','hb'],['deferredClosures','later'],['groundPools','pools']]){
  const a=G[key];if(a!==undefined&&!Array.isArray(a))fail('UNKNOWN_PENDING_QUEUE',key);
  queues[name]={count:a?a.length:0,status:a&&a.length?'unserialized':'observed-empty'};
 }
 return{queues,externalUnverified:EXTERNAL_UNVERIFIED.slice()};
}
function validateCoverage(p){
 exact(p,['queues','externalUnverified'],'coverage');exact(p.queues,['unitProjectiles','heroProjectiles','deferredClosures','groundPools'],'pending queues');
 for(const q of Object.values(p.queues)){exact(q,['count','status'],'pending queue');integer(q.count,'pending count');if(q.status!==(q.count?'unserialized':'observed-empty'))fail('INVALID_PENDING_STATUS');}
 if(JSON.stringify(p.externalUnverified)!==JSON.stringify(EXTERNAL_UNVERIFIED))fail('FALSE_COVERAGE_CLAIM');
}
function validateEntitySlice(s){
 exact(s,['schema','scope','context','boundary','entities','bossFocusHint','coverage'],'entity slice');
 if(s.schema!==SCHEMA||s.scope!=='entities-only')fail('UNSUPPORTED_SCHEMA');validateContext(s.context);validateBoundary(s.boundary);validateCoverage(s.coverage);
 if(!Array.isArray(s.entities))fail('INVALID_ENTITY_ARRAY');const ids=new Set(),bosses=new Set();
 for(const row of s.entities){exact(row,['identity','state'],'entity row');validateState(row.state,s.context);validateIdentity(row.identity,row.state,s.context);if(ids.has(row.state.id))fail('DUPLICATE_ENTITY_ID');ids.add(row.state.id);if(row.state.boss)bosses.add(row.identity.instanceId);}
 if(s.bossFocusHint!==null&&!bosses.has(s.bossFocusHint))fail('DANGLING_BOSS_HINT');
 return{status:'entity-slice-validated',entityCount:s.entities.length,bossCount:bosses.size,fullRunStatus:'unsupported'};
}
// Call only at a newly created entity's actual spawn boundary. No fallback from HUD round.
function bindNewSpawnIdentity(m,context,spawn){
 validateContext(context);if(own(m,'captureIdentity'))fail('IDENTITY_ALREADY_BOUND');
 exact(spawn,['originRound','bossKind','mapId'],'spawn facts');
 const identity={runTag:context.runTag,modeId:context.modeId,entityId:m.id,encounterId:context.runTag+'|'+context.modeId+'|origin:'+spawn.originRound,
  instanceId:context.runTag+'|entity:'+m.id,bossInstanceId:m.boss?context.runTag+'|entity:'+m.id:null,
  originRound:spawn.originRound,bossKind:spawn.bossKind,mapId:spawn.mapId,rewardPolicyVersion:POLICY};
 const state={};for(const k of Object.keys(m))state[k]=m[k];validateState(state,context);validateIdentity(identity,state,context);
 Object.defineProperty(m,'captureIdentity',{value:freeze(identity),enumerable:true,writable:false,configurable:false});return m;
}
function captureEntitySlice(G,context,boundary){
 validateContext(context);validateBoundary(boundary);if(!G||!Array.isArray(G.mons)||G.mid!==context.spawnCounter)fail('INVALID_CAPTURE_SOURCE');
 const entities=G.mons.map(m=>{record(m,'live entity');if(!own(m,'captureIdentity'))fail('MISSING_SPAWN_IDENTITY');const state={};for(const k of Object.keys(m)){if(!ENTITY_KEYS.has(k))fail('UNKNOWN_ENTITY_FIELD',k);if(k!=='captureIdentity')state[k]=m[k];}validateState(state,context);validateIdentity(m.captureIdentity,state,context);const d=Object.getOwnPropertyDescriptor(m,'captureIdentity');if(!Object.isFrozen(m.captureIdentity)||d.writable||d.configurable)fail('MUTABLE_SPAWN_IDENTITY');return{identity:clone(m.captureIdentity),state:clone(state)};});
 const validHint=G.boss&&G.mons.includes(G.boss)&&G.boss.hp>0&&G.boss.boss?G.boss.captureIdentity.instanceId:null;
 const slice={schema:SCHEMA,scope:'entities-only',context:clone(context),boundary:clone(boundary),entities,bossFocusHint:validHint,coverage:pendingEvidence(G)};
 validateEntitySlice(slice);return freeze(slice);
}
function serializeEntitySlice(s){validateEntitySlice(s);return JSON.stringify(s);}
function parseEntitySlice(text){const s=JSON.parse(text);validateEntitySlice(s);return freeze(s);}
function assertExpectedContext(actual,expected){for(const k of ['runTag','simulationEpoch','modeId','startPolicy','rulesVersion','contentHash'])if(actual[k]!==expected[k])fail('RESTORE_CONTEXT_MISMATCH',k);}
function restoreEntitySlice(s,expected){
 validateEntitySlice(s);validateContext(expected);assertExpectedContext(s.context,expected);
 const mons=s.entities.map(row=>{const m=clone(row.state);Object.defineProperty(m,'captureIdentity',{value:freeze(clone(row.identity)),enumerable:true,writable:false,configurable:false});return m;});
 const livingBosses=mons.filter(m=>m.boss);const boss=livingBosses.find(m=>m.captureIdentity.instanceId===s.bossFocusHint)||livingBosses.reduce((a,b)=>!a||b.id>a.id?b:a,null);
 return{mons,mid:s.context.spawnCounter,boss,coverage:clone(s.coverage),status:'detached-entity-slice-restored',fullRunStatus:'unsupported'};
}
function requireWholeRunCheckpoint(s){validateEntitySlice(s);fail('ENTITY_SLICE_IS_NOT_A_RUN_CHECKPOINT',JSON.stringify({unserializedQueues:Object.entries(s.coverage.queues).filter(([,q])=>q.count).map(([name])=>name),unverified:s.coverage.externalUnverified}));}
module.exports={SCHEMA,RULES,POLICY,STAGE,CORE,OPTIONAL_NUMBERS,OPTIONAL_FLAGS,EXTERNAL_UNVERIFIED,bindNewSpawnIdentity,captureEntitySlice,validateEntitySlice,serializeEntitySlice,parseEntitySlice,restoreEntitySlice,requireWholeRunCheckpoint};
