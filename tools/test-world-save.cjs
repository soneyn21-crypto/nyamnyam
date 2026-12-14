// Run with node tools/test-world-save.cjs. Tests the deployed script in memory.
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const test=require('node:test');
const source=readFileSync(require('node:path').join(__dirname,'../play/world.js'),'utf8');
const load=new Function('globalThis','localStorage','document','STAGE_NAMES','M','piece','resultTitle','dialog','selectMode','player',source+';return worldJourney');
const key='nyam.recipe.solo.progress.v1',storyKey='nyamnyam.play.story.v2';
function fixture({fault,story='["complete:1"]',raw=JSON.stringify({v:2,tracks:[ [29,...Array(9).fill(0)],Array(10).fill(0),Array(10).fill(0)],legacy:0,worn:0,best:0}),unlocked=false}={}){
 const records=new Map([[key,raw],[storyKey,story]]);
 const nodes={},dialogs=[],player={status:'won',stageNo:1,levelNo:30};
 let writes=0,requests=0;
 const storage={
   getItem(k){
     if(fault==='read'&&writes===1&&k===key){fault=null;throw Error('read')}
     return records.get(k)??null;
   },
   setItem(k,v){
     if(k===key&&++writes===1){
       if(fault==='before')throw Error('before');
       if(fault==='silent')return;
       if(fault==='after'){records.set(k,v);throw Error('after')}
     }
     records.set(k,v);
   }
 };
 const locks={async request(k,opts,fn){
   requests++;
   await Promise.resolve();
   if(fault==='reject'&&requests===1)throw Error('failed');
   fn();
 }};
 const document={getElementById:id=>nodes[id]??={},querySelector:()=>null};
 const api=load({navigator:unlocked?{}:{locks}},storage,document,['','forest'],Array(20).fill(['fruit']),
   ()=>'',()=>'',(title,body,actions)=>dialogs.push({body,actions}),()=>{},player);
 return {records,nodes,dialogs,player,api,writes:()=>writes};
}
test('world progression and first title retry only failed writes',async()=>{
 for(const unlocked of [true,false])for(const fault of ['before','silent','read','after','normal','reject']){
   const {api,records,writes,dialogs,player}=fixture({fault,unlocked});
   api.result(player,'');
   const ok=['normal','after'].includes(fault)||unlocked&&fault==='reject';
   assert.equal(await api.whenSaved(),ok,fault);
   assert.equal(api.needsRetry(),!ok);
   assert.equal(await Promise.all([api.retrySave(),api.retrySave()]).then(v=>v.every(Boolean)),true);
   assert.deepEqual(JSON.parse(records.get(key)),{v:2,tracks:[[30,...Array(9).fill(0)],Array(10).fill(0),Array(10).fill(0)],legacy:0,worn:1,best:0});
   assert.equal(await api.whenSaved(),true);
   assert.equal(api.needsRetry(),false);
   assert.equal(writes(),['before','silent'].includes(fault)?2:1);
   assert.equal(dialogs.length,1);
   assert.equal(dialogs[0].body.split('id=journeySync').length,2);
 }
});
test('delayed result after story shows the settled state and preserves unknown stories',async()=>{
 for(const story of ['[]','["future:chapter"]','not JSON','{}','["region:3",1]']){
   const {api,dialogs,player,records}=fixture({story,fault:'silent'});
   api.result(player,'');
   assert.equal(await api.whenSaved(),false);
   dialogs[0].actions.at(-1)[1]();
   assert.equal(records.get(storyKey),story==='[]'?'["complete:1"]':story);
   assert.match(dialogs[1].body,/저장하지 못했어요/);
   assert.doesNotMatch(dialogs[1].body,/저장하고 있어요/);
   assert.equal(dialogs[1].body.split('id=journeySync').length,2);
 }
});
test('retry merges newer progress and leaves damaged or future saves intact',async()=>{
 for(const raw of ['{"v":2,"tracks":[[30,21,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0]],"legacy":0,"worn":1,"best":0}','{"cleared":9,"worn":0,"future":1}','invalid']){
   const {api,records,writes,player}=fixture({fault:'silent'});
   api.result(player,'');
   assert.equal(await api.whenSaved(),false);
   records.set(key,raw);
   assert.equal(await api.retrySave(),raw.includes('21'));
   assert.equal(records.get(key),raw);
   assert.equal(writes(),1);
 }
});
test('losing a stage does not start a save or grant progress',async()=>{
 const {api,player,writes}=fixture();
 player.status='lost';
 api.result(player,'');
 assert.equal(await api.retrySave(),true);
 assert.equal(writes(),0);
});
