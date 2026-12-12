"""Offline active-pool comparisons. Run python tools/pool_study.py > study.json.

Only the eligible ingredient set changes in the four nested lab scenarios.
The public-rule control uses 18 ingredients and no basket matching. Each
recipe is targeted separately. Failed fresh baskets reroll all but the useful
copies once. A trial ends after that reroll, or immediately on a natural hit.
Expected coins include failures under fixed prices. No coupons, bonuses,
inventory, exchange, hidden unlocks, capacity or match duration assumed.
"""
import argparse
from collections import Counter, defaultdict
import json
from graphlib import TopologicalSorter
import math
import subprocess

if __package__:
    from . import guardian_paths
    from .culinary_import import baseline, ROOT
else:
    import guardian_paths
    from culinary_import import baseline, ROOT

# Preserve every existing ID. All four tiers must be represented by base items.
ORDER = [0,1,2,3,4,5,6,16, 7,8,9,12, 10,11,13,15, 14,17,18,19]
SOURCE = r"""
const {engine}=require('./tools/simulate_play.cjs');
const html=require('fs').readFileSync('play/index.html','utf8');
function part(a,b){
 const i=html.indexOf(a),j=html.indexOf(b,i+a.length);
 if(i<0||j<=i)throw Error('Missing source: '+a);
 return html.slice(i,j);
}
const prices=new Function(part('const HOLD_COST=',';')+';'+
 part('function rollCost(s)','function exchangeTier(')+
 'return {roll:rollCost({economy:"fixed"}),hold:HOLD_COST.map((_,n)=>rerollCost({hold:Array(n),rerollCount:0}))}')();
const configs=JSON.parse(process.argv[1]),all=engine(true);
for(const c of configs){
 const g=engine(c.lab);
 for(let i=0;i<g.M.length;i++)if(!c.ids.includes(i))g.VALUE[i]=0;
 c.supply=Object.fromEntries(c.ids.map(i=>['raw'+i,g.singleDrawProbability(i,c.wave)]));
 c.match=c.lab?g.BASKET_MATCH_RATE:0;
}
const dishes=require('fs').readFileSync('play/dishes.js','utf8');
const run=new Function('location',[
 'let tutorialActive=false;',
 part('const M=[[','// Exact next-spin'),
 dishes.slice(dishes.indexOf('const guardians=['),dishes.indexOf('function guardianGuide()')),
 part('function base(m)','// Keep recipe.need'),
 part('const recipeMaskCache=','function options(s)'),
 part('const recipeCombinationIndex=','function merge(s,'),
 `const synthesis=[];
 const candidates=[...M.map((_,i)=>base(i)),...RECIPE_POOL,...PANTRY];
 for(const g of guardians)for(const source of g.sources){
   const q=preview({status:'live',board:[{id:source,grade:2},{id:source,grade:2}]},0,1);
   if(q.id!==g.id||q.grade!==3)throw Error('Changed guardian rule '+source);
 }
 for(const [i,a] of candidates.entries())for(const b of candidates.slice(i+1)){
   const units=[a,b].map(r=>({id:r.id,grade:r.id.startsWith('raw')?1:2}));
   const result=preview({status:'live',board:units},0,1);
   if(result&&!result.hidden&&result.id!==a.id&&result.id!==b.id)
     synthesis.push({from:[a.id,b.id],grades:units.map(u=>u.grade),to:result.id,grade:result.grade});
 }
 return synthesis;`
].join('\n'));
const synthesis=run({search:'?recipeLab=1'});
console.log(JSON.stringify({configs,synthesis,prices,tiers:Object.fromEntries(all.VALUE.map((v,i)=>['raw'+i,v]))}));
"""


def scenarios(order):
    if len(order)!=20 or len(set(order))!=20 or any(type(i)!=int or not 0<=i<30 for i in order):
        raise ValueError('Expected 20 distinct raw indices in 0..29')
    runs=[dict(ids=list(range(18)),lab=False,wave=1)]
    if order==ORDER:
        runs.append(dict(ids=order[:6]+[9,16],lab=True,wave=1,variant='lab8fish'))
    for size in (8,12,16,20,30):
        for wave in (1,2):
            runs.append(dict(ids=order[:size] if size<30 else list(range(30)),lab=True,wave=wave))
    data=json.loads(subprocess.check_output(['node','-e',SOURCE,json.dumps(runs)],cwd=ROOT))
    for c in data['configs']:
        if not math.isclose(sum(c['supply'].values()),1,abs_tol=1e-12):
            raise ValueError('Include at least one base item from every tier')
    return data


def first_draw(keys, supply, tiers, match):
    # Lump all non-target items of each matching tier into a single symbol.
    # Copy probabilities depend only on the number of each symbol in the prefix.
    symbols=keys+('other1','other2','otherHigh')
    probs=[supply[i] for i in keys]+[0.,0.,0.]
    for i,p in supply.items():
        if i not in keys:
            probs[{1:-3,2:-2}.get(tiers[i],-1)]+=p
    groups=[tuple(j for j,i in enumerate(keys) if tiers[i]==tier)+(len(keys)+k,)
            for k,tier in enumerate((1,2))]
    dist={(0,)*len(symbols):1.}
    for _ in range(5):
        nxt=defaultdict(float)
        for counts,mass in dist.items():
            weights=probs.copy()
            if match:
                for group in groups:
                    n=sum(counts[i] for i in group)
                    if n:
                        t=sum(probs[i] for i in group)
                        for i in group:
                            weights[i]+=match*(t*counts[i]/n-probs[i])
            for j,p in enumerate(weights):
                if p>0:
                    after=counts[:j]+(counts[j]+1,)+counts[j+1:]
                    nxt[after]+=p*mass
        dist=nxt
    return dist


def completion(missing, draws, chances):
    # Independent reroll. A repeat counts only until its quota is reached.
    dist={missing:1.}
    for _ in range(draws):
        nxt=defaultdict(float)
        for state,mass in dist.items():
            stay=1.
            for j,n in enumerate(state):
                if n:
                    nxt[state[:j]+(n-1,)+state[j+1:]]+=chances[j]*mass
                    stay-=chances[j]
            nxt[state]+=stay*mass
        dist=nxt
    return dist.get((0,)*len(missing),0.)


def metrics(p, spend):
    if not 0<=p<=1+1e-12:
        raise ValueError('Invalid probability')
    p=min(1.,p)
    def quantile(q):
        return (1 if p==1 else math.ceil(math.log1p(-q)/math.log1p(-p))) if p else None
    return dict(probability=p,meanAttempts=1/p if p else None,median=quantile(.5),
                p90=quantile(.9),p95=quantile(.95),coinsPerTrial=spend if p else None,
                meanCoins=spend/p if p else None)


def evaluate(need, config, tiers, prices):
    supply=config['supply']
    target=Counter(need)
    keys=tuple(target)
    missing=sorted(set(keys)-supply.keys())
    if missing:
        return dict(missing=missing,natural=metrics(0,0),hold=metrics(0,0))
    states=defaultdict(float)
    for counts,mass in first_draw(keys,supply,tiers,config['match']).items():
        states[tuple(max(0,target[i]-n) for i,n in zip(keys,counts))]+=mass
    assert math.isclose(sum(states.values()),1.,abs_tol=1e-12)
    natural=states[(0,)*len(keys)]
    held=natural
    spend=prices['roll']
    chances=[supply[i] for i in keys]
    for deficit,mass in states.items():
        if any(deficit):
            kept=len(need)-sum(deficit)
            spend+=mass*prices['hold'][kept]
            held+=mass*completion(deficit,5-kept,chances)
    return dict(missing=[],natural=metrics(natural,prices['roll']),hold=metrics(held,spend))


def guardian_data(configs):
    # Keep full live IDs for recipe masks and poker suits. Compact only the
    # prefix DP, then expand the five card indices for the live cook evaluator.
    prefix=guardian_paths.JS.split('const [lab,wave]=',1)[0]
    script=prefix+r"""
const request=JSON.parse(process.argv[1]);
function* remap(c,game,wave,lab){
 const masses=hands({
  M:c.ids.map(i=>game.M[i]),VALUE:c.ids.map(i=>game.VALUE[i]),
  singleDrawProbability:j=>c.supply['raw'+c.ids[j]],BASKET_MATCH_RATE:game.BASKET_MATCH_RATE
 },wave,lab);
 for(const [key,mass] of masses)yield [key.split(',').map(j=>c.ids[j]).join(','),mass];
}
const rows=request.map(c=>scan({search:c.lab?'?recipeLab=1':''},c.wave,
 (game,wave,lab)=>remap(c,game,wave,lab)));
console.log(JSON.stringify(rows));
"""
    return json.loads(subprocess.check_output(['node','-e',script,json.dumps(configs)],cwd=ROOT))


def guardian_costs(scan):
    output={}
    for g in scan['rows']:
        mass=g['mass']
        expected=guardian_paths.expected_rolls(mass)
        routes={}
        for i,source in enumerate(g['sources']):
            chance=sum(p for k,p in enumerate(mass) if k & (1<<i))
            routes[source]=dict(g2Probability=chance,fixedPairCoins=2*scan['cost']/chance if chance else None)
        output[g['id']]=dict(meanDraws=expected,meanCoins=expected*scan['cost'] if expected else None,
                             sources=routes)
    return output


def validate_graph(tree):
    nodes=set(tree['ingredients']) | set(tree['recipes']) | set(tree['guardians'])
    if len(nodes)!=sum(len(tree[k]) for k in ('ingredients','recipes','guardians')):
        raise ValueError('Duplicate ID across node types')
    deps={raw:set() for raw in tree['ingredients']}
    deps.update({rid:set(r['requires']) for rid,r in tree['recipes'].items()})
    for gid,g in tree['guardians'].items():
        deps[gid]=set(g['anyPair'])
    for route in tree['synthesis']:
        deps[route['to']].update(route['from'])
    if any(parents-nodes for parents in deps.values()):
        raise ValueError('Unknown dependency')
    return list(TopologicalSorter(deps).static_order())


def graph(data, model, scans):
    ingredients={i:dict(name=info['name'],recipes=[]) for i,info in data['ingredients'].items()}
    recipes={}
    for r in data['recipes']:
        counts=Counter(r['need'])
        recipes[r['id']]=dict(name=r['name'],role=r['role'],mode=r['mode'],requires=counts)
        for raw in counts:
            ingredients[raw]['recipes'].append(r['id'])
    guardians={g['id']:dict(name=g['name'],anyPair=g['sources'],count=2,inputGrade=2,grade=3)
               for g in scans[0]['rows']}
    tree=dict(ingredients=ingredients,recipes=recipes,guardians=guardians,synthesis=model['synthesis'])
    tree['topologicalOrder']=validate_graph(tree)
    return tree


def study(order=ORDER):
    data=baseline()
    model=scenarios(order)
    results={}
    scans=guardian_data(model['configs'])
    for c,scan in zip(model['configs'],scans,strict=True):
        size=len(c['ids'])
        rows={}
        for r in data['recipes']:
            result=evaluate(r['need'],c,model['tiers'],model['prices'])
            if not c['lab'] and r['mode']!='default':
                result.update(modeLocked=True,natural=metrics(0,0),hold=metrics(0,0))
            rows[r['id']]=result
        reachable=[i for i,r in rows.items() if r['natural']['probability']]
        costlier=[i for i in reachable if rows[i]['hold']['meanCoins']>rows[i]['natural']['meanCoins']]
        key=f'lab{size}w{c["wave"]}' if c['lab'] else 'default18'
        results[c.get('variant',key)]=dict(**c,guardians=guardian_costs(scan),reachable=len(reachable),blocked=len(rows)-len(reachable),
                          ordered=size**5,unordered=math.comb(size+4,5),
                          holdCostsMore=costlier,recipes=rows)
    return dict(graph=graph(data,model,scans),tiers=model['tiers'],prices=model['prices'],runs=results)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--order',type=int,nargs=20,default=ORDER)
    print(json.dumps(study(parser.parse_args().order),ensure_ascii=False,allow_nan=False))
