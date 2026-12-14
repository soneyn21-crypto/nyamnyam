"""Compare balance_engine.run() results for two play/ trees, G1 through G9."""
from pathlib import Path
import json
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2]/'tools'))
import balance_engine as be

def measure(root, grade):
    root=Path(root)
    if root.is_dir():
        be.ROOT=root.resolve()
        return be.run(100,grade)
    return json.loads(Path(f'{root}{grade}.json').read_text())

positive=zero=0
for g in range(1,10):
    a,b=[measure(k,g) for k in sys.argv[1:3]]
    deltas=[]
    for mode in ('standard','lab'):
        for x,y in zip(a[mode]['rows'],b[mode]['rows'],strict=True):
            assert x['id']==y['id']
            for t in ('single','cluster','boss','fixedBoss','fixedNormal','armor','fast','armorTeamDps'):
                def dps(row):
                    return row[t] if t=='armorTeamDps' else row[t]['dps']
                if not dps(x):
                    assert not dps(y),(mode,g,x['id'],t)
                    zero+=1
                else:
                    delta=100*(dps(y)/dps(x)-1)
                    assert abs(delta)<=10,(mode,g,x['id'],t,delta)
                    deltas.append(delta)
    positive+=len(deltas)
    print(g,len(deltas),min(deltas),max(deltas))
print('positive',positive,'zero',zero)
