"""Fixed 1-1 farming stress test, not an estimate of player progression."""
import json,sys,random
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
from commerce_catalog import inject
from long_economy import long_projection
from orchard_study import load_s34
from r34_timeout import TRIALS


def games(page,seeds):
    src=inject(TRIALS,'const phases={};','const phases={},seen=new Set();let firstMerge=null;')
    src=inject(src,'if(active.length)guardianTicks++;','''if(active.length)guardianTicks++;
       if(s.merges)firstMerge??=s.time;
       for(const u of active)seen.add(u.id);''')
    src=inject(src,'return {seed,won:', 'return {firstMerge,firstGuardian:guardianAt,guardians:[...seen],status:s.status,seed,won:')
    return page.evaluate(src,dict(seeds=seeds,policy='ranked',plan=dict(emptyDeck=True,hero='loki',trade=True)))['trials']


def main():
    report={}
    seeds=random.Random(591212).sample(range(1,2**32),300)
    model=inject(long_projection(),'(wins<33?0:wins<66?1:2)*samples+','')
    model=inject(model,"[1,2,'trial','week',3]",'[1,2]')
    model=inject(model,'resample 1-1 for wins 0–32, 5-5 for 33–65, 10-10 thereafter','repeat 1-1, no progress to later stages')
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        for version in ('s34','s35'):
            p=load_s34(b) if version=='s34' else load_s34(b,'27bc69f')
            sample=games(p,seeds)
            result=p.evaluate(model,dict(games=sample,samples=len(sample),players=16,seed=591212,overhead=30))
            result['wins']=sum(g['won'] for g in sample)
            report[version]=result
            print(version,result['wins'],result['projections'][0]['means'][0],flush=True)
            p.close()
        b.close()
    Path(sys.argv[1]).write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    main()
