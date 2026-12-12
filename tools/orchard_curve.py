"""Seeded orchard difficulty and repeated-stage reward sensitivity (no paid features)."""
import json,sys,random
from pathlib import Path
from collections import Counter
from statistics import median
from shutil import which
from playwright.sync_api import sync_playwright
from orchard_study import load_s34
from balance_alerts import rate,paired
from r34_timeout import TRIALS


def run(page,seeds,level,factor=1,trade=True):
    src=TRIALS.replace('s.levelNo=1;',f's.levelNo={level};')
    page.evaluate("""scale=>{
        window.originalHealth??=stageHealth;
        stageHealth=(s,type)=>originalHealth(s,type)*(s.wave>=3&&type!=='boss'?scale:1)
    }""",factor)
    rows=page.evaluate(src,dict(seeds=seeds,policy='ranked',plan=dict(emptyDeck=True,hero='loki',trade=trade,record=True)))['trials']
    assert [g['seed'] for g in rows]==seeds
    return rows


def summary(rows,base):
    wins=[g['won'] for g in rows]
    remaining=Counter()
    for g in rows:
        remaining.update(g['remaining'].keys())
    return dict(clear=rate(wins),paired=paired(wins,[g['won'] for g in base]),
                median144=median(g['phases']['144']['count'] for g in rows),
                lossWith=remaining,timeout=sum(not g['won'] and g['time']>=210 for g in rows))


def main():
    seeds=random.Random(591212).sample(range(1,2**32),300)
    out={'seeds':seeds,'conditions':{}}
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        page=load_s34(b,'27bc69f')
        for level in (3,4,5,1,2):
            for factor in ([1,.95,.90,.85] if level==3 else [1]):
                rows=run(page,seeds,level,factor)
                if factor==1:base=rows
                key=f'{level}-{factor}'
                data=summary(rows,base)
                out['conditions'][key]=data
                print(key,data['clear']['success'],data['lossWith'],data['median144'],flush=True)
                Path(sys.argv[1]).write_text(json.dumps(out,indent=2)+'\n')
        b.close()


if __name__=='__main__':
    main()
