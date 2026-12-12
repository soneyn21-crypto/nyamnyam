"""Offline five-slot research on a trusted game checkout. Requires Node.js.

python tools/recipe_research.py --samples 100000 > recipes.json

Each row targets one recipe, no holds/rerolls, one optional exchange only on
a winning hand. Expected attempts are iid at the specified wave. Coin quotes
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
 section('function recipeRarity(r)','const HOLD_COST'),
 section('function rollCost(s)','function exchangeMethods'),
 section('function rng(s)','function rewardRng'),
 section('function recipeBasePower(r)','\n'),
 section('const COMBAT_ROLES=','function unitInterval'),
 section('function ingredientMask(ids)','\n'),
 'return ('+report.toString()+')()'
].join('\n'));
function report(){
 const lab=RECIPE_LAB;
 const recipes=[...RECIPE_POOL,...PANTRY],newIds=[];
 if(candidate){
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
 const n=M.length;
 assert(n<=32,'game ingredientMask uses 32-bit integers');
 const model={M,VALUE,BASKET_MATCH_RATE,singleDrawProbability};
 const masses=hands(model,wave,lab);
 const unique=n*(n-1)*(n-2)*(n-3)*(n-4);
 assert.equal(masses.size,n*(n+1)*(n+2)*(n+3)*(n+4)/120);
 const prices=[0,1,2,3].map(t=>{
   const s={exchangeCoupon:t};
   return {id:exchangeLabel(s,t),cap:exchangeCap(s,t),coins:exchangeCost(s,t)};
 });
 const cost=rollCost({economy:'fixed',totalRolls:0});
 const ranks=Object.fromEntries(Object.keys(RANK).map(k=>[k,0]));
 const rows=recipes.map(r=>{
   assert(new Set(r.need).size===r.need.length && r.need.length<=5);
   return {r,mask:ingredientMask(r.need),p:0,grades:{},missing:{},observed:0};
 });
 const counts=new Uint8Array(n);
 let total=0;
 for(const [key,p] of masses){
  const h=key.split(',').map(Number),mask=ingredientMask(h),rank=rankKey(h);
  total+=p;ranks[rank]+=p;
  counts.fill(0);for(const i of h)counts[i]++;
  for(const row of rows){
   const r=row.r;
   // Pantry recipes require two copies. Ordinary recipes require distinct IDs.
   if(r.pantry && !counts[r.need[0]])continue;
   const missing=r.pantry?(counts[r.need[0]]===1?row.mask:0):(row.mask&~mask);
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
 const s={wave,seed:20261212};
 for(let j=0;j<samples;j++){
  const h=drawBasket(s),mask=ingredientMask(h);
  counts.fill(0);for(const i of h)counts[i]++;
  for(const row of rows)if(row.r.pantry?counts[row.r.need[0]]>=2:(row.mask&mask)===row.mask)row.observed++;
 }
 const output={};
 for(const {r,p,grades,missing,observed} of rows){
  assert(p>0 && Math.abs(observed-p*samples)<=6*Math.sqrt(samples*p*(1-p))+3,r.id);
  const interval=baseUnitInterval(r),basePower=recipeBasePower(r);
  const exchange={};
  for(const {id,cap,coins} of [...prices,{id:'만능 재료',cap:7,coins:0}]){
   let add=0;
   for(const [v,q] of Object.entries(missing))if(+v<=cap)add+=q;
   const chance=p+add;
   exchange[id]={chance,attempts:1/chance,coins:(cost+coins*add)/chance,itemUse:coins?0:add/chance};
  }
  let dps=0;
  for(const g of Object.keys(grades)){
   grades[g]/=p;
   dps+=grades[g]*basePower*unitGradeFactor(+g)/interval;
  }
  output[r.id]={name:r.name,need:r.pantry?[...r.need,...r.need]:r.need,candidateOf:r.candidateOf,
   role:r.role,skill:r.skill,liveRarity:r.candidateOf?null:recipeRarity(r)||null,
   probability:p,observed,attempts:1/p,paidCoins:cost/p,difficultyBits:-Math.log2(p),
   grades,basePower,interval,gradeOnlyDps:dps,exchange};
 }
 return {wave,lab,candidate,newIds,samples,seed:20261212,
  ordered:n**5,unordered:masses.size,orderedDistinct:unique,unorderedDistinct:unique/120,
  ingredients:M.map(([name],i)=>({id:i,name,tier:VALUE[i],suit:INGREDIENT_SUIT[i],
    step:INGREDIENT_STEP[i]+1,probability:singleDrawProbability(i,wave)})),
  weights:WEIGHT,prices,cost,ranks,recipes:output};
}
const [samples,scenario]=process.argv.slice(1);
const scenarios={normal:[false,false,1],lab1:[true,false,1],lab2:[true,false,2],
                  citrus1:[true,true,1],citrus2:[true,true,2]};
const result={};
for(const [key,[lab,candidate,wave]] of Object.entries(scenarios)){
 if(scenario!=='all'&&scenario!==key)continue;
 const data=game({search:lab?'?recipeLab=1':''},candidate,wave,+samples,hands,assert);
 if(!candidate)assert.equal(data.ingredients.length,engine(lab).M.length);
 const baseline=result[candidate?'lab'+wave:'normal'];
 if(baseline)for(const [id,r] of Object.entries(data.recipes)){
  const old=baseline.recipes[id];
  if(old)r.relativeChange=r.probability/old.probability-1;
 }
 result[key]=data;
}
console.log(JSON.stringify(result));
"""


def analyze(samples=100000, scenario="all"):
    if scenario not in ("all", "normal", "lab1", "lab2", "citrus1", "citrus2"):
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
