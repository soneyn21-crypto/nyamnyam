"""One-factor sensitivity analysis of non-boss HP in standard 1-1 from wave 3."""
import json,sys
from pathlib import Path
from shutil import which
from statistics import median
from playwright.sync_api import sync_playwright
from pantry_study import paired,rate
from subprocess import check_output
from r34_timeout import TRIALS


def load_s34(b,revision="d77b9c1"):
    p=b.new_page(service_workers='block')
    previous=check_output(['git','show',revision+':play/stages.js'],cwd=Path(__file__).resolve().parents[1])
    p.route('**/stages.js*',lambda r:r.fulfill(body=previous,content_type='application/javascript'))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto('http://127.0.0.1:8872/play/?ingredientDeck=0')
    p.wait_for_selector('#boot',state='detached')
    p.evaluate("beginGame('solo');paused=true;if(modal)close();playing=false")
    return p


def main():
    seeds=json.loads((Path(sys.argv[1])/'r47/results.json').read_text())['seeds']
    report={}
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        p=load_s34(b)
        p.evaluate('()=>{window.studyHP=stageHealth}')
        for trade in (False,True):
            base=None
            for factor in (1,.85,.75,.65,.55):
                p.evaluate("""factor=>{stageHealth=(s,type)=>studyHP(s,type)*
                  (type!=='boss'&&s.wave>=3?factor:1)}""",factor)
                data=p.evaluate(TRIALS,dict(seeds=seeds,policy='ranked',plan=dict(emptyDeck=True,hero='none',trade=trade)))['trials']
                wins=[g['won'] for g in data]
                if base is None:base=wins
                summary=dict(win=rate(wins),paired=paired(wins,base),
                    median144=median(x['phases']['144']['count'] for x in data),
                    median180=median(x['phases']['180']['count'] for x in data))
                print(trade,factor,sum(wins),summary['median144'],summary['median180'],flush=True)
                report[f'{trade}-{factor}']=summary
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    main()
