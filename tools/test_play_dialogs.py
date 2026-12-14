"""Touch and rotation tests for /play/. Pass the local server URL as argv[1]."""
if __package__:
    from .play_ui_smoke import SIZES, URL, check_targets
else:
    from play_ui_smoke import SIZES, URL, check_targets
from playwright.sync_api import sync_playwright
import shutil


def verify(page, w, h):
    page.set_viewport_size(dict(width=w, height=h))
    page.tap('#matchMenu')
    check_targets(page, '.battleSettingsMenu .options button, .settingDone')
    page.tap('.settingDone')
    page.evaluate('pinned=null;openRecipeBook()')
    page.fill('#recipeSearch', '양파')
    page.locator('#recipeResults button').first.tap()
    assert page.evaluate('!!pinned && !modal')
    for count in (3, 4):
        page.evaluate("""count => {
            player.chef = makeChef(count === 4 ? 'loki' : 'none');
            player.offer = {event:{id:'mid', label:'웨이브 보상'},
                choices:eligible(player).sort((a,b)=>b.desc.length-a.desc.length).slice(0,count)};
            maybeJoker();
        }""", count)
        cards = page.locator('.jokerchoice .options button')
        assert cards.count() == count
        cards.nth(1).focus()
        page.set_viewport_size(dict(width=h, height=w))
        page.wait_for_selector('#rotateNotice')
        page.set_viewport_size(dict(width=w, height=h))
        assert cards.nth(1).get_attribute('aria-description')
        assert page.evaluate("""() => {
            const d = $('dialog');
            const items = [...d.querySelectorAll('.options button')];
            const size = (n,sel) => parseFloat(getComputedStyle(n.querySelector(sel)).fontSize);
            return d.scrollHeight <= d.clientHeight + 1 &&
                // 지속형 조커는 '이번 웨이브 · ' 같은 기간 앞말을 붙여 보여 준다(aria-description과 같은 글).
                d.querySelector('.jokerIntro').textContent === items[1].getAttribute('aria-description') &&
                d.querySelector('.jokerIntro').textContent.endsWith(player.offer.choices[1].desc.replace(/([0-9,]+)G(?![0-9A-Za-z])/g,'$1 골드')) &&
                items.every(n => n.offsetTop === items[0].offsetTop &&
                    size(n,'.jokerTier') >= 15 && size(n,'b') >= 16 &&
                    size(n,'.jokerKeyword') >= 13 && n.scrollWidth <= n.clientWidth + 1);
        }"""), (w, h, count)
        check_targets(page, '.jokerUtilityR07')
        cards.nth(1).tap()
        assert page.evaluate('!modal && !player.offer')
    print(f'{w}x{h} OK')


if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(has_touch=True, reduced_motion='reduce')
        page.set_default_timeout(4000)
        # 크기마다 새 전투를 연다: '현재 전투를 종료하고 새 게임을 시작할까요?' 확인을 수락해야 beginGame이 판을 새로 만든다.
        page.on('dialog', lambda d: d.accept())
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(URL)
        page.wait_for_selector('#boot', state='detached')
        for size in SIZES:
            page.evaluate("beginGame('solo');if(modal)close();render()")
            # 3차: 새 게임 확인은 키트 확인창(dialog.ui-confirm)으로 묻는다.
            if page.is_visible('dialog.ui-confirm[open]'):
                page.tap('dialog.ui-confirm [data-act=yes]')
                page.evaluate("if(modal)close();render()")
            verify(page, *size)
        browser.close()
