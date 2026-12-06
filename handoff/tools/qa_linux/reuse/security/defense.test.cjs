"use strict";
const assert=require("node:assert/strict");
const {assessLocalSave,grantReward,grantPurchase}=require("./defense.cjs");

async function run(){
  assert.equal(assessLocalSave(null).state,"absent");
  assert.equal(assessLocalSave('{"q":"mid","deck":[[],[],[],[]],"un":["u01"],"gem":7,"futureField":57}').state,"compatible");
  assert.equal(assessLocalSave('{"gem":1e309}').state,"review");
  assert.equal(assessLocalSave('{"pearl":-1,"deck":{}}').issues.length,2);
  assert.equal(assessLocalSave('{"un":["future"]}',"meta",new Set(["u01"])).state,"review");
  assert.equal(assessLocalSave('{"r":11,"cells":[null,["u01",2],"u02"]}',"run").ok,true);
  assert.equal(assessLocalSave('{"inv":[{"u":"a","s":"a","lv":1}],"eq":{"b":"b"}}').ok,false);
  assert.equal(assessLocalSave('{"gem":').ok,false);
  assert.equal(assessLocalSave(' '.repeat(4*1024*1024+1)).ok,false);
  const {stageLocalMigration}=require("./local-save.js");
  const original='{"gem":7,"q":"mid","futureField":57}';
  const values=new Map([["save",original]]);
  const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
  const convert=x=>({...x,gfx:x.q});
  assert.equal(stageLocalMigration(storage,"save","save.stage.1","meta",convert).state,"staged");
  assert.equal(values.get("save"),original);
  assert.equal(JSON.parse(values.get("save.stage.1")).futureField,57);
  assert.equal(stageLocalMigration(storage,"save","save.stage.1","meta",convert).code,"staging_exists");
  assert.equal(stageLocalMigration({...storage,setItem(){throw Error("quota")}},"save","save.stage.2","meta",convert).code,"storage_unavailable");
  assert.equal(values.get("save"),original);
  assert.equal(stageLocalMigration(storage,"save","save.stage.3","meta",()=>({gem:-1})).code,"migration_review");
  assert.equal(values.has("save.stage.3"),false);
  let balance=10;
  const rewards=new Map(), purchases=new Map();
  let queue=Promise.resolve();
  const tx={
    rewardResult:async(a,e)=>rewards.get(a+":"+e),
    completedEvent:async(a,e)=>a==="player-a"&&e==="daily-verified"?{accountId:a,status:"verified",ruleId:"daily",ruleVersion:1}:null,
    rewardAmount:async()=>3, balanceForUpdate:async()=>balance,
    commitReward:async(a,e,r)=>{rewards.set(a+":"+e,r);balance=r.balance},
    purchaseResult:async key=>purchases.get(key),
    activeProduct:async()=>({entitlement:"costume-one"}),
    commitPurchase:async(key,a)=>purchases.set(key,{accountId:a})
  };
  const adapter={transaction(fn){const next=queue.then(()=>fn(tx));queue=next.catch(()=>{});return next},
    verifyWithStore:async r=>r==="approved-receipt"?{status:"verified",accountId:"player-a",store:"fixture",transactionId:"txn1",productId:"sku"}:null};
  const a={accountId:"player-a"}, b={accountId:"player-b"};
  assert.equal((await grantReward(adapter,a,{eventId:"daily-verified",amount:10})).code,"invalid_request");
  assert.equal((await grantReward(adapter,b,{eventId:"daily-verified"})).code,"pending_verification");
  assert.equal((await grantReward(adapter,null,{eventId:"daily-verified"})).code,"unauthenticated");
  const grants=await Promise.all(Array.from({length:24},()=>grantReward(adapter,a,{eventId:"daily-verified"})));
  assert.equal(grants.filter(x=>!x.replayed).length,1);
  assert.equal(balance,13);
  assert.equal((await grantPurchase(adapter,a,{receipt:"unverified"})).code,"pending_verification");
  assert.equal((await grantPurchase(adapter,b,{receipt:"approved-receipt"})).code,"pending_verification");
  const paid=await Promise.all(Array.from({length:12},()=>grantPurchase(adapter,a,{receipt:"approved-receipt"})));
  assert.equal(paid.filter(x=>x.ok&&!x.replayed).length,1);
  assert.equal(purchases.size,1);
  const {equipOwnedItem,publishRankedResult,checkCloudRevision}=require("./authority.cjs");
  const verified={status:"verified",accountId:a.accountId,score:500,rulesVersion:"v1"};
  let equipped=null;
  const gameplay={transaction:fn=>fn({
    itemForUpdate:async()=>({accountId:a.accountId,slot:"weapon",state:"owned"}),
    equip:async(_a,_s,i)=>{equipped=i},
    verifiedRunForUpdate:async(_a,r)=>r==="done"?verified:null,
    publishResultOnce:async(_a,_r,score)=>({ok:true,score})
  })};
  assert.equal((await equipOwnedItem(gameplay,b,{itemId:"item01",slot:"weapon"})).ok,false);
  assert.equal((await equipOwnedItem(gameplay,a,{itemId:"item01",slot:"armor"})).ok,false);
  assert.equal((await equipOwnedItem(gameplay,a,{itemId:"item01",slot:"weapon"})).ok,true);
  assert.equal(equipped,"item01");
  assert.equal((await publishRankedResult(gameplay,b,{runId:"done"})).ok,false);
  assert.equal((await publishRankedResult(gameplay,a,{runId:"done",score:500})).ok,false);
  assert.equal((await publishRankedResult(gameplay,a,{runId:"pending"})).ok,false);
  assert.equal((await publishRankedResult(gameplay,a,{runId:"done"})).score,500);
  assert.equal(checkCloudRevision({revision:10},5).code,"revision_conflict");
  assert.equal(checkCloudRevision({revision:10},10).ok,true);
  return {passed:true,localSaveCases:9,migrationAssertions:8,authorityAssertions:10,rewardConcurrentRequests:24,purchaseConcurrentRequests:12};
}
module.exports={run};
if(require.main===module)run().then(x=>console.log(JSON.stringify(x))).catch(e=>{console.error(e);process.exitCode=1});

