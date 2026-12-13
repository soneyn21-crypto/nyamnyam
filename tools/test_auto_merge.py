"""Run with python tools/test_auto_merge.py [local /play/ URL]."""
import functools
import shutil
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def test_auto_merge(url=None):
    root = Path(__file__).resolve().parents[1]
    handler = functools.partial(QuietHandler, directory=str(root))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(viewport={'width': 915, 'height': 412})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("""localStorage.setItem('nyamnyam.play.tutorial.v1','done');
            localStorage.setItem('nyamnyam.play.helper.v1','off')""")
        page.goto(url or f'http://127.0.0.1:{server.server_port}/play/')
        page.wait_for_selector('#boot', state='detached')
        assert page.evaluate("autoMergeEnabled")
        page.evaluate("$('autoMergeSwitch').click()")
        page.reload()
        page.wait_for_selector('#boot', state='detached')
        page.evaluate("""()=>{
          const check=(ok,msg)=>{if(!ok)throw Error(msg)};
          check(!autoMergeEnabled,'saved off');
          beginGame('solo');if(modal)close();
          // 전투 소개 영상(cinema.js filmScreen)이 열려 있으면 자동 합성은 멈추는 게 정상이므로 닫고 검사한다.
          document.querySelectorAll('dialog.filmScreen').forEach(d=>d.close());
          const s=player,unit=(grade=2,id='omelet')=>makeUnit(dish(id),grade,0);
          playing=true;
          const tick=dt=>updateAutoMerge(s,dt);
          const pair=()=>{s.board.fill(null);s.board[0]=unit();s.board[1]=unit()};
          const blocked=msg=>{tick(0);tick(.7);check(!s.merges,msg)};
          pair();blocked('off');
          openBattleSettings();
          const toggle=[...document.querySelectorAll('#dialog [role=switch]')]
            .find(el=>el.textContent.startsWith('자동 합성'));
          toggle.click();check(toggle.getAttribute('aria-checked')==='true','battle switch');close();
          selected=1;blocked('selected');selected=-1;
          dragRange={unit:s.board[0],index:3};blocked('drag');dragRange=null;
          tutorialActive=true;blocked('tutorial');tutorialActive=false;
          s.board[1].mergeLocked=true;blocked('locked');
          pair();s.board[1]=unit(2,'eggRice');blocked('different id');
          s.board[1]=unit(3);blocked('different grade');
          s.board[0]=unit(9);s.board[1]=unit(9);blocked('max');
          pair();tick(0);tick(.5);s.board[1]=unit();tick(.2);
          check(!s.merges,'replacement resets delay');
          mode='ai';ai.board[0]=unit();ai.board[1]=unit();
          updateAutoMerge(ai,0);updateAutoMerge(ai,1);
          check(!ai.merges,'opponent');
          s.board[2]=unit(4);selected=2;
          s.board[0].rankBonus=.24;
          tick(.3);paused=true;blocked('paused');paused=false;
          modal=true;blocked('dialog');modal=false;
          const expected=preview(s,0,1);
          tick(.299);check(!s.merges,'early');tick(.001);
          check(s.merges===1&&!s.board[0]&&s.board[1].id===expected.id&&
            s.board[1].grade===3&&s.board[1].rankBonus===.24,'merge and inheritance');
          check(selected===2&&ai.board[0]&&ai.board[1],'unrelated units');
          check($('hint').textContent==='자동 합성','hint');
          const lights=[...document.querySelectorAll('.autoMergeLight')];
          check(lights.length===2&&lights.every(el=>
            el.getAnimations()[0].effect.getTiming().duration===300),'converging lights');
          paused=true;
        }""")
        page.wait_for_selector('.autoMergeLight', state='detached')
        # Exercise the real frame loop, including turn preparation and G8 -> G9.
        page.evaluate("""()=>{
          window.stdTurnInTest=true;mode='solo';reset();
          player.board[0]=makeUnit(dish('eggRice'),8,0);
          player.board[1]=makeUnit(dish('eggRice'),8,0);
          player.cooks=1;playing=true;render();
        }""")
        page.wait_for_function("document.body.dataset.turn==='prep'")
        page.wait_for_timeout(750)
        assert page.evaluate("player.merges===0 && !modal")
        assert page.evaluate("""()=>{
          stdTurn.start();
          return stdTurn.phase==='fight' && !merge(player,0,1,preview(player,0,1));
        }""")
        page.wait_for_function("player.merges===1 && player.board[1]?.grade===9")
        assert not errors, errors
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    test_auto_merge(sys.argv[1] if len(sys.argv) > 1 else None)
    print('PASS auto merge')
