"""python play/tools/test_tutorial_targets.py [URL] [screenshot directory]"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
import re
import sys

from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


# Compare both rendered rectangles with an independent selector, including the
# exact centre and edges. Mere intersection can pass for a ring around two cards.
MATCH = """el => {
 const r=el.getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2;
 const marks=[...document.querySelectorAll('.coachRing,.coachHole')].filter(n=>n.offsetWidth);
 const bubble=document.querySelector('.coachBubble').getBoundingClientRect();
 const list=el.closest("#dialog .options");
 if(list&&el.matches(".exchangeChoice")){
   const bounds=list.getBoundingClientRect();
   if(r.top<bounds.top-1||r.bottom>bounds.bottom+1)return false;
 }
 return r.width>0 && r.height>0 && el.checkVisibility({opacityProperty:true,visibilityProperty:true})
  && marks.length===2 && !el.disabled && el.contains(document.elementFromPoint(x,y))
  && r.left>=-0.5 && r.top>=-0.5 && r.right<=innerWidth+.5 && r.bottom<=innerHeight+.5
  && (bubble.left>=r.right||bubble.right<=r.left||bubble.top>=r.bottom||bubble.bottom<=r.top)
  && marks.every(n=>{
   const b=n.getBoundingClientRect();
   return ['top','bottom','left','right'].every(k=>Math.abs(r[k]-b[k])<=4)
    && Math.abs(b.x+b.width/2-x)<1 && Math.abs(b.y+b.height/2-y)<1;
  });
}"""
PROMPT = """{
 const event=new Event('beforeinstallprompt',{cancelable:true});
 event.prompt=async()=>window.prompted=true;
 event.userChoice=Promise.resolve({outcome:'accepted'});
 window.dispatchEvent(event);
}"""


def run(browser, url, base, w, h):
    folder = base / f'{w}x{h}'
    folder.mkdir(parents=True, exist_ok=True)
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True)
    p.set_default_timeout(18000)
    p.add_init_script('window.stdHandsInTest=window.stdHelperInTest=window.stdIntroInTest=window.stdTurnInTest=true')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(url, wait_until='domcontentloaded')
    p.wait_for_selector('#boot', state='detached', timeout=45000)
    count = 0

    def shot(name):
        nonlocal count
        print(w, name, flush=True)
        count += 1
        p.screenshot(path=folder / f'{count:02}-{name}.png')
        assert not errors, errors[:3]
        visible = p.locator('body').inner_text()
        obsolete = re.search(r'재료\s*받기|만들 수 있는 요리|다른\s*요리|드래그\s*합성|덱|신수|수호신|폭식\s*대작전', visible)
        assert not obsolete, (name, obsolete.group(), visible[:550])

    def tap(name, selector, step=None):
        target = p.locator(selector).first
        if step is not None:
            p.wait_for_function(f'tutorialStep==={step}')
        target.wait_for()
        try:
            p.wait_for_function(f'el=>({MATCH})(el)', arg=target.element_handle())
            hint = p.locator('.coachMain')
            assert hint.evaluate('el=>el.offsetHeight<=parseFloat(getComputedStyle(el).lineHeight)+1'), name
            label = {'reroll':'다시 돌리기', 'exchange':'재료 교환',
                     'recommend':'추천 교환', 'trade':target.locator('.exHead').inner_text() if name=='trade' else None, 'spin':'다시 돌리기',
                     'summon':'소환', 'next':'소환', 'start':'바로 전투', 'locked':'전투 시작', 'rank':'지금 내 패'}.get(name)
            if label:
                content = target.evaluate('''e=>[e.innerText, getComputedStyle(e,'::before').content,
                                            getComputedStyle(e,'::after').content].join(' ')''')
                if name=='rank':
                    content+=' '+p.locator('.handLabel.owned:visible').inner_text()
                assert label in content and label in hint.inner_text(), (name, content, hint.inner_text())
            shot(name)
            assert target.evaluate(MATCH), name
            rect = target.bounding_box()
            p.touchscreen.tap(rect['x']+rect['width']/2, rect['y']+rect['height']/2)
        except Exception:
            shot('failed-'+name)
            print(p.locator('.coachLayer').inner_text(), target.bounding_box(),
                  p.locator('.coachRing').bounding_box(), flush=True)
            raise

    assert not p.evaluate('tutorialActive')
    shot('title')
    p.evaluate(PROMPT)
    p.tap('#guest')
    p.wait_for_selector('#playMenu')
    assert not p.evaluate('tutorialActive')
    p.wait_for_selector('#firstVisit[data-view=install]')
    shot('install')
    p.tap('.visitLater')
    p.wait_for_selector('#firstVisit[data-view=learn]')
    assert p.is_visible('#lobbyInstall.pending') and not p.evaluate('tutorialActive')
    shot('learn')
    p.tap('.visitGo')
    for i in range(3):
        p.wait_for_selector('.coachIntro[open]')
        assert not p.is_visible('.coachRing')
        shot(f'intro{i+1}')
        p.tap('.coachIntro h3')
    # A moving button must be followed, a covered/offscreen one must lose both marks.
    draw = p.locator('#recipes [data-dish=eggRice]')
    def aligned():
        p.wait_for_function(f'el=>({MATCH})(el)', arg=draw.element_handle())
    aligned()
    draw.evaluate("el=>el.style.translate='0 -12px'")
    aligned()
    draw.evaluate("el=>el.style.translate='200vw 0'")
    p.wait_for_selector('.coachRing', state='hidden')
    assert not p.is_visible('.coachHole')
    draw.evaluate("el=>el.style.removeProperty('translate')")
    aligned()
    p.evaluate("document.body.insertAdjacentHTML('beforeend','<div id=cover style=position:fixed;inset:0;z-index:999999;background:black></div>')")
    p.wait_for_selector('.coachRing', state='hidden')
    assert not p.is_visible('.coachHole')
    p.evaluate("document.querySelector('#cover').remove()")
    assert p.evaluate('!!player.hand') and not p.locator('#quickDraw,#roll').count()
    dish = 'omelet' if w == 1280 else 'eggRice'
    recipe = f'#recipes [data-dish="{dish}"]'
    if w == 1280:
        # Choose the alternative once to test that the second recipe follows it.
        p.wait_for_function(f'''()=>({MATCH})(document.querySelector('#recipes [data-dish="eggRice"]'))''')
        shot('choice')
        p.tap(recipe)
    else:
        tap('choice', recipe, 1)
    tap('same', recipe, 3)
    p.wait_for_selector('.summonScene')
    p.wait_for_function("!document.querySelector('.coachRing').offsetWidth && $('tutorialGuide').hidden")
    assert p.evaluate("player.board.some(u=>u&&dish(u.id).sources)")
    shot('auto-merge')
    for i in (1, 2):
        tap(f'carrot{i}', f'#slots .slot:nth-child({i})', 6)
    tap('reroll', '#reroll', 7)
    tap('exchange', '#exchange', 8)
    tap('slot', '#dialog .options button:not(.wide):not(:has-text("당근"))', 8)
    tap('material', '#dialog .exchangeChoice:has(.exHead:text("당근"))', 8)
    tap('cook', '#recipes .recipe:not(:disabled)', 9)
    tap('joker', '#dialog [data-joker-tier]', 10)
    # Short-range units may have no empty tile covering the entrance.
    source = p.evaluate('''()=>{
        const i=player.board.findIndex(u=>u && player.board.some((v,k)=>!v&&inUnitRange(k,u,{d:0})));
        return i<0?player.board.findIndex(Boolean):i;
    }''') + 1
    tap('unit', f'#grid .cell:nth-child({source})', 11)
    assert p.evaluate('selected>=0')
    dest = p.evaluate('''()=>{
        for(let k=0;k<96;k++){
            const i=player.board.findIndex((u,i)=>!u&&inUnitRange(i,player.board[selected],{d:k/96}));
            if(i>=0)return i+1;
        }
        throw Error('No reachable empty tile');
    }''')
    tap('move', f'#grid .cell:nth-child({dest})', 11)
    p.wait_for_selector('.coachLayer.tour')
    assert p.evaluate('practiceMoved') and not p.is_visible('.coachRing')
    shot('moved')
    p.touchscreen.tap(20, 20)
    p.wait_for_selector('.startFirstBattle', timeout=45000)
    tap('finish', '#dialog .startFirstBattle')
    assert p.evaluate("localStorage.getItem('nyamnyam.play.tutorial.v1')==='done'")
    if p.evaluate('modal'):
        shot('story')
        p.tap('.filmSkip')
    assert p.evaluate('!!player.hand')
    p.wait_for_function("!document.querySelector('.rollWindow,[data-hand-wait]')")
    assert p.is_enabled('#reroll') and p.is_enabled('#exchange')
    assert p.is_hidden('#turnStart') and not p.locator('#autoArrange').count()
    tap('rank', '#summary')
    p.wait_for_selector('.coachLayer.tour')
    shot('rank-info')
    p.touchscreen.tap(12, 12)
    tap('recommend', '#pokerChaseActions .exchangeGuideLine')
    tap('trade', '#dialog .exchangeGuideChoice')
    assert p.evaluate("player.exchanged && !player.rerollCount && $('cook').disabled")
    tap('spin', '#reroll')
    assert p.evaluate("player.exchanged && player.rerollCount===1")
    tap('summon', '#cook')
    p.wait_for_selector('#turnStart:enabled')
    p.wait_for_function('playing && !summonCine.active')
    p.evaluate('''()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
    }''')
    p.wait_for_selector('#dialog .primary:has-text("계속하기")')
    p.wait_for_selector('.coachRing', state='hidden')
    assert not p.is_visible('.coachHole')
    shot('pause')
    p.tap('#dialog .primary:has-text("계속하기")')
    # A paid second hand can be used even when its purchase left no gold.
    if p.evaluate("player.hand && player.coins<rollCost(player)"):
        assert p.inner_text('#turnStart') == '바로 전투'
        tap('next', '#cook')
        p.wait_for_function('stdTurn.handLocked()')
    if p.evaluate('stdTurn.handLocked()'):
        assert p.is_hidden('#autoArrange')
        assert p.evaluate("$('cook').closest('[inert]')!==null")
        tap('locked', '#turnStart')
    else:
        tap('start', '#turnStart')
    p.wait_for_function("stdTurn.phase==='fight' && !document.querySelector('.coachRing').offsetWidth")
    shot('battle')
    p.evaluate('window.stdTourInTest=true')
    p.wait_for_selector('.coachLayer.tour')
    while p.is_visible('.coachLayer.tour'):
        assert not p.is_visible('.coachRing')
        shot('tour')
        p.touchscreen.tap(20, 20)
        assert count < 40
    assert p.evaluate("localStorage.getItem('nyamnyam.play.tour.v1')==='done'")
    p.close()

    # Visit the redesigned card shop independently of the optional collection reward path.
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.add_init_script('''window.stdTourInTest=true;
        localStorage.setItem('nyamnyam.play.tutorial.v1','done');
        localStorage.setItem('nyamnyam.play.firstopen.shop','done');
        localStorage.setItem('nyamnyam.play.tour.v1','done')''')
    p.goto(url)
    p.wait_for_selector('#boot', state='detached')
    p.tap('#guest')
    p.tap('#shopOpen')
    p.tap('#store .stdTabs [data-section=draw]')
    p.wait_for_selector('#collectionLab[open] .packSlot')
    p.wait_for_selector('.coachLayer.tour', timeout=5000)
    for title in ('뽑기', '카드팩', '뽑기', '확률 보기'):
        p.wait_for_function('t=>document.querySelector(".coachBubble small").innerText.endsWith(t)', arg=title)
        assert not p.is_visible('.coachRing')
        shot('shop')
        p.touchscreen.tap(12, 12)
    assert not p.is_visible('.coachLayer')
    p.close()


def entry(browser, url):
    for mode in ('standalone', 'unsupported', 'accepted', 'later', 'ios'):
        opts = dict(viewport=dict(width=390, height=844))
        if mode == 'ios':
            opts['user_agent'] = 'Mozilla/5.0 (iPhone) AppleWebKit/605.1 Version/17.0 Mobile Safari/604.1'
        p = browser.new_page(**opts)
        if mode == 'standalone':
            p.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
        for visit in range(2 if mode == 'later' else 1):
            p.goto(url)
            p.wait_for_selector('#boot', state='detached')
            if mode not in ('unsupported', 'ios'):
                p.evaluate(PROMPT)
            p.click('#guest')
            if mode in ('accepted', 'later', 'ios') and not visit:
                p.wait_for_selector('#firstVisit[data-view=install]')
                p.click('.visitLater' if mode == 'later' else '.visitGo')
                if mode == 'ios':
                    p.wait_for_selector('#firstVisit[data-view=ios] svg')
                    p.click('.visitLater')
                if mode == 'accepted':
                    assert p.evaluate('window.prompted')
            p.wait_for_selector('#firstVisit[data-view=learn]')
            assert not p.evaluate('tutorialActive')
            if mode in ('standalone', 'accepted'):
                assert p.is_hidden('#lobbyInstall')
        p.close()
        print('PASS', mode, flush=True)


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[2]
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        url = sys.argv[1] if len(sys.argv)>1 else f'http://127.0.0.1:{server.server_port}/play/'
        base = Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/tutorial-targets')
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=which('chromium'))
            for size in [(568, 320), (844, 390), (1280, 590), (915, 412), (1280, 720), (390, 844)]:
                run(browser, url, base, *size)
            entry(browser, url)
            browser.close()
        server.shutdown()
