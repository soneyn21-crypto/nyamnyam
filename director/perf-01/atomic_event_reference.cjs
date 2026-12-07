'use strict';
// Original executable coordination reference. NOT a game patch or an IndexedDB implementation.
// AtomicFixture deliberately supplies serializable all-or-nothing transactions.
// Browser transaction lifecycle, durability and real game capture remain integration gates.
const {createHash}=require('node:crypto');
const clone=x=>structuredClone(x);
function canonical(x){
  if(x===null||typeof x==='string'||typeof x==='boolean')return JSON.stringify(x);
  if(typeof x==='number'&&Number.isFinite(x))return JSON.stringify(x);
  if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';
  if(x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype)
    return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
  throw Error('Only finite JSON values are valid command meaning');
}
const hash=x=>createHash('sha256').update(canonical(x)).digest('hex');
const meaning=c=>({profileId:c.profileId,kind:c.kind,body:c.body});
const receiptKey=id=>'tx:'+id;
const claimKey=id=>'claim:'+id;
const outcome=(status,reason,extra={})=>({status,reason,...extra});
class ConfirmedAbort extends Error{}
class CompletionUnknown extends Error{}

class AtomicFixture{
  constructor(initial){this.data=clone(initial);this.queue=Promise.resolve();this.trace=[];}
  inspect(){return clone(this.data);}
  transact(worker,{fault=null}={}){
    const execute=async()=>{
      this.trace=[];
      if(fault==='not-open')throw new ConfirmedAbort('storage unavailable before opening');
      const draft=clone(this.data);let changed=false;
      const tx={data:draft,stage:(name,apply)=>{
        apply(draft);changed=true;this.trace.push('staged:'+name);
        if(fault==='after-'+name)throw new ConfirmedAbort('confirmed abort after '+name);
      }};
      const result=worker(tx);
      if(result&&typeof result.then==='function')throw new ConfirmedAbort('transaction worker must be synchronous');
      if(!changed)return clone(result);
      this.trace.push('request-success');
      if(fault==='after-requests')throw new ConfirmedAbort('requests succeeded; transaction aborted');
      // This swap is the ASSUMED atomic storage primitive, not proof of browser durability.
      this.data=draft;
      if(fault==='completion-lost'){this.trace.push('complete-not-observed');throw new CompletionUnknown('commit response lost');}
      this.trace.push('transaction-complete');
      return clone(result);
    };
    const pending=this.queue.then(execute,execute);
    this.queue=pending.catch(()=>{});
    return pending;
  }
}

function validEnvelope(c){
  return c&&typeof c.txId==='string'&&c.txId.length>0&&typeof c.profileId==='string'&&
    Number.isInteger(c.expectedRevision)&&Number.isInteger(c.writerEpoch)&&c.body&&
    ['combatBatch','appearance'].includes(c.kind);
}

async function commitCommand(store,command,{validateDomain,fault=null}={}){
  if(!validEnvelope(command))return outcome('rejected','invalid-envelope');
  if(typeof validateDomain!=='function')return outcome('rejected','domain-validator-required');
  let c,digest;
  try{c=clone(command);digest=hash(meaning(c));}
  catch(e){return outcome('rejected','unsupported-command-meaning');}
  const scoped=result=>({...result,request:{profileId:c.profileId,txId:c.txId,digest}});
  if(c.commandDigest&&c.commandDigest!==digest)return scoped(outcome('rejected','digest-mismatch'));
  try{
    const result=await store.transact(tx=>{
      const current=tx.data,p=current.profile;
      if(p.id!==c.profileId)return outcome('rejected','profile-mismatch');
      if(p.schemaVersion!==1)return outcome('rejected','unsupported-profile-schema');
      const old=current.receipts[receiptKey(c.txId)];
      // A confirmed receipt wins over an old transport revision/owner fence.
      if(old)return old.digest===digest?outcome('alreadyCommitted','same-command',{receipt:clone(old)}):outcome('rejected','tx-id-reused');
      if(p.writerEpoch!==c.writerEpoch)return outcome('conflict','writer-epoch');
      if(p.revision!==c.expectedRevision)return outcome('conflict','profile-revision');
      const domain=validateDomain(clone(c),clone(current));
      if(domain&&typeof domain.then==='function')return outcome('rejected','async-domain-validation');
      if(domain!==true)return outcome('rejected',typeof domain==='string'?domain:'domain-rule');
      let nextRun=null,claims=[];
      if(c.kind==='combatBatch'){
        const r=current.run,b=c.body,cp=b.checkpoint;
        if(!r||!cp||r.runId!==b.runId||r.simulationEpoch!==b.simulationEpoch||r.rulesVersion!==b.rulesVersion)
          return outcome('conflict','run-identity');
        if(r.checkpointSeq!==b.expectedCheckpointSeq)return outcome('conflict','checkpoint-sequence');
        if(cp.completeTick!==true||cp.checkpointSeq!==r.checkpointSeq+1||!Number.isInteger(cp.tick)||cp.tick<=r.tick)
          return outcome('rejected','capture-not-complete-or-monotonic');
        claims=b.claims||[];
        if(!Array.isArray(claims))return outcome('rejected','invalid-claims');
        const seen=new Set();
        for(const claim of claims){
          if(!claim||typeof claim.id!=='string'||seen.has(claim.id))return outcome('rejected','duplicate-claim-in-batch');
          seen.add(claim.id);
          if(claim.runId!==r.runId||claim.simulationEpoch!==r.simulationEpoch)return outcome('rejected','claim-run-mismatch');
          const known=current.receipts[claimKey(claim.id)];
          if(known)return outcome(known.digest===hash(claim)?'conflict':'rejected',known.digest===hash(claim)?'claim-already-committed':'claim-identity-reused');
          if(!(cp.completedClaimIds||[]).includes(claim.id))return outcome('rejected','claim-not-in-capture');
          if(claim.bossInstanceId&&(cp.liveBossIds||[]).includes(claim.bossInstanceId))return outcome('rejected','reward-with-live-boss');
        }
        nextRun={...clone(r),checkpointSeq:cp.checkpointSeq,tick:cp.tick,state:clone(cp.state),
          liveBossIds:clone(cp.liveBossIds||[]),completedClaimIds:clone(cp.completedClaimIds||[])};
      }
      const nextProfile=clone(p);
      if(c.kind==='appearance')nextProfile.appearanceId=c.body.appearanceId;
      for(const claim of claims){
        for(const [key,value] of Object.entries(claim.walletDelta||{})){
          if(!Object.hasOwn(nextProfile.wallet,key)||!Number.isSafeInteger(value)||value<0)return outcome('rejected','invalid-wallet-delta');
          const valueAfter=nextProfile.wallet[key]+value;
          if(!Number.isSafeInteger(valueAfter))return outcome('rejected','wallet-overflow');
          nextProfile.wallet[key]=valueAfter;
        }
        for(const id of claim.grants||[])if(!nextProfile.entitlements.includes(id))nextProfile.entitlements.push(id);
      }
      nextProfile.revision=p.revision+1;
      const receipt={txId:c.txId,digest,profileId:p.id,committedRevision:nextProfile.revision,
        kind:c.kind,runId:nextRun?.runId||null,checkpointSeq:nextRun?.checkpointSeq??null,
        claimIds:claims.map(x=>x.id)};
      tx.stage('profile',d=>{d.profile=nextProfile;});
      if(nextRun)tx.stage('run',d=>{d.run=nextRun;});
      if(claims.length)tx.stage('claims',d=>{for(const claim of claims)d.receipts[claimKey(claim.id)]={digest:hash(claim),txId:c.txId,runId:claim.runId};});
      tx.stage('receipt',d=>{d.receipts[receiptKey(c.txId)]=receipt;});
      return outcome('committed','transaction-complete',{receipt});
    },{fault});
    return scoped(result);
  }catch(e){
    if(e instanceof ConfirmedAbort)return scoped(outcome('unavailable','this-attempt-aborted'));
    if(e instanceof CompletionUnknown)return scoped(outcome('indeterminate','completion-not-observed'));
    throw e;
  }
}

function reduceUi(prior,attempt){
  if(!attempt.request||attempt.request.profileId!==prior.profileId||attempt.request.txId!==prior.txId||attempt.request.digest!==prior.digest)
    return {...prior,ignoredForeignResults:(prior.ignoredForeignResults||0)+1};
  // A confirmed receipt is final for this transaction. A later failed attempt cannot undo it.
  if(prior.logicalStatus==='committed')return {...prior,attemptStatus:attempt.status};
  const confirmed=attempt.status==='committed'||attempt.status==='alreadyCommitted';
  const unresolved=!confirmed&&(prior.logicalStatus==='indeterminate'||attempt.status==='indeterminate');
  return {...prior,logicalStatus:confirmed?'committed':unresolved?'indeterminate':attempt.status,
    attemptStatus:attempt.status,draftOpen:!confirmed,
    successAnnouncements:prior.successAnnouncements+(confirmed&&prior.logicalStatus!=='committed'?1:0)};
}

module.exports={AtomicFixture,commitCommand,reduceUi,hash,meaning,clone};
