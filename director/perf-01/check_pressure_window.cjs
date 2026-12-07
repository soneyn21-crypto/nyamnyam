"use strict";
function pressureWindowAudit(){
  // Public exp/v104 7613fcb: data.js u02/u03/u04/u12/u59; game.js 461,476,533-541,898-900.
  // Synthetic periodic hit model, not a game execution; 60 Hz fixture, no projectile travel/HP/actual targeting.
  const Hz=60,N=6,W=120,TRIALS=48,CASTS=40;
  const rates={u02:2.2,u03:1,u04:.5,u12:3.5,u59:1.1};
  const sets={solo:[],oneSlow:["u04"],oneMulti:["u03"],oneTwin:["u02"],oneGatling:["u12"],twoTwin:["u02","u02"],twoGatling:["u12","u12"],fourSlow:["u04","u04","u04","u04"]};
  const fixtures=[{name:"perfect",speed:0,hit:1,mana:0},{name:"miss25",speed:0,hit:.75,mana:0},{name:"globalSpeed50",speed:.5,hit:1,mana:0},{name:"mana100",speed:0,hit:1,mana:1}];
  function period(rate,mul){return Math.ceil(Hz/(rate*mul)-1e-10)}
  function countWindow(q,t){return q.filter(x=>x>t-W&&x<=t)}
  if(countWindow([0,1,120,121],120).join(",")!=="1,120")throw Error("window boundary");
  let results=[];
  for(let f of fixtures)for(let [name,units] of Object.entries(sets)){
    let total=0,full=0,min=1,max=0;
    for(let trial=0;trial<TRIALS;trial++){
      let state=Math.imul(trial+1,0x9e3779b1)>>>0;
      function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
      const cp=period(rates.u59,1+f.speed),manaHits=Math.ceil(100/(10*(1+f.mana)));
      const streams=units.map((id,i)=>{let p=period(rates[id],1+.1+f.speed);return {p,next:i===0?Math.floor(trial*p/TRIALS):Math.floor(random()*p)}});
      let q=[],wins=0;
      for(let k=0;k<CASTS;k++){
        // Existing design contract: first sig at mana cycle 2, subsequent sig every 3.
        const t=(2+3*k)*manaHits*cp;
        for(let s of streams)while(s.next<t){
          // Same-tick hits arriving after cast are not counted for that cast.
          if(random()<f.hit){q.push(s.next)}
          s.next+=s.p;
        }
        q=countWindow(q,t).sort((a,b)=>a-b).slice(-N);
        if(q.length===N){wins++;q=[]}
      }
      total+=CASTS;full+=wins;min=Math.min(min,wins/CASTS);max=Math.max(max,wins/CASTS)
    }
    results.push({fixture:f.name,formation:name,full,total,percent:+(100*full/total).toFixed(2),trialMin:+(100*min).toFixed(2),trialMax:+(100*max).toFixed(2)})
  }
  if(results.some(r=>r.formation==="solo"&&r.full!==0))throw Error("self-charge");
  if(results.find(r=>r.fixture==="perfect"&&r.formation==="oneMulti").full!==0)throw Error("multi-shot double count");
  if(results.find(r=>r.fixture==="perfect"&&r.formation==="oneGatling").full!==TRIALS*CASTS)throw Error("expected saturation counterexample missing");
  return {baseline:"7613fcb08ba458d7ddfcf0fb0f70c59b4d1c8fc0",fixture:{Hz,N,W,TRIALS,CASTS,simulatedCasts:results.reduce((s,r)=>s+r.total,0)},results,limitations:"Synthetic attack/cast cadence only; no live engine, damage, path, range, target survival, actual mana bonuses, RNG or economy. No release parameter recommendation."}
}
console.log(JSON.stringify(pressureWindowAudit(),null,2));
