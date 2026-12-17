"""Run with python qa/test_loki_pause.py http://localhost:8060/"""
import sys
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    p = browser.new_page(viewport=dict(width=780, height=360), has_touch=True)
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot', state='detached')
    p.click('#guest')
    p.wait_for_selector('#shopOpen')
    p.evaluate("""beginGame('solo',false,false,1);if(modal)close();
        player.chef=makeChef('loki');player.wave=2;playing=false;render();
        dialog('일시정지','<p class="pauseNote">정지</p>',[['계속',()=>close()]])""")
    p.wait_for_selector('#dialog.r16Pause')
    p.evaluate("""close();nextOffer=s=>s.offer;player.refreshed=true;
        player.offer={event:{id:'wave2',label:'2웨이브 도달'},choices:JOKERS.slice(0,4)};
        maybeJoker()""")
    for swapped in (False, True):
        if swapped:
            p.click('.jokerUtilityR07', timeout=4000)
        p.wait_for_selector('#dialog [data-joker-id]:enabled')
        p.wait_for_selector('#dialog.stdGuard', state='detached')
        assert not p.locator('#dialog:is(.r16Pause,.r16Panel,.r16Result)').count()
        assert p.locator('.jokerUtilityR07').count() == int(not swapped)
        for w,h in [(780,360),(568,320),(915,412),(1024,472),(2048,945)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))')
            cards = p.locator('#dialog .options [data-joker-id]')
            assert cards.count() == 4
            boxes = [c.bounding_box() for c in cards.all()]
            assert max(b['y'] for b in boxes)-min(b['y'] for b in boxes)<1, boxes
            assert all(a['x']+a['width']<=b['x'] for a,b in zip(boxes,boxes[1:])), boxes
            assert p.eval_on_selector('#dialog','d=>d.scrollHeight<=d.clientHeight+1')
            print('PASS', w,h,swapped)
    browser.close()
