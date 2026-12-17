"""Run with python qa/test_battle_fan.py http://localhost:8060/"""
import sys
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport=dict(width=780, height=360), has_touch=True)
    page.add_init_script("window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot', state='detached')
    page.click('#guest')
    page.wait_for_selector('#shopOpen')
    page.evaluate("beginGame('solo',false,false,1);if(modal)close();playing=false;player.cooks=1;render()")
    for w,h in [(780,360),(568,320),(915,412),(1280,720),(1560,720)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert page.is_visible('#slots') and not page.is_visible('.battleFan')
        page.evaluate("stdTurn.start();render();stdTurn.syncPanel()")
        page.wait_for_timeout(400)
        assert not page.is_visible('.fightBanner') and not page.is_visible('#slots')
        assert page.eval_on_selector('#drawPanel', """panel=>{
            const area=panel.getBoundingClientRect();
            const cards=Array.from(panel.querySelectorAll('.battleFan i'),i=>i.getBoundingClientRect());
            return cards.length===5 && cards.every((c,i)=>c.width>0 &&
                c.top>area.top+2 && c.bottom<area.bottom-2 &&
                c.left>area.left+2 && c.right<area.right-2 &&
                (!i || (cards[i-1].left<c.left && cards[i-1].right>c.left)));
        }"""), (w,h)
        page.evaluate('stdTurn.prepare(player);render()')
        assert page.is_visible('#slots') and not page.is_visible('.battleFan')
        print('PASS',w,h)
    browser.close()
