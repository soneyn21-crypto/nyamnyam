"""One-factor W3+ HP check for progression out of the opening stage."""
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
from pantry_study import paired,rate
from orchard_study import load_s34
from r34_timeout import TRIALS


def main():
    seeds=json.loads((Path(sys.argv[1])/'r47/results.json').read_text())['seeds']
    report={}
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        p=load_s34(b)
        p.evaluate('()=>{window.studyHP=stageHealth}')
        for level in (2,3,4):
            base=None
            for factor in ((1,.95,.90) if level==2 else (1,)):
                p.evaluate("""factor=>{stageHealth=(s,type)=>studyHP(s,type)*
                  (type!=='boss'&&s.wave>=3?factor:1)}""",factor)
                src=TRIALS.replace('s.levelNo=1;',f's.levelNo={level};')
                data=p.evaluate(src,dict(seeds=seeds,policy='ranked',plan=dict(emptyDeck=True,hero='loki',trade=True)))['trials']
                wins=[g['won'] for g in data]
                if base is None:base=wins
                print(level,factor,sum(wins),flush=True)
                report[f'{level}-{factor}']=dict(win=rate(wins),paired=paired(wins,base))
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    main()
