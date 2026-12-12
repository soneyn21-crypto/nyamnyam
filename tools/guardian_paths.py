"""python tools/guardian_paths.py balance.json recipes.json > paths.json

G2 direct cooking only, one cook per independent paid hand at fixed wave.
All qualifying sources can be held concurrently. Infinite capacity for
discarding other dishes, no rerolls, exchanges, income, raw merges or deck
bonuses. This measures opportunity cost, not time or actual battle spend.
"""
import json
import math
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

if __package__:
    from . import recipe_research, recipe_compare
else:
    import recipe_research, recipe_compare


# Share recipe_research's exact five-slot prefix expansion and trusted source loader.
JS = recipe_research.JS.split("const game=new Function", 1)[0] + r"""
const dishes=require('node:fs').readFileSync('play/dishes.js','utf8');
const start=dishes.indexOf('const guardians=['),end=dishes.indexOf('function guardianGuide()',start);
assert(start>=0&&end>start);
const scan=new Function('location','wave','hands',[
 'let tutorialActive=false;',
 section('const M=[[','// Exact next-spin'),
 section('function recipeRarity(r)','const HOLD_COST'),
 section('function rollCost(s)','function exchangeMethods'),
 section('function base(m)','const dishIndex='),
 section('const recipeMaskCache=','function rank(hand)'),
 dishes.slice(start,end),
 'return ('+report.toString()+')()'
].join('\n'));
function report(){
 const masses=hands({M,VALUE,BASKET_MATCH_RATE,singleDrawProbability},wave,RECIPE_LAB);
 const rows=guardians.map(g=>({...g,mass:Array(2**g.sources.length).fill(0)}));
 for(const [key,p] of masses){
  const hand=key.split(',').map(Number);
  const eligible=new Set(options({hand}).filter(r=>cookGrade(r,hand)===2).map(r=>r.id));
  for(const row of rows){
   let mask=0;
   row.sources.forEach((id,i)=>{if(eligible.has(id))mask|=1<<i});
   row.mass[mask]+=p;
  }
 }
 return {cost:rollCost({economy:'fixed',totalRolls:0}),rows};
}
const [lab,wave]=process.argv.slice(1);
console.log(JSON.stringify(scan({search:lab==='1'?'?recipeLab=1':''},+wave,hands)));
"""


def scan(lab, wave):
    return json.loads(subprocess.check_output(
        ['node', '-e', JS, str(int(lab)), str(wave)], cwd=recipe_research.ROOT))


def expected_rolls(mass, allowed=None):
    """Bellman recurrence on distinct kept sources. A matching duplicate finishes.
    A hand offering no allowed source is a self-loop, eliminated algebraically.
    """
    n = len(mass)
    if n < 2 or n & (n-1) or min(mass) < 0 or not math.isclose(sum(mass), 1):
        raise ValueError('bad hand distribution')
    if allowed is None:
        allowed = n-1
    outcomes = [(i & allowed, p) for i, p in enumerate(mass) if i & allowed and p]
    success = sum(p for _, p in outcomes)
    if not success:
        return None

    @lru_cache(None)
    def wait(held):
        future = 0
        for offered, probability in outcomes:
            if offered & held:
                continue
            choices = [1 << i for i in range(n.bit_length()-1) if offered & (1 << i)]
            future += probability * min(wait(held | bit) for bit in choices)
        return (1 + future) / success

    return wait(0)


def evaluate(bench, supply):
    findings = recipe_compare.compare(bench, supply)
    live = scan(supply['lab'], supply['wave'])
    cost = live['cost']
    if cost != supply['cost']:
        raise ValueError('roll price changed')
    targets, routes = {}, {}
    for g in live['rows']:
        gid, sources, mass = g['id'], g['sources'], g['mass']
        pairs = [p for p in bench['pairs'] if p['result'] == gid]
        if sorted(p['source'] for p in pairs) != sorted(sources) or any(
                p['grade'] != 3 or p['coinCost'] != 0 or p['inputs'] != 2 for p in pairs):
            raise ValueError('merge path changed '+gid)
        draws = expected_rolls(mass)
        paths = {}
        for i, key in enumerate(sources):
            bit = 1 << i
            p = sum(q for mask, q in enumerate(mass) if mask & bit)
            r = supply['recipes'][key]
            if not math.isclose(p, r['probability'] * r['grades'].get('2', 0), abs_tol=1e-10):
                raise ValueError('stale recipe '+key)
            if p == 0 or key in targets:
                raise ValueError('unreachable or ambiguous '+key)
            targets[key] = gid
            without = expected_rolls(mass, (len(mass)-1) ^ bit)
            paths[key] = dict(g2Probability=p, fixedPairCoins=2*cost/p,
                              extraCoinsWithoutSource=None if without is None else cost*(without-draws))
        routes[gid] = dict(name=g['name'], sources=sources, handMaskProbability=mass,
                           anyG2=1-mass[0], overlap=sum(q for i,q in enumerate(mass) if i.bit_count()>1),
                           optimalRolls=draws, optimalCoins=cost*draws, paths=paths)
    flags = {}
    for key, row in findings.items():
        gid = targets.get(key)
        same = [v for v in row['compare'] if targets.get(v) == gid]
        flags[key] = dict(guardian=gid, alternatives={v:targets.get(v) for v in row['compare']},
                          sameRoute=same, losesGuardian=bool(gid and not same))
    return dict(guardians=routes, flags=flags)


if __name__ == '__main__':
    balance, recipes = [json.loads(Path(p).read_text()) for p in sys.argv[1:]]
    print(json.dumps({k:evaluate(balance[b], recipes[k]) for k,b in
                     [('normal','standard'),('lab1','lab'),('lab2','lab')]},
                     indent=2, ensure_ascii=False))
