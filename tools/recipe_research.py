"""Offline five-slot research on a trusted game checkout. Requires Node.js.

python tools/recipe_research.py --samples 100000 > recipes.json

Each row targets one recipe. "hold" keeps just the required copies already
present and rerolls all other slots once, only after natural failure. Each
exchange column uses one optional replacement only if it completes the recipe.
Attempts are iid fresh baskets at the specified wave. Coin quotes
assume fixed economy, paid rolls, no coupons or hero discounts except the
specified method. They exclude ticket acquisition and do not predict a run.
Difficulty bits = -log2(natural probability), separate from current rarity.
Grade and attack metrics are conditional on natural availability, before buffs,
targets, hand bonuses or special effects. Compare roles and skills separately.
No new ID, menu, rarity, power or artwork is installed in the game.
"""
import argparse
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]

JS = r"""
const assert=require('node:assert/strict');
const {exactRanks,engine}=require('./tools/simulate_play.cjs');
const html=require('node:fs').readFileSync('play/index.html','utf8');
function section(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a+start.length);
 assert(a>=0 && b>a,start);
 return html.slice(a,b);
}
// Reuse the simulator's prefix DP before its final reduction to rank totals.
// Prefix ordering matters in LAB because baskets can copy a previous card.
const source=exactRanks.toString(),stop=source.indexOf('const probabilities=');
assert(stop>0 && source.includes('let masses='));
const hands=new Function('assert','return ('+source.slice(0,stop)+'return masses;})')(assert);
const game=new Function('location','candidate','wave','samples','hands','assert',[
 'let tutorialActive=false;',
 section('const M=[[','// Exact next-spin'),
 section('function recipeRarity(r)','const JOKERS='),
 section('function rollCost(s)','function exchangeMethods'),
 section('function rng(s)','function rewardRng'),
 section('function recipeBasePower(r)','\n'),
 section('const COMBAT_ROLES=','function unitInterval'),
 section('function ingredientMask(ids)','\n'),
 'return ('+report.toString()+')()'
].join('\n'));
function report(){
 const lab=RECIPE_LAB,excluded=candidate==='noAbalone'?M.findIndex(([name])=>name==='전복'):-1;
 if(candidate==='noAbalone'){
   // Preserve every other ID, suit and sequence index. drawMat skips tier zero.
   assert(excluded>=18);
   VALUE[excluded]=0;
   WEIGHT[0]=0;
 }
 const recipes=[...RECIPE_POOL,...PANTRY].filter(r=>!r.need.includes(excluded)),newIds=[];
 if(candidate===true){
  // Counterfactual only: copy the existing citrus supply, suit and step.
  const old=M.findIndex(([name])=>name==='오렌지'),id=M.length;
  assert(old>=18 && !M.some(([name])=>name==='한라봉'));
  M.push(['한라봉']);VALUE.push(VALUE[old]);
  INGREDIENT_STEP.push(INGREDIENT_STEP[old]);INGREDIENT_SUIT.push(INGREDIENT_SUIT[old]);
  for(const r of RECIPE_POOL.filter(r=>r.need.includes(old))){
   const proposal={...r,id:'candidate:'+r.id,name:r.name.replace('오렌지','한라봉'),
     need:r.need.map(i=>i===old?id:i),candidateOf:r.id};
   newIds.push(proposal.id);recipes.push(proposal);
  }
 }
 const n=M.length-(excluded>=0?1:0);
 assert(M.length<=32,'game ingredientMask uses 32-bit integers');
 const model={M,VALUE,BASKET_MATCH_RATE,singleDrawProbability};
 const masses=hands(model,wave,lab);
 if(excluded>=0)for(const [k,p] of masses)if(p===0)masses.delete(k);
 const unique=n*(n-1)*(n-2)*(n-3)*(n-4);
 assert.equal(masses.size,n*(n+1)*(n+2)*(n+3)*(n+4)/120);
 const prices=[0,1,2,3].map(t=>{
   const s={exchangeCoupon:t};
   return {id:exchangeLabel(s,t),cap:exchangeCap(s,t),coins:exchangeCost(s,t)};
 });
 const cost=rollCost({economy:'fixed',totalRolls:0});
 // Each bit of a state is a still-missing copy, including repeated pantry IDs.
 // Fresh baskets use the ordered LAB prefix model. Rerolls use drawMat, not
 // drawBasket: unheld slots are independent even in LAB.
 const supply=M.map((_,i)=>singleDrawProbability(i,wave));
 const countBits=x=>{let count=0;for(;x;x&=x-1)count++;return count};
 function heldTrial(row){
   const {r,held}=row,need=r.pantry?[...r.need,...r.need]:r.need;
   const ids=[...new Set(need)];
   const transitions=ids.map(id=>[need.reduce((m,v,i)=>v===id?m|(1<<i):m,0),supply[id]]);
   const missing={},byCount=Array(5).fill(0);
   let success=row.p,spend=0;
   for(const [found,mass] of held){
     // "found" uses ingredient IDs. Local masks below use recipe positions.
     const kept=countBits(found);
     assert(kept<=4);
     byCount[kept]+=mass;
     spend+=mass*rerollCost({hold:Array(kept),rerollCount:0});
     const states=1<<need.length;
     let dp=new Float64Array(states);
     const initial=need.reduce((m,id,i)=>{
       const owned=((found>>>id)&1)&&(!r.pantry||i===0);
       return owned?m:m|(1<<i);
     },0);
     dp[initial]=1;
     for(let draw=kept;draw<5;draw++){
       const next=new Float64Array(states);
       for(let mask=0;mask<states;mask++){
         if(!dp[mask])continue;
         let miss=1;
         for(const [bits,q] of transitions){
           const possible=mask&bits;
           if(!possible)continue;
           next[mask^(possible&-possible)]+=dp[mask]*q;
           miss-=q;
         }
         next[mask]+=dp[mask]*miss;
       }
       dp=next;
     }
     assert(Math.abs(dp.reduce((a,b)=>a+b)-1)<1e-12);
     success+=mass*dp[0];
     need.forEach((id,i)=>{
       const tier=VALUE[id];
       missing[tier]=(missing[tier]||0)+mass*dp[1<<i];
     });
   }
   assert(Math.abs(row.p+byCount.reduce((a,b)=>a+b)-1)<1e-9);
   return {probability:success,paidCoins:(cost+spend)/success,
     ...attempts(success),rerollCoinsPerBasket:spend,holdCountMass:byCount,
     exchange:exchangeReport(success,missing,cost+spend)};
 }
 function attempts(chance){
   assert(chance>0 && chance<=1+1e-9);
   const quantile=q=>chance>=1?1:Math.ceil(Math.log1p(-q)/Math.log1p(-chance));
   return {attempts:1/chance,medianAttempts:quantile(.5),p95Attempts:quantile(.95)};
 }
 function exchangeReport(natural,missing,meanSpend){
   const exchange={};
   for(const {id,cap,coins} of [...prices,{id:'만능 재료',cap:Math.max(...VALUE),coins:0}]){
     let add=0;
     for(const [v,q] of Object.entries(missing))if(+v<=cap)add+=q;
     const chance=natural+add;
     exchange[id]={chance,...attempts(chance),coins:(meanSpend+coins*add)/chance,itemUse:coins?0:add/chance};
   }
   return exchange;
 }
 const ranks=Object.fromEntries(Object.keys(RANK).map(k=>[k,0]));
 const rows=recipes.map(r=>{
   assert(new Set(r.need).size===r.need.length && r.need.length<=5);
   return {r,mask:ingredientMask(r.need),p:0,grades:{},missing:{},held:new Map(),observed:0,observedHeld:0};
 });
 const counts=new Uint8Array(M.length);
 let total=0;
 for(const [key,p] of masses){
  const h=key.split(',').map(Number),mask=ingredientMask(h),rank=rankKey(h);
  total+=p;ranks[rank]+=p;
  counts.fill(0);for(const i of h)counts[i]++;
  for(const row of rows){
   const r=row.r;
   // Pantry recipes require two copies. Ordinary recipes require distinct IDs.
   if(r.pantry && !counts[r.need[0]]){
     row.held.set(0,(row.held.get(0)||0)+p);
     continue;
   }
   const missing=r.pantry?(counts[r.need[0]]===1?row.mask:0):(row.mask&~mask);
   if(missing!==0){
     const found=row.mask&mask;
     row.held.set(found,(row.held.get(found)||0)+p);
   }
   if(missing===0){
    row.p+=p;
    const grade=Math.max(RANK_GRADE[rank],recipeGradeFloor(r));
    row.grades[grade]=(row.grades[grade]||0)+p;
   }else if((missing&(missing-1))===0){
    const tier=VALUE[31-Math.clz32(missing)];
    row.missing[tier]=(row.missing[tier]||0)+p;
   }
  }
 }
 assert(Math.abs(total-1)<1e-9);
 // Common random numbers across targets. Use an independent stream of
 // drawMat values for the same first reroll policy as the exact DP.
 const s={wave,seed:20261212},spin={wave,seed:317601};
 const masks=new Int32Array(6),doubles=new Int32Array(6);
 for(let j=0;j<samples;j++){
  const h=drawBasket(s),mask=ingredientMask(h);
  counts.fill(0);for(const i of h)counts[i]++;
  for(let i=1;i<=5;i++){
    const bit=1<<drawMat(spin);
    masks[i]=masks[i-1]|bit;
    doubles[i]=doubles[i-1]|(masks[i-1]&bit);
  }
  for(const row of rows){
    const found=mask&row.mask;
    if(row.r.pantry?counts[row.r.need[0]]>=2:found===row.mask){
      row.observed++;row.observedHeld++;
    }else if(row.r.pantry){
      if((found?masks[4]:doubles[5])&row.mask)row.observedHeld++;
    }else if(((found|masks[5-countBits(found)])&row.mask)===row.mask)row.observedHeld++;
  }
 }
 const output={};
 for(const row of rows){
  const {r,p,grades,missing,observed}=row;
  assert(p>0 && Math.abs(observed-p*samples)<=6*Math.sqrt(samples*p*(1-p))+3,r.id);
  const interval=baseUnitInterval(r),basePower=recipeBasePower(r);
  const exchange=exchangeReport(p,missing,cost),hold=heldTrial(row);
  hold.observed=row.observedHeld;
  const expected=hold.probability;
  assert(Math.abs(hold.observed-expected*samples)<=6*Math.sqrt(samples*expected*(1-expected))+3,r.id+' hold');
  let dps=0;
  for(const g of Object.keys(grades)){
   grades[g]/=p;
   dps+=grades[g]*basePower*unitGradeFactor(+g)/interval;
  }
  output[r.id]={name:r.name,need:r.pantry?[...r.need,...r.need]:r.need,candidateOf:r.candidateOf,
   role:r.role,skill:r.skill,liveRarity:r.candidateOf?null:recipeRarity(r)||null,
   probability:p,observed,...attempts(p),paidCoins:cost/p,hold,difficultyBits:-Math.log2(p),
   grades,basePower,interval,gradeOnlyDps:dps,exchange};
 }
 if(excluded>=0)delete WEIGHT[0];
 return {wave,lab,candidate:!!candidate,excluded,newIds,samples,seed:20261212,rerollSeed:317601,
  ordered:n**5,unordered:masses.size,orderedDistinct:unique,unorderedDistinct:unique/120,
  ingredients:M.map(([name],i)=>({id:i,name,tier:VALUE[i],suit:INGREDIENT_SUIT[i],
    step:INGREDIENT_STEP[i]+1,probability:supply[i]})).filter(i=>i.id!==excluded),
  weights:WEIGHT,prices,cost,holdCosts:HOLD_COST,ranks,recipes:output};
}
const [samples,scenario]=process.argv.slice(1);
const scenarios={normal:[false,false,1],lab1:[true,false,1],lab2:[true,false,2],
                  citrus1:[true,true,1],citrus2:[true,true,2],
                  noAbalone1:[true,'noAbalone',1],noAbalone2:[true,'noAbalone',2]};
const result={};
for(const [key,[lab,candidate,wave]] of Object.entries(scenarios)){
 if(scenario!=='all'&&scenario!==key)continue;
 const data=game({search:lab?'?recipeLab=1':''},candidate,wave,+samples,hands,assert);
 if(!candidate)assert.equal(data.ingredients.length,engine(lab).M.length);
 const baseline=candidate==='noAbalone'?null:result[candidate?'lab'+wave:'normal'];
 if(baseline)for(const [id,r] of Object.entries(data.recipes)){
  const old=baseline.recipes[id];
  if(old){
   r.relativeChange=r.probability/old.probability-1;
   r.hold.relativeChange=r.hold.probability/old.hold.probability-1;
  }
 }
 if(candidate==='noAbalone'&&result['lab'+wave]){
  for(const [id,old] of Object.entries(data.recipes)){
   const current=result['lab'+wave].recipes[id];
   current.abaloneOnlyChange=current.probability/old.probability-1;
   current.hold.abaloneOnlyChange=current.hold.probability/old.hold.probability-1;
  }
 }
 result[key]=data;
}
console.log(JSON.stringify(result));
"""


def analyze(samples=100000, scenario="all"):
    if scenario not in ("all", "normal", "lab1", "lab2", "citrus1", "citrus2", "noAbalone1", "noAbalone2"):
        raise ValueError("invalid scenario")
    if not isinstance(samples, int) or samples < 1:
        raise ValueError("positive sample count required")
    return json.loads(subprocess.check_output(
        ["node", "-e", JS, str(samples), scenario], cwd=ROOT))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--samples", type=int, default=100000)
    parser.add_argument("--scenario", default="all")
    print(json.dumps(analyze(**vars(parser.parse_args())), ensure_ascii=False))
