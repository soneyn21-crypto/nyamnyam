"""Evaluate first-hand trade deferral on independent seeds with a blank deck."""
import json,sys
from pathlib import Path
if __package__:
    from .r34_timeout import run
    from .first_choices import summarize
else:
    from r34_timeout import run
    from first_choices import summarize

if __name__=='__main__':
    plans={k:dict(trade=True,emptyDeck=True,deferFirst=k=='deferred') for k in ('control','deferred')}
    seeds=list(range(30350001,30350501))
    data=run(len(seeds),plans=plans,seeds=seeds)
    data.update(plans=plans,summary=summarize(data))
    print(data['summary'])
    Path(sys.argv[1]).write_text(json.dumps(data,ensure_ascii=False,allow_nan=False)+'\n')
