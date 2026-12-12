"""Fixed seed, no changes to public rules. Compare actions on the R34 ranked bot."""
from pathlib import Path
import json, sys, statistics
if __package__:
    from .r34_timeout import run, rate
else:
    from r34_timeout import run, rate

PLANS={'control':{},'loki':dict(hero='loki'),'trade':dict(trade=True),
       'retry':dict(retry=True),'combined':dict(hero='loki',trade=True,retry=True)}

PLANS.update({'empty_'+k:dict(emptyDeck=True,**v) for k,v in PLANS.items() if k in ('control','combined','trade')})

def summarize(data):
    result={}
    for name,trials in data['policies'].items():
        base=data['policies']['empty_control' if name.startswith('empty_') else 'control']
        assert [x['seed'] for x in trials]==[x['seed'] for x in base]
        starts=[t["first"] for t in trials if t["first"] is not None]
        result[name]=dict(win=rate(t["won"] for t in trials),
            missingFirst=len(trials)-len(starts),first=round(statistics.mean(starts),3) if starts else None,
            gained=sum(t['won'] and not b['won'] for t,b in zip(trials,base)),
            lost=sum(b['won'] and not t['won'] for t,b in zip(trials,base)),
            **{k:round(statistics.mean(t[k] for t in trials),3)
               for k in ['trades','retries','heroHits','cooks','merges']})
    return result

if __name__=='__main__':
    dest=Path(sys.argv[1])
    n=int(sys.argv[2]) if len(sys.argv)>2 else 100
    if not 1<=n<=5000:raise ValueError('Choose 1..5000 seeds')
    raw=run(n,plans=PLANS)
    summary=summarize(raw)
    dest.mkdir(parents=True,exist_ok=True)
    (dest/'choices.json').write_text(json.dumps(dict(n=n,plans=PLANS,summary=summary,**raw),ensure_ascii=False,allow_nan=False)+'\n')
    print(summary)
