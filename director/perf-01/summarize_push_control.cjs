'use strict';
// Rebuild the compact publication digest from the full local trace; no source files needed.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const input=process.argv[2]||path.join(__dirname,'push_control_results.json');
const raw=fs.readFileSync(input),result=JSON.parse(raw),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const external=s=>s.origin.startsWith('wave:')||s.origin.startsWith('round:');
const compact=result.runs.map(run=>{
 const s=result.summaries.find(x=>x.id===run.spec.id&&x.push===run.distance),keys=new Set(run.trace.spawns.filter(external).map(x=>x.key));
 assert.equal(new Set(run.trace.spawns.map(x=>x.key)).size,run.trace.spawns.length,'birth keys must be unique');
 const dead=new Set(run.trace.kills.map(x=>x.key)),counts={};for(const k of run.trace.kills)counts[k.key]=(counts[k.key]||0)+1;
 return{...s,externalSpawns:keys.size,externalUniqueKills:[...keys].filter(k=>dead.has(k)).length,
  externalSurvivors:run.end.mons.filter(m=>m.hp>0&&keys.has(m.key)).length,endogenousSpawns:run.trace.spawns.length-keys.size,
  repeatedDeathIds:Object.values(counts).filter(n=>n>1).length};
});
const comparisons=[];for(const id of new Set(compact.map(x=>x.id))){const rows=compact.filter(x=>x.id===id),zero=rows.find(x=>x.push===0);
 assert.deepEqual(rows.map(x=>x.push).sort((a,b)=>a-b),[0,20,40]);assert.equal(new Set(rows.map(x=>x.scheduledSpawnHash)).size,1,'exogenous waves must match');
 comparisons.push({id,sameExogenousWaveform:true,rows:rows.map(r=>({push:r.push,deltaAgainstZero:{
  meanLivingWeight:r.meanLivingWeight-zero.meanLivingWeight,basicLaunches:r.basicLaunches-zero.basicLaunches,
  positiveDamageImpacts:r.positiveDamageImpacts-zero.positiveDamageImpacts,externalUniqueKills:r.externalUniqueKills-zero.externalUniqueKills,
  externalSurvivors:r.externalSurvivors-zero.externalSurvivors,rangePairSeconds:r.rangePairSeconds-zero.rangePairSeconds},
  caution:'Count differences include changed targets, combat RNG consumption and endogenous splitting; extra shots or longer range exposure alone do not establish a benefit.'}))});
}
const examples=[];for(const run of result.runs.filter(r=>r.distance===40)){
 const range=[];for(const sig of run.trace.signatures)for(const t of sig.targets){if(!t.aliveAfter||t.boss)continue;
  const enter=t.rangeAfter.filter(x=>!t.rangeBefore.includes(x)),leave=t.rangeBefore.filter(x=>!t.rangeAfter.includes(x));
  if((enter.length||leave.length)&&range.length<3)range.push({time:sig.time,source:sig.anchor,...t,enteredAnchors:enter,leftAnchors:leave});}
 examples.push({id:run.spec.id,rangeChanges:range,wraps:run.trace.wraps.slice(0,2),
  signatureOnAccumulatedLap:run.trace.signatures.filter(s=>s.targets.some(t=>t.pBefore>=run.initial.pathLength)).slice(0,1)});
}
const output={scope:result.scope,sourceHashes:result.sourceHashes,rawSha256:sha(raw),rawBytes:raw.length,intervention:result.intervention,
 fixture:result.fixture,parity:result.parity,summaries:compact,comparisons,examples,
 deathBoundaryArtifact:'defeat_boundary_results.json',minimalRepairArtifact:'death_fix_comparison_results.json',
 conclusion:'Keep A push balance undecided. Two native death/failure-order defects precede control tuning. Existing 7-slot prototype remains unapplied.'};
const out=process.argv[3]||path.join(__dirname,'push_control_digest.json');fs.writeFileSync(out,JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({rows:compact.length,comparisonGroups:comparisons.length,rawSha256:output.rawSha256,rawBytes:raw.length,digestBytes:fs.statSync(out).size}));
