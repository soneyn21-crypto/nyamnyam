"""Run against a local /play/ server with Python Playwright and Chromium."""
import shutil
import sys

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:3000/play/'
SIZES = [(568, 320), (640, 360), (844, 390), (915, 412), (1280, 720)]
PORTRAIT = [(390, 844)]  # 3차(backlog #21): 세로 기본 크기. play_ui_smoke 자체 실행에만 더한다(test_play_dialogs는 SIZES 공유)


def check_targets(page, selector):
    problems = page.locator(selector).evaluate_all("""nodes => nodes.flatMap(n => {
        const r = n.getBoundingClientRect();
        if (!r.width) return [];
        const target = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2);
        return r.height >= 30 && r.width >= 40 && n.contains(target)
            && n.scrollWidth <= n.clientWidth + 1 && n.scrollHeight <= n.clientHeight + 1
            ? [] : [n.id || n.innerText];
    })""")
    assert not problems, (page.viewport_size, problems)


def check_screen(browser, w, h):
    errors = []
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=True)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(6000)
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(URL)
    page.wait_for_selector('#boot', state='detached')
    if h > w:  # 12-16: 가로 전용 — 세로 터치 화면은 '돌려 주세요' 덮개만 확인
        assert page.evaluate("getComputedStyle(document.documentElement,'::after').content").find('돌려') >= 0
        page.close(); return
    page.evaluate("document.fonts.ready")
    assert page.is_visible('#liveBuildMarker')
    check_targets(page, '#entryTools button, #guest')
    page.tap('#guest')
    check_targets(page, '#playMenu button, .homeTools button')
    page.tap('#heroOpen')
    page.wait_for_timeout(250)  # 영웅 보기로 다시 그리는 시간
    assert not page.is_visible('#liveBuildMarker')
    hint = page.locator('#heroPanel .featureGuideHint').bounding_box()
    assert hint['y'] + hint['height'] <= page.locator('.heroLayout').bounding_box()['y']
    # 12/13: 장비·능력치는 '내 캐릭터' 보기로 분리 — 영웅 보기에서는 장비 칸이 숨겨지고, 캐릭터 보기에서 검사
    assert not page.is_visible('.heroEquipGrid')
    page.evaluate('stdCharacter.open()')
    page.wait_for_timeout(300)
    assert page.locator('.heroEquipGrid small').count() == 6
    assert page.locator('.heroEquipGrid small').evaluate_all(
        "labels => labels.every(n => n.clientHeight >= n.scrollHeight && n.clientHeight >= 8)")
    check_targets(page, '#heroPanel header button, .heroLayout nav button:not(:first-child)')
    page.tap('#heroPanel header button:last-child')
    page.tap('#deploy')
    check_targets(page, '#worldOpen, #soloStart, #aiStart, #aiSpeedStart')
    page.tap('#soloStart')
    skip = page.get_by_role('button', name='건너뛰기', exact=True)
    if skip.is_visible():
        skip.tap()
    # 12/14: 재료 받기 버튼 삭제(자동 패) — 있으면 누르고 없으면 자동 지급을 기다림
    assert not page.is_visible('#liveBuildMarker')
    if page.locator('#quickDraw:visible').count():
        check_targets(page, '#matchMenu, #quickDraw')
        page.tap('#quickDraw')
    page.wait_for_selector('#slots .ingredientName:visible')
    # Exercise the longest name without changing the hand or writing saved data.
    assert page.locator('#slots .ingredientName').evaluate_all('''labels => {
        if (labels.length !== 5) return false;
        return labels.every(label => {
            const name = label.querySelector('span');
            const previous = name.textContent;
            name.textContent = '판타지 뿌리';
            const oldLength = label.dataset.length; label.dataset.length = '6';  // 실제 렌더링과 같은 길이 표시
            const mark = label.parentElement.querySelector('.slotMark');
            const text = document.createRange();
            text.selectNodeContents(name);
            const visible = label.scrollWidth <= label.clientWidth + 1 &&
                text.getBoundingClientRect().width <= label.clientWidth + 1 &&
                mark && /^[♣♥♦♠][0-9]+$/.test(mark.textContent);
            name.textContent = previous;
            label.dataset.length = oldLength;
            return visible;
        });
    }''')
    assert not errors, errors
    page.close()
    print(f'{w}x{h} OK')


if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which('chromium'))
        for size in SIZES + PORTRAIT:
            check_screen(browser, *size)
        browser.close()
