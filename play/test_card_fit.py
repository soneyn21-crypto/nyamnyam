"""Chromium checks for portrait controls, draw results, saved decks and automatic merges.

Run against an isolated local checkout with python play/test_card_fit.py URL.
"""
import shutil
import sys
from playwright.sync_api import sync_playwright


def verify(page, width, height):
    page.set_viewport_size(dict(width=width, height=height))
    page.goto(sys.argv[1], timeout=90000)
    page.wait_for_selector('#boot', state='detached')
    page.click('#guest')
    page.click('#shopOpen')
    page.click('.stdTabs [data-section=draw]')
    assert page.locator('#store .packSlot').count() == 4
    page.locator('.bannerDraw.ten').first.click()
    page.wait_for_function("""() => document.querySelectorAll('.cardFace [style*="--portrait-fit"]').length===10""")
    page.evaluate('document.fonts.ready')
    assert page.evaluate("""() => {
        const body=document.querySelector('.collectionBody'), footer=document.querySelector('.collectionFooter');
        body.scrollTop=body.scrollHeight;
        const rect=n=>n.getBoundingClientRect();
        return rect(body).bottom<=rect(footer).top+1 &&
          [...document.querySelectorAll('.cardFace')].every(face=>{
            const name=face.querySelector('strong'), art=face.querySelector('.piece');
            return name.clientWidth>=name.scrollWidth-1 && name.clientHeight>=name.scrollHeight-1 &&
              rect(art).height>0 && rect(name).bottom<=rect(face.querySelector('.collectionPortrait')).top+1;
          });
    }""")
    page.evaluate("""() => {
        $('collectionLab').close();$('store').close();
        const s=collectionLab.state;
        const ids=collectionLab.list.slice(0,2).map(r=>r.id);
        for(const id of ids){s.cards[id]=1;s.levels[id]=3}
        s.deck=[ids[0]];s.trialGrowth=false;
        window.stdTurnInTest=true;
        beginGame('solo');document.querySelector('.filmScreen .filmSkip')?.click();if(modal)close();render();
        if(ids.some(id=>collectionSnapshot[id]!==3)||s.deck.join()!==ids[0])throw Error('legacy deck');
        const field=$('field').getBoundingClientRect();
        if(innerWidth<innerHeight&&(field.width<innerWidth*.95||field.height<300))throw Error('portrait board');
        player.cooks=2;playing=true;
        for(const i of [0,1])player.board[i]=makeUnit(dish('omelet'),2,0);
        chooseCell(0);chooseCell(1);
        if(modal||player.merges)throw Error('manual merge');
        selected=-1;
        // The new unit balance makes this omelet pair lose DPS. Keep it separate.
        updateAutoMerge(player,0);
        if(player.merges)throw Error('unsafe preparation merge');
        for(const i of [0,1])player.board[i]=makeUnit(dish('curry'),2,0);
        if(!bestAutoPair(player))throw Error('expected safe curry pair');
        player.board[0].mergeLocked=true;
        updateAutoMerge(player,0);
        if(player.merges)throw Error('locked merge');
        player.board[0].mergeLocked=false;
        updateAutoMerge(player,0);
        if(player.merges!==1||player.board[1]?.grade!==3)throw Error('instant preparation merge');
        stdTurn.start();
        for(const i of [2,3])player.board[i]=makeUnit(dish('fish'),1,0);
        updateAutoMerge(player,1);
        if(player.merges!==1)throw Error('combat merge');
    }""")
    print(width, height, 'PASS')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for size in [(390, 844), (1440, 900)]:
            page = browser.new_page(reduced_motion='reduce')
            page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            verify(page, *size)
            assert not errors, errors
            page.close()
        browser.close()
