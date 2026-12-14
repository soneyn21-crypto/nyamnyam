"""python play/tests/identity_compare.py BEFORE_URL AFTER_URL [TRIALS]"""
from clear import RUN,open_game,shutil,sys,sync_playwright
import json
sim=RUN.replace('const wins=[];', 'const wins=[];').replace("step(s,.1,false);","step(s,.1,false);").replace("s.enemies.length]);","s.enemies.length,stdTurn.roundOf(s),s.board.length,s.coins]);")
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for url in sys.argv[1:3]:
        page=open_game(browser,url)
        for level in [1,5,10]:
            rows=page.evaluate(sim,[level,int(sys.argv[3]) if len(sys.argv)>3 else 40])
            passed=[sum(r[0]=='won' or r[7]>wave for r in rows) for wave in range(1,9)]
            print(json.dumps([url,level,passed,sum(r[1] for r in rows),sum(len(r[5])==r[8] for r in rows),sum(r[9] for r in rows)]),flush=True)
        page.close()
    browser.close()
