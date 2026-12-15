"""python3 play/qa/horde_sim.py URL [--count 12] [--stages 1 5 ...] [--horde 0|1]
물량 전투(12-16) 시뮬: 단계별 승률·최대 동시 생존·평균 생존·60마리 이상 비율·100 이상 비율·총 출현 수."""
import argparse, json, shutil, statistics as st
from pathlib import Path
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('url'); ap.add_argument('--count', type=int, default=12)
ap.add_argument('--stages', type=int, nargs='+', default=[1, 3, 5, 10, 15, 25, 35, 50, 75, 100])
ap.add_argument('--horde', type=int, default=1); ap.add_argument('--offset', type=int, default=0); ap.add_argument('--params', default='')
a = ap.parse_args()
engine = Path(__file__).with_name('horde_sim.js').read_text()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which('chromium'))
    pg = b.new_page(reduced_motion='reduce')
    pg.add_init_script("window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    pg.goto(a.url); pg.wait_for_selector('#boot', state='detached', timeout=60000)
    pg.evaluate("beginGame('solo');if(modal)close();playing=false")
    for n in a.stages:
        rows = pg.evaluate(engine, [n, a.count, a.offset, a.horde, json.loads(a.params) if a.params else None])
        col = lambda k: [r[k] for r in rows]
        print(json.dumps(dict(stage=n, horde=a.horde, win=round(sum(col(0)) / len(rows), 3), peak=max(col(1)), peakMed=st.median(col(1)),
              avgAlive=round(st.mean(col(2)), 1), ge60=round(st.mean(col(3)), 3), ge100=round(st.mean(col(4)), 3),
              spawned=round(st.mean(col(5))), limit=rows[0][6], hp=round(st.mean(col(7)))), ensure_ascii=False), flush=True)
    b.close()
