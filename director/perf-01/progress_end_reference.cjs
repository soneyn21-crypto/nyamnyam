'use strict';
// Original PURE reference planners. No game code, migration writer or storage adapter.
// All schema numbers, mode labels and settlement amounts belong to this fixture protocol.
const {createHash}=require('node:crypto');
const clone=x=>structuredClone(x);
function canonical(x){
  if(x===null||typeof x==='string'||typeof x==='boolean')return JSON.stringify(x);
  if(typeof x==='number'&&Number.isFinite(x))return JSON.stringify(x);
  if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';
  if(x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype)
    return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
  throw Error('Finite JSON values required');
}
const hash=x=>createHash('sha256').update(canonical(x)).digest('hex');
const REF_SCHEMA=1,CATALOG='R4-MAPS-index-0..9-v1',NORMAL='normal-reference';
const POLICY='fixture-end-policy-v1',CURRENCY='fixtureToken';
const MAP_IDS=Object.freeze(Array.from({length:10},(_,i)=>i));
const STARTS=Object.freeze(MAP_IDS.map(i=>i*100+1));
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const textId=x=>typeof x==='string'&&x.length>0&&x.length<=200;
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const sorted=x=>[...new Set(x)].sort((a,b)=>a-b);
const legacyRequiredStarts=n=>STARTS.slice(0,Math.min(n+1,STARTS.length));
const same=(a,b)=>hash(a)===hash(b);
const outcome=(status,reason,extra={})=>({status,reason,...extra});
const reject=reason=>outcome('rejected',reason);
const runKey=id=>'run:'+id;
const txKey=id=>'tx:'+id;
const meaning=c=>({profileId:c.profileId,kind:c.kind,body:c.body});
const bossKey=(profileId,c)=>'boss:'+hash({profileId,runId:c.runId,simulationEpoch:c.simulationEpoch,bossInstanceId:c.bossInstanceId});

function sourceError(c){
  if(!object(c)||c.kind!=='mapBossCompletion'||c.catalogVersion!==CATALOG||c.modeId!==NORMAL)return 'invalid-map-source-kind-catalog-or-mode';
  // R4 keeps map index 9 beyond round 1000; do not invent a 1000-round upper bound.
  if(!MAP_IDS.includes(c.mapId)||!nat(c.originRound)||c.originRound<100||c.originRound%100!==0||
    c.mapId!==Math.min(9,Math.floor((c.originRound-1)/100)))return 'invalid-map-origin';
  if(!textId(c.runId)||!textId(c.bossInstanceId)||!nat(c.simulationEpoch))return 'invalid-boss-identity';
  return null;
}
function progressError(p){
  const g=p?.progress;
  if(p?.schemaVersion!==REF_SCHEMA||!textId(p.id)||!nat(p.revision)||!g||g.schemaVersion!==REF_SCHEMA||g.catalogVersion!==CATALOG)return 'unsupported-progress-schema';
  if(!Array.isArray(g.legacyCreditedMapIds)||!object(g.verifiedCompletionClaims))return 'invalid-progress-record';
  const legacy=g.legacyRecognition;
  if(legacy===null){if(g.legacyCreditedMapIds.length)return 'legacy-credit-without-origin';}
  else if(!legacy||legacy.kind!=='original-r4-maps'||legacy.version!=='legacy-prefix-v1'||!nat(legacy.originalCount)||legacy.originalCount>10||
    !same(g.legacyCreditedMapIds,MAP_IDS.slice(0,legacy.originalCount)))return 'invalid-legacy-recognition';
  for(const [key,c] of Object.entries(g.verifiedCompletionClaims)){
    if(sourceError(c)||key!==bossKey(p.id,c))return 'invalid-verified-completion-record';
  }
  if(!Array.isArray(p.rights?.startRounds)||p.rights.startRounds.some(x=>!STARTS.includes(x)))return 'invalid-existing-start-grants';
  if(legacy&&legacyRequiredStarts(legacy.originalCount).some(x=>!p.rights.startRounds.includes(x)))return 'legacy-start-grants-missing';
  return null;
}

function projectProgress(profile){
  const error=progressError(profile);if(error)return reject(error);
  const g=profile.progress,actual=sorted(Object.values(g.verifiedCompletionClaims).map(c=>c.mapId));
  const recognized=sorted([...g.legacyCreditedMapIds,...actual]);
  // Existing access is an independent grant. Count is NEVER expanded into a start prefix.
  const newStarts=actual.map(i=>(i+1)*100+1).filter(x=>STARTS.includes(x));
  return {status:'projected',catalogVersion:CATALOG,legacyCreditedMapIds:clone(g.legacyCreditedMapIds),
    verifiedCompletedMapIds:actual,recognizedMapIds:recognized,recognizedCount:recognized.length,
    mountConditionCount:recognized.length,startRounds:sorted([...profile.rights.startRounds,...newStarts]),
    rights:clone(profile.rights),equippedMountId:profile.equippedMountId,
    evidenceLabel:'Legacy recognition and verified completion remain distinct.'};
}

function planMapCompletion(profile,run,claim,{validateDomain}={}){
  const error=progressError(profile)||sourceError(claim);if(error)return reject(error);
  if(run?.schemaVersion!==REF_SCHEMA||run.kind!=='reference-new-run'||run.status!=='active')return reject('not-a-supported-new-run');
  if(run.runId!==claim.runId||run.simulationEpoch!==claim.simulationEpoch||run.modeId!==claim.modeId||run.catalogVersion!==claim.catalogVersion)
    return reject('claim-run-source-mismatch');
  const key=bossKey(profile.id,claim),old=profile.progress.verifiedCompletionClaims[key];
  if(old)return same(old,claim)?outcome('alreadyRecorded','same-boss-completion',{bossClaimId:key,bossInstanceStatus:'recorded',
    rewardDecision:'requires-authoritative-reward-receipt'}):reject('boss-identity-reused');
  if(typeof validateDomain!=='function')return reject('map-domain-validator-required');
  const snapshot={profile:clone(profile),run:clone(run)},domain=validateDomain(clone(claim),clone(snapshot));
  if(!domain||domain.then||domain.ok!==true||domain.snapshotDigest!==hash(snapshot)||domain.claimDigest!==hash(claim))return reject('unverified-map-domain');
  if(profile.revision===Number.MAX_SAFE_INTEGER)return reject('revision-overflow');
  const nextProfile=clone(profile);
  nextProfile.progress.verifiedCompletionClaims[key]=clone(claim);
  nextProfile.revision++;
  return outcome('planned','verified-progress-evidence-only',{nextProfile,bossClaimId:key,bossInstanceStatus:'new',
    rewardDecision:'requires-authoritative-reward-receipt',
    rewardScope:'Instance observation only. No boss/drop payment decision, reward receipt or combat capture is committed here.',
    projection:projectProgress(nextProfile)});
}

function classifyLegacyPreparation(e){
  const base={writerTransitionAuthorized:false,resumeExecutionAuthorized:false,migrationExecuted:false,
    legacyFinalizedRunPolicy:'Preserve confirmed legacy end/account state; do not infer unpaid amounts or repay an ended legacy run.'};
  if(!object(e)||e.sourceKind!=='original-r4-maps')return {...base,status:'reconcile',reason:'not-original-legacy-source'};
  if(e.metaSchema!=='r4-observed-legacy')return {...base,status:'reconcile',reason:'unsupported-or-future-legacy-schema'};
  if(e.metaRunLinksVerified!==true)return {...base,status:'reconcile',reason:'unverified-meta-run-pair'};
  if(e.activeRun?.schemaVersion===2)return {...base,status:'limitedLegacyResume',reason:'active-v2-not-convertible'};
  if(e.activeRun!==null)return {...base,status:'reconcile',reason:'ambiguous-active-run'};
  const required=['ledgerClosedAndVerified','originalPreserved','oldWriterStopped','newRunBoundary'];
  const missing=required.filter(k=>e[k]!==true);
  if(missing.length)return {...base,status:'reconcile',reason:'unproven-preparation-boundary',missing};
  if(!nat(e.originalMaps)||e.originalMaps>10||!Array.isArray(e.existingStartGrants)||e.existingStartGrants.some(x=>!STARTS.includes(x)))
    return {...base,status:'reconcile',reason:'ambiguous-legacy-values-or-grants'};
  return {...base,status:'eligibleForPlanOnly',reason:'declared-evidence-complete',
    recognitionPreview:{schemaVersion:REF_SCHEMA,catalogVersion:CATALOG,
      legacyRecognition:{kind:'original-r4-maps',version:'legacy-prefix-v1',originalCount:e.originalMaps},
      legacyCreditedMapIds:MAP_IDS.slice(0,e.originalMaps),
      retainedStartGrants:sorted([...legacyRequiredStarts(e.originalMaps),...e.existingStartGrants])},
    limitation:'Classifier accepts declared proof flags; it does not stop an old writer, preserve originals or migrate data.'};
}

function validEndEnvelope(c){
  return object(c)&&c.kind==='normalRunEnd'&&textId(c.txId)&&textId(c.profileId)&&nat(c.expectedRevision)&&nat(c.writerEpoch)&&object(c.body)&&textId(c.body.runId);
}
function endPlan(current,command,{validateDomain}={}){
  if(!validEndEnvelope(command))return reject('invalid-end-envelope');
  let s,c,digest;
  try{s=clone(current);c=clone(command);digest=hash(meaning(c));hash(s);}catch{return reject('unsupported-json-state-or-command');}
  const request={profileId:c.profileId,txId:c.txId,digest};
  const finish=r=>({...r,request});
  const p=s.profile,b=c.body,k=runKey(b.runId);
  if(p?.id!==c.profileId)return finish(reject('profile-mismatch'));
  if(p.schemaVersion!==REF_SCHEMA)return finish(reject('unsupported-profile-schema'));
  if(['receipts','endReceipts','runTombstones','ledgers'].some(k=>!object(s[k])))return finish(reject('unknown-receipt-or-ledger-state'));
  if(c.commandDigest&&c.commandDigest!==digest)return finish(reject('digest-mismatch'));
  const old=own(s.receipts,txKey(c.txId))?s.receipts[txKey(c.txId)]:null;
  // Receipt precedes revision, writer fence, active-run and domain revalidation.
  if(old)return finish(old.schemaVersion===REF_SCHEMA&&old.profileId===p.id&&old.digest===digest?
    outcome('alreadyCommitted','same-command',{receipt:clone(old)}):reject('tx-id-reused-or-unsupported-receipt'));
  const ended=own(s.endReceipts,k)?s.endReceipts[k]:null,tomb=own(s.runTombstones,k)?s.runTombstones[k]:null;
  if(ended||tomb){
    const ledger=s.ledgers?.[k];
    if(!ended||!tomb||ended.schemaVersion!==REF_SCHEMA||tomb.schemaVersion!==REF_SCHEMA||ended.profileId!==p.id||
      ended.runId!==b.runId||tomb.runId!==b.runId||ended.txId!==tomb.endTxId||ended.digest!==tomb.digest||
      ledger?.status!=='closed'||ledger.endTxId!==ended.txId||ledger.paid!==ended.gross)
      return finish(reject('inconsistent-finalized-run-reconcile'));
    return finish(ended.digest===digest?outcome('conflict','other-transaction-already-ended-this-run',{originalEndReceipt:clone(ended)}):
      outcome('conflict','run-ended-with-different-meaning'));
  }
  if(p.writerEpoch!==c.writerEpoch)return finish(outcome('conflict','writer-epoch'));
  if(p.revision!==c.expectedRevision)return finish(outcome('conflict','profile-revision'));
  const r=s.run;
  if(r?.schemaVersion!==REF_SCHEMA||r.kind!=='reference-new-run'||r.status!=='active')return finish(reject('legacy-or-unsupported-active-run'));
  if(!nat(r.simulationEpoch)||!nat(r.checkpointSeq)||!nat(r.accountEventRevision)||!textId(r.rulesVersion))return finish(reject('invalid-run-accounting-identity'));
  if(r.modeId!==NORMAL||r.catalogVersion!==CATALOG)return finish(reject('unsupported-run-mode-or-catalog'));
  for(const key of ['runId','simulationEpoch','rulesVersion','modeId','catalogVersion','checkpointSeq'])
    if(r[key]!==b[key])return finish(outcome('conflict','run-or-checkpoint-identity'));
  const cp=r.capture;
  if(!cp||cp.scope!=='fixture-accounting-boundary'||cp.completeEventBoundary!==true||cp.completeForSettlement!==true||
    cp.checkpointSeq!==r.checkpointSeq||cp.accountEventRevision!==r.accountEventRevision||hash(cp)!==b.captureDigest)
    return finish(reject('incomplete-or-mismatched-settlement-capture'));
  if(!Array.isArray(r.pendingAccountEvents)||r.pendingAccountEvents.length)return finish(reject('unprocessed-account-events'));
  const ledger=s.ledgers?.[k];
  if(!ledger||ledger.status!=='verified'||ledger.runId!==r.runId||ledger.simulationEpoch!==r.simulationEpoch||ledger.modeId!==r.modeId||
    ledger.accountedCheckpointSeq!==r.checkpointSeq||ledger.accountedEventRevision!==r.accountEventRevision||
    ledger.currency!==CURRENCY||ledger.policyVersion!==POLICY||!nat(ledger.paid))return finish(reject('unknown-or-mismatched-paid-ledger'));
  if(b.currency!==CURRENCY||b.policyVersion!==POLICY||!nat(b.expectedGross)||!nat(p.wallet?.[CURRENCY]))return finish(reject('invalid-settlement-meaning-or-wallet'));
  if(typeof validateDomain!=='function')return finish(reject('end-domain-validator-required'));
  const domain=validateDomain(clone(c),clone(s));
  if(!domain||domain.then||domain.ok!==true||domain.snapshotDigest!==hash(s)||domain.runId!==r.runId||domain.captureDigest!==hash(cp)||
    domain.currency!==CURRENCY||domain.policyVersion!==POLICY||!nat(domain.gross)||domain.gross!==b.expectedGross)
    return finish(reject('gross-not-validated-against-authoritative-snapshot'));
  if(ledger.paid>domain.gross)return finish(reject('paid-exceeds-verified-gross'));
  const delta=domain.gross-ledger.paid,nextProfile=clone(p);
  if(!Number.isSafeInteger(nextProfile.wallet[CURRENCY]+delta)||!nat(p.revision)||p.revision===Number.MAX_SAFE_INTEGER)
    return finish(reject('settlement-overflow'));
  nextProfile.wallet[CURRENCY]+=delta;nextProfile.revision++;
  const receipt={schemaVersion:REF_SCHEMA,txId:c.txId,digest,profileId:p.id,kind:c.kind,runId:r.runId,
    simulationEpoch:r.simulationEpoch,modeId:r.modeId,catalogVersion:r.catalogVersion,policyVersion:POLICY,
    checkpointSeq:r.checkpointSeq,captureDigest:hash(cp),currency:CURRENCY,gross:domain.gross,paidBefore:ledger.paid,
    delta,committedRevision:nextProfile.revision,authoritativeSnapshotDigest:hash(s)};
  const nextLedger={...ledger,status:'closed',paid:domain.gross,endTxId:c.txId};
  const tombstone={schemaVersion:REF_SCHEMA,runId:r.runId,simulationEpoch:r.simulationEpoch,modeId:r.modeId,
    endTxId:c.txId,digest,checkpointSeq:r.checkpointSeq};
  const writes=[{stage:'profile',table:'profile',value:nextProfile},
    {stage:'ledger',table:'ledgers',key:k,value:nextLedger},{stage:'endReceipt',table:'endReceipts',key:k,value:receipt},
    {stage:'tombstone',table:'runTombstones',key:k,value:tombstone},
    {stage:'run',table:'run',value:{...r,status:'ended',endTxId:c.txId}},
    {stage:'receipt',table:'receipts',key:txKey(c.txId),value:receipt}];
  return finish(outcome('planned','complete-end-bundle',{writes,receipt,delta,
    limitation:'Pure plan only. All writes require one serializable atomic adapter transaction.'}));
}

module.exports={REF_SCHEMA,CATALOG,NORMAL,POLICY,CURRENCY,MAP_IDS,STARTS,clone,hash,meaning,runKey,txKey,bossKey,
  projectProgress,planMapCompletion,classifyLegacyPreparation,endPlan};
