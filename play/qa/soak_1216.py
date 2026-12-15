"""python3 play/qa/soak_1216.py [URL] [--minutes 30]
연속 플레이 안정성(12-16): 실제 게임 루프(2배속, 월드 1~3)로 턴제 판을 자동 진행해 여러 판 반복.
매분 GC 후 JS 힙·DOM 노드 수 기록, 콘솔 오류·페이지 오류 수집, 끝나면 새로고침해 저장 키 보존·불러오기 확인."""
import json, shutil, sys, time
from playwright.sync_api import sync_playwright

URL = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8765/play/')
MIN = float(sys.argv[sys.argv.index('--minutes') + 1]) if '--minutes' in sys.argv else 30

start_battle = """n=>{
 try{document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch{}});if(modal)close()}catch{}
 beginGame('solo');if(modal)close();playing=false;paused=false;ended=false;modal=false;economy='kill';
 const s=player=Object.assign(state(1000+n),{stageNo:1+n%3,levelNo:1+(n*3)%10,recipeDeck:[]});
 stdTurn.prepare(s);document.body.dataset.stage=String(s.stageNo);paintStageEdges(s.stageNo,s.levelNo,mode);
 for(let i=0;i<40;i++){actAI(s);combineReady(s)}
 s.jokerQueue=[];s.offer=null;modal=false;render();stdTurn.start();playing=true;speed=2;render();window.__gameT=(window.__gameT||0);
 if(!window.__auto)window.__auto=setInterval(()=>{try{const s=player;if(!s||s.status!=='live')return;if(s.adHold){document.querySelector('dialog.adRevive .adNo')?.click();return}
  if(modal&&!ended)close();if(s.offer||s.jokerQueue.length)actAI(s);if(stdTurn.phase==='prep'){for(let i=0;i<20;i++){actAI(s);combineReady(s)}stdTurn.start()}}catch(e){}},300);
}"""


def main():
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-precise-memory-info', '--js-flags=--expose-gc'])
        ctx = b.new_context(viewport=dict(width=844, height=390), has_touch=True)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append('console: ' + m.text[:200]))
        pg.add_init_script("window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        pg.goto(URL); pg.wait_for_selector('#boot', state='detached', timeout=60000)
        pg.tap('#guest'); pg.wait_for_timeout(800)
        keys0 = pg.evaluate("Object.keys(localStorage).sort()")
        cdp = ctx.new_cdp_session(pg)
        t0 = time.time(); n = 0; results = []; mem = []; last = 0
        pg.evaluate(start_battle, n)
        while time.time() - t0 < MIN * 60:
            pg.wait_for_timeout(3000)
            st = pg.evaluate("(()=>{const t=player.time;window.__gameT+=Math.max(0,t-(window.__lastT??0));window.__lastT=t;return player.status})()")
            if st != 'live':
                results.append(st); n += 1
                pg.evaluate("window.__lastT=0")
                pg.evaluate(start_battle, n)
            if time.time() - last >= 60:
                last = time.time()
                cdp.send('HeapProfiler.collectGarbage')
                m = pg.evaluate("({game:Math.round(window.__gameT/6)/10,heap:Math.round((performance.memory?.usedJSHeapSize||0)/1048576*10)/10,nodes:document.getElementsByTagName('*').length,enemies:player.enemies.length})")
                m['t'] = round((time.time() - t0) / 60, 1); mem.append(m)
                print(json.dumps(m), flush=True)
        pg_game = pg.evaluate("Math.round(window.__gameT/6)/10")
        pg.evaluate("clearInterval(window.__auto);playing=false")
        # 저장 → 새로고침 → 불러오기
        saved = pg.evaluate("({sys:localStorage.getItem('nyamnyam.play.sys.v1'),stars:localStorage.getItem('nyamnyam.play.stars.v1')})")
        pg.reload(); pg.wait_for_selector('#boot', state='detached', timeout=60000)
        keys1 = pg.evaluate("Object.keys(localStorage).sort()")
        after = pg.evaluate("({sys:localStorage.getItem('nyamnyam.play.sys.v1'),stars:localStorage.getItem('nyamnyam.play.stars.v1')})")
        lost = sorted(set(keys0) - set(keys1))
        out = dict(minutes=MIN, game_minutes=pg_game, battles=len(results), won=results.count('won'), lost=results.count('lost'), errors=errs[:10], error_count=len(errs),
                   heap_first=mem[0] if mem else None, heap_last=mem[-1] if mem else None, heap_max=max((m['heap'] for m in mem), default=0),
                   keys_lost=lost, save_same=saved == after)
        print(json.dumps(out, ensure_ascii=False))
        b.close()


if __name__ == '__main__':
    main()
