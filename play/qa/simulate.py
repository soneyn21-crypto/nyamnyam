"""Usage: python play/qa/simulate.py http://localhost:8711/play/ [start=0] [count=5000]"""
import json
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

start = int(sys.argv[2]) if len(sys.argv)>2 else 0
count = int(sys.argv[3]) if len(sys.argv)>3 else 5000
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    totals = {}
    for offset in range(start, start + count, 250):
        page = browser.new_page(viewport={'width':844,'height':390})
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(sys.argv[1])
        page.wait_for_selector('#boot', state='detached')
        page.evaluate("beginGame('solo');if(modal)close();playing=false;setImpactOption('jokerReveal',false)")
        rows = page.evaluate(Path(__file__).with_name('paired.js').read_text(),
                             [offset, min(250, start + count - offset)])
        for key, row in rows.items():
            totals[key] = [x+y for x,y in zip(totals.get(key,[0]*5),row)]
        page.close()
    assert len(totals)==38 and all(row[0]==count for row in totals.values())
    # Each row contains runs, wins, sum of waves, coins (100G), elapsed game seconds.
    print(json.dumps(totals,indent=2))
