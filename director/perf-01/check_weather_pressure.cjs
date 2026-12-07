'use strict';
// Independent executable contract checks; no game source or assets are included.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { WeatherPressure } = require('./weather_pressure_model.cjs');
const results = [];
function check(name, fn) { fn(); results.push({ name, result: 'passed' }); }
function fixture(options = {}) {
  const m = new WeatherPressure(options);
  m.addActor({ id: 1, unitId: 'u59', anchor: 8, width: 2 });
  m.addActor({ id: 2, unitId: 'helper', anchor: 7 });
  m.addTarget({ id: 1 });
  return m;
}
function charge(m, sourceId = 2, n = 6) {
  for (let i = 0; i < n; i++) {
    const seq = m.attackHighWater + 1;
    m.launch({ seq, sourceId }); m.hit({ seq, hpDamage: 1 }); m.retireAttack(seq);
  }
}
function cast(m, casterId = 1, targets = [1]) {
  const seq = m.castHighWater + 1;
  return { seq, ...m.commitSignature({ seq, casterId, targets }) };
}
function release(m, c, targetId = 1) { return m.resolveSignatureHit({ seq: c.seq, targetId }); }
check('solo Azure never charges from its own basic attacks', () => {
  const m = fixture(); m.removeActor(2); charge(m, 1, 30); assert.equal(m.pressure.get(1).length, 0);
});
check('legacy anchor adjacency includes diagonals but not far giant-body edge', () => {
  const m = fixture(); m.removeActor(2);
  m.addActor({ id: 3, unitId: 'helper', anchor: 3 });
  m.addActor({ id: 4, unitId: 'helper', anchor: 10 });
  charge(m, 4); assert.equal(m.pressure.get(1).length, 0);
  charge(m, 3); assert.equal(m.pressure.get(1).length, 6);
});
check('placement rejects overlap, offboard and reused entity identity', () => {
  const m = fixture();
  assert.throws(() => m.addActor({ id: 3, unitId: 'helper', anchor: 9 }), /overlapping/);
  assert.throws(() => m.addActor({ id: 3, unitId: 'helper', anchor: 23, width: 2 }), /illegal/);
  m.removeActor(2); assert.throws(() => m.addActor({ id: 2, unitId: 'helper', anchor: 7 }), /reuse/);
});
check('non-primary proc, chain, DoT, reflect and summon sources do not charge', () => {
  const m = fixture();
  for (const kind of ['proc','chain','dot','reflect','pet','temporaryClone']) {
    const seq = m.attackHighWater + 1; m.launch({ seq, sourceId: 2, kind }); m.hit({ seq, hpDamage: 1 });
  }
  m.removeActor(2); m.addActor({ id: 3, unitId: 'helper', anchor: 7, temporary: true }); charge(m, 3);
  m.removeActor(3); m.addActor({ id: 4, unitId: 'helper', anchor: 7, ownerKind: 'pet' }); charge(m, 4);
  assert.equal(m.pressure.get(1).length, 0);
});
check('multi-hit and AoE credit once per attack and recipient even after consumption', () => {
  const m = fixture(); charge(m, 2, 5); const seq = m.attackHighWater + 1;
  m.launch({ seq, sourceId: 2 }); for (let i = 0; i < 10; i++) m.hit({ seq, hpDamage: 1 });
  assert.equal(m.pressure.get(1).length, 6); assert.equal(cast(m).enhanced, true);
  m.hit({ seq, hpDamage: 1 }); assert.equal(m.pressure.get(1).length, 0);
  m.retireAttack(seq); assert.equal(m.launch({ seq, sourceId: 2 }).accepted, false);
});
check('zero damage, dodge and old-dead targets do not consume the first-valid-hit opportunity', () => {
  const m = fixture(); m.launch({ seq: 1, sourceId: 2 });
  m.hit({ seq: 1 }); m.hit({ seq: 1, targetWasAlive: false, hpDamage: 20 });
  assert.equal(m.pressure.get(1).length, 0);
  m.hit({ seq: 1, hpDamage: 1 }); assert.equal(m.pressure.get(1).length, 1);
});
check('shield absorption and lethal primary damage are valid resolved hits', () => {
  const m = fixture(); m.launch({ seq: 1, sourceId: 2 }); m.hit({ seq: 1, shieldDamage: 3 });
  m.launch({ seq: 2, sourceId: 2 }); m.hit({ seq: 2, targetWasAlive: true, hpDamage: 4 });
  assert.equal(m.pressure.get(1).length, 2);
});
check('launch eligibility survives source removal and source-cell reuse', () => {
  const m = fixture(); m.launch({ seq: 1, sourceId: 2 }); m.removeActor(2);
  m.addActor({ id: 3, unitId: 'different-helper', anchor: 7 });
  m.hit({ seq: 1, hpDamage: 1 }); assert.equal(m.pressure.get(1).length, 1);
  assert.equal(m.attacks.get(1).sourceId, 2);
});
check('removed recipient and cell replacement cannot inherit pending eligibility', () => {
  const m = fixture(); m.launch({ seq: 1, sourceId: 2 }); m.removeActor(1);
  m.addActor({ id: 3, unitId: 'u59', anchor: 8, width: 2 });
  m.hit({ seq: 1, hpDamage: 1 }); assert.equal(m.pressure.get(3).length, 0);
});
check('moves after launch neither erase eligibility nor grant new eligibility', () => {
  const m = fixture(); m.launch({ seq: 1, sourceId: 2 }); m.moveActor(2, 23);
  m.hit({ seq: 1, hpDamage: 1 }); assert.equal(m.pressure.get(1).length, 1);
  const launch = m.launch({ seq: 2, sourceId: 2 }); assert.equal(launch.accepted, false);
  m.moveActor(2, 7); m.hit({ seq: 2, hpDamage: 1 }); assert.equal(m.pressure.get(1).length, 1);
});
check('window is open at t-W and closed at t; exact two-second boundary expires', () => {
  const m = fixture(); charge(m); m.advanceTo(59); assert.equal(m.pressure.get(1).length, 6);
  m.advanceTo(60); assert.equal(m.pressure.get(1).length, 0);
});
check('queue stores last N hits, including repeated same-tick times', () => {
  const m = fixture(); charge(m); m.advanceTo(59); charge(m); assert.equal(m.pressure.get(1).length, 6);
  m.advanceTo(60); assert.deepEqual(m.pressure.get(1), [59,59,59,59,59,59]);
});
check('pause freezes pressure and CC combat time without adding wall-time debt', () => {
  const m = fixture(); charge(m); release(m, cast(m)); charge(m); const before = m.capture();
  m.paused = true; assert.equal(m.advanceTo(30000), 0); m.paused = false;
  assert.deepEqual(m.capture(), before); m.advanceTo(59); assert.equal(m.pressure.get(1).length, 6);
});
check('gameplay events delivered during pause make no mutation and may resume with the same identity', () => {
  const m=fixture();charge(m);const c=cast(m);m.launch({seq:7,sourceId:2});m.paused=true;const before=m.capture();
  m.launch({seq:8,sourceId:2});m.hit({seq:7,hpDamage:1});m.commitSignature({seq:2,casterId:1,targets:[1]});release(m,c);
  assert.deepEqual(m.capture(),before);m.paused=false;assert.deepEqual(m.hit({seq:7,hpDamage:1}).credited,[1]);
  assert.equal(release(m,c).extraPush,20);assert.equal(m.launch({seq:8,sourceId:2}).accepted,true);
});
check('invalid signature targets preserve charge; insufficient charge still casts base skill', () => {
  const m = fixture(); charge(m); assert.equal(cast(m, 1, []).committed, false);
  assert.equal(m.pressure.get(1).length, 6); assert.equal(cast(m).enhanced, true);
  charge(m, 2, 5); const c = cast(m); assert.equal(c.enhanced, false); assert.equal(c.damageMultiplier, 1);
  assert.equal(m.pressure.get(1).length, 5);
});
check('duplicate commit cannot consume charge twice', () => {
  const m = fixture(); charge(m); const c = cast(m); charge(m);
  assert.equal(m.commitSignature({ seq: c.seq, casterId: 1, targets: [1] }).committed, false);
  assert.equal(m.pressure.get(1).length, 6);
});
check('other Azure may contribute but each Azure excludes itself', () => {
  const m = fixture(); m.addActor({ id: 3, unitId: 'u59', anchor: 14, width: 2 });
  charge(m, 1); assert.equal(m.pressure.get(1).length, 0); assert.equal(m.pressure.get(3).length, 6);
  charge(m, 3); assert.equal(m.pressure.get(1).length, 6);
});
check('one normal attack may credit two eligible Azure recipients once each', () => {
  const m = fixture(); m.addActor({ id: 3, unitId: 'u59', anchor: 14, width: 2 });
  assert.deepEqual(m.launch({ seq: 1, sourceId: 2 }).recipients, [1,3]);
  assert.deepEqual(m.hit({ seq: 1, hpDamage: 1 }).credited, [1,3]);
  assert.deepEqual(m.hit({ seq: 1, hpDamage: 1 }).credited, []);
});
check('same-tick signature commit precedes shot impacts in the R4 event schedule', () => {
  const m = fixture(); charge(m, 2, 5); m.launch({ seq: 6, sourceId: 2 });
  assert.equal(cast(m).enhanced, false); m.hit({ seq: 6, hpDamage: 1 });
  assert.equal(m.pressure.get(1).length, 6);
});
check('shared target extra budget permits 20,20,0 across serialized simultaneous Azure casts', () => {
  const m = fixture(); m.addActor({ id: 3, unitId: 'u59', anchor: 14, width: 2 });
  charge(m); const a = cast(m, 1), b = cast(m, 3); charge(m); const c = cast(m, 1);
  assert.deepEqual([a,b,c].map(x => release(m, x).extraPush), [20,20,0]);
  assert.equal(m.cc.get(1).reduce((s,x) => s+x.distance,0),40);
  assert.equal(m.casts.get(c.seq).enhanced, true);
});
check('extra cap exhaustion does not remove the enhanced damage multiplier', () => {
  const m = fixture(); for(let i=0;i<3;i++){charge(m);const r=release(m,cast(m));assert.equal(r.damageMultiplier,1.25);assert.equal(r.extraPush,i<2?20:0);}
});
check('baseline 40 is outside the extra budget; actual path clamp only consumes applied extra', () => {
  const m = fixture(); m.updateTarget(1,{position:45}); charge(m);
  const c = cast(m); m.updateTarget(1,{position:5}); // caller applied legacy base 40
  assert.equal(release(m,c).extraPush,5); assert.equal(m.cc.get(1)[0].distance,5);
  m.updateTarget(1,{position:100}); charge(m); assert.equal(release(m,cast(m)).extraPush,20);
  assert.equal(m.cc.get(1).reduce((s,x)=>s+x.distance,0),25);
});
check('bosses and post-damage dead targets have no extra push', () => {
  const m=fixture();m.addTarget({id:2,boss:true});charge(m);assert.equal(release(m,cast(m,1,[2]),2).extraPush,0);
  charge(m);const c=cast(m);m.updateTarget(1,{alive:false});assert.equal(release(m,c).extraPush,0);assert.equal(m.cc.size,0);
});
check('duplicate target impact cannot spend extra CC twice', () => {
  const m=fixture();charge(m);const c=cast(m);assert.equal(release(m,c).extraPush,20);assert.equal(release(m,c).extraPush,0);
});
check('extra budget is per target and expires exactly at its own two-second boundary', () => {
  const m=fixture();m.addTarget({id:2});charge(m);const c=cast(m,1,[1,2]);
  assert.equal(release(m,c,1).extraPush,20);assert.equal(release(m,c,2).extraPush,20);
  charge(m);release(m,cast(m));m.advanceTo(59);charge(m);assert.equal(release(m,cast(m)).extraPush,0);
  m.advanceTo(60);charge(m);assert.equal(release(m,cast(m)).extraPush,20);
});
check('checkpoint deep copy preserves pending identity, dedup, pressure, casts and CC', () => {
  const m=fixture();charge(m);const c=cast(m);release(m,c);charge(m,2,2);
  const seq=m.attackHighWater+1;m.launch({seq,sourceId:2});m.hit({seq,hpDamage:1});
  const pending=m.attackHighWater+1;m.launch({seq:pending,sourceId:2});
  const snapshot=m.capture(),frozen=JSON.stringify(snapshot),restored=WeatherPressure.restore(snapshot);
  m.moveActor(2,23);m.updateTarget(1,{position:200});assert.equal(JSON.stringify(snapshot),frozen);
  const control=WeatherPressure.restore(snapshot);
  for(const x of [control,restored]){x.hit({seq,hpDamage:1});x.hit({seq:pending,hpDamage:1});x.advanceTo(1);charge(x,2,2);release(x,cast(x));}
  assert.deepEqual(restored.capture(),control.capture());assert.equal(JSON.stringify(snapshot),frozen);
  assert.notEqual(restored.actors.get(1),snapshot.actors[0][1]);
});
check('wrong-run and retired callbacks do not mutate gameplay state', () => {
  const m=fixture();m.launch({seq:1,sourceId:2});const before=m.capture();
  m.hit({runId:'other',seq:1,hpDamage:1});m.commitSignature({runId:'other',seq:1,casterId:1,targets:[1]});
  assert.deepEqual(m.capture(),before);m.retireAttack(1);assert.equal(m.hit({seq:1,hpDamage:1}).credited.length,0);
  const newRun=fixture({runId:'new-run'});assert.equal(newRun.pressure.get(1).length,0);
});
check('wrong simulation epoch is rejected on all gameplay event APIs; same-run restore remains valid', () => {
  const m=fixture({simulationEpoch:7});charge(m);const c=cast(m);m.launch({seq:7,sourceId:2});const before=m.capture();
  m.launch({simulationEpoch:6,seq:8,sourceId:2});m.hit({simulationEpoch:6,seq:7,hpDamage:1});
  m.commitSignature({simulationEpoch:6,seq:2,casterId:1,targets:[1]});m.resolveSignatureHit({simulationEpoch:6,seq:c.seq,targetId:1});
  assert.deepEqual(m.capture(),before);const restored=WeatherPressure.restore(before);assert.equal(restored.simulationEpoch,7);
  assert.deepEqual(restored.hit({simulationEpoch:7,seq:7,hpDamage:1}).credited,[1]);
  assert.equal(restored.resolveSignatureHit({simulationEpoch:7,seq:c.seq,targetId:1}).extraPush,20);
});
check('render scene changes have no gameplay API and same combat events yield identical state', () => {
  const a=fixture(),b=fixture();for(let t=1;t<=100;t++){for(const m of [a,b]){m.advanceTo(t);if(t%7===0)charge(m,2,1);if(t%43===0)release(m,cast(m));}}
  assert.deepEqual(a.capture(),b.capture());
});
check('active attack overflow fails before losing the attack identity', () => {
  const m=fixture({maxAttacks:1});m.launch({seq:1,sourceId:2});const before=m.capture();
  assert.throws(()=>m.launch({seq:2,sourceId:2}),/attack-budget/);assert.deepEqual(m.capture(),before);
  m.retireAttack(1);assert.equal(m.launch({seq:2,sourceId:2}).accepted,true);
});
check('active cast overflow fails before charge consumption or cast identity advance', () => {
  const m=fixture({maxCasts:1});charge(m);cast(m);charge(m);const before=m.capture();
  assert.throws(()=>cast(m),/cast-budget/);assert.deepEqual(m.capture(),before);
});
check('tiny same-tick clamped pushes aggregate into one bounded per-target ledger entry', () => {
  const m=fixture();for(let i=0;i<50;i++){m.updateTarget(1,{position:.1});charge(m);release(m,cast(m));}
  assert.equal(m.cc.get(1).length,1);assert.ok(Math.abs(m.cc.get(1)[0].distance-5)<1e-10);
});
check('unsupported checkpoint is rejected without modifying the supplied snapshot', () => {
  const s=fixture().capture();s.schema=9;const before=JSON.stringify(s);
  assert.throws(()=>WeatherPressure.restore(s),/unsupported-checkpoint/);assert.equal(JSON.stringify(s),before);
});
const out={experiment:'independent B-prime bounded reference contract',claimScope:'These checks validate only the authored reference model, not integration, balance, fun, real DPS or win rate.',fixture:{N:6,WCombatSeconds:2,damageMultiplier:1.25,basePushOutsideModel:40,extraPush:20,sharedExtraCap:40,WccCombatSeconds:2},count:results.length,results};
fs.writeFileSync(path.join(__dirname,'boundary_results.json'),JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({count:results.length,passed:results.length,scope:out.claimScope}));
