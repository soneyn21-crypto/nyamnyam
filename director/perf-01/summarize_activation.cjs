'use strict';
// Regenerate the small publication digest from the full local probe output.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const input=process.argv[2]||path.join(__dirname,'r4_activation_results.json');
const output=process.argv[3]||path.join(__dirname,'activation_digest.json');
const r=JSON.parse(fs.readFileSync(input,'utf8'));
assert.equal(r.scenarios.length,r.observations.scenarioCount);
assert.equal(r.scenarios.reduce((a,s)=>a+s.samples.length,0),r.observations.sampleCount);
assert.equal(r.scenarios.reduce((a,s)=>a+s.castCount,0),r.observations.sampledSignatureCount);
function sums(list){return{conditions:list.length,samples:list.reduce((a,s)=>a+s.samples.length,0),
  signatures:list.reduce((a,s)=>a+s.castCount,0),enhanced:list.reduce((a,s)=>a+s.enhancedCount,0),
  non100Conditions:list.filter(s=>s.enhancedFraction!==1).map(s=>({board:s.board,comp:s.composition,env:s.environment,rate:s.enhancedFraction}))};}
for(const s of r.scenarios.filter(s=>s.location==='corner')){
  const center=r.scenarios.find(c=>c.location==='center'&&c.density===s.density&&c.board===s.board&&c.composition===s.composition&&c.environment===s.environment);
  assert.ok(center);
  const roster=x=>x.samples[0].actors.map(a=>[a.unitId,a.width,a.height].join(':')).sort();
  assert.deepEqual(roster(center),roster(s));assert.equal(center.samples[0].usedCells,s.samples[0].usedCells);
}
const digest={basis:r.experiment,sourceHashes:r.sourceHashes,observations:r.observations,
  centerFull:sums(r.scenarios.filter(s=>s.location==='center'&&s.density==='full')),
  cornerFull:sums(r.scenarios.filter(s=>s.location==='corner')),
  centerSlowPartial:r.scenarios.filter(s=>s.location==='center'&&s.density==='partial'&&s.composition==='slowLegendary')
    .map(({board,environment,castCount,enhancedCount,enhancedFraction,samples})=>({board,environment,castCount,enhancedCount,enhancedFraction,helperCount:samples[0].azure[0].helpers.length})),
  sameRosterCheck:'Each full-board center/corner pair uses the same repeating roster and footprint total; order changes positions only.'};
fs.writeFileSync(output,JSON.stringify(digest,null,2)+'\n');
console.log(JSON.stringify({conditions:r.observations.scenarioCount,signatureCount:r.observations.sampledSignatureCount,centerFull: digest.centerFull,cornerNon100Conditions:digest.cornerFull.non100Conditions.length}));
