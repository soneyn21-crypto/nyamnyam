"use strict";

const {createHash}=require("node:crypto");
const {assessLocalSave,own,object,uint,token,reject}=require("./local-save.js");
function requestShape(body,keys){
  return object(body)&&Object.keys(body).length===keys.length&&keys.every(k=>own(body,k)&&token(body[k]));
}

// The adapter owns authenticating the session and making each transaction atomic.
async function grantReward(adapter,auth,body){
  if(!auth||!token(auth.accountId))return reject("unauthenticated");
  if(!requestShape(body,["eventId"]))return reject("invalid_request");
  return adapter.transaction(async tx=>{
    const accountId=auth.accountId;
    const prior=await tx.rewardResult(accountId,body.eventId);
    if(prior)return {...prior,replayed:true};
    const completed=await tx.completedEvent(accountId,body.eventId);
    if(!completed||completed.accountId!==accountId||completed.status!=="verified")return reject("pending_verification");
    const amount=await tx.rewardAmount(completed.ruleId,completed.ruleVersion);
    if(!uint(amount)||amount===0)return reject("manual_review");
    const balance=await tx.balanceForUpdate(accountId);
    if(!uint(balance)||!uint(balance+amount))return reject("manual_review");
    const result={ok:true,grant:amount,balance:balance+amount};
    await tx.commitReward(accountId,body.eventId,result);
    return result;
  });
}

// Receipt verification belongs to the store-specific server adapter.
async function grantPurchase(adapter,auth,body){
  if(!auth||!token(auth.accountId))return reject("unauthenticated");
  if(!object(body)||Object.keys(body).length!==1||!own(body,"receipt")||typeof body.receipt!=="string"||body.receipt.length<1||body.receipt.length>16384)return reject("invalid_request");
  const purchase=await adapter.verifyWithStore(body.receipt);
  if(!purchase||purchase.status!=="verified"||purchase.accountId!==auth.accountId||
     !token(purchase.store)||!token(purchase.transactionId)||!token(purchase.productId))return reject("pending_verification");
  return adapter.transaction(async tx=>{
    const key=createHash("sha256").update(JSON.stringify([purchase.store,purchase.transactionId])).digest("hex");
    const prior=await tx.purchaseResult(key);
    if(prior)return prior.accountId===auth.accountId?{ok:true,replayed:true}:reject("manual_review");
    const product=await tx.activeProduct(purchase.store,purchase.productId);
    if(!product||!token(product.entitlement))return reject("manual_review");
    await tx.commitPurchase(key,auth.accountId,product.entitlement);
    return {ok:true};
  });
}
module.exports={assessLocalSave,grantReward,grantPurchase};

