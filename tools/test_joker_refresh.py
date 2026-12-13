"""A cancelled simulated ad must leave both Joker utilities usable."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for width, height in [(568, 320), (844, 390)]:
        p = browser.new_page(viewport=dict(width=width, height=height),
                             has_touch=True, reduced_motion='reduce')
        p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        p.goto(sys.argv[1], timeout=45000)
        p.wait_for_selector('#boot', state='detached')
        p.set_default_timeout(7000)
        p.evaluate("""()=>{
            beginGame('solo'); if(modal)close(); playing=false;
            player.chef=makeChef('loki');
            player.offer={event:{id:'mid',label:'웨이브 보상'}, choices:eligible(player).slice(0,4)};
            window.originalOffer=player.offer; maybeJoker();
        }""")
        refresh = p.locator('.jokerUtilityR07').filter(has_text='새로고침')
        refresh.tap()
        assert p.is_disabled('.stdAdGet')
        p.tap('.stdAdSkip')
        assert p.evaluate('player.offer===originalOffer && !player.refreshed && !player.chef.lokiUsed')
        refresh.tap()
        p.tap('.stdAdGet')
        assert p.evaluate('player.refreshed && !player.chef.lokiUsed && player.offer.choices.length===4')
        assert refresh.count() == 0
        p.locator('.jokerUtilityR07').filter(has_text='로키').tap()
        assert p.evaluate('player.chef.lokiUsed && player.refreshed')
        print('PASS simulated refresh, cancellation, Loki', width)
        p.close()
    browser.close()
