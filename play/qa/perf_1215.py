"""python3 play/qa/perf_1215.py [PLAY_URL] [--runs N]
저사양 측정(12-15): CPU 4배 느리게 · 동시 적 100마리 · 이펙트 다수. 최적화 켬/끔(localStorage nyamnyam.play.perf1215=off)을 같은 빌드에서 비교.
출력: 켬/끔 각각 평균 fps · 하위 1% fps · 50ms 넘는 프레임 수 · 적 DOM 노드 생성 수."""
import json
import shutil
import statistics
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8765/play/')
LOW = '--low' in sys.argv
RATE = int(sys.argv[sys.argv.index('--rate') + 1]) if '--rate' in sys.argv else 4
RUNS = int(sys.argv[sys.argv.index('--runs') + 1]) if '--runs' in sys.argv else 3
fixture = (Path(__file__).with_name('fixture1214.js')).read_text()
crowd = """(N)=>{
 const s=player;window.__mobMade=0;
 new MutationObserver(r=>{for(const m of r)for(const n of m.addedNodes)if(n.classList?.contains('enemy'))window.__mobMade++}).observe(document.getElementById('field'),{childList:true,subtree:true});
 // 적 100마리 유지: 죽거나 지나가면 다시 채움
 window.__crowd=setInterval(()=>{if(s.status!=='live')return;let n=0;while(s.enemies.length<N&&n++<20){spawn(s,['normal','armor','fast','split'][s.enemies.length%4]);s.enemies.at(-1).d=Math.random()*.9}},150);
 for(let i=0;i<N;i++){spawn(s,['normal','armor','fast','split'][i%4]);s.enemies.at(-1).d=i/110}
 // 이펙트 다수: 판 전체에 요리몬 배치(2단계)
 const ids=['friedEgg','steak','sushi','pizza','soup','ramen','tteok','omelet'];
 for(let i=0;i<s.board.length;i++)s.board[i]=makeUnit(dish(ids[i%ids.length]),2,0);
 render();
}"""
sample = """async()=>{
 const d=[], start=performance.now();let t=start;
 do{await new Promise(requestAnimationFrame);const now=performance.now();d.push(now-t);t=now}while(t-start<6000);
 d.sort((a,b)=>b-a);const tail=d.slice(0,Math.ceil(d.length*.01));
 return {fps:d.length*1000/(t-start),low:1000*tail.length/tail.reduce((a,b)=>a+b),long:d.filter(x=>x>50).length,
  enemies:player.enemies.length,made:window.__mobMade,fx:document.querySelectorAll('#field .bfx, #field [class*=fx]').length};
}"""


def run(browser, on, n):
    page = browser.new_page(viewport=dict(width=915, height=412), is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    cdp = page.context.new_cdp_session(page)
    cdp.send('Emulation.setCPUThrottlingRate', dict(rate=RATE))
    page.add_init_script("""window.stdTurnInTest=window.stdBattleFxInTest=window.stdCoinFxInTest=true;
      localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.helper.v1','off');
      localStorage.setItem('nyamnyam.play.perf1215','%s');%s""" % ('on' if on else 'off', "localStorage.setItem('nyamnyam.play.power.v1','low');" if LOW else ''))
    page.goto(URL)
    page.wait_for_selector('#boot', state='detached', timeout=60000)
    page.evaluate(fixture, 40)
    page.evaluate(fixture, 1) if False else None
    page.evaluate("()=>{player.enemies.length=0;render()}")
    page.evaluate(crowd, n)
    page.wait_for_timeout(1500)
    row = page.evaluate(sample)
    assert not errors, errors
    page.context.close()
    return row


def main():
    out = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for n in (60, 100):
            for on in [False, True] * RUNS:
                out.setdefault('적%d · %s' % (n, 'on' if on else 'off'), []).append(run(browser, on, n))
        browser.close()
    summary = {k: {m: round(statistics.mean(r[m] for r in v), 1) for m in ('fps', 'low', 'long', 'enemies', 'made')} for k, v in out.items()}
    print(json.dumps(summary, ensure_ascii=False))
    return summary


if __name__ == '__main__':
    main()
