"""python tools/joker_balance_summary.py paired.json > deltas.csv"""
import csv
import json
import sys
from pathlib import Path


def summarize(data):
    results=data["results"]
    ids=list(next(iter(results.values()))[0]["cards"])
    for card in ids:
        pairs=[]
        for runs in results.values():
            for run in runs:
                chosen=run["cards"][card]
                pairs.append((chosen,run["baseline"][chosen["rule"]]))
        n=len(pairs)
        boss=[a['bossSeconds']-b['bossSeconds'] for a,b in pairs
              if a['bossSeconds'] is not None and b['bossSeconds'] is not None]
        yield dict(id=card,rule=chosen['rule'],n=n,wins=sum(a['won'] for a,b in pairs),
                   baseWins=sum(b['won'] for a,b in pairs),
                   **{f"delta_{k}":round(sum(a[k]-b[k] for a,b in pairs)/n,4)
                      for k in ('won','coins','remaining','cooks','kills','merges')},
                   bothKilledBoss=len(boss),
                   deltaBossSeconds=round(sum(boss)/len(boss),4) if boss else '')


if __name__=='__main__':
    rows=list(summarize(json.loads(Path(sys.argv[1]).read_text())))
    writer=csv.DictWriter(sys.stdout,fieldnames=rows[0],lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
