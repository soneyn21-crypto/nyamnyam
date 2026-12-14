"""Exercise the guided controls in Chromium. Run with python tools/test_guide15.py."""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(browser, url, w, h, drag, first, second, expected):
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True,
                         reduced_motion='reduce')
    p.set_default_timeout(15000)
    if "--left" in sys.argv[2:]:
        p.add_init_script("localStorage.setItem('nyamnyam.play.controls.v1','left')")
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(url,wait_until="domcontentloaded", timeout=45000)
    p.wait_for_selector('#boot', state='detached')
    p.tap('#guest')
    p.get_by_role('button', name='첫 판 배우기', exact=True).tap()
    p.wait_for_selector('#tutorialGuide')
    if "--left" in sys.argv[2:]:
        assert p.evaluate("leftControls() && document.querySelector('.kitchen').getBoundingClientRect().right <= document.querySelector('.layout>.panel').getBoundingClientRect().left")

    def recover(step):
        # Step 11 starts the battle. Freeze its clock across navigation so a
        # legitimate kill cannot race either snapshot. Check pause restoration too.
        if step==11:
            assert p.evaluate('playing && !paused')
            p.evaluate('paused=true;clearBattleClock()')
        before = p.evaluate("""()=>[tutorialStep,practiceMoved,player.coins,player.hand,player.hold,
            player.board.map(u=>u&&[u.uid,u.id,u.grade]),player.merges,player.cooks,
            player.offer?.choices.map(j=>j.id),player.seed,player.offerSeed,player.rewardSeed,player.time,player.kills,paused,playing]""")
        p.reload(wait_until='domcontentloaded')
        p.wait_for_selector('#boot',state='detached')
        if p.is_visible('#resumeGame'):
            p.tap('#resumeGame')
        after = p.evaluate("""()=>[tutorialStep,practiceMoved,player.coins,player.hand,player.hold,
            player.board.map(u=>u&&[u.uid,u.id,u.grade]),player.merges,player.cooks,
            player.offer?.choices.map(j=>j.id),player.seed,player.offerSeed,player.rewardSeed,player.time,player.kills,paused,playing]""")
        assert before==after and p.evaluate('tutorialActive&&!tutorialDone'), (step,before,after)
        assert before[0]==step
        if step==11:
            p.evaluate('paused=false;clearBattleClock();render()')
        print('PASS reload step',step,flush=True)

    times = {}
    def advance(step, selector):
        assert p.evaluate("tutorialStep") == step, (step, p.inner_text('#tutorialText'))
        if '--reload' in sys.argv and step in (1,2,3,4,5,6,7,8,9,10) and not selector.startswith('#dialog [data-practice-modal]'):
            recover(step)
        p.locator(selector).first.tap()
        if step in (0,1,4,10):
            times[{0:'choice',1:'summon',4:'merge',10:'joker'}[step]] = round(p.evaluate('performance.now()'))


    draw = '#quickDraw[data-practice-target]'
    recipe = '#recipes [data-practice-target]'
    advance(0, draw)
    assert set(p.locator(recipe).evaluate_all("els=>els.map(el=>el.dataset.dish)")) == {'eggRice','omelet'}
    advance(1, recipe+f'[data-dish="{first}"]')
    advance(2, draw)
    assert p.locator(recipe).first.get_attribute('data-dish') == first
    advance(3, recipe+f'[data-dish="{second}"]')
    # card-fit(806ed5a/9123eab): manual merge buttons were removed; the practice pair merges by itself
    # on the timed auto-merge (0.6s), so step 4 has no tap target and cannot be snapshotted mid-timer.
    # 12-14 prep-immediate auto-merge: in the preparation phase the pair can merge on the same frame as
    # the cook, so the guide may already be on step 5 here. It must never skip past the merge step.
    assert p.evaluate("tutorialStep") in (4, 5), p.inner_text('#tutorialText')
    p.wait_for_function("tutorialStep===5", timeout=15000)
    times['merge'] = round(p.evaluate('performance.now()'))
    assert p.evaluate("player.board.filter(Boolean).map(u=>[u.id,u.grade])") == [[expected,3]]
    advance(5, draw)
    advance(6, '#slots [data-practice-target]')
    while p.evaluate("tutorialStep") == 6 and p.locator('#slots [data-practice-target]').count():  # 12/13: 당근을 모두 고정해야 다음 단계
        p.locator('#slots [data-practice-target]').first.tap()
    advance(7, '#reroll[data-practice-target]')
    advance(8, '#exchange[data-practice-target]')
    advance(8, '#dialog [data-practice-modal]')
    advance(8, '#dialog [data-practice-modal]')
    advance(9, recipe)
    advance(10, '#dialog [data-joker-tier]')

    marked = '#grid [data-practice-target]'
    assert p.locator(marked).count() == 1
    uid = p.evaluate("player.board[grids.indexOf(document.querySelector('#grid [data-practice-target]'))].uid")
    advance(11, marked)
    assert p.evaluate("""() => {
        const u=player.board[selected], target=grids.indexOf(document.querySelector('#grid [data-practice-target]'));
        if(!u||target<0||player.board[target])return false;
        // When all entrance slots are occupied, require the first reachable point on the top lane.
        const entrance=player.board.some(actor=>actor&&player.board.some((v,i)=>!v&&inUnitRange(i,actor,{d:0})));
        let first=0;
        if(!entrance){
          while(first<24&&!player.board.some((v,i)=>!v&&inUnitRange(i,u,{d:first/96})))first++;
        }
        return first<24&&!$('unitRangeLayer').hasAttribute('hidden')&&+$('unitRangeLayer').dataset.reach===unitRange(u)&&+$('rangeArea').getAttribute('width')>0
          && inUnitRange(target,u,{d:first/96});
    }""")
    target = p.evaluate("grids.indexOf(document.querySelector('#grid [data-practice-target]'))")
    if drag:
        # The target moves on selection. Resolve the selected cell after that
        # layout pass and let Chromium check that both cells receive input.
        source = p.locator('#grid .cell').nth(p.evaluate('selected'))
        source.drag_to(p.locator(marked))
    else:
        advance(11, marked)
    assert p.evaluate('i=>player.board[i]?.uid', target) == uid
    assert '이동 완료' in p.inner_text('#tutorialText')
    assert not p.locator(marked).count()
    if '--reload' in sys.argv:recover(11)
    if expected == 'gJelly':
        p.wait_for_selector('#dialog .primary:visible',timeout=30000)
        assert p.evaluate('player.time>=12 && player.kills>0')
        print('natural clock', p.evaluate('[player.time,player.kills]'))
    else:
        p.evaluate("player.time=12;finish();render()")
    assert '영웅' in p.inner_text('#dialog') and '조커' in p.inner_text('#dialog')
    assert not errors, errors
    if w in (568,844):
        p.tap('#dialog .startFirstBattle')
        assert p.evaluate('!tutorialActive && !ended && player.stageNo===1 && player.levelNo===1 && !player.cooks && !player.merges && player.coins===16 && !player.joker')
        if p.evaluate('modal'):
            p.get_by_role('button',name='건너뛰기',exact=True).tap()
        p.tap('#quickDraw')
        assert p.evaluate('player.hand.length===5 && player.coins===11')
        p.tap('#cook')
        p.wait_for_function('player.cooks===1 && player.time>0')
    else:
        p.tap('#dialog .primary')
        p.wait_for_selector('#collectionLab[open]')
    assert not errors, errors
    assert p.evaluate("localStorage.getItem('nyamnyam.play.tutorial.v1')") == 'done'
    p.close()
    print('PASS', w, h, expected, 'automated ms', times, 'drag' if drag else 'tap')


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]/'play'
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=which('chromium'))
            url = sys.argv[1] if len(sys.argv)>1 else f'http://127.0.0.1:{server.server_port}/'
            if '--reload' in sys.argv:
                check(browser,url,568,320,False,'eggRice','eggRice','gCloud')
                browser.close()
                raise SystemExit(0)
            check(browser,url,844,390,False,'omelet','omelet','gJelly')
            check(browser,url,667,375,True,'eggRice','eggRice','gCloud')
            check(browser,url,568,320,False,'eggRice','eggRice','gCloud')
            check(browser,url,915,412,False,'eggRice','omelet','omelet')
            browser.close()
        server.shutdown()
