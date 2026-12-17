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
        assert page.eval_on_selector('.fightNext', """row=>{
            const r=row.getBoundingClientRect();
            return row.parentNode.scrollHeight<=row.parentNode.clientHeight+1 &&
              [...row.children].every(el=>{
                const text=el.getBoundingClientRect();
                return text.top>=r.top+2 && text.bottom<=r.bottom-2;
              });
        }""")
        if w==780:
            page.tap('#matchMenu')
            page.wait_for_selector('#dialog.battleSettingsMenu.r16Panel')
            page.evaluate("""window.skinChanges=[];
                new MutationObserver(ms=>skinChanges.push(...ms)).observe(
                    document.querySelector('#dialog'),{attributes:true,attributeFilter:['class']});
                window.initialPower=document.documentElement.classList.contains('lowPower')""")
            for label in ['배속','저사양 모드','전략 안내']:
                option=page.locator('#dialog .settingOption').filter(has_text=label).first
                badge=option.locator('.prefsState')
                before=badge.inner_text()
                option.tap()
                page.wait_for_timeout(200)
                assert badge.inner_text()!=before
                assert page.evaluate("!skinChanges.length && initialPower===document.documentElement.classList.contains('lowPower')")
            page.tap('#dialog .settingDone')
            page.wait_for_function("document.documentElement.classList.contains('lowPower')===stdPower.low")
        page.evaluate('stdTurn.prepare(player);render()')
        assert page.is_visible('#slots') and not page.is_visible('.battleFan')
        print('PASS',w,h)
    browser.close()
