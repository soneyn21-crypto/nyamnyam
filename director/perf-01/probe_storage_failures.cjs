#!/usr/bin/env node
'use strict';
// Read-only actual-source observations with an in-memory Storage fault adapter.
// No browser profile, player's save, game source or real storage is modified.
// Usage: node probe_storage_failures.cjs SOURCE_WWW OUTPUT_JSON
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const crypto=require('node:crypto'),assert=require('node:assert/strict');
const [root,output]=process.argv.slice(2);
if(!root||!output)throw Error('Pass SOURCE_WWW and OUTPUT_JSON.');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const source=Object.fromEntries(['save.js','game.js'].map(n=>[n,fs.readFileSync(path.join(root,n),'utf8')]));
const hashes=Object.fromEntries(Object.entries(source).map(([n,s])=>[n,hash(s)]));
assert.equal(hashes['save.js'],'2e4e4d1042ce3238f5c57660cbf1a8ba5dd40e1cc0e0c9dc3cfce8d6483b2ba7');
const knownGames={
 '0368191ae4f9daeff67fc91afd7ffc83339f6ae8a1fc601fee9c0f4e65a7a693':'R4 isolated review package',
 'd400449a1583257a2bce90feba671c21bb282636e970e9731d27eaeb2a71f6d4':'Public main/play fixed snapshot; not private c14'
};
assert.ok(knownGames[hashes['game.js']],'Review the adapter before using an unrecognized source.');
function section(s,a,b){assert.equal(s.split(a).length,2);const i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert(j>i);return s.slice(i,j);}
function oneLine(s,p){const a=s.split('\n').filter(l=>l.startsWith(p));assert.equal(a.length,1);return a[0];}
const actualStore=section(source['game.js'],'const store={','const today=');
const actualSaveMeta=oneLine(source['game.js'],'function saveMeta()');
const copy=v=>JSON.parse(JSON.stringify(v));
const KEY='fdprobe2_meta_fixture',RUN='fdprobe2_run_fixture';
function meta(gem=5){return{sv:1,pearl:100,gem,shell:0,best:1,maps:0,runs:0,un:['u02'],lv:{},deck:[],tk:{n:0,g:0},look:{v:2,outfit:'job',slots:{}},receipts:[]};}
function run(tag='old-run',r=10){return{v:2,r,startR:1,cells:Array(20).fill(null),fruits:[],st:{runTag:tag},paid:0};}
class Storage {
 constructor(){this.values=new Map();this.log=[];this.fault=null;this.afterGet=null;}
 getItem(key){const value=this.values.has(key)?this.values.get(key):null;this.log.push({op:'get',key});if(this.fault?.('get',key,value))throw Error('injected-storage-read');const fn=this.afterGet;if(fn)fn(key,value);return value;}
 setItem(key,value){value=String(value);this.log.push({op:'set',key});if(this.fault?.('set',key,value))throw Error('injected-storage-write');this.values.set(key,value);}
 removeItem(key){this.log.push({op:'remove',key});this.values.delete(key);}
}
function context(storage=new Storage(),now=100000){
 const clock={now},elements=new Map(),timers=[];
 function element(tag){return{tag,id:'',isConnected:true,firstChild:{textContent:''},children:[],className:'',textContent:'',appendChild(x){this.children.push(x);if(x.id)elements.set(x.id,x);},remove(){this.isConnected=false;if(this.id)elements.delete(this.id);},set innerHTML(v){this.firstChild={textContent:''};},get innerHTML(){return '';}};}
 const body=element('body'),listeners={};
 const ctx=vm.createContext({
  localStorage:storage,Date:class extends Date{constructor(...a){super(...(a.length?a:[clock.now]));}static now(){return clock.now;}},
  document:{getElementById:id=>elements.get(id)||null,createElement:element,body},
  setTimeout(fn,ms){timers.push({kind:'timeout',fn,ms});return timers.length;},
  setInterval(fn,ms){timers.push({kind:'interval',fn,ms});return timers.length;},
  addEventListener(name,fn){(listeners[name]||=[]).push(fn);},
  location:{reload(){}},TextEncoder,TextDecoder,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),
  console:{log(){},error(){}}
 });
 ctx.window=ctx;ctx.SAVE_NS='probe';
 vm.runInContext(source['save.js'],ctx,{timeout:2000,filename:'actual-save.js'});
 vm.runInContext('let M;const KM=()=>'+JSON.stringify(KEY)+',KR=()=>'+JSON.stringify(RUN)+';\n'+actualStore+'\n'+actualSaveMeta+'\nglobalThis.api={get M(){return M},set M(v){M=v},SAVE,saveMeta,loadMetaSafe,writeMetaSafe,applyImport,checkImport,tabLock,readPrimary,_fnv};',ctx,{timeout:2000,filename:'actual-store-adapter.js'});
 return{api:ctx.api,storage,clock,timers,elements,listeners};
}
function seed(){const x=context();x.api.M=meta();assert.equal(x.api.saveMeta(),true);x.storage.setItem(RUN,JSON.stringify(run()));x.clock.now+=1000;x.storage.log=[];return x;}
function persisted(s,key=KEY){return JSON.parse(s.values.get(key));}
function reloaded(storage){storage.fault=null;storage.afterGet=null;const x=context(storage,200000);return copy(x.api.loadMetaSafe(KEY));}
const tests=[];
function check(id,title,fn){try{tests.push({id,title,status:'observed_as_expected',evidence:fn()});}catch(e){tests.push({id,title,status:'unexpected',error:e.stack});}}

check('S01','Successful primary/hash/backup write control',()=>{
 const x=seed();x.api.M.gem=15;const result=x.api.saveMeta();assert.equal(result,true);assert.equal(reloaded(x.storage).gem,15);
 return{returned:result,reloadedGem:15};
});
check('S02','Primary write failure leaves the old persistent state',()=>{
 const x=seed(),before=x.storage.values.get(KEY);x.api.M.gem=15;x.storage.fault=(op,k)=>op==='set'&&k===KEY;
 const result=x.api.saveMeta();assert.equal(result,false);assert.equal(x.storage.values.get(KEY),before);
 return{returned:result,memoryGem:x.api.M.gem,persistentGem:persisted(x.storage).gem,failedPrimaryAttempts:x.storage.log.filter(e=>e.op==='set'&&e.key===KEY).length};
});
check('S03','Checksum write failure returns false after the primary state changed',()=>{
 const x=seed();x.api.M.gem=15;x.storage.fault=(op,k)=>op==='set'&&k===KEY+'__h';
 const result=x.api.saveMeta();assert.equal(result,false);assert.equal(persisted(x.storage).gem,15);const after=reloaded(x.storage);assert.equal(after.gem,15);
 return{returned:result,persistentGem:15,reloadedGem:after.gem,meaning:'A false return does not prove that no change was persisted.'};
});
check('S04','One transient checksum failure is recovered by the existing immediate retry',()=>{
 const x=seed();let failures=0;x.api.M.gem=15;x.storage.fault=(op,k)=>op==='set'&&k===KEY+'__h'&&failures++===0;
 const result=x.api.saveMeta();assert.equal(result,true);assert.equal(reloaded(x.storage).gem,15);
 return{returned:result,reloadedGem:15,checksumAttempts:failures};
});
check('S05','Read-back failure makes the result unconfirmed even though primary/hash changed',()=>{
 const x=seed();x.api.M.gem=15;x.storage.fault=(op,k)=>op==='get'&&k===KEY;
 const result=x.api.saveMeta();assert.equal(result,false);assert.equal(persisted(x.storage).gem,15);
 const primary=persisted(x.storage),h=persisted(x.storage,KEY+'__h');assert.equal(x.api._fnv(JSON.stringify(primary)),h.h);
 return{returned:result,storedPairMatches:true,reloadedGem:reloaded(x.storage).gem};
});
check('S06','Backup write failure does not undo the successfully verified primary commit',()=>{
 const x=seed();x.api.M.gem=15;x.storage.fault=(op,k)=>op==='set'&&k.includes('__bk');
 const result=x.api.saveMeta();assert.equal(result,true);assert.equal(persisted(x.storage).gem,15);
 const bk=JSON.parse(x.storage.values.get(KEY+'__bk1'));assert.equal(JSON.parse(bk.d).gem,5);
 return{returned:result,persistentGem:15,olderBackupGem:5,meaning:'Backup health and primary commit outcome are separate.'};
});
check('S07','Future root schema is accepted by local load and downgraded on write',()=>{
 const x=seed(),future=meta(15);future.sv=99;future.opaqueFuturePayload={keep:true};future.sts=150000;
 const raw=JSON.stringify(future);x.storage.values.set(KEY,raw);x.storage.values.set(KEY+'__h',JSON.stringify({h:x.api._fnv(raw),ts:future.sts,sv:99}));
 const y=context(x.storage,200000);y.api.M=y.api.loadMetaSafe(KEY);assert.equal(y.api.M.sv,99);const result=y.api.saveMeta();assert.equal(result,true);assert.equal(persisted(x.storage).sv,1);
 return{loadedSchema:99,savedSchema:persisted(x.storage).sv,opaqueFieldPreserved:persisted(x.storage).opaqueFuturePayload.keep,meaning:'The observation is version downgrade, not deletion of all future fields.'};
});
check('S08','Explicit import validation rejects a future root schema control',()=>{
 const x=seed();const result=copy(x.api.checkImport({sv:99,m:meta(),run:run()}));assert.ok(result.err);assert.equal(persisted(x.storage).gem,5);
 return{rejected:true,persistentGem:5};
});
check('S09','Import run write failure leaves imported meta alongside the previous run',()=>{
 const x=seed(),imported={sv:1,m:meta(25),run:run('imported-run',20)};assert.ok(x.api.checkImport(copy(imported)).ok);
 x.storage.fault=(op,k)=>op==='set'&&k===RUN;
 const result=x.api.applyImport(KEY,RUN,imported);assert.ok(result);assert.equal(persisted(x.storage).gem,25);assert.equal(persisted(x.storage,RUN).st.runTag,'old-run');
 const pre=JSON.parse(x.storage.values.get(KEY+'__pre'));assert.equal(JSON.parse(pre.d).gem,5);
 return{errorReturned:true,persistentGem:25,persistentRunTag:'old-run',originalPreBackupGem:5,meaning:'Import failure is not all-or-nothing across the two storage keys; the pre-import backup exists.'};
});
check('S10','Import checksum write failure also changes primary meta before returning an error',()=>{
 const x=seed(),imported={sv:1,m:meta(25),run:run('imported-run',20)};x.storage.fault=(op,k)=>op==='set'&&k===KEY+'__h';
 const result=x.api.applyImport(KEY,RUN,imported);assert.ok(result);assert.equal(persisted(x.storage).gem,25);assert.equal(persisted(x.storage,RUN).st.runTag,'old-run');
 return{errorReturned:true,persistentGem:25,persistentRunTag:'old-run'};
});
check('S11','Existing timestamp check blocks a sequential stale writer control',()=>{
 const a=seed(),b=context(a.storage,110000);b.api.M=b.api.loadMetaSafe(KEY);b.api.M.gem=25;assert.equal(b.api.saveMeta(),true);
 a.clock.now=110001;a.api.M.gem=15;const result=a.api.saveMeta();assert.equal(result,false);assert.equal(a.api.SAVE.ro,true);assert.equal(persisted(a.storage).gem,25);
 return{staleWriterReturned:result,staleWriterReadOnly:a.api.SAVE.ro,persistentGem:25};
});
check('S12','Expired lease plus a write between timestamp check and primary write can lose an update',()=>{
 const a=seed();a.api.tabLock('fixture');
 // Background/suspended writer A has not processed its storage event/heartbeat.
 // B takes the actual six-second lease after it expires. Events stay queued in
 // this adversarial scheduler; this is not a multi-process browser measurement.
 const b=context(a.storage,110000);b.api.M=b.api.loadMetaSafe(KEY);b.api.tabLock('fixture');
 assert.equal(a.api.SAVE.ro,false);assert.equal(b.api.SAVE.ro,false);
 a.clock.now=110001;a.api.M.gem=15;b.api.M.gem=25;
 let otherResult=null,interleaved=false;
 a.storage.afterGet=(key)=>{if(key===KEY+'__h'&&!interleaved){interleaved=true;a.storage.afterGet=null;otherResult=b.api.saveMeta();}};
 const result=a.api.saveMeta();assert.equal(otherResult,true);assert.equal(result,true);assert.equal(persisted(a.storage).gem,15);
 return{interleaved,otherWriterReturned:otherResult,staleWriterReturned:result,baselineGem:5,otherWriterGem:25,lastWriterGem:15,persistentGem:15,conditionalContractValueIfIndependentAddsPreserved:35,contractValueScope:'35 assumes preserving independent +10 and +20 commands from initial 5. Actual reward commands were not executed; the test assigns candidate snapshots 15 and 25.',schedule:'A reads old checksum; B commits; A writes stale candidate. Actual tabLock lease expiry is included; storage-event delivery is intentionally deferred.'};
});

const result={schemaVersion:1,basis:knownGames[hashes['game.js']],sourceHashes:hashes,
 extractedAdapterHashes:{store:hash(actualStore),saveMeta:hash(actualSaveMeta)},probeSha256:hash(fs.readFileSync(__filename)),
 method:'Actual save.js and game store/saveMeta executed unchanged in a fresh VM. In-memory Storage controls individual failing operations. Timer/DOM/event delivery is explicit and synthetic.',
 limitations:['No real browser storage, physical device, OS termination or private c14 integration test.','No probability or prevalence of failures is measured.','The concurrent case is an injected synthetic interleaving of actual storage functions, not a live browser race reproduction.','Success observations include expected existing protection; reproduced defects are not game PASS.'],
 summary:{scenarios:tests.length,unexpected:tests.filter(t=>t.status!=='observed_as_expected').length},tests};
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({basis:result.basis,...result.summary,scenarios:tests.map(t=>({id:t.id,status:t.status}))}));
if(result.summary.unexpected)process.exitCode=1;
