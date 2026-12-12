const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const source=readFileSync(require('node:path').join(__dirname,'../play/save-recovery.js'),'utf8');
const ledger=new Function(source+';return recoverableLedger')();
const key='test',pending=key+'.pending.v1';
const validate=text=>{if(!Number.isInteger(JSON.parse(text)))throw Error('unknown schema')};
function setup(){
 const records=new Map([[key,'10']]);
 const storage={
  fault:'silent',
  getItem:k=>records.get(k)??null,
  setItem(k,v){
   if(this.fault==='quota')throw Error('full');
   if(k===key&&this.fault==='silent')return;
   records.set(k,v);
   if(k===key&&this.fault==='after')throw Error('post-write');
  },
  removeItem:k=>records.delete(k)
 };
 return {records,storage,open:()=>ledger(storage,key,validate)};
}
test('sequential failures retain the newest snapshot against the unchanged base',()=>{
 const {records,storage,open}=setup();
 const a=open();
 for(let i=10;i<15;i++){
  assert.equal(a.getItem(key),String(i));
  a.setItem(key,String(i+1));
 }
 assert.equal(records.get(key),'10');
 const b=open();
 assert.equal(b.getItem(key),'15');
 assert.ok(b.pending);
 storage.fault='after';
 b.setItem(key,'15');
 assert.equal(b.getItem(key),'15');
 assert.ok(!b.pending&&!records.has(pending));
});
test('two writers, foreign data and failed verification cannot clobber a newer revision',()=>{
 const {open,records}=setup(),a=open(),b=open();
 a.getItem(key);b.getItem(key);
 a.setItem(key,'11');
 assert.throws(()=>b.setItem(key,'12'),/Concurrent/);
 assert.equal(b.getItem(key),'11');
 records.set(key,'foreign');
 assert.throws(()=>b.setItem(key,'13'),/Concurrent/);
 assert.equal(open().getItem(key),'foreign');
});
test('invalid or newer backup keeps the primary readable and remains byte-identical',()=>{
 for(const raw of ['damaged','{"version":2}',JSON.stringify({version:1,key,base:'10',next:'false'})]){
  const {records,open}=setup();
  records.set(pending,raw);
  const a=open();assert.equal(a.getItem(key),'10');
  assert.ok(!a.pending);assert.throws(()=>a.setItem(key,'11'));
  assert.equal(records.get(pending),raw);
  assert.equal(records.get(key),'10');
 }
});
test('quota failure on both writes never marks a snapshot as recoverable',()=>{
 const {storage,open}=setup(),a=open();
 storage.fault='quota';a.getItem(key);
 assert.throws(()=>a.setItem(key,'11'));
 assert.equal(a.getItem(key),'10');assert.ok(!a.pending);
});

const closing=key+'.closing.v1';
function captureExit(storage,next='11'){
 let hide;
 const env={addEventListener(event,fn){assert.equal(event,'pagehide');hide=fn}};
 const store=new Function('globalThis',source+';return recoverableLedger')(env)(storage,key,validate);
 store.getItem(key);
 store.onClose(()=>next);
 return persisted=>hide({persisted});
}

test('exit candidate is separate and is committed only by a later locked writer',()=>{
 const {storage,records,open}=setup(),hide=captureExit(storage);
 hide(true);
 assert.ok(!records.has(closing));
 hide(false);
 assert.equal(records.get(key),'10');
 assert.ok(!records.has(pending));
 const recovered=open();
 assert.equal(recovered.getItem(key),'11');
 assert.ok(recovered.pending);
 storage.fault=null;
 recovered.setItem(key,'11');
 assert.ok(!records.has(closing));
 assert.equal(open().getItem(key),'11');
});
test('close respects concurrent saves, interrupted saves and invalid input',()=>{
 for(const [other,value] of [[key,'12'],[pending,'foreign'],[closing,'foreign']]){
  const {storage,records}=setup(),hide=captureExit(storage);
  records.set(other,value);
  const before=[...records];
  hide(false);assert.deepEqual([...records],before);
 }
 const {storage,records}=setup();
 captureExit(storage,'unsafe')(false);
 assert.ok(!records.has(closing));
 storage.fault='quota';captureExit(storage)(false);
 assert.ok(!records.has(closing));
});
test('newer primary wins and the exit candidate cannot override a verified backup',()=>{
 const {storage,records,open}=setup();
 captureExit(storage)(false);
 records.set(key,'12');
 assert.equal(open().getItem(key),'12');
 records.set(pending,JSON.stringify({version:1,key,base:'12',next:'13'}));
 assert.equal(open().getItem(key),'13');
});

function tabLedger(storage,sessionStorage,type='reload',wasDiscarded=false){
 const env={sessionStorage,document:{wasDiscarded},performance:{getEntriesByType:()=>[{type}]}};
 return new Function('globalThis',source+';return recoverableLedger')(env)(storage,key,validate);
}
test('background drafts apply only to a reload or discarded tab with a matching base',()=>{
 const {storage,records}=setup();
 const next=JSON.stringify({version:1,key,base:'10',next:'11'});
 const tab={getItem:()=>next};
 assert.equal(tabLedger(storage,tab,'navigate').getItem(key),'10');
 assert.equal(tabLedger(storage,tab,'navigate',true).getItem(key),'11');
 const a=tabLedger(storage,tab);
 assert.equal(a.getItem(key),'11');
 assert.equal(a.pending,true);
 records.set(key,'12');
 assert.throws(()=>a.setItem(key,'11'),/Concurrent/);
 assert.equal(a.getItem(key),'12');
 assert.equal(a.pending,false);
});

test('broken or disabled session storage cannot block the primary ledger',()=>{
 for(const tab of [{getItem:()=>'{bad'},{getItem:()=>{throw Error('not allowed')}},
                   {getItem:()=>JSON.stringify({version:1,key,base:'10',next:'false'})}]){
  const {storage,records}=setup();
  storage.fault=null;
  const a=tabLedger(storage,tab);
  assert.equal(a.getItem(key),'10');
  a.setItem(key,'12');
  assert.equal(records.get(key),'12');
 }
});

test('a shared recovery record takes precedence over a tab-local draft',()=>{
 for(const other of [closing,pending]){
  const {storage,records}=setup();
  const value=next=>JSON.stringify({version:1,key,base:'10',next});
  records.set(other,value('12'));
  assert.equal(tabLedger(storage,{getItem:()=>value('11')}).getItem(key),'12');
 }
});
