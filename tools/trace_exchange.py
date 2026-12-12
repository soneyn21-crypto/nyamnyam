"""Replay paired losses and omit exactly one coin exchange, retaining future choices."""
import json
from pathlib import Path
import sys
if __package__:
    from .r34_timeout import run
else:
    from r34_timeout import run

def losses(data,prefix):
    a,b=(data['policies'][prefix+k] for k in ('control','trade'))
    result={}
    for x,y in zip(a,b,strict=True):
        if x['seed']!=y['seed']:raise ValueError('Mismatched seeds')
        if x['won'] and not y['won']:
            if y['seed'] in result or not y['trades']:raise ValueError('Invalid replay')
            result[y['seed']]=y
    return result

def replay(data):
    result=[]
    for prefix in ('','empty_'):
        targets=losses(data,prefix)
        if not targets:continue
        plans={str(i):dict(emptyDeck=bool(prefix),trade=True,trace=True,skip=i)
               for i in range(1+max(t['trades'] for t in targets.values()))}
        batch=run(len(targets),plans=plans,seeds=list(targets))
        if batch['indexSha256']!=data['indexSha256'] or batch['deck']!=data['deck']:
            raise ValueError('Different game or deck')
        for n,original in enumerate(targets.values()):
            actual=batch['policies']['0'][n]
            if any(actual[k]!=v for k,v in original.items()):raise ValueError('Replay drift')
            events=actual['trace']
            for i,event in enumerate(events,1):
                variant=batch['policies'][str(i)][n]
                skipped=variant['trace'][i-1]
                if 'cost' in skipped or not all(event[k]==v for k,v in skipped.items()):
                    raise ValueError('Different hand at intervention')
                event['lostRecipes']=[r for r in event['before'] if r not in event['after'] and not r.startswith('raw')]
                event['skipOutcome']={k:variant[k] for k in ['won','remaining','cooks','trades','time']}
            result.append(dict(deck=prefix or 'rapid',seed=actual['seed'],remaining=actual['remaining'],events=events))
    return result

if __name__=='__main__':
    data=json.loads(Path(sys.argv[1]).read_text())
    result=replay(data)
    Path(sys.argv[2]).write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
    for row in result:
        print(row['deck'],row['seed'],[(e['time'],e['before'][0],e['after'][0],e['lostRecipes'],e['skipOutcome']['won']) for e in row['events']])
