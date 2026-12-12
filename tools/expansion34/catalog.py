"""Offline R34 ingredient reserve and optional regional supply study.

Run from the game root with python -m tools.expansion34.catalog
Supply weights and poker ranks come from the local simulator. Neither the
approved ingredient nor the proposed dish is included in a playable pool.
"""
import json
from pathlib import Path
import re
import subprocess

from tools import culinary_import, gemini_register, pool_study

SOURCE=Path(__file__).with_name('catalog.json')


def read():
    return json.loads(SOURCE.read_text(encoding='utf-8'),object_pairs_hook=culinary_import.unique)


def validate(catalog, base):
    if catalog['version']!=1 or len(catalog['ingredients'])!=1:
        raise ValueError('Unknown catalog version or scope')
    fruit=catalog['ingredients'][0]
    current=base['ingredients']
    rid=fruit['id']
    if rid!='raw'+str(len(current)) or rid!='raw30' or fruit['name']!='딸기':
        raise ValueError('Ingredient ID or name changed')
    if any(culinary_import.norm(x['name'])==culinary_import.norm(fruit['name'])
           for x in [*current.values(),*base['recipes'],*base['reserved']]):
        raise ValueError('Ingredient already registered')
    if fruit['enabled'] is not False or fruit['approval']!='ingredient_only':
        raise ValueError('Review only')
    if fruit['foodKey']!='food/'+rid or fruit['actorKey']!='actor/'+rid:
        raise ValueError('Incorrect asset keys')
    alias=fruit['geminiId']
    if alias is not None and (not isinstance(alias,str) or not re.fullmatch('[A-Za-z0-9_-]{1,80}',alias)
                              or alias.casefold()==fruit['internalAlias'].casefold()):
        raise ValueError('Require a confirmed Gemini ID, never the internal alias')
    region=fruit['regionalStudy']
    if current[region['replace']]['name']!=region['name'] or region['replace']!='raw23':
        raise ValueError('Regional comparison target changed')
    if any(r['status']!='proposal' or r['enabled'] is not False or rid not in r['need']
           for r in catalog['recipes']):
        raise ValueError('Check proposed recipes')
    overlay={**base,'ingredients':{**current,rid:dict(name=fruit['name'],mode='review')}}
    inspection=culinary_import.inspect(overlay,catalog)
    if not inspection['valid'] or inspection['counts']['reuse']:
        raise ValueError('Recipe conflicts: '+str(inspection))
    return fruit


def map_action(fruit, delivery_id, action):
    """Resolve an explicit external ID in a private review registry only."""
    if not fruit['geminiId'] or delivery_id!=fruit['geminiId']:
        raise ValueError('Missing or unmatched delivery ID')
    rid=fruit['id']
    if action.get('characterId',rid)!=rid:
        raise ValueError('Conflicting delivery character')
    mapped=dict(action,characterId=rid)
    gemini_register.check_action(mapped,{rid:''})
    return mapped


# Bind the study-only slot to the same category, suit and sequence as orange.
# Remapping a card is deliberately different from adding a new draw candidate.
PROBE=r"""
const {engine}=require('./tools/simulate_play.cjs');
const fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('play/index.html','utf8');
const start=html.indexOf('const M=[['),end=html.indexOf('// Exact next-spin',start);
assert(start>=0&&end>start);
const load=new Function('location','let tutorialActive=false;'+html.slice(start,end)+
 ';return {M,VALUE,INGREDIENT_SUIT,INGREDIENT_STEP,rankKey,singleDrawProbability}');
const rows=[];
for(const lab of [false,true]){
 const old=engine(lab),candidate=load({search:lab?'?recipeLab=1':''});
 const donor=23,reserve=30;
 if(lab){
   assert.equal(candidate.M.length,reserve);
   candidate.M.push(['딸기']);
   candidate.VALUE.push(0); // inactive sentinel, never passed to the draw function
   candidate.INGREDIENT_SUIT.push(candidate.INGREDIENT_SUIT[donor]);
   candidate.INGREDIENT_STEP.push(candidate.INGREDIENT_STEP[donor]);
 }
 for(const wave of [1,2]){
  const before=old.M.map((_,i)=>old.singleDrawProbability(i,wave));
  const after=old.M.map((_,i)=>candidate.singleDrawProbability(i,wave));
  assert.deepEqual(before,after);
  let draws=0;
  const seed={seed:20261212,wave};
  for(let i=0;i<10000;i++){
    const hand=old.drawBasket(seed);
    assert.equal(old.rankKey(hand),candidate.rankKey(hand));
    if(lab && hand.includes(donor)){
      draws++;
      assert.equal(old.rankKey(hand),candidate.rankKey(hand.map(j=>j===donor?reserve:j)));
    }
  }
  let expanded;
  if(lab){
   const plus=engine(true);
   plus.M.push(['딸기']);
   plus.VALUE.push(old.VALUE[donor]);
   expanded=Object.fromEntries(plus.M.map((_,i)=>['raw'+i,plus.singleDrawProbability(i,wave)]));
  }
  rows.push({lab,wave,eligible:before.length,probabilityDelta:Math.max(...after.map((p,i)=>Math.abs(p-before[i]))),
   samples:10000,regionalHands:draws,expanded,
   reference:lab?{tier:old.VALUE[donor],suit:candidate.INGREDIENT_SUIT[donor],step:candidate.INGREDIENT_STEP[donor]}:null});
 }
}
console.log(JSON.stringify(rows));
"""


def study():
    base=culinary_import.baseline()
    catalog=read()
    fruit=validate(catalog,base)
    rid=fruit['id']
    donor=fruit['regionalStudy']['replace']
    model=pool_study.scenarios(pool_study.ORDER)
    tiers=dict(model['tiers'])
    tiers[rid]=tiers[donor]
    probe=json.loads(subprocess.check_output(['node','-e',PROBE],cwd=culinary_import.ROOT))
    comparison=[]
    added=[]
    for c in model['configs']:
        if len(c['ids'])!=30:
            continue
        supply=c['supply'].copy()
        supply[rid]=supply.pop(donor)
        regional={**c,'supply':supply}
        blocked={}
        for row in base['recipes']:
            if donor not in row['need']:
                continue
            before=pool_study.evaluate(row['need'],c,tiers,model['prices'])
            after=pool_study.evaluate(row['need'],regional,tiers,model['prices'])
            blocked[row['id']]=dict(name=row['name'],before=before,after=after)
        candidates={r['id']:pool_study.evaluate(r['need'],regional,tiers,model['prices'])
                    for r in catalog['recipes']}
        comparison.append(dict(wave=c['wave'],supply=supply[rid],blocked=blocked,
                               unaffected=len(base['recipes'])-len(blocked),candidates=candidates))
        plus=next(x['expanded'] for x in probe if x['lab'] and x['wave']==c['wave'])
        added_pool={**c,'supply':plus}
        changed={}
        for row in base['recipes']:
            orig=pool_study.evaluate(row['need'],c,tiers,model['prices'])
            after=pool_study.evaluate(row['need'],added_pool,tiers,model['prices'])
            relative=after['natural']['probability']/orig['natural']['probability']-1
            if abs(relative)>1e-10:
                changed[row['id']]=dict(name=row['name'],relative=relative,before=orig,after=after)
        added.append(dict(wave=c['wave'],supply=plus[rid],changed=changed,
                          unchanged=len(base['recipes'])-len(changed),
                          candidates={r['id']:pool_study.evaluate(r['need'],added_pool,tiers,model['prices'])
                                      for r in catalog['recipes']}))
    return dict(reviewOnly=True,catalog=catalog,baseline=probe,regionalOnly=comparison,addOnly=added)


if __name__=='__main__':
    print(json.dumps(study(),indent=2,ensure_ascii=False,allow_nan=False))
