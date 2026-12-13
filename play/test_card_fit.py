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
    page.click('#collectionOpen')
    assert page.locator('#collectionLab .labNav button').count() == 4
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
              rect(art).height>0 && rect(name).top>rect(face.querySelector('.collectionPortrait')).bottom;
          });
    }""")
    page.evaluate("""() => {
        $('collectionLab').close();
        const s=collectionLab.state;
        const ids=collectionLab.list.slice(0,2).map(r=>r.id);
        for(const id of ids){s.cards[id]=1;s.levels[id]=3}
        s.deck=[ids[0]];s.trialGrowth=false;
        window.stdTurnInTest=true;
        beginGame('solo');if(modal)close();render();
        if(ids.some(id=>collectionSnapshot[id]!==3)||s.deck.join()!==ids[0])throw Error('legacy deck');
        const field=$('field').getBoundingClientRect();
        if(innerWidth<innerHeight&&(field.width<innerWidth*.95||field.height<300))throw Error('portrait board');
        player.cooks=2;playing=true;
        for(const i of [0,1])player.board[i]=makeUnit(dish('omelet'),2,0);
        chooseCell(0);chooseCell(1);
        if(modal||player.merges)throw Error('manual merge');
        selected=-1;
        const tick=()=>{updateAutoMerge(player,0);updateAutoMerge(player,.6)};
        tick();if(player.merges)throw Error('prep merge');
        stdTurn.start();
        // main(trailer-fullscreen): 전투 소개 영상(cinema.js filmScreen)이 열려 있으면 자동 합성이 멈추는 게 정상이라 닫고 검사한다.
        document.querySelectorAll('dialog.filmScreen').forEach(d=>d.close());
        player.board[0].mergeLocked=true;
        tick();if(player.merges)throw Error('locked merge');
        player.board[0].mergeLocked=false;
        tick();
        if(player.merges!==1||player.board[1]?.grade!==3)throw Error(JSON.stringify({phase:stdTurn.phase,playing,paused,modal,merges:player.merges,pairs:pairOptions(player).length,open:document.querySelector('dialog[open]')?.id,clock:battleClockActive(),selected,timers:mergeTimers.size}));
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
