'use strict';
// Self-authored adapter; reads pinned external R4 functions, never republishes their bodies.
// Four source saveRun/loadRun round trips, successful in-memory Storage only.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const sourceRoot=process.argv[2];if(!sourceRoot)throw Error('Usage: node probe_resume_population.cjs /path/to/R4/www');
const src=Object.fromEntries(['data.js','game.js','ui.js','save.js'].map(n=>[n,fs.readFileSync(path.join(sourceRoot,n),'utf8')]));
const sha=s=>crypto.createHash('sha256').update(typeof s==='string'?s:JSON.stringify(s)).digest('hex');
const pins={'data.js':'d94dad7c6c910cc29f2f7454fcd343a89893bbeced4c46cf2a4493d811fa9d9a','game.js':'0368191ae4f9daeff67fc91afd7ffc83339f6ae8a1fc601fee9c0f4e65a7a693','ui.js':'54ced93cdb62f6d62f82f84b0bf40e8ce4806f7141d017b268ff590395a5443f','save.js':'2e4e4d1042ce3238f5c57660cbf1a8ba5dd40e1cc0e0c9dc3cfce8d6483b2ba7'};
for(const[n,h]of Object.entries(pins))assert.equal(sha(src[n]),h,n);
const provenance=[];
function fn(name,file='game.js'){
 const s=src[file],m=new RegExp('^function '+name+'\\s*\\(','m').exec(s);assert(m,name);
 for(let j=s.indexOf('}',m.index);j>=0;j=s.indexOf('}',j+1)){
  const body=s.slice(m.index,j+1);try{new vm.Script('('+body+'\n)')}catch(e){if(e instanceof SyntaxError)continue;throw e;}
  provenance.push({source:file,function:name,sha256:sha(body)});return body;
 }throw Error('Unclosed function '+name);
}
function span(a,b,file='game.js'){const s=src[file],i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert(i>=0&&j>i,a);const code=s.slice(i,j);provenance.push({source:file,start:a,end:b,sha256:sha(code)});return code;}
function line(prefix,file='game.js'){const a=src[file].split('\n').filter(s=>s.startsWith(prefix));assert.equal(a.length,1,prefix);provenance.push({source:file,declaration:prefix,sha256:sha(a[0])});return a[0];}
const actual=[span('const store={','const today='),span('const PATH=','/* ---------- 상태'),
 ...['const mapOf=','const isBoss=','const DM=','const ulv=','const lvMul=','const LIFE='].map(p=>line(p)),
 ...['GR','seedGR'].map(n=>fn(n,'ui.js')),
 ...['defMeta','newRun','rnd5','hpBase','cbHave','cbAvgLv','cbRate','colCombos','ownLvBonus','colBonus','calcBuffs','runTag','rcvPrune','rcvOnce','settleRec','grantEnt',
 'mkMon','pickType','spawnOne','startRound','kill','saveMeta','finDone','saveFruits','saveRun','loadRun','hashStr'].map(n=>fn(n))].join('\n');
const noop=()=>{},copy=o=>JSON.parse(JSON.stringify(o));
class MemoryStorage{
 constructor(seed){this.values=new Map(seed||[]);this.ops=[];}
 getItem(k){this.ops.push({op:'get'});return this.values.has(k)?this.values.get(k):null;}
 setItem(k,v){this.ops.push({op:'set'});this.values.set(k,String(v));}
 removeItem(k){this.ops.push({op:'remove'});this.values.delete(k);}
}
const adapter=String.raw`
let M,G=null,state='play',T=0,_gs=0,FINM=null,PID=null,aiming=false,drag=null,barDown=null;
const KM=()=> 'fixture_meta',KR=()=> 'fixture_run';
const probeLabels=new WeakMap();
function label(m,s){probeLabels.set(m,s);return m;}
function view(){const live=G.mons.filter(m=>m.hp>0);return{round:G.r,startRound:G.startR,phase:G.phase,spawnLeft:G.spawnLeft,spawnT:G.spawnT,wt:G.wt,ct:G.ct||0,
  normal:live.filter(m=>!m.boss).length,bosses:live.filter(m=>m.boss).length,livingWeight:live.reduce((s,m)=>s+(m.boss?20:1),0),
  pointer:G.boss&&G.boss.hp>0?(probeLabels.get(G.boss)||'restoredBoss'):null,nextMonsterCounter:G.mid,rng:_gs>>>0,runTag:G.st.runTag,
  coins:G.coins,kills:G.kills,paid:G.paid||0,paidCl:G.paidCl||0,st:JSON.parse(JSON.stringify(G.st)),
  monsters:live.map(m=>({label:probeLabels.get(m)||null,id:m.id,type:m.k,boss:!!m.boss,p:m.p,hp:m.hp,mh:m.mh,speed:m.spd,size:m.sz,armor:m.armor,skillTimer:m.skT??null,
   hasOriginRound:Object.hasOwn(m,'originRound')||Object.hasOwn(m,'spawnRound'),hasStableInstanceId:Object.hasOwn(m,'bossInstanceId')||Object.hasOwn(m,'entityInstanceId')}))};}
globalThis.API={init(){M=defMeta();M.best=100;M.pearl=321;M.gem=17;M.lv.u02=3;M.ent={fixtureOwned:{why:'preexisting-owned-state'}};seedGR(20261207);newRun(1);G.st.runTag='resume-fixture';G.mode='free';G.phase='wave';G.ct=42.5;},
 prepare(which){this.init();
  if(which==='normal95'){G.r=79;G.wt=8;G.spawnLeft=0;G.mid=700;
   for(let i=0;i<95;i++){const m=label(mkMon('cat',1000,40,38),'normal-'+i);m.p=100+i*4;G.mons.push(m);}
  }else if(which==='singleBoss'){G.r=99;startRound();label(G.boss,'map100');
  }else{G.r=89;startRound();const old=label(G.boss,'normal90');while(G.r<100)startRound();label(G.boss,'map100');
   if(which==='orphanBoss'){old.hp=0;kill(old);}
  }
  return view();
 },
 persist(){const metaOK=saveMeta(),runOK=saveRun(),payload=store.get(KR()),meta=store.get(KM());return{metaOK,runOK,validRun:!!validRun(payload),payload,meta,afterSave:view()};},
 restore(){M=loadMetaSafe(KM());if(!M)throw Error('Missing persisted meta');const packet=store.get(KR());if(!validRun(packet))throw Error('Invalid persisted run');loadRun(packet);return{state:view(),meta:JSON.parse(JSON.stringify(M)),packet};},
 view,meta(){return JSON.parse(JSON.stringify(M));}};
`;
function context(storage){
 const clock=1700000000000,elements=new Map();
 function element(){return{firstChild:{textContent:''},isConnected:true,children:[],className:'',appendChild(x){this.children.push(x);if(x.id)elements.set(x.id,x)},remove(){},set innerHTML(v){},get innerHTML(){return ''}}}
 const c=vm.createContext({localStorage:storage,Date:class extends Date{constructor(...a){super(...(a.length?a:[clock]));}static now(){return clock;}},
  document:{getElementById:id=>elements.get(id)||null,createElement:element,body:element()},setInterval:noop,setTimeout:noop,addEventListener:noop,location:{reload:noop},
  TextEncoder,TextDecoder,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),
  VR:()=>.25,IM:{},SFX:new Proxy({},{get:()=>noop}),skinOwnN:()=>0,gearBonus:()=>({}),decoV:()=>0,themeV:()=>0,eqv:()=>0,hval:()=>0,
  banner:noop,toast:noop,fx:noop,txt:noop,ring:noop,sparks:noop,monVfx:noop,coinFly:noop,eqKillDrop:noop,forgeBoss:noop,
  gfxLv:()=>0,fmt:String,bgm:noop,vib:noop,milestone:noop,later:noop,jarRoundEnd:noop,qadd:noop,notify:noop,
  putUnit:noop,emptyCell:()=>0,pickDeck:()=>null});
 c.window=c;c.SAVE_NS='fixture';
 vm.runInContext(src['data.js']+'\n'+src['save.js']+'\n'+actual+'\n'+adapter,c,{timeout:2000});return c;
}
const cases=[];
for(const id of ['normal95','twoBosses','orphanBoss','singleBoss']){
 const storage=new MemoryStorage(),a=context(storage),before=copy(a.API.prepare(id));
 assert.ok(before.livingWeight<100,'Source snapshot must be below failure threshold');
 const persisted=copy(a.API.persist()),packetHash=sha(persisted.payload),metaHash=sha(persisted.meta);
 assert.equal(persisted.metaOK,true);assert.equal(persisted.runOK,true);assert.equal(persisted.validRun,true);
 const b=context(new MemoryStorage(storage.values)),loaded=copy(b.API.restore()),after=loaded.state;
 assert.equal(sha(loaded.meta),metaHash,'Meta and receipts must be unchanged by fresh-context load');
 assert.equal(sha(loaded.packet),packetHash,'Load must not rewrite the saved packet');
 assert.equal(after.rng,persisted.payload.gs,'Restore saved GR after mkMon reconstruction');
 const bossData=persisted.payload.boss;
 const outcome={id,sourceStateConstruction:id==='normal95'?'Externally supplied below-threshold ordinary-combat snapshot, using native mkMon; historical counter700 and95 living cat states are declared inputs, not a played wave.':
   id==='singleBoss'?'Actual startRound creates100R map boss; round/time setup is external and no combat was played.':
   'Actual startRound transitions90..100 without combat/time simulation, retaining both native bosses; orphan case externally makes only old90R boss lethal then calls native kill as E09.',
  before,serialized:{version:persisted.payload.v,normalCount:persisted.payload.mons.length,bossTuplePresent:!!bossData,rootFields:Object.keys(persisted.payload).sort(),
   normalTupleWidth:persisted.payload.mons[0]?.length||null,bossTupleWidth:bossData?.length||null,bossDefinitionFields:bossData?Object.keys(bossData[3]).sort():[],
   runPayloadHash:packetHash,metaPayloadHash:metaHash,storesMetaReceiptsInsideRun:Object.hasOwn(persisted.payload,'rcv')||Object.hasOwn(persisted.payload,'settle'),
   packetBytes:Buffer.byteLength(JSON.stringify(persisted.payload)),normalRows:persisted.payload.mons,bossPosition:bossData?.[0]??null,
   bossHp:bossData?.[1]??null,bossMaxHp:bossData?.[2]??null,bossDefinitionHash:bossData?sha(bossData[3]):null},
  after,delta:{normal:after.normal-before.normal,bosses:after.bosses-before.bosses,livingWeight:after.livingWeight-before.livingWeight},
  preserved:{metaExactly:true,runPacketUnchanged:true,savedGRExactly:true,runTag:before.runTag===after.runTag,st:sha(before.st)===sha(after.st),coins:before.coins===after.coins},
  metaScope:{receiptCount:(persisted.meta.rcv?.[before.runTag]||[]).length,receiptKeys:persisted.meta.rcv?.[before.runTag]||[],
   settlementForRun:persisted.meta.settle?.[before.runTag]||null,essence:persisted.meta.kess||0,normalTickets:persisted.meta.tk.n,advancedTickets:persisted.meta.tk.g,
   gems:persisted.meta.gem,x2:!!persisted.meta.ent?.x2,previousOwnedEntitlementPreserved:!!loaded.meta.ent?.fixtureOwned},
  status:'observed'};
 cases.push(outcome);
}
const [normal,multi,orphan,control]=cases;
assert.deepEqual([normal.before.normal,normal.serialized.normalCount,normal.after.normal],[95,90,90]);
assert.deepEqual([multi.before.bosses,multi.after.bosses,multi.before.livingWeight,multi.after.livingWeight],[2,1,40,20]);
assert.equal(orphan.before.pointer,null);assert.deepEqual([orphan.before.bosses,orphan.after.bosses],[1,0]);
assert.deepEqual([control.before.bosses,control.after.bosses],[1,1]);
assert.equal(orphan.metaScope.essence,4);assert.ok(orphan.metaScope.receiptKeys.includes('b:100'));assert.ok(orphan.metaScope.x2);
const output={scope:'Four pinned R4 native saveRun/loadRun round trips in fresh VM contexts, using actual store/save.js and successful in-memory Storage. No original source edit, browser, real user save or progression playthrough.',
 sourceHashes:pins,functionProvenance:provenance,scenarioCount:cases.length,
 adapters:{storage:'Self-authored synchronous MemoryStorage. Actual store.set/get, saveMeta/writeMetaSafe and loadMetaSafe executed. No I/O failures, browser persistence, quota, process crash or cross-tab concurrency.',
  initialization:'Actual defMeta/newRun plus declared fixture account and run state; full app login/startup migration not executed.',
  environment:'Fixed clock and visual RNG; DOM/audio/reward VFX/equipment-drop/forge/mission/jar side effects are no-op. Combat stats profile helpers return zero/empty values. Actual boss transitions/kill/receipt/entitlement metadata paths execute.',
  restore:'Fresh VM re-reads actual saved meta with loadMetaSafe then actual run packet with store.get and calls unmodified loadRun. No custom monster reconstruction or ID/origin recovery.'},
 cases,conclusion:'Population loss reproduced; do not infer missing monsters, boss origin or stable entity identity from current round or receipt labels. Single-boss count control is not complete combat-state parity.'};
fs.writeFileSync(path.join(__dirname,'resume_population_results.json'),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({cases:cases.map(c=>({id:c.id,before:[c.before.normal,c.before.bosses,c.before.livingWeight],saved:[c.serialized.normalCount,c.serialized.bossTuplePresent],after:[c.after.normal,c.after.bosses,c.after.livingWeight],beforeBoss:c.before.monsters.filter(m=>m.boss),afterBoss:c.after.monsters.filter(m=>m.boss),metaScope:c.metaScope})),sourceHashes:pins}));
