// node play/tests/campaign.cjs — exercise the deployed ledger in isolation.
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/../world.js','utf8');
const load=new Function('globalThis','localStorage','document','STAGE_NAMES','M','piece','resultTitle','dialog','selectMode',source+';return worldJourney');
const key='nyam.recipe.solo.progress.v1',stars='nyamnyam.play.stars.v1';
function fixture(cleared){
 const worn=Math.floor(cleared/10);
 const records=new Map([[key,JSON.stringify({cleared,worn})],[stars,'{"1-1":3,"2-3":2}'],
  ['nyamnyam.play.story.v2',JSON.stringify(Array.from({length:10},(_,i)=>'complete:'+(i+1)))]]);
 let result;
 const open=()=>load({}, {getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)},
  {getElementById:()=>({})},Array(11).fill('region'),Array(20).fill(['food']),()=>'',()=>'',(_,body)=>result=body,()=>{});
 return {open,records,read:()=>JSON.parse(records.get(key)),body:()=>result};
}
const win=(api,w,l,difficulty=0,floor=0)=>api.result({stageNo:w,levelNo:l,difficulty,floor,status:'won'},'');
for(let n=0;n<=100;n++){
 const f=fixture(n),api=f.open(),legacy=Math.floor(n/10);
 assert.equal(api.clearedCount(),n);
 assert.equal(api.world(),Math.min(10,legacy+1));
 assert.equal(api.level(),n===100?11:n%10+1);
 assert.deepEqual(f.read(),{cleared:n,worn:legacy});
 win(api,api.world(),api.level());
 const d=f.read();
 assert.equal(d.worn,legacy);
 assert.equal(d.legacy,legacy);
 assert.deepEqual(d.tracks[0],Array.from({length:10},(_,i)=>Math.max(0,Math.min(10,n-i*10))+Number(i===Math.min(9,legacy))));
 assert.equal(f.open().clearedCount(),n+1);
 assert.equal(f.records.get(stars),'{"1-1":3,"2-3":2}');
}
const f=fixture(100),api=f.open();
win(api,1,1,1);win(api,1,1,0,1);
assert.equal(f.read().cleared,100);
for(let w=1;w<=10;w++){
 for(let l=11;l<=30;l++)win(api,w,l);
 assert.doesNotMatch(f.body(),/〉 획득/);
 for(const d of [1,2])for(let l=1;l<=30;l++)win(api,w,l,d);
}
assert.ok(f.read().tracks.flat().every(n=>n===30));
for(const floor of [1,1,3,2,1])win(api,10,floor,0,floor);
assert.equal(f.read().best,2);
assert.equal(f.open().clearedCount(),300);
const fresh=fixture(0),a=fresh.open();
for(let l=1;l<=30;l++)win(a,1,l);
assert.match(fresh.body(),/〉 획득/);
assert.equal(fresh.read().worn,1);
win(a,1,30);
assert.doesNotMatch(fresh.body(),/〉 획득/);
console.log('PASS 101 legacy prefixes, 900 clears, titles, stars, replay protection and tower high water mark');
