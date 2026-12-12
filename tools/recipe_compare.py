"""Compare recipe_research and balance_engine JSON by ID, without changing live tiers.

Find cheaper alternatives in the same role and skill family. A flag requires
weak dominance across all measured dimensions at equal grade, including
control time, armor interaction and simulated coin income. It is a review
queue, never an automatic rebalance. No unlock paths or deck synergies assumed.
"""
import json
import sys
from pathlib import Path


def compare(bench, supply):
    if bench['lab'] != supply['lab'] or supply['candidate']:
        raise ValueError('use the corresponding live ingredient pool')
    recipes = supply['recipes']
    table = {u['id']: u for u in bench['rows']}
    if len(table) != len(bench['rows']) or not recipes.keys() <= table.keys():
        raise ValueError('duplicate or missing ID')
    vectors = {}
    for key, r in recipes.items():
        u = table[key]
        if u['name'] != r['name'] or u['role'] != r['role'] or u['skill'] != r.get('skill'):
            raise ValueError('mismatched recipe '+key)
        vectors[key] = [r['gradeOnlyDps'], u['armorInteractionDps'], u['range']]
        for enemy in ('single','cluster','armor','boss','fast'):
            for metric in ('dps','slowTargetSeconds','shredTargetSeconds','markTargetSeconds','coins'):
                vectors[key].append(u[enemy][metric])
    findings = {}
    for key, r in recipes.items():
        alternatives = []
        for other, q in recipes.items():
            if q['role'] != r['role'] or q.get('skill') != r.get('skill'):
                continue
            if q['paidCoins'] >= r['paidCoins'] - 1e-8:
                continue
            if all(x + 1e-8 >= y for x,y in zip(vectors[other], vectors[key])):
                alternatives.append(other)
        if alternatives:
            findings[key] = dict(name=r['name'], role=r['role'], tier=r['liveRarity'],
                                 coins=r['paidCoins'], compare=sorted(alternatives,
                                 key=lambda k: recipes[k]['paidCoins']))
    return findings


if __name__ == '__main__':
    bench, supply = [json.loads(Path(p).read_text()) for p in sys.argv[1:]]
    result = {k: compare(bench[v], supply[k]) for k,v in
              [('normal','standard'),('lab1','lab'),('lab2','lab')]}
    print(json.dumps(result,ensure_ascii=False,indent=2))
