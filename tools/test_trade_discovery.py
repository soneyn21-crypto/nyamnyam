"""Check that browsing candidate dishes does not unlock any journal entries."""
from playwright.sync_api import sync_playwright
import sys,shutil
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(viewport=dict(width=844,height=390),has_touch=True)
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    p.evaluate("""()=>{
        beginGame('solo');if(modal)close();playing=false;render()
    }""")
    assert p.evaluate("$('quickDraw').hasAttribute('data-guide')")
    p.evaluate("""()=>{
        Object.assign(player,{hand:[9,0,1,7,8],coins:11,hold:[]});
        render();chooseMaterial(false,1,false,1,0)
    }""")
    assert p.evaluate("recipeJournal.size===0")
    p.locator('.exchangeGuideChoice').tap(timeout=4000)
    assert p.evaluate("recipeJournal.size===0&&player.coins===8")
    p.evaluate("cookSelected('friedEgg')")
    assert p.evaluate("recipeJournal.has('friedEgg')&&recipeJournal.size===1")
    p.reload()
    p.wait_for_selector('#boot',state='detached')
    assert p.evaluate("recipeJournal.has('friedEgg')&&recipeJournal.size===1")
    print('PASS opening draw, preview, trade, cook, persistent discovery')
    browser.close()
