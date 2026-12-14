"""Run python tools/test_feast_joystick.py with Playwright and Chromium."""
import functools
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def test_feast_joystick():
    root = Path(__file__).resolve().parents[1]
    handler = functools.partial(QuietHandler, directory=str(root))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(viewport=dict(width=915, height=412), has_touch=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(f'http://127.0.0.1:{server.server_port}/play/?archivedModes=1')
        page.wait_for_selector('#boot', state='detached')
        for selector in ['#guest', '#deploy', '#feastEntry']:
            page.tap(selector)
        page.wait_for_selector('#fsHeroes button')
        run = page.evaluate
        # Drive the game's real RAF callback at fixed intervals, leaving the lobby alone.
        run("""() => {
          let seed=42, frame, now;
          Math.random=()=> (seed=seed*16807%2147483647)/2147483647;
          const raf=window.requestAnimationFrame.bind(window);
          window.requestAnimationFrame=fn=>{
            if(fn.name!=='loop'||!feastDebug())return raf(fn);
            frame=fn;
            return -1;
          };
          window.tick=(n=1)=>{
            now ??= performance.now();
            while(n-- && feastDebug())frame(now+=50);
          };
        }""")
        cdp = page.context.new_cdp_session(page)

        def touch(kind, *points):
            cdp.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=[
                dict(x=x, y=y, id=i) for i, (x, y) in enumerate(points)]))

        touch('Start', (100, 280))
        assert run("feastDebug().h.id===0 && !!feastDebug().stick")
        assert page.is_visible('#fsStick')
        touch('Move', (118, 280))
        slow = run("tick(7); feastDebug().vx")
        touch('Move', (180, 280))
        fast = run("tick(7); feastDebug().vx")
        assert 0 < slow < fast * .6, (slow, fast)
        touch('End')
        assert not page.is_visible('#fsStick')
        assert run("tick(); !feastDebug().stick && feastDebug().vx>0")
        assert run("tick(16); feastDebug().vx<1")
        for key, check in [('a', 'vx<0'), ('ArrowUp', 'vy<0')]:
            page.keyboard.down(key)
            assert run("tick(4); feastDebug()."+check)
            page.keyboard.up(key)
        touch('Start', (760, 220))
        assert run("feastDebug().stick.x>700")
        touch('Cancel')
        assert run("!feastDebug().stick")
        touch('Start', (122, 264))
        # Steer by moving the captured pointer. Never set the hero's position or size.
        result = run("""() => {
          const g=feastDebug(), j=g.stick, hunters=new Set();
          let reversed=false, zoom=false, early=false, boss=false;
          const dist=f=>Math.hypot(f.x-g.x,f.y-g.y);
          for(let i=0;i<2500&&g.t<119.9;i++){
            const targets=[...g.food,...g.mobs.filter(m=>g.giant||m.size<g.size)];
            const f=targets.sort((a,b)=>dist(a)-dist(b))[0];
            const angle=Math.atan2(f.y-g.y,f.x-g.x);
            fsCanvas.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,
              pointerId:j.id,clientX:j.cx+70*Math.cos(angle),clientY:j.cy+70*Math.sin(angle)}));
            tick();
            if(g.t<15&&g.mobs.length)early=true;
            if(g.zoom<.9)zoom=true;
            for(const m of g.mobs){
              if(m.type==='boss'){if(g.t<90)early=true;boss=true}
              const dot=(g.x-m.x)*m.vx+(g.y-m.y)*m.vy;
              if(!g.giant&&m.size>g.size&&dot>0)hunters.add(m);
              if(hunters.has(m)&&g.size>m.size&&dot<0)reversed=true;
            }
          }
          return {score:g.score,eaten:g.eatenMobs,zoom,reversed,early,boss};
        }""")
        touch('End')
        assert result['score'] and result['eaten'] and result['zoom'], result
        assert result['reversed'] and result['boss'] and not result['early'], result
        run('tick(4)')
        assert page.is_visible('#fsEnd')
        page.tap('#fsAgain')
        page.locator('#fsHeroes button').nth(1).tap()
        assert run("feastDebug().h.id===1")
        page.tap('#feastSheet form button')
        page.wait_for_function('!feastDebug()')
        assert not errors, errors
        browser.close()
        print('PASS feast joystick', result)


if __name__ == '__main__':
    test_feast_joystick()
