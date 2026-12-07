'use strict';
// Bounded protocol checks against an EXPLICIT atomic memory fixture, not IndexedDB.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {AtomicFixture,commitCommand,reduceUi,hash,meaning,clone}=require('./atomic_event_reference.cjs');
const initial=()=>({profile:{id:'fixture-profile',schemaVersion:1,revision:0,writerEpoch:1,
  wallet:{gem:0,kess:0,tkN:0,tkG:0,pearl:0},entitlements:[],appearanceId:'basic',ownedLooks:['basic','owned-look'],catalogRevision:1},
  run:{runId:'fixture-run',simulationEpoch:1,rulesVersion:'fixture-rules',checkpointSeq:0,tick:0,
    state:{coins:130,kills:0,gemsEarned:0,gemsPaid:0,rng:123},liveBossIds:['boss:100'],completedClaimIds:[]},receipts:{}});
const claim=(id='map:100',boss='boss:100')=>({id,runId:'fixture-run',simulationEpoch:1,
  bossInstanceId:boss,originRound:100,modeId:'free',rewardPolicyVersion:'fixture-policy',
  walletDelta:{kess:4,tkG:2,tkN:5,gem:1},grants:['x2']});
const combat=(txId='combat-1')=>({txId,profileId:'fixture-profile',kind:'combatBatch',expectedRevision:0,writerEpoch:1,
  body:{runId:'fixture-run',simulationEpoch:1,rulesVersion:'fixture-rules',expectedCheckpointSeq:0,
    claims:[claim()],checkpoint:{checkpointSeq:1,tick:1,completeTick:true,liveBossIds:[],completedClaimIds:['map:100'],
      state:{coins:370,kills:1,gemsEarned:4,gemsPaid:1,rng:456}}}});
const appearance=()=>({txId:'appearance-1',profileId:'fixture-profile',kind:'appearance',expectedRevision:0,writerEpoch:1,
  body:{appearanceId:'owned-look',catalogRevision:1}});
let validations=0;
function validate(c,s){
  validations++;
  if(c.kind==='appearance')return s.profile.ownedLooks.includes(c.body.appearanceId)&&c.body.catalogRevision===s.profile.catalogRevision||'appearance-ownership-or-catalog';
  // Synthetic previously-calculated reward, not live game reward validation.
  return c.body.claims.every(x=>x.originRound===100&&x.modeId==='free'&&x.rewardPolicyVersion==='fixture-policy'&&
    hash(x.walletDelta)===hash({kess:4,tkG:2,tkN:5,gem:1})&&hash(x.grants)===hash(['x2']))||'fixture-reward-policy';
}
const apply=(store,c,extra={})=>commitCommand(store,c,{validateDomain:validate,...extra});
const uiStart=(c=combat())=>({profileId:c.profileId,txId:c.txId,digest:hash(meaning(c)),logicalStatus:'draft',draftOpen:true,successAnnouncements:0});
const results=[];
async function check(id,work){const observation=await work();results.push({id,assertionsPassed:true,...observation});}

(async()=>{
  await check('A01_atomic_reward_and_capture',async()=>{
    const s=new AtomicFixture(initial()),c=combat();let u=uiStart();const r=await apply(s,c);u=reduceUi(u,r);
    assert.equal(r.status,'committed');assert.deepEqual(s.data.profile.wallet,{gem:1,kess:4,tkN:5,tkG:2,pearl:0});
    assert.equal(s.data.run.state.kills,1);assert.equal(s.data.run.state.coins,370);assert.equal(s.data.run.checkpointSeq,1);
    assert.equal(Object.keys(s.data.receipts).length,2);assert.deepEqual(s.data.run.liveBossIds,[]);assert.equal(u.successAnnouncements,1);
    assert.equal(s.trace.at(-1),'transaction-complete');
    return {status:r.status,wallet:s.data.profile.wallet,checkpointSeq:1,receiptCount:2,trace:s.trace};
  });
  await check('A02_lost_completion_then_unavailable_then_same_receipt',async()=>{
    const s=new AtomicFixture(initial()),c=combat();let u=uiStart();const startValidations=validations;
    const a=await apply(s,c,{fault:'completion-lost'});u=reduceUi(u,a);assert.equal(u.logicalStatus,'indeterminate');assert.equal(u.successAnnouncements,0);
    const b=await apply(s,c,{fault:'not-open'});u=reduceUi(u,b);assert.equal(b.status,'unavailable');assert.equal(u.logicalStatus,'indeterminate');assert.equal(u.draftOpen,true);
    const d=await apply(s,c);u=reduceUi(u,d);assert.equal(d.status,'alreadyCommitted');assert.equal(u.logicalStatus,'committed');assert.equal(u.successAnnouncements,1);
    const e=await apply(s,c);u=reduceUi(u,e);assert.equal(u.successAnnouncements,1);assert.equal(validations-startValidations,1);
    assert.equal(s.data.profile.wallet.kess,4);assert.equal(s.data.run.state.kills,1);
    return {attempts:[a.status,b.status,d.status,e.status],logicalAfterUnavailable:'indeterminate',rewardApplications:1,domainEvaluations:1,successAnnouncements:1};
  });
  await check('A03_abort_at_each_write_boundary',async()=>{
    const faults=['after-profile','after-run','after-claims','after-receipt','after-requests'];const rows=[];
    for(const fault of faults){const s=new AtomicFixture(initial()),before=hash(s.inspect());const r=await apply(s,combat(),{fault});
      assert.equal(r.status,'unavailable');assert.equal(hash(s.inspect()),before);const u=reduceUi(uiStart(),r);assert.equal(u.successAnnouncements,0);assert.equal(u.draftOpen,true);
      if(fault==='after-requests')assert.ok(s.trace.includes('request-success'));
      rows.push({fault,status:r.status,allStateUnchanged:true,successAnnouncements:0});}
    return {assumption:'The fixture supplies atomic abort; this is not a browser interruption test.',boundaries:rows};
  });
  await check('A04_appearance_and_reward_collision_then_revalidation',async()=>{
    const s=new AtomicFixture(initial()),look=appearance(),battle=combat();const runBefore=hash(s.data.run);
    const [a,b]=await Promise.all([apply(s,look),apply(s,battle)]);
    assert.equal(a.status,'committed');assert.equal(b.status,'conflict');assert.equal(hash(s.data.run),runBefore);
    const sameMeaning=hash(meaning(battle));battle.expectedRevision=1;
    assert.equal(hash(meaning(battle)),sameMeaning);const c=await apply(s,battle);assert.equal(c.status,'committed');
    assert.equal(s.data.profile.appearanceId,'owned-look');assert.equal(s.data.profile.wallet.kess,4);assert.equal(s.data.profile.revision,2);
    return {attempts:[a.status,b.status,c.status],appearancePreserved:true,rewardApplications:1,appearanceDidNotReplaceRun:true,revision:2};
  });
  await check('A05_identity_reuse_and_overlapping_claim_batch',async()=>{
    const s=new AtomicFixture(initial());await apply(s,combat());const before=hash(s.inspect());
    const altered=combat();altered.body.checkpoint.state.coins++;
    assert.equal((await apply(s,altered)).reason,'tx-id-reused');
    const replay=combat('new-transport-id');replay.expectedRevision=1;replay.body.expectedCheckpointSeq=1;replay.body.checkpoint.checkpointSeq=2;replay.body.checkpoint.tick=2;
    replay.body.claims.push(claim('new-independent-claim','other-boss'));replay.body.checkpoint.completedClaimIds.push('new-independent-claim');
    const r=await apply(s,replay);assert.equal(r.status,'conflict');assert.equal(r.reason,'claim-already-committed');assert.equal(hash(s.inspect()),before);
    assert.equal(s.data.receipts['claim:new-independent-claim'],undefined);
    return {changedMeaningRejected:true,overlappingBatchStatus:r.status,partialNewClaimApplied:false,allStateUnchanged:true};
  });
  await check('A06_writer_handoff_fences_old_owner',async()=>{
    const s=new AtomicFixture(initial());
    // Explicit authorized fixture handoff, not a heartbeat/lease algorithm.
    await s.transact(tx=>{tx.stage('owner',d=>{d.profile.writerEpoch++;d.profile.revision++;});return {status:'committed'};});
    const stale=combat();assert.equal((await apply(s,stale)).reason,'writer-epoch');
    const next=clone(stale);next.writerEpoch=2;next.expectedRevision=1;
    assert.equal(hash(meaning(stale)),hash(meaning(next)));assert.equal((await apply(s,next)).status,'committed');
    assert.equal(s.data.profile.wallet.kess,4);assert.equal(s.data.profile.writerEpoch,2);
    return {staleOwner:'conflict',newOwner:'committed',rewardApplications:1,epoch:2};
  });
  await check('A07_capture_and_ownership_validation',async()=>{
    const rows=[];
    const variants=[['incomplete',c=>{c.body.checkpoint.completeTick=false;}],['live-boss',c=>{c.body.checkpoint.liveBossIds=['boss:100'];}],
      ['missing-claim',c=>{c.body.checkpoint.completedClaimIds=[];}],['wrong-run',c=>{c.body.runId='other-run';}]];
    for(const [name,change] of variants){const s=new AtomicFixture(initial()),c=combat(),before=hash(s.inspect());change(c);const r=await apply(s,c);
      assert.ok(['rejected','conflict'].includes(r.status));assert.equal(hash(s.inspect()),before);rows.push({name,status:r.status,reason:r.reason});}
    const s=new AtomicFixture(initial());s.data.profile.ownedLooks=['basic'];const before=hash(s.inspect());const r=await apply(s,appearance());
    assert.equal(r.status,'rejected');assert.equal(hash(s.inspect()),before);rows.push({name:'ownership-changed',status:r.status,reason:r.reason});
    return {boundaries:rows,allInvalidInputsLeaveStateUnchanged:true};
  });
  await check('A08_checkpoint_fence_after_receipt_compaction',async()=>{
    const s=new AtomicFixture(initial()),c=combat();await apply(s,c);
    // Narrow logical check only: remove a known, resolved transport receipt; claim receipt remains.
    delete s.data.receipts['tx:combat-1'];const before=hash(s.inspect());
    const retry=clone(c);retry.expectedRevision=1;const r=await apply(s,retry);
    assert.equal(r.status,'conflict');assert.equal(r.reason,'checkpoint-sequence');assert.equal(hash(s.inspect()),before);
    return {status:r.status,reason:r.reason,oldCaptureNotReapplied:true,scope:'Does not validate a production GC policy; unresolved transactions and restorable checkpoints must retain required receipts.'};
  });
  await check('A09_confirmed_ui_does_not_regress',async()=>{
    const s=new AtomicFixture(initial()),c=combat();let u=uiStart(c);
    const a=await apply(s,c);u=reduceUi(u,a);assert.equal(u.logicalStatus,'committed');
    const b=await apply(s,c,{fault:'not-open'});u=reduceUi(u,b);
    assert.equal(u.logicalStatus,'committed');assert.equal(u.attemptStatus,'unavailable');assert.equal(u.draftOpen,false);
    const d=await apply(s,c);u=reduceUi(u,d);assert.equal(u.logicalStatus,'committed');assert.equal(u.successAnnouncements,1);
    return {attempts:[a.status,b.status,d.status],logicalAlwaysCommittedAfterFirstReceipt:true,draftReopened:false,successAnnouncements:1};
  });
  await check('A10_foreign_transaction_cannot_close_draft',async()=>{
    const s=new AtomicFixture(initial()),look=appearance();let u=uiStart(look);
    const a=await apply(s,look,{fault:'completion-lost'});u=reduceUi(u,a);assert.equal(u.logicalStatus,'indeterminate');
    const battle=combat();battle.expectedRevision=1;const b=await apply(s,battle);assert.equal(b.status,'committed');
    u=reduceUi(u,b);assert.equal(u.logicalStatus,'indeterminate');assert.equal(u.draftOpen,true);assert.equal(u.successAnnouncements,0);assert.equal(u.ignoredForeignResults,1);
    const d=await apply(s,look);u=reduceUi(u,d);assert.equal(u.logicalStatus,'committed');assert.equal(u.successAnnouncements,1);
    const sameIdDifferentMeaning=clone(d);sameIdDifferentMeaning.request.digest='different-meaning';u=reduceUi(u,sameIdDifferentMeaning);assert.equal(u.ignoredForeignResults,2);assert.equal(u.successAnnouncements,1);
    return {foreignRewardIgnored:true,differentMeaningIgnored:true,draftClosedOnlyByOwnReceipt:true,successAnnouncements:1};
  });
  const result={scope:'Original executable coordination reference with assumed serializable atomic memory transactions; not game source, IndexedDB, browser, durability, OS, import or normal-player economy validation.',
    newGroups:results.length,allNarrowAssertionsPassed:true,results,
    decisions:{ordinaryDeaths:'Keep runtime death guard and complete run checkpoint; do not create an account receipt for every ordinary monster.',
      durableClaims:'Stable account-affecting claim identities, such as a boss reward, are checked in the same atomic command.',
      mixedReplay:'Reject the whole stale/overlapping capture and rebuild from authoritative state; do not partially apply a stale checkpoint.',
      domain:'Real reward policy and checkpoint completeness must be validated by the actual integrated game, not supplied by this fixture.'},
    notValidated:['actual IndexedDB transaction events/durability','actual complete combat capture or serialization','latest Q04 integration','old v2 migration or import','production receipt garbage collection','actual art ownership catalog','normal account balances or progression timing']};
  const output=process.argv[2]||path.join(__dirname,'atomic_event_reference_results.json');fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({groups:results.length,allNarrowAssertionsPassed:true,outputFile:path.basename(output)}));
})().catch(e=>{console.error(e);process.exitCode=1;});
