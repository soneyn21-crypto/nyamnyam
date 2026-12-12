"""Check direct damage attribution, lost enemies, best hand and one-tap replay."""
from pathlib import Path
import sys
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    p.set_default_timeout(5000)
    p.evaluate("beginGame('solo');if(modal)close()")
    for w,h in [(568,320),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        report=p.evaluate("""()=>{
          reset();playing=false;const s=player;
          s.hand=[0,0,0,0,0];cook(s,options(s)[0].id);
          s.hand=[1,1,2,3,4];cook(s,options(s)[0].id);
          const g=guardians[0];
          s.board.fill(null);
          for(const i of [0,1])s.board[i]=makeUnit(dish(g.sources[0]),2,0);
          merge(s,0,1,preview(s,0,1));
          spawn(s,'normal');s.enemies[0].d=.001;s.enemies[0].hp=7;
          step(s,.1,false);
          if(s.directLeader?.damage!==7)throw Error('overkill');
          s.board.fill(null);s.enemies=[];
          spawn(s,'armor');spawn(s,'fast');spawn(s,'fast');
          s.status='lost';s.time=210;finish();
          return document.querySelector('.matchHighlights').innerText
        }""")
        print(w,report)
        assert all(word in report for word in ['파이브','몽젤','직접 피해 1위','방어형 1','속도형 2'])
        line=p.locator('.matchHighlights')
        line.scroll_into_view_if_needed()
        assert line.evaluate('n=>n.scrollWidth<=n.clientWidth+1')
        if len(sys.argv)>2:
            p.screenshot(path=Path(sys.argv[2])/f'recap-{w}.png')
        p.locator('#dialog .options button').filter(has_text='다시 하기').tap()
        assert p.evaluate("player.status==='live'&&!modal&&!matchHighlights(player)")
    assert not errors,errors
    browser.close()
