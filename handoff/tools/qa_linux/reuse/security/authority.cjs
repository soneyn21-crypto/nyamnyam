"use strict";
const {object,uint,token,reject,own}=require("./local-save.js");

// Authentication, storage and trusted match results come from the server adapter.
async function equipOwnedItem(adapter,auth,body){
  if(!auth||!token(auth.accountId))return reject("unauthenticated");
  if(!object(body)||Object.keys(body).length!==2||!own(body,"itemId")||!own(body,"slot")||!token(body.itemId)||!token(body.slot))return reject("invalid_request");
  return adapter.transaction(async tx=>{
    const item=await tx.itemForUpdate(auth.accountId,body.itemId);
    if(!item||item.accountId!==auth.accountId||item.slot!==body.slot||item.state!=="owned")return reject("unavailable");
    await tx.equip(auth.accountId,body.slot,body.itemId);
    return {ok:true};
  });
}
async function publishRankedResult(adapter,auth,body){
  if(!auth||!token(auth.accountId))return reject("unauthenticated");
  if(!object(body)||Object.keys(body).length!==1||!own(body,"runId")||!token(body.runId))return reject("invalid_request");
  return adapter.transaction(async tx=>{
    const run=await tx.verifiedRunForUpdate(auth.accountId,body.runId);
    if(!run||run.accountId!==auth.accountId||run.status!=="verified"||!uint(run.score)||!token(run.rulesVersion))return reject("pending_verification");
    return tx.publishResultOnce(auth.accountId,body.runId,run.score,run.rulesVersion);
  });
}
function checkCloudRevision(verifiedSave,expectedRevision){
  if(!uint(expectedRevision)||!verifiedSave||!uint(verifiedSave.revision))return reject("invalid_revision");
  return expectedRevision===verifiedSave.revision?{ok:true}:reject("revision_conflict");
}
module.exports={equipOwnedItem,publishRankedResult,checkCloudRevision};
