'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const input=process.argv[2]||path.join(__dirname,'air_cost_results.json');
const raw=fs.readFileSync(input),r=JSON.parse(raw),all=r.observations;
for(const x of all)assert.ok(Math.abs((x.air.enhancementDamage-x.opportunityCostWithoutBoost)-x.damageDifference)<.1);
function brief(x){return{...x.spec,relativeCoreDifference:x.relativeCoreDifference,
 directSupportLoss:x.supportDirectDamage,remainingBoardCoreLoss:x.otherCoreLossWithoutBoost,extraSignatureDamage:x.air.enhancementDamage,
 normalCoreDamage:x.normal.all,candidateCoreDamage:x.air.all,
 signatureCount:[x.normal.signatureCalls,x.air.signatureCalls],enhancedCount:x.air.enhancedCalls,
 extraDistance:x.air.extraDistance,extraApplications:x.air.extraApplications,
 fixedTraceRequiredSigMultiplier:x.fixedTraceRequiredSigMultiplier,
 armorFullCoverageRelative:x.armorFullCoverageBaseline?x.damageDifferenceWithFullArmorCoverage/x.armorFullCoverageBaseline:null,
 replacedBurnOnlyDifferenceInterval:x.replacedBurnOnlyDifferenceInterval,
 permanentBuffBeforeAfter:{globalSpeed:[x.normal.stats.gs,x.air.stats.gs],mana:[x.normal.stats.mana,x.air.stats.mana],damage:[x.normal.stats.gd,x.air.stats.gd]}};}
const out={scope:r.scope,sourceHashes:r.sourceHashes,raw:{bytes:raw.length,sha256:crypto.createHash('sha256').update(raw).digest('hex')},
 caseCount:all.length,positiveCoreCount:all.filter(x=>x.damageDifference>0).length,negativeCoreCount:all.filter(x=>x.damageDifference<0).length,
 warning:'Positive/negative counts describe only this chosen fixture set. No win rate or total damage bound. Armor and burn envelopes are conditional, not actual uptime.',
 coefficientObservations:r.coefficientObservations,
 partial24:all.filter(x=>x.spec.name==='giant24'&&x.spec.density==='partial').map(brief),
 fullLevel1:all.filter(x=>x.spec.density==='full'&&x.spec.growth==='level1'&&x.spec.orientation==='horizontal').map(brief),
 growthAndRotation:all.filter(x=>x.spec.growth==='regular50'||x.spec.orientation==='vertical').map(brief)};
fs.writeFileSync(path.join(__dirname,'air_cost_digest.json'),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({cases:out.caseCount,positive:out.positiveCoreCount,negative:out.negativeCoreCount,raw:out.raw}));
