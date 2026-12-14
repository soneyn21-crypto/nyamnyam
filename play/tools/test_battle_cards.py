"""python play/tools/test_battle_cards.py URL [screenshot-directory]"""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright


def check(browser, art):
    page = browser.new_page(viewport=dict(width=915, height=412))
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""window.stdTurnInTest=true;
        localStorage.setItem('nyamnyam.play.stageUnlock.v1','7');
        localStorage.setItem('nyamnyam.play.helper.v1','off');
        localStorage.setItem('nyamnyam.play.tutorial.v1','done')""")
    if art == 'fixture':
        # Exercise a successful WebP response even before artwork is published.
        icon = Path(__file__).resolve().parents[1] / 'art/ui/icon-cards.webp'
        page.route('**/art/ui/card-back.webp', lambda r: r.fulfill(path=icon))
    if art == 'missing':
        page.route('**/art/ui/card-back.webp', lambda r: r.fulfill(status=404))
    page.goto(sys.argv[1], wait_until='domcontentloaded')
    page.wait_for_selector('#boot', state='detached', timeout=45000)
    page.evaluate("""()=>{
        beginGame('solo');if(modal)close();playing=true;silenceReels();
        Object.assign(player,{coins:2,hand:null,cooks:2,kills:0,totalRolls:6});
        player.board[1]=makeUnit(dish('omelet'),2,0);
        player.board[6]=makeUnit(dish('eggRice'),3,0);
        render();stdTurn.start();
    }""")
    page.wait_for_function("player.kills>0 && +$('fightKills').textContent>0")
    page.evaluate("()=>{playing=false;stdTurn.syncPanel()}")
    assert page.evaluate("""()=>+$('fightKills').textContent===player.kills &&
        +$('fightAlive').textContent===player.enemies.length &&
        $('fightPrice').textContent==='600G' && !!$('fightPreview').textContent""")
    if art == 'fixture':
        page.wait_for_selector('html.hasCardBack')
    for width,height in [(568,320),(844,390),(915,412),(1280,590)]:
        page.set_viewport_size(dict(width=width,height=height))
        page.wait_for_timeout(200)
        assert page.is_hidden('#cook') and page.is_hidden('#exchange') and page.is_hidden('#reroll')
        assert page.locator('.reelBack:visible').count()==5
        assert page.evaluate("""()=>{
            const rect=e=>e.getBoundingClientRect();
            const panel=rect(document.querySelector('.kitchen'));
            const banner=rect(document.querySelector('.fightBanner'));
            const report=rect(document.querySelector('.fightReport'));
            const cards=[...document.querySelectorAll('#slots .slot')].map(rect);
            return panel.bottom<=innerHeight+1 && report.bottom<=panel.bottom+1 &&
                cards.every(r=>r.left>=panel.left && r.right<=panel.right &&
                    r.top>=banner.bottom && r.bottom<=report.top) &&
                [...document.querySelectorAll('.fightBanner,.fightReport,.fightReport *')]
                    .every(e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1);
        }"""), (width, height)
        loaded = page.evaluate("""()=>{
            const back=document.querySelector('.reelBack'),css=getComputedStyle(back);
            return css.backgroundImage.includes('card-back.webp') && css.backgroundSize==='cover'
                && getComputedStyle(back.querySelector('i')).display==='none';
        }""")
        if art != 'actual':
            assert loaded == (art == 'fixture')
        if art == 'actual' and len(sys.argv)>2:
            page.screenshot(path=Path(sys.argv[2])/f'battle-cards-{width}.png')
    motion = "getComputedStyle(document.querySelector('#slots .slot'),'::after').animationName"
    assert page.evaluate(motion)=='backGlint'
    page.emulate_media(reduced_motion='reduce')
    assert page.evaluate(motion)=='none'
    page.evaluate("()=>{stdTurn.prepare(player);render()}")
    assert page.is_hidden('.fightReport') and page.is_visible('.handLocked #turnStart')
    page.evaluate("""()=>{
        Object.assign(player,{wave:5,turnExtra:3,kills:14,freeRoll:true});
        stdTurn.start();player.kills+=2;stdTurn.syncPanel();
    }""")
    assert page.inner_text('#fightKills')=='2'
    assert page.inner_text('#fightPrice')=='무료'
    assert page.inner_text('#fightNextLabel')=='최종 목표'
    assert not errors,errors
    print('PASS',art,'image loaded',loaded)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for mode in ['actual','missing','fixture']:
            check(browser,mode)
        browser.close()
