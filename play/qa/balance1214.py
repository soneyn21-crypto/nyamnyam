"""Run against the supplied play URL. Output one JSON object per stage."""
import argparse
import json
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('--count', type=int, default=40)
parser.add_argument('--stages', type=int, nargs='+', default=range(1, 51))
parser.add_argument('--offset', type=int, default=0)
parser.add_argument('--contracts', action='store_true')
parser.add_argument('--tactical', action='store_true')
args = parser.parse_args()
engine = Path(__file__).with_suffix('.js').read_text()
fields = 'win remaining grade income bossSeconds bossPeak peak rounds merges cooks'.split()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(reduced_motion='reduce')
    page.add_init_script("""window.stdTurnInTest=true;
      localStorage.setItem('nyamnyam.play.tutorial.v1','done')""")
    page.goto(args.url)
    page.evaluate("beginGame('solo');if(modal)close();playing=false")
    for stage in args.stages:
        for contract in (['none','double','burst','steadyFire','bounty'] if args.contracts else [None]):
            rows = page.evaluate(engine, [stage, args.count, args.offset, contract, args.tactical])
            assert len(rows) == args.count
            print(json.dumps(dict(stage=stage, contract=contract, fields=fields, rows=rows)), flush=True)
    browser.close()
