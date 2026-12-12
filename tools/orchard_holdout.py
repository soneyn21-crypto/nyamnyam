"""Run fresh seeds with the actual current build or the archived s34 stage module."""
import sys,json,random
from pathlib import Path
from subprocess import check_output
from shutil import which
from statistics import median
from playwright.sync_api import sync_playwright
from balance_alerts import rate,paired
from r34_timeout import TRIALS


def main():
    rng=random.Random(581201)
    seeds=rng.sample(range(1,2**32),300)
    url=sys.argv[1]
    previous=check_output(['git','show','d77b9c1:play/stages.js'],cwd=Path(__file__).resolve().parents[1])
    report={'seeds':seeds,'groups':{}}
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        for old in (True,False):
            p=b.new_page(service_workers='block')
            p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
            if old:p.route('**/stages.js*',lambda r:r.fulfill(body=previous,content_type='application/javascript'))
            p.goto(url+'?ingredientDeck=0')
            p.wait_for_selector('#boot',state='detached')
            p.evaluate("beginGame('solo');paused=true;if(modal)close();playing=false")
            for level,hero,trade in [(1,'none',False),(1,'none',True),(1,'loki',True),(2,'loki',True)]:
                key=f'1-{level}/{hero}/trade={trade}'
                src=TRIALS.replace('s.levelNo=1;',f's.levelNo={level};')
                result=p.evaluate(src,dict(seeds=seeds,policy='ranked',plan=dict(emptyDeck=True,hero=hero,trade=trade,record=True)))
                data=result['trials']
                assert [g['seed'] for g in data]==seeds
                wins=[g['won'] for g in data]
                row=dict(wins=wins,clear=rate(wins),medianTime=median(g['time'] for g in data),
                    medianTrades=median(g['trades'] for g in data),medianCooks=median(g['cooks'] for g in data),
                    median144=median(g['phases']['144']['count'] for g in data))
                # Isolated browser context. Check eligibility and duplicate claims with the game ledger.
                outcomes=[[g['won'],g['time'],g['cooks']] for g in data]
                row['tokens']=p.evaluate("""games=>{
                    const before=collectionLab.state.tokens;
                    for(const [won,time,cooks] of games){
                        const owner={status:won?'won':'lost',time,cooks};
                        if(!collectionLab.matchReward(owner)||collectionLab.matchReward(owner))
                            throw Error('missing or duplicate payout');
                    }
                    return collectionLab.state.tokens-before;
                }""",outcomes)
                assert row['tokens']==5*len(data)+7*sum(wins)
                group=report['groups'].setdefault(key,{})
                if not old:row['paired']=paired(wins,group['s34']['wins'])
                group['s34' if old else 'candidate']=row
                print(old,key,sum(wins),row['medianTime'],row['median144'],flush=True)
            p.close()
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    main()
