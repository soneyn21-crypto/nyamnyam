'use strict';
// Self-authored fixtures and adapter. Original function bodies are read-only inputs.
// Five bounded entity cases; no actual app, legacy migration or complete-run resume.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const C=require('./entity_capture_reference.cjs');
const sourceDirectory=process.argv[2];if(!sourceDirectory)throw Error('Usage: node check_entity_capture.cjs SOURCE_DIRECTORY');
const pins={'data.js':'d94dad7c6c910cc29f2f7454fcd343a89893bbeced4c46cf2a4493d811fa9d9a','game.js':'0368191ae4f9daeff67fc91afd7ffc83339f6ae8a1fc601fee9c0f4e65a7a693','ui.js':'54ced93cdb62f6d62f82f84b0bf40e8ce4806f7141d017b268ff590395a5443f'};
const sha=x=>crypto.createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const src=Object.fromEntries(Object.keys(pins).map(n=>[n,fs.readFileSync(path.join(sourceDirectory,n),'utf8')]));for(const n of Object.keys(pins))assert.equal(sha(src[n]),pins[n],n);
const provenance=[];
function extract(name,file='game.js'){
 const s=src[file],a=new RegExp('^function '+name+'\\s*\\(','m').exec(s);assert(a,name);
 for(let e=s.indexOf('}',a.index);e>=0;e=s.indexOf('}',e+1)){const code=s.slice(a.index,e+1);try{new vm.Script('('+code+'\n)')}catch(err){if(err instanceof SyntaxError)continue;throw err}provenance.push({file,function:name,sha256:sha(code)});return code;}throw Error('Unclosed source selector');
}
const funcs=['mkMon','targetable','findTarget','monTick'].map(n=>extract(n));
const rng=['GR','seedGR'].map(n=>extract(n,'ui.js'));
const start=src['game.js'].indexOf('const PATH='),end=src['game.js'].indexOf('// ── 판 칸',start);assert(start>=0&&end>start);
const geometry=src['game.js'].slice(start,end);provenance.push({file:'game.js',start:'const PATH=',end:'// ── 판 칸',sha256:sha(geometry)});
const originRules=['const mapOf=','const isBoss='].map(prefix=>{const lines=src['game.js'].split('\n').filter(s=>s.startsWith(prefix));assert.equal(lines.length,1);provenance.push({file:'game.js',declaration:prefix,sha256:sha(lines[0])});return lines[0];}).join('\n');
// Read hashes of the relevant dependency functions without executing them in these cases.
for(const n of ['saveRun','loadRun','startRound','hurt','kill','bossSkill','bossSkillA','bossSk2','logicStep','unitTick','castSkill','castGen','castNext','heroTick','tickHeroShots','castPS','later','putUnit','landImpact','mergeFruit','fruitReward'])extract(n);
function native(){
 const x=vm.createContext({});
 vm.runInContext(src['data.js']+'\nlet _gs=0;let G={mons:[],mid:0,pools:[],shots:[],B:{slow:.1,reveal:false}};const DM=()=>1;function kill(){throw Error("Unexpected death in limited monTick case")}function bossSkill(){throw Error("Unexpected boss skill in limited monTick case")}\n'+rng.join('\n')+'\n'+geometry+'\n'+originRules+'\n'+funcs.join('\n')+String.raw`
 globalThis.API={originRule(r){return {round:r,mapId:mapOf(r),isBoss:isBoss(r)}},make(k,hp,spd,sz){return mkMon(k,hp,spd,sz)},set(mons,mid,rng){G.mons=mons;G.mid=mid;G.pools=[];seedGR(rng)},counter(n){G.mid=n},rng(){return _gs>>>0},step(dt){monTick(dt)},mons(){return G.mons},target(){const a=findTarget(24,74,{rng:500,sp:'normal'});const b=findTarget(24,74,{rng:500,sp:'snipe'});return {closest:a&&a.id,strongest:b&&b.id,targetable:G.mons.map(m=>[m.id,targetable(m)])}}};seedGR(61207);`,x,{timeout:2000});
 return x.API;
}
const copy=x=>JSON.parse(JSON.stringify(x));
const boundary={stage:C.STAGE,tickIndex:600,unsettledDeaths:0,unsettledMutations:0};
function makeFixture(name){
 const n=native(),runTag='reference-'+name,context={runTag,simulationEpoch:7,modeId:'normal',startPolicy:'new-run-only',rulesVersion:C.RULES,contentHash:pins['data.js'],spawnCounter:0};
 const G={mons:[],mid:0,boss:null,shots:[],hb:[],later:[],pools:[]};
 function add(k='cat',originRound=79,isBoss=false){const m=n.make(k,isBoss?43633817.248011425:1000.125,isBoss?30:40,isBoss?72:38);G.mid=m.id;context.spawnCounter=G.mid;
  if(isBoss){m.boss={n:'fixture boss',img:k,sk:'dash',sk2:'shield'};m.skT=4.25;m.fly=false;m.armor=.1;G.boss=m;}
  C.bindNewSpawnIdentity(m,context,{originRound,bossKind:isBoss?(originRound===100?'map':'regular'):null,mapId:isBoss?0:null});G.mons.push(m);return m;}
 return{n,G,context,add};
}
const cases=[];
function counts(G){return{normal:G.mons.filter(m=>!m.boss).length,bosses:G.mons.filter(m=>m.boss).length,livingWeight:G.mons.reduce((s,m)=>s+(m.boss?20:1),0)};}
function roundTrip(id,f){
 f.context.spawnCounter=f.G.mid;const before=copy(f.G.mons),packet=C.captureEntitySlice(f.G,f.context,boundary),wire=C.serializeEntitySlice(packet),parsed=C.parseEntitySlice(wire),out=C.restoreEntitySlice(parsed,f.context);
 assert.deepEqual(copy(out.mons),before);assert.equal(out.mid,f.G.mid);assert.deepEqual(counts(out),counts(f.G));
 assert.deepEqual(out.mons.map(m=>m.id),f.G.mons.map(m=>m.id));
 for(const m of out.mons){assert(Object.isFrozen(m.captureIdentity));assert.equal(Reflect.set(m.captureIdentity,'originRound',9999),false);assert.equal(Reflect.set(m,'captureIdentity',{}),false);}
 const twice=C.captureEntitySlice({...out,shots:[],hb:[],later:[],pools:[]},f.context,boundary);
 assert.deepEqual(twice.entities,packet.entities);
 assert.throws(()=>C.requireWholeRunCheckpoint(packet),e=>e.code==='ENTITY_SLICE_IS_NOT_A_RUN_CHECKPOINT');
 const row={id,before:counts(f.G),after:counts(out),arrayOrderPreserved:true,stableIdsAndOriginExactly:true,spawnCounterBefore:f.G.mid,spawnCounterAfter:out.mid,
  pointerBefore:f.G.boss&&f.G.boss.id||null,pointerAfter:out.boss&&out.boss.id||null,
  bossDetails:out.mons.filter(m=>m.boss).map(m=>({id:m.id,instanceId:m.captureIdentity.instanceId,originRound:m.captureIdentity.originRound,hp:m.hp,armor:m.armor,size:m.sz,skillTimer:m.skT})),
  entityJsonHash:sha(packet.entities),wireBytes:Buffer.byteLength(wire),fullRunStatus:out.fullRunStatus};cases.push(row);return{packet,out,row};
}
const f1=makeFixture('normal95');f1.n.counter(700);
for(let i=0;i<95;i++){const m=f1.add();m.p=-.125+i*4.25;if(i===0)m.hid=1.2;if(i===1){m.inv=.8;m.digging=true;}}
f1.G.mid=900;const r1=roundTrip('E01_normal95_hidden_and_invulnerable_are_alive',f1);assert.equal(r1.out.mons.length,95);assert.equal(r1.out.mons[0].p,-.125);assert.equal(r1.out.mons[0].hp,1000.125);
const oldHp=r1.packet.entities[0].state.hp;f1.G.mons[0].hp-=.5;assert.equal(r1.packet.entities[0].state.hp,oldHp);r1.row.detachedCaptureCopy=true;
const f2=makeFixture('twoBosses');f2.add('toucan',90,true);f2.add('sdragon',100,true);roundTrip('E02_two_living_bosses',f2);
const f3=makeFixture('pointerNull');f3.n.counter(1);f3.add('sdragon',100,true);f3.G.boss=null;const r3=roundTrip('E03_live_boss_pointer_null',f3);assert.equal(r3.out.boss.id,2);
const f4=makeFixture('singleBoss');const b4=f4.add('sdragon',100,true);b4.p=1395.875;const r4=roundTrip('E04_single_boss_armor_size_and_fractional_position',f4);assert.equal(r4.out.boss.armor,.1);assert.equal(r4.out.boss.sz,72);assert.equal(r4.out.boss.p,1395.875);
const f5=makeFixture('state');const a=f5.add('cat',99),b=f5.add('hop',99),z=f5.add('sdragon',100,true);
Object.assign(a,{p:100,burn:1.25,bdm:12.5,psn:.75,pdm:6,slow:1.2,sv:.3,ar:.5,mark:.8,crys:.4,fogged:true,lu:3,shield:23,shMax:30,rev:.5,dash:.6,_sig:0});
Object.assign(b,{p:100,ht:.05,hj:.02,child:1,frz:0});Object.assign(z,{p:400,skN:3,enr:1,splits:1,inv:.7,hid:.5,digging:true,shield:100,shMax:200});
f5.G.mons=[z,a,b];f5.G.mid=120;const r5=roundTrip('E05_state_identity_order_and_native_single_step',f5);
const n1=native(),n2=native();n1.set(f5.G.mons,f5.G.mid,7717);n2.set(r5.out.mons,r5.out.mid,7717);
assert.deepEqual(copy(n1.target()),copy(n2.target()));const targetsBefore=copy(n1.target());assert.equal(targetsBefore.closest,2);assert.equal(r5.out.mons[1].fogged,true);
n1.step(.1);n2.step(.1);assert.deepEqual(copy(n1.mons()),copy(n2.mons()));assert.equal(n1.rng(),n2.rng());
const next=n2.make('cat',100,40,38);assert.equal(next.id,121);Object.assign(r5.row,{nativeSingleStep:{seconds:.1,functions:['targetable','findTarget','monTick'],targetsBefore,entityStateEqualAfter:true,rngEqualAfter:true,rngSource:'External identical 7717 seed, not restored by entity codec.',nextNativeSpawnId:next.id,killAndBossSkillBranchesExecuted:false},foggedBeforeTickPreserved:true});
const rejects=[];
function reject(id,fn,code){assert.throws(fn,e=>e.code===code);rejects.push({id,expected:code,observed:code});}
reject('legacy_context_not_migrated',()=>C.captureEntitySlice(f4.G,{...f4.context,startPolicy:'legacy-v2'},boundary),'UNSUPPORTED_RUN_POLICY');
reject('wrong_simulation_epoch',()=>C.restoreEntitySlice(r4.packet,{...f4.context,simulationEpoch:8}),'RESTORE_CONTEXT_MISMATCH');
const dup=copy(r4.packet);dup.entities.push(copy(dup.entities[0]));reject('duplicate_entity_identity',()=>C.validateEntitySlice(dup),'DUPLICATE_ENTITY_ID');
const noOrigin=copy(f4.G);delete noOrigin.mons[0].captureIdentity;noOrigin.boss=null;reject('origin_not_inferred_from_current_round',()=>C.captureEntitySlice(noOrigin,f4.context,boundary),'MISSING_SPAWN_IDENTITY');
reject('partial_tick',()=>C.captureEntitySlice(f4.G,f4.context,{...boundary,stage:'inside-projectile-hit'}),'UNSUPPORTED_CAPTURE_BOUNDARY');
reject('unsettled_death_side_effects',()=>C.captureEntitySlice(f4.G,f4.context,{...boundary,unsettledDeaths:1}),'UNSETTLED_EVENTS');
const dead=makeFixture('dead');dead.add().hp=0;reject('dead_array_residue',()=>C.captureEntitySlice(dead.G,dead.context,boundary),'UNSETTLED_DEAD_ENTITY');
const recursive=makeFixture('recursive');recursive.add()._sig=1;reject('nested_hit_is_not_capture_boundary',()=>C.captureEntitySlice(recursive.G,recursive.context,boundary),'IN_RECURSIVE_HIT');
const unknown=makeFixture('unknown');unknown.add().futureCombatFlag=1;reject('unclassified_field_is_not_silently_dropped',()=>C.captureEntitySlice(unknown.G,unknown.context,boundary),'UNKNOWN_ENTITY_FIELD');
const dot=makeFixture('dot');dot.add().burn=1;reject('active_dot_requires_power',()=>C.captureEntitySlice(dot.G,dot.context,boundary),'MISSING_DOT_POWER');
const fake=copy(r4.packet);fake.complete=true;reject('false_complete_field',()=>C.validateEntitySlice(fake),'UNKNOWN_OR_MISSING_FIELD');
const pending=makeFixture('pending');const target=pending.add();pending.G.shots.push({t:target});pending.G.hb.push({t:target});pending.G.later.push({t:.2,fn:()=>{}});pending.G.pools.push({p:20,t:2,r:40});
const pendingSlice=C.captureEntitySlice(pending.G,pending.context,boundary);
for(const q of Object.values(pendingSlice.coverage.queues))assert.equal(q.status,'unserialized');
reject('pending_projectiles_closure_pools_cannot_be_complete',()=>C.requireWholeRunCheckpoint(pendingSlice),'ENTITY_SLICE_IS_NOT_A_RUN_CHECKPOINT');
reject('empty_queues_still_do_not_cover_rng_clock_skills',()=>C.requireWholeRunCheckpoint(r4.packet),'ENTITY_SLICE_IS_NOT_A_RUN_CHECKPOINT');
const badMap=copy(r4.packet);badMap.entities[0].identity.mapId=99;reject('map_id_outside_r4_normal_range',()=>C.validateEntitySlice(badMap),'INVALID_BOSS_MAP');
const wrongMap=copy(r4.packet);wrongMap.entities[0].identity.mapId=9;reject('origin100_cannot_claim_map9',()=>C.validateEntitySlice(wrongMap),'BOSS_MAP_ORIGIN_MISMATCH');
const wrongKind=copy(r4.packet);wrongKind.entities[0].identity.bossKind='regular';reject('origin100_cannot_be_regular_boss',()=>C.validateEntitySlice(wrongKind),'BOSS_KIND_ORIGIN_MISMATCH');
const wrongRound=copy(r4.packet);wrongRound.entities[0].identity.originRound=99;wrongRound.entities[0].identity.encounterId=wrongRound.context.runTag+'|normal|origin:99';reject('boss_origin_requires_normal_mode_spawn_round',()=>C.validateEntitySlice(wrongRound),'INVALID_BOSS_ORIGIN_ROUND');
const originRuleObservations=[90,100,110].map(r=>copy(f4.n.originRule(r)));assert.deepEqual(originRuleObservations,[{round:90,mapId:0,isBoss:true},{round:100,mapId:0,isBoss:true},{round:110,mapId:1,isBoss:true}]);
const output={scope:'새 판 전용 entity 서브스키마의 독자 참조. 다섯 동형 fixture와 구체적인 거부 경계. 실제 saveRun/loadRun·전체 앱·원자 저장·구판 변환을 실행하지 않음.',
 sourceHashes:pins,functionProvenance:provenance,originalSourceWritten:false,
 construction:'Original mkMon constructs entities under a fixed external DM=1 context. Spawn origins are declared at new-fixture construction, never reconstructed from a v2 save. Boss definitions are explicitly synthetic fixture data. Prior phase5 results are the evidence for native v2 failures.',
 cases,negativeBoundaries:rejects,originRuleObservations,pendingEvidence:pendingSlice.coverage,
 limits:['Entity records only. Whole-run checkpoint conversion always rejects.','No unit/hero/projectile/deferred-closure/reward/clock/RNG restore implementation.','One native monTick step has externally equal B/pools/RNG and no kill/bossSkill branch. It is not full combat continuation equivalence.','Boundary counters are supplied by a trusted host adapter; this module cannot prove real-game tick completion.','No real account data, storage writes, migration or source-file changes.'],
 allListedChecksPassed:true};
fs.writeFileSync(path.join(__dirname,'entity_capture_digest.json'),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({entityCases:cases.length,negativeBoundaries:rejects.length,allListedChecksPassed:true,fullRunStatus:'unsupported'}));
