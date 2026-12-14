"""Summarize the regression artifacts. Exit nonzero on measured target misses."""
import csv
import json
import sys
from statistics import median
from pathlib import Path

out = Path(sys.argv[1])
def rows(name):
    with (out/name).open() as f:
        return list(csv.DictReader(f))

rates=[]
for mode in range(3):
    data=rows(f'tier{mode}.csv')
    blocks=[r for r in data if r['first']!=r['last']]
    assert [int(r['first']) for r in blocks]==list(range(1,301,10))
    assert all(int(r['tier'])==mode and int(r['trials'])>=40 for r in data)
    totals=[]
    for i in range(0,30,3):
        segment=blocks[i:i+3]
        totals.append(100*sum(int(r['wins']) for r in segment)/sum(int(r['trials']) for r in segment))
    totals.append(float(next(r['percent'] for r in data if r['first']=='300')))
    rates.append(totals)

print('World | Normal | Hard | Hell')
for i,(n,h,d) in enumerate(zip(*rates)):
    print(f"{i+1 if i<10 else '10-30'} | {n:.1f} | {h:.1f} | {d:.1f}")
for i in (1,2):
    print(f'Mean regional drop {i}: {sum(a-b for a,b in zip(rates[0][:10],rates[i][:10]))/10:.1f} pp')
tower=rows('tier3.csv')
assert all(int(r['trials'])>=40 and int(r['tier'])==3 for r in tower)
assert [int(r['first']) for r in tower]==[1,10,20,30,50,100]
print('Tower',[(r['first'],r['percent']) for r in tower])
recipes=rows('recipes.csv')
assert recipes
for key in list(recipes[0])[-2:]:
    print(key,sorted([(int(r[key]),r['id']) for r in recipes],reverse=True)[:3])
ok=rates[0][0]>=95 and 55<=rates[0][-1]<=70
results=[json.loads(line) for line in (out/'perf.jsonl').read_text().splitlines()]
assert results
for scenario in ('all','dealer','battle'):
    print(scenario, 'median FPS', median(r[scenario]['fps'] for r in results))
for metric in ('readyMs','heapPeakMiB','heapEndMiB','overlap'):
    print(metric, 'median', median(r[metric] for r in results))
for r in results:
    print('FPS',r['all']['fps'],'1s windows',r['seconds'])
    if min(r['seconds'])<30:
        print('FAIL: under 30 fps')
        ok=False
sys.exit(0 if ok else 1)
