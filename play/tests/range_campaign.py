"""100 fixed seeds at ten milestones. Usage: python play/tests/range_campaign.py URL"""
import json,sys,shutil
from pathlib import Path
from clear import RUN, open_game, sync_playwright

def run(url,baseline=False):
    marker='s.enemies.length,level,jokers,auto,manual]);'
    assert marker in RUN
    sim=RUN.replace(marker,'s.enemies.length,stdTurn.roundOf(s),jokers,auto,manual]);')
    sim=sim.replace('    stdTurn.start();','    s.board=boardFormation.plan(s.board);stdTurn.start();')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=open_game(browser,url)
        page.add_script_tag(path=str(Path(__file__).with_name('range_fixture.js')))
        if baseline:page.evaluate('globalThis.rangeBudgets=undefined')
        page.emulate_media(reduced_motion='reduce')
        page.evaluate('window.stdRankPaused=()=>false')
        sim=sim.replace('3400','4200').replace("'stalled clock at '+level","[level,j,s.cooks,s.time,s.wave,s.turnExtra,stdTurn.phase,s.coins]")
        for stage in [300,240,270,210,180,150,120,90,30,1]:
            rows=page.evaluate(sim,[stage,100])
            assert len(rows)==100 and all(r[0] in ('won','lost') for r in rows)
            print(json.dumps([stage,sum(r[0]=='won' for r in rows),sum(r[7] for r in rows)/100]),flush=True)
        browser.close()

if __name__=='__main__':
    run(sys.argv[1],'--baseline' in sys.argv)
