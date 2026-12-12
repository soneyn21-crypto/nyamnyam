"""Held-out paired play at level 1-3, with and without the exchange strategy."""
import random,sys,json
from pathlib import Path
from subprocess import check_output
from shutil import which
from playwright.sync_api import sync_playwright
from orchard_curve import run,summary


def main():
    seeds=random.Random(159101).sample(range(1,2**32),500)
    out={'seeds':seeds,'results':{}}
    old=check_output(['git','show','27bc69f:play/stages.js'],cwd=Path(__file__).resolve().parents[1])
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        baseline={}
        for previous in (True,False):
            ctx=b.new_context(service_workers='block')
            if previous:
                ctx.route('**/stages.js*',lambda r:r.fulfill(body=old,content_type='application/javascript'))
            p=ctx.new_page()
            p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
            p.goto(sys.argv[1]+'?ingredientDeck=0')
            p.wait_for_selector('#boot',state='detached')
            p.evaluate("beginGame('solo');paused=true;if(modal)close();playing=false")
            assert p.evaluate('orchardLateHP[3]??1')==(1 if previous else .9)
            for trade in (True,False):
                rows=run(p,seeds,3,trade=trade)
                if previous:baseline[trade]=rows
                s=summary(rows,baseline[trade])
                key=('s35' if previous else 's36')+('/exchange' if trade else '/cook')
                out['results'][key]=s
                print(key,s,flush=True)
            ctx.close()
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(out,indent=2)+'\n')


if __name__=='__main__':
    main()
