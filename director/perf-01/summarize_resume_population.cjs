'use strict';
// Self-authored derived-result summary. Does not load or execute game source.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const input=process.argv[2]||path.join(__dirname,'resume_population_results.json');
const output=process.argv[3]||path.join(__dirname,'resume_population_digest.json');
const bytes=fs.readFileSync(input),raw=JSON.parse(bytes);
assert.equal(raw.scenarioCount,4);
const range=(rows,key)=>{const a=rows.map(x=>x[key]);return a.length?[Math.min(...a),Math.max(...a)]:null;};
function group(rows){return{count:rows.length,idRange:range(rows,'id'),hpRange:range(rows,'hp'),maxHpRange:range(rows,'mh'),
 armorRange:range(rows,'armor'),sizeRange:range(rows,'size'),speedRange:range(rows,'speed'),
 explicitOriginCount:rows.filter(x=>x.hasOriginRound).length,stableInstanceIdCount:rows.filter(x=>x.hasStableInstanceId).length};}
function boss(m){return{fixtureLabel:m.label,runtimeId:m.id,type:m.type,p:m.p,hp:m.hp,maxHp:m.mh,armor:m.armor,size:m.size,
 speed:m.speed,skillTimer:m.skillTimer,hasExplicitOrigin:m.hasOriginRound,hasStableInstanceId:m.hasStableInstanceId};}
const digest={scope:'고정한 R4 원본 저장·복원 함수의 네 조건 결과 집계. 추가 실행 없음. 실제 앱·사용자 저장·새 스키마 통합 검증 아님.',
 raw:{file:path.basename(input),bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),publication:'원시 합성 스냅샷은 공개 목록에서 제외. 원본을 적법하게 보유한 실행자가 probe로 재생성 가능.'},
 sourceHashes:raw.sourceHashes,scenarioCount:raw.scenarioCount,
 assumptions:{storage:raw.adapters.storage,initialization:raw.adapters.initialization,environment:raw.adapters.environment,restore:raw.adapters.restore,
  fixtureIdentity:'type와 정수 p가 같은 개체를 이 네 fixture 안에서만 대응시켜 속성 차이를 집계한다. 원래 ID 복원이나 운영 마이그레이션 규칙이 아니다.',
  legalScope:'normal95는 패배 임계치 아래의 외부 스냅샷, 보스 조건은 원본 라운드 전이와 선언한 치명타 입력이다. 실제 웨이브 경과·플레이 생존은 실행하지 않았다.',
  savedWeight:'직렬화된 일반 행 1개를 1, 보스 튜플이 있으면 20으로 계산한 요약이다. 원본 패배 함수의 실행값이 아니다.'},
 cases:raw.cases.map(c=>{
  const count=s=>({normal:s.normal,bosses:s.bosses,livingWeight:s.livingWeight});
  const retained=c.before.monsters.flatMap(b=>{const a=c.after.monsters.find(a=>a.type===b.type&&a.boss===b.boss&&a.p===b.p);return a?[{b,a}]:[];});
  const deltaRange=key=>range(retained.map(({b,a})=>({delta:a[key]-b[key]})),'delta');
  return{id:c.id,sourceStateConstruction:c.sourceStateConstruction,
   before:count(c.before),saved:{version:c.serialized.version,normalRows:c.serialized.normalCount,bossTuplePresent:c.serialized.bossTuplePresent,
    representedWeight:c.serialized.normalCount+(c.serialized.bossTuplePresent?20:0)},after:count(c.after),populationDelta:c.delta,
   pointerBefore:c.before.pointer,pointerAfter:c.after.pointer,
   normalAttributes:{before:group(c.before.monsters.filter(m=>!m.boss)),after:group(c.after.monsters.filter(m=>!m.boss))},
   bossAttributes:{before:c.before.monsters.filter(m=>m.boss).map(boss),after:c.after.monsters.filter(m=>m.boss).map(boss)},
   retainedFixtureComparison:{count:retained.length,runtimeIdsChanged:retained.filter(({b,a})=>b.id!==a.id).length,
    hpDeltaRange:deltaRange('hp'),maxHpDeltaRange:deltaRange('mh'),armorDeltaRange:deltaRange('armor'),sizeDeltaRange:deltaRange('size'),
    originalStableIdRecovered:false,originalBossOriginRecovered:false},
   preservationFlags:{...c.preserved,metaReceiptsExactly:c.preserved.metaExactly,preexistingFixtureEntitlementPreserved:c.metaScope.previousOwnedEntitlementPreserved},
   derivedReceiptObservation:{receiptCount:c.metaScope.receiptCount,receiptLabels:c.metaScope.receiptKeys,
    orphanWrongRewardRemains:c.id==='orphanBoss'?{essence:c.metaScope.essence,x2:c.metaScope.x2,hasCurrentRoundBossReceipt:c.metaScope.receiptKeys.includes('b:100')}:null},
   fullCombatStateParity:c.id==='singleBoss'?'불일치: armor 0.1→0, size 72→62. 수와 HP 대조만 유지.':'검증 통과 아님; 개체 손실 관측.'};
 }),conclusion:raw.conclusion};
fs.writeFileSync(output,JSON.stringify(digest,null,2)+'\n');
console.log(JSON.stringify({file:path.basename(output),scenarioCount:digest.scenarioCount,rawSha256:digest.raw.sha256}));
