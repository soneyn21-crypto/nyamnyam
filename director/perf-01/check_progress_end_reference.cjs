'use strict';
// Eight bounded groups. Reuses the published AtomicFixture; never loads game source.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const R=require('./progress_end_reference.cjs');
const fixturePath=path.resolve(process.argv[2]||path.join(__dirname,'atomic_event_reference.cjs'));
const {AtomicFixture,commitCommand,reduceUi}=require(fixturePath);
const {clone,hash,CATALOG,NORMAL,POLICY,CURRENCY,runKey,txKey,meaning}=R;
const results=[];
let domainCalls=0;
function initial(){
  const run={schemaVersion:1,kind:'reference-new-run',status:'active',runId:'fixture-run',simulationEpoch:1,
    rulesVersion:'fixture-rules-v1',modeId:NORMAL,catalogVersion:CATALOG,checkpointSeq:3,accountEventRevision:7,
    pendingAccountEvents:[],fixtureGross:10,fixtureVerifiedEvents:[],
    capture:{scope:'fixture-accounting-boundary',completeEventBoundary:true,completeForSettlement:true,checkpointSeq:3,accountEventRevision:7}};
  return {profile:{id:'fixture-profile',schemaVersion:1,revision:0,writerEpoch:1,wallet:{[CURRENCY]:1},
    appearanceId:'basic',ownedLooks:['basic','owned-look'],catalogRevision:1,equippedMountId:'old-mount',
    rights:{startRounds:[1],ownedMountIds:['old-mount'],usableMountIds:['old-mount'],equipmentCapabilities:['ride:old-mount']},
    progress:{schemaVersion:1,catalogVersion:CATALOG,legacyRecognition:null,legacyCreditedMapIds:[],verifiedCompletionClaims:{}}},run,
    ledgers:{[runKey(run.runId)]:{status:'verified',runId:run.runId,simulationEpoch:1,modeId:NORMAL,currency:CURRENCY,
      policyVersion:POLICY,paid:6,accountedCheckpointSeq:3,accountedEventRevision:7}},receipts:{},endReceipts:{},runTombstones:{}};
}
function completion(mapId,boss='fixture-boss-'+mapId){
  return {kind:'mapBossCompletion',catalogVersion:CATALOG,modeId:NORMAL,runId:'fixture-run',simulationEpoch:1,
    bossInstanceId:boss,mapId,originRound:(mapId+1)*100};
}
function validateMap(c,s){
  return {ok:s.run.fixtureVerifiedEvents.some(x=>hash(x)===hash(c)),snapshotDigest:hash(s),claimDigest:hash(c)};
}
function progress(s,c){return R.planMapCompletion(s.profile,s.run,c,{validateDomain:validateMap});}
function endCommand(s=initial(),txId='end-1'){
  const r=s.run;
  return {kind:'normalRunEnd',profileId:s.profile.id,txId,expectedRevision:s.profile.revision,writerEpoch:s.profile.writerEpoch,
    body:{runId:r.runId,simulationEpoch:r.simulationEpoch,rulesVersion:r.rulesVersion,modeId:r.modeId,catalogVersion:r.catalogVersion,
      checkpointSeq:r.checkpointSeq,captureDigest:hash(r.capture),currency:CURRENCY,policyVersion:POLICY,expectedGross:r.fixtureGross}};
}
function validateEnd(c,s){
  domainCalls++;
  return {ok:true,snapshotDigest:hash(s),runId:s.run.runId,captureDigest:hash(s.run.capture),currency:CURRENCY,
    policyVersion:POLICY,gross:s.run.fixtureGross};
}
async function applyEnd(store,c,{fault=null,validator=validateEnd}={}){
  const request={profileId:c.profileId,txId:c.txId,digest:hash(meaning(c))};
  try{
    return await store.transact(tx=>{
      const p=R.endPlan(tx.data,c,{validateDomain:validator});
      if(p.status!=='planned')return p;
      for(const w of p.writes)tx.stage(w.stage,d=>{if(w.key)d[w.table][w.key]=clone(w.value);else d[w.table]=clone(w.value);});
      return {status:'committed',reason:'fixture-transaction-complete',receipt:p.receipt,request:p.request};
    },{fault});
  }catch(e){
    if(e.constructor.name==='ConfirmedAbort')return {status:'unavailable',reason:'this-attempt-aborted',request};
    if(e.constructor.name==='CompletionUnknown')return {status:'indeterminate',reason:'completion-not-observed',request};
    throw e;
  }
}
const ui=c=>({profileId:c.profileId,txId:c.txId,digest:hash(meaning(c)),logicalStatus:'draft',draftOpen:true,successAnnouncements:0});
const preparation=()=>({sourceKind:'original-r4-maps',metaSchema:'r4-observed-legacy',originalMaps:2,activeRun:null,
  existingStartGrants:[1,101,201,901],ledgerClosedAndVerified:true,metaRunLinksVerified:true,
  originalPreserved:true,oldWriterStopped:true,newRunBoundary:true});
async function check(id,work){results.push({id,assertionsPassed:true,...await work()});}
(async()=>{
  await check('P01_legacy_rights_and_noncontiguous_progress',async()=>{
    const s=initial(),rights=clone(s.profile.rights),before=hash(s);
    assert.equal(R.projectProgress(s.profile).recognizedCount,0);assert.equal(hash(s),before);
    const a=completion(0),b=completion(2);s.run.fixtureVerifiedEvents=[a,b];
    let p=progress(s,a);assert.equal(p.status,'planned');s.profile=p.nextProfile;
    p=progress(s,b);assert.equal(p.status,'planned');s.profile=p.nextProfile;
    const noncontiguous=R.projectProgress(s.profile);
    assert.equal(noncontiguous.recognizedCount,2);assert.deepEqual(noncontiguous.verifiedCompletedMapIds,[0,2]);
    assert.deepEqual(noncontiguous.startRounds,[1,101,301]);assert.ok(!noncontiguous.startRounds.includes(201));
    assert.deepEqual(s.profile.rights,rights);assert.equal(s.profile.equippedMountId,'old-mount');
    const legacy=initial(),prepared=R.classifyLegacyPreparation(preparation()).recognitionPreview;
    legacy.profile.progress.legacyRecognition=prepared.legacyRecognition;
    legacy.profile.progress.legacyCreditedMapIds=prepared.legacyCreditedMapIds;
    legacy.profile.rights.startRounds=prepared.retainedStartGrants;
    const existingRights=hash(legacy.profile.rights),first=completion(0),last=completion(9);
    legacy.run.fixtureVerifiedEvents=[first,last];
    p=progress(legacy,first);legacy.profile=p.nextProfile;
    assert.equal(p.projection.recognizedCount,2);assert.equal(p.bossInstanceStatus,'new');
    p=progress(legacy,last);legacy.profile=p.nextProfile;
    assert.equal(p.projection.recognizedCount,3);assert.deepEqual(p.projection.legacyCreditedMapIds,[0,1]);
    assert.deepEqual(p.projection.verifiedCompletedMapIds,[0,9]);assert.deepEqual(p.projection.startRounds,[1,101,201,901]);
    assert.ok(!p.projection.startRounds.includes(1001));assert.equal(hash(legacy.profile.rights),existingRights);
    assert.equal(legacy.profile.equippedMountId,'old-mount');
    const preview=R.classifyLegacyPreparation({...preparation(),originalMaps:3,existingStartGrants:[1]}).recognitionPreview;
    assert.deepEqual(preview.retainedStartGrants,[1,101,201,301]);
    const missing=initial().profile;missing.progress.legacyRecognition=preview.legacyRecognition;missing.progress.legacyCreditedMapIds=preview.legacyCreditedMapIds;
    assert.equal(R.projectProgress(missing).reason,'legacy-start-grants-missing');
    missing.rights.startRounds=preview.retainedStartGrants;assert.deepEqual(R.projectProgress(missing).startRounds,[1,101,201,301]);
    return {noncontiguous:{recognizedCount:2,actualMaps:[0,2],starts:[1,101,301],round201Unlocked:false},
      legacyOverlap:{legacy:[0,1],actual:[0,9],unionCount:3,starts:[1,101,201,901]},
      originalLegacyCount3ExplicitGrant1:{retainedStarts:[1,101,201,301],missingLegacyGrantsRejected:true},oldOwnershipUseAndEquipmentPreserved:true,round1001Absent:true};
  });
  await check('P02_boss_claim_identity_is_not_map_progress_identity',async()=>{
    const s=initial(),a=completion(2,'boss-A'),b=completion(2,'boss-B');s.run.fixtureVerifiedEvents=[a,b];
    const p=progress(s,a);assert.equal(p.bossInstanceStatus,'new');s.profile=p.nextProfile;
    const q=progress(s,b);assert.equal(q.bossInstanceStatus,'new');s.profile=q.nextProfile;
    assert.notEqual(p.bossClaimId,q.bossClaimId);assert.equal(q.projection.recognizedCount,1);
    const before=hash(s),duplicate=progress(s,a);assert.equal(duplicate.status,'alreadyRecorded');assert.equal(duplicate.bossInstanceStatus,'recorded');
    for(const x of [p,q,duplicate]){assert.equal(x.rewardDecision,'requires-authoritative-reward-receipt');assert.equal(Object.hasOwn(x,'rewardEligibility'),false);}
    assert.equal(hash(s),before);const renamed={...a,mapId:3,originRound:400};
    assert.equal(progress(s,renamed).reason,'boss-identity-reused');
    const invalid=[{...completion(1),kind:'ordinaryBoss'}, {...completion(1),mapId:10},
      {...completion(1),originRound:100}, {...completion(1),modeId:'other-mode'}, {...completion(1),catalogVersion:'future-catalog'}];
    for(const c of invalid)assert.equal(progress(s,c).status,'rejected');
    assert.equal(hash(s),before);
    const last=initial(),at1000=completion(9,'final-map-1000'),at1100={...completion(9,'final-map-1100'),originRound:1100};
    last.run.fixtureVerifiedEvents=[at1000,at1100];
    const u=progress(last,at1000);assert.equal(u.bossInstanceStatus,'new');last.profile=u.nextProfile;
    const v=progress(last,at1100);assert.equal(v.status,'planned');assert.equal(v.bossInstanceStatus,'new');last.profile=v.nextProfile;
    assert.notEqual(u.bossClaimId,v.bossClaimId);assert.equal(v.projection.recognizedCount,1);
    assert.deepEqual(v.projection.verifiedCompletedMapIds,[9]);assert.deepEqual(v.projection.startRounds,[1]);
    assert.ok(!v.projection.startRounds.includes(1001));
    return {distinctBossClaimIds:2,recognizedMaps:1,sameBossStatus:'recorded',rewardDecisionForNewAndRecorded:'requires-authoritative-reward-receipt',renamedBossIdentityRejected:true,
      invalidSourceVariantsRejected:invalid.length,clampedLastMap:{originRounds:[1000,1100],mapIds:[9,9],newBossInstances:2,recognizedMaps:1,starts:[1],round1001Absent:true},
      scope:'Instance observation only; no boss/drop payment decision or reward receipt.'};
  });
  await check('P03_end_delta_uses_paid_ledger_not_spent_wallet',async()=>{
    const s=new AtomicFixture(initial()),c=endCommand(),before=hash(s.inspect()),pure=R.endPlan(s.inspect(),c,{validateDomain:validateEnd});
    assert.equal(hash(s.inspect()),before);assert.equal(pure.delta,4);
    assert.deepEqual(pure.writes.map(x=>x.stage),['profile','ledger','endReceipt','tombstone','run','receipt']);
    const rights=hash(s.data.profile.rights),r=await applyEnd(s,c);assert.equal(r.status,'committed');
    assert.equal(s.data.profile.wallet[CURRENCY],5);assert.equal(s.data.ledgers[runKey('fixture-run')].paid,10);
    assert.equal(s.data.ledgers[runKey('fixture-run')].status,'closed');assert.equal(s.data.run.status,'ended');
    assert.equal(s.data.endReceipts[runKey('fixture-run')].delta,4);assert.equal(s.data.runTombstones[runKey('fixture-run')].endTxId,c.txId);
    assert.equal(s.data.receipts[txKey(c.txId)].gross,10);assert.equal(hash(s.data.profile.rights),rights);
    return {fixtureOnly:true,gross:10,paidBefore:6,walletAfterPriorSpending:1,delta:4,walletAfter:5,paidAfter:10,
      allSixComponentsCommitted:true,purePlanLeavesInputUnchanged:true,trace:s.trace};
  });
  await check('P04_end_abort_and_lost_completion_retry',async()=>{
    const faults=['after-profile','after-ledger','after-endReceipt','after-tombstone','after-run','after-receipt','after-requests'];
    const aborts=[];
    for(const fault of faults){const s=new AtomicFixture(initial()),before=hash(s.inspect());const r=await applyEnd(s,endCommand(),{fault});
      assert.equal(r.status,'unavailable');assert.equal(hash(s.inspect()),before);aborts.push({fault,allStateUnchanged:true});}
    const s=new AtomicFixture(initial()),c=endCommand(),calls=domainCalls;let u=ui(c);
    const a=await applyEnd(s,c,{fault:'completion-lost'});u=reduceUi(u,a);assert.equal(u.logicalStatus,'indeterminate');
    const b=await applyEnd(s,c,{fault:'not-open'});u=reduceUi(u,b);assert.equal(u.logicalStatus,'indeterminate');assert.equal(u.successAnnouncements,0);
    const stale=clone(c);stale.expectedRevision=999;stale.writerEpoch=999;
    const d=await applyEnd(s,stale);u=reduceUi(u,d);assert.equal(d.status,'alreadyCommitted');assert.equal(u.successAnnouncements,1);
    assert.equal(s.data.profile.wallet[CURRENCY],5);assert.equal(domainCalls-calls,1);
    return {assumption:'Atomic memory fixture; no browser interruption test.',aborts,
      attempts:[a.status,b.status,d.status],logicalAfterUnavailable:'indeterminate',domainValidations:1,deltaApplications:1,successAnnouncements:1};
  });
  await check('P05_other_transaction_cannot_end_same_run_twice',async()=>{
    const s=new AtomicFixture(initial()),c=endCommand();await applyEnd(s,c);const before=hash(s.inspect());
    const other={...clone(c),txId:'end-2',expectedRevision:1};const r=await applyEnd(s,other);
    assert.equal(r.status,'conflict');assert.equal(r.reason,'other-transaction-already-ended-this-run');
    assert.equal(r.originalEndReceipt.txId,c.txId);assert.equal(hash(s.inspect()),before);assert.equal(s.data.receipts[txKey('end-2')],undefined);
    const altered=clone(c);altered.body.expectedGross=11;assert.equal((await applyEnd(s,altered)).reason,'tx-id-reused-or-unsupported-receipt');
    const changed={...clone(altered),txId:'end-3'};assert.equal((await applyEnd(s,changed)).reason,'run-ended-with-different-meaning');
    assert.equal(hash(s.inspect()),before);
    return {newTxStatus:r.status,newTxReason:r.reason,originalEndReceiptReturned:true,newTxReceiptCreated:false,secondPayment:false,changedSameTxRejected:true,changedOtherTxConflict:true};
  });
  await check('P06_appearance_and_rights_collision_revalidates',async()=>{
    const s=new AtomicFixture(initial()),c=endCommand(),runBefore=hash(s.data.run);
    const look={txId:'look-1',profileId:s.data.profile.id,kind:'appearance',expectedRevision:0,writerEpoch:1,
      body:{appearanceId:'owned-look',catalogRevision:1}};
    const appearance=commitCommand(s,look,{validateDomain:(cmd,snap)=>snap.profile.ownedLooks.includes(cmd.body.appearanceId)&&cmd.body.catalogRevision===snap.profile.catalogRevision});
    const grant=s.transact(tx=>{tx.stage('profile',d=>{
      d.profile.rights.ownedMountIds.push('another-owned-mount');d.profile.rights.usableMountIds.push('another-owned-mount');
      d.profile.rights.startRounds.push(901);d.profile.rights.equipmentCapabilities.push('ride:another-owned-mount');d.profile.revision++;
    });return {status:'fixtureGrantCommitted'};});
    const end=applyEnd(s,c);const [a,g,e]=await Promise.all([appearance,grant,end]);
    assert.equal(a.status,'committed');assert.equal(g.status,'fixtureGrantCommitted');assert.equal(e.reason,'profile-revision');
    assert.equal(hash(s.data.run),runBefore);assert.equal(s.data.profile.wallet[CURRENCY],1);
    const rights=hash(s.data.profile.rights),priorMeaning=hash(meaning(c));c.expectedRevision=2;
    assert.equal(hash(meaning(c)),priorMeaning);const r=await applyEnd(s,c);assert.equal(r.status,'committed');
    assert.equal(s.data.profile.appearanceId,'owned-look');assert.equal(hash(s.data.profile.rights),rights);
    assert.equal(s.data.profile.equippedMountId,'old-mount');assert.equal(s.data.profile.revision,3);assert.equal(s.data.profile.wallet[CURRENCY],5);
    return {attempts:[a.status,g.status,e.status,r.status],authoritativeRevisionAfter:3,
      latestAppearanceOwnershipUseAccessAndEquipmentPreserved:true,deltaApplications:1,
      grantScope:'Synthetic grant; no purchase or permission service.'};
  });
  await check('P07_legacy_preparation_is_classification_only',async()=>{
    const base=preparation(),before=hash(base),eligible=R.classifyLegacyPreparation(base);
    assert.equal(eligible.status,'eligibleForPlanOnly');assert.equal(eligible.writerTransitionAuthorized,false);
    assert.equal(eligible.resumeExecutionAuthorized,false);assert.equal(eligible.migrationExecuted,false);
    assert.deepEqual(eligible.recognitionPreview.legacyCreditedMapIds,[0,1]);assert.equal(hash(base),before);
    const variants=[['verified-active-v2-open-ledger',{activeRun:{schemaVersion:2},ledgerClosedAndVerified:false},'limitedLegacyResume'],
      ['ambiguous-ledger',{ledgerClosedAndVerified:false},'reconcile'],['original-unpreserved',{originalPreserved:false},'reconcile'],
      ['old-writer-unconfirmed',{oldWriterStopped:false},'reconcile'],['derived-count',{sourceKind:'reference-derived-count'},'reconcile'],
      ['future-meta',{metaSchema:'future-v99'},'reconcile'],['unknown-run',{activeRun:{schemaVersion:99}},'reconcile']];
    const rows=[];
    for(const [name,delta,status] of variants){const v={...clone(base),...delta},prior=hash(v),r=R.classifyLegacyPreparation(v);
      assert.equal(r.status,status);assert.equal(r.writerTransitionAuthorized,false);assert.equal(hash(v),prior);rows.push({name,status:r.status});}
    for(const absent of [false,true]){const v={...clone(base),activeRun:{schemaVersion:2},ledgerClosedAndVerified:false,metaRunLinksVerified:false};
      if(absent)delete v.metaRunLinksVerified;
      const prior=hash(v),r=R.classifyLegacyPreparation(v);assert.equal(r.status,'reconcile');assert.equal(r.reason,'unverified-meta-run-pair');
      assert.equal(hash(v),prior);rows.push({name:absent?'active-v2-pair-evidence-missing':'active-v2-pair-mismatch',status:r.status,reason:r.reason});}
    assert.ok(eligible.legacyFinalizedRunPolicy.includes('do not infer unpaid'));
    return {eligibleStatus:eligible.status,writerTransitionAuthorized:false,migrationExecuted:false,variants:rows,
      endedLegacyRun:'Preserve confirmed legacy end/account evidence; no inferred gross reconstruction or additional payment.'};
  });
  await check('P08_unproven_end_boundaries_fail_closed',async()=>{
    const variants=[
      ['legacy-active',s=>{s.run.schemaVersion=2;s.run.kind='legacy-v2';}],
      ['future-profile',s=>{s.profile.schemaVersion=99;}],
      ['paid-greater-than-gross',s=>{s.ledgers[runKey('fixture-run')].paid=11;}],
      ['unknown-ledger',s=>{delete s.ledgers[runKey('fixture-run')];}],
      ['unknown-receipts',s=>{delete s.receipts;}],
      ['pending-account-event',s=>{s.run.pendingAccountEvents=['not-yet-accounted'];}],
      ['incomplete-capture',s=>{s.run.capture.completeForSettlement=false;}],
      ['ledger-different-event-revision',s=>{s.ledgers[runKey('fixture-run')].accountedEventRevision=6;}],
      ['writer-fenced',s=>{s.profile.writerEpoch=2;}]
    ];const rows=[];
    for(const [name,change] of variants){const s=new AtomicFixture(initial()),c=endCommand();change(s.data);const before=hash(s.inspect());
      const r=await applyEnd(s,c);assert.ok(['rejected','conflict'].includes(r.status));assert.equal(hash(s.inspect()),before);rows.push({name,status:r.status,reason:r.reason});}
    const s=new AtomicFixture(initial()),before=hash(s.inspect());
    const r=await applyEnd(s,endCommand(),{validator:(c,snap)=>({...validateEnd(c,snap),snapshotDigest:'stale-snapshot'})});
    assert.equal(r.reason,'gross-not-validated-against-authoritative-snapshot');assert.equal(hash(s.inspect()),before);
    rows.push({name:'domain-wrong-snapshot',status:r.status,reason:r.reason});
    return {boundaries:rows,allRejectedOrConflictedWithoutMutation:true};
  });
  const pins=[path.join(__dirname,'progress_end_reference.cjs'),__filename,fixturePath].map(p=>({file:path.basename(p),
    bytes:fs.statSync(p).size,sha256:require('node:crypto').createHash('sha256').update(fs.readFileSync(p)).digest('hex')}));
  const result={scope:'Eight pure-reference groups using an atomic memory fixture; no game source executed or patched.',
    groups:results.length,allNarrowAssertionsPassed:true,referenceSchema:1,mapCatalog:CATALOG,sourcePins:pins,results,
    limitations:['Atomicity and serial ordering are supplied by AtomicFixture, not verified IndexedDB behavior.',
      'Fixture amounts 10/6/1/4 and fixtureToken are synthetic, not game rewards, prices or normal-player balances.',
      'Map completion validator trusts declared fixture events; no full combat entity capture, boss/drop reward settlement or actual-source authenticity proof.',
      'Declared proof flags only; no source parsing, backup, writer stop, migration/import or transition authorization.',
      'Legacy finalized end markers and account state are preserved; low legacy S.gems is not inferred to be an unpaid balance.',
      'No browser/device/crash, latest c14 or full Q04 verification.',
      'No actual 1000-round termination or normal-end legitimacy proof; R4 map index remains 9 for a 1100-round map boss.',
      'No production receipt retention/garbage collection or tombstone lifecycle implemented.']};
  const output=path.resolve(process.argv[3]||path.join(__dirname,'progress_end_reference_results.json'));
  fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
  console.log(JSON.stringify({groups:results.length,allNarrowAssertionsPassed:true,outputFile:path.basename(output)}));
})().catch(e=>{console.error(e);process.exitCode=1;});
