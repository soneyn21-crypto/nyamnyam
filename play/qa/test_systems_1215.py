"""python3 play/qa/test_systems_1215.py [PLAY_URL]
시스템 작업(12-15) 브라우저 검사: 첫 실행 1-1 바로 전투 · 손가락 안내 · 1-3 후 입문 팩 · 편성 · 뽑기 1/10/100 · 도감 · 미션 · 패스(가짜 결제)
· 이벤트 · 랭킹 · 우편 · 공지 · 하드/헬 색 보정·적 배율 · 기존 플레이어는 예전 흐름 그대로. 저장은 격리된 새 브라우저 문맥."""
import shutil
import subprocess
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/play/'
ROOT = Path(__file__).resolve().parents[2]
SIZES = [(844, 390), (568, 320), (390, 844), (1280, 720)]


def boot(browser, w, h, init):
    errors = []
    page = browser.new_page(viewport=dict(width=w, height=h), has_touch=True)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script(init)
    page.goto(URL)
    page.wait_for_selector('#boot', state='detached', timeout=45000)
    return page, errors


def skip_film(page):
    """프롤로그·지역 이야기 건너뛰기(있을 때만)."""
    for _ in range(50):
        if page.evaluate("document.getElementById('overlay').hidden&&!document.querySelector('dialog#filmScreen[open]')"):
            page.wait_for_timeout(300)
            if page.evaluate("document.getElementById('overlay').hidden&&!document.querySelector('dialog#filmScreen[open]')"):
                return
        page.evaluate("document.querySelector('#filmSkip,.filmSkip')?.click()")
        page.wait_for_timeout(250)


def click_dialog(page, text):
    return page.evaluate("t=>{const b=[...document.querySelectorAll('#dialog button')].find(b=>b.innerText.includes(t));if(b){b.click();return true}return false}", text)


def new_player_flow(browser):
    page, errors = boot(browser, 844, 390, "localStorage.setItem('nyamnyam.play.sys.forceTut','1')")
    page.wait_for_function("window.nyamSysBattle&&nyamSysBattle.active&&nyamSysBattle.active.key==='1-1'", timeout=15000)
    assert page.evaluate("document.getElementById('homeScreen').hidden"), '1-1 전투가 바로 열려야 함'
    page.wait_for_timeout(600)
    skip_film(page)
    page.wait_for_function("document.querySelector('.sysFinger')", timeout=8000)
    text = page.evaluate("document.querySelector('.sysFinger').innerText")
    assert len(text) <= 20 and '\n' not in text.strip(), text          # 한 줄 안내
    page.mouse.click(200, 200)                                       # 아무 곳이나 누르면 넘어감
    page.wait_for_function("!document.querySelector('.sysFinger')||document.querySelector('.sysFinger').innerText!==%r" % text, timeout=3000)
    assert page.evaluate("nyamSys.battleMods(nyamSys.stageInfo(1,1,0)).dmg") == 1  # 튜토리얼 판은 배율 없음
    for level in (1, 2, 3):
        page.evaluate("player.status='won';finish()")
        page.wait_for_timeout(300)
        assert '냠냠 방어 완료' in page.inner_text('#dialog')
        if level < 3:
            assert click_dialog(page, '다음')
            page.wait_for_timeout(500)
            skip_film(page)
    assert page.evaluate("nyamSys.tutStep()") == 'pack'
    assert '상점' in page.inner_text('#dialog') and '출전 편성' in page.inner_text('#dialog')
    assert not page.evaluate("nyamSys.unlocked('gacha')")
    assert click_dialog(page, '선물')
    page.wait_for_timeout(600)
    assert page.evaluate("document.querySelector('.sysFinger')?.innerText") == '선물이 도착했어요!'
    page.tap('#sysHubOpen')
    page.wait_for_selector('[data-sys=introPack]')
    page.click('[data-sys=introPack]')
    page.wait_for_selector('.sysReveal[open]')
    cards = page.evaluate("[...document.querySelectorAll('.sysRevealGrid .sysCard')].map(c=>+nyamSys.byId[c.dataset.id].star)")
    assert sorted(cards)[-1] == 6 and len(cards) == 3 and min(cards) >= 4, cards
    page.click('.sysRevealBar .sysBtn:not(.primary)')                   # 건너뛰기
    page.click('.sysRevealBar .sysBtn.primary')
    page.wait_for_selector('#sysHub [data-sys=recommend]')
    page.click('#sysHub [data-sys=recommend]')
    page.wait_for_timeout(200)
    st = page.evaluate("({p:nyamSys.power(),c:nyamSys.formCost(),step:nyamSys.tutStep(),hero:nyamSys.state.form.hero})")
    assert st['p'] >= 1100 and st['c'] <= 22 and st['hero'], st
    # 잠긴 메뉴: 1-10 전에는 뽑기 잠김 + 짧은 안내
    page.click('#sysHub .sysTab[data-tab=gacha]')
    assert page.evaluate("[...document.querySelectorAll('.sysToast')].some(t=>t.textContent==='1-10 클리어 시 열림')")
    assert page.is_visible('#sysHub .sysTutAgain')
    # 새 플레이어: 로비 배너·큰 전투 버튼이 모험 다음 단계(1-4)를 연다
    page.evaluate("nyamSysUI.close()")
    page.wait_for_timeout(300)
    assert '노말 1-4' in page.inner_text('#playMenu .lobStage'), page.inner_text('#playMenu .lobStage')
    page.click('#deploy')
    page.wait_for_function("nyamSysBattle.active&&nyamSysBattle.active.key==='1-4'", timeout=8000)
    assert abs(page.evaluate("nyamSysBattle.mods.dmg") - 1) > 1e-6        # 1-4부터 전투력 배율 적용
    m = page.evaluate("nyamSys.state.metrics")
    assert m.get('t11') and m.get('t13') and m.get('introPack'), m
    assert not errors, errors
    page.close()


def hub_screens(browser, w, h):
    page, errors = boot(browser, w, h, "localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    parent = page
    if h>w:
        page.wait_for_selector('iframe')
        page = page.locator('iframe').first.element_handle().content_frame()
        page.wait_for_selector('#boot',state='detached')
    page.tap('#guest')
    page.wait_for_selector('#sysHubOpen')
    assert page.evaluate("nyamSys.state.legacy") and not page.evaluate("!!nyamSysBattle.active")   # 기존 흐름 그대로
    page.evaluate("nyamSys.state.tickets=500;nyamSys.state.camp.prog[0]=400;nyamSys.state.camp.prog[1]=400;nyamSys.state.eventTickets=3;nyamSys.save()")
    page.tap('#sysHubOpen')
    page.wait_for_selector('#sysHub[open]')
    for tab in ['camp', 'form', 'gacha', 'codex', 'shop', 'missions', 'pass', 'event', 'rank', 'mail', 'notice']:
        page.evaluate("t=>nyamSysUI.open(t)", tab)
        page.wait_for_timeout(120)
        over = page.evaluate("document.querySelector('#sysHub .sysBody').scrollWidth-document.querySelector('#sysHub .sysBody').clientWidth")
        assert over <= 2, (w, h, tab, over)
    # 그림 없는 카드는 그리지 않음
    assert page.evaluate("[...document.querySelectorAll('.sysCard')].every(c=>c.querySelector('.sysArt').innerHTML.length>0)")
    # 뽑기 100회: 격자 + 상위 카드 확대 + 건너뛰기
    page.evaluate("nyamSysUI.open('gacha')")
    page.click('#sysHub [data-pull="100"]')
    page.wait_for_selector('.sysReveal[open]')
    assert page.evaluate("document.querySelectorAll('.sysRevealGrid .sysCard').length") == 100
    page.click('.sysRevealBar .sysBtn:not(.primary)')
    page.click('.sysRevealBar .sysBtn.primary')
    assert page.evaluate("nyamSys.state.gacha.pulls") == 100
    page.click('#sysHub [data-sys=odds]')
    assert '★7' in page.inner_text('.sysOdds')
    page.evaluate("document.querySelector('.sysOdds').close()")
    # 패스 유료 줄 = 가짜 결제
    page.evaluate("nyamSysUI.open('pass')")
    page.click("#sysHub .sysPassTop .sysBtn")
    page.click(".sysOdds .sysBtn.primary")
    assert page.evaluate("nyamSys.state.pass.premium && nyamSys.state.receipts.every(r=>r.test)")
    # 하드 단계 출전: 색 보정 · 배율 · 적 체력
    page.evaluate("nyamSys.select(5,3,2)")
    page.evaluate("nyamSysUI.stageSheet(nyamSys.stageInfo(5,3,2))")
    page.click('#sysHub [data-sys=go]')
    page.wait_for_function("document.body.dataset.sysTint==='hell'", timeout=8000)
    mods = page.evaluate("nyamSysBattle.mods")
    assert mods['hp'] > 15 and abs(mods['speed'] - 1.2) < 1e-9, mods
    hp = page.evaluate("(()=>{const n=player.enemies.length;spawn(player,'normal');const e=player.enemies[n];return [e.hp,e.max,e.pace,e.sysScaled]})()")
    assert hp[3] == 1 and abs(hp[2] - 1.2) < 1e-9, hp
    page.evaluate("document.querySelector('#filmSkip,.filmSkip')?.click()")
    page.evaluate("player.status='lost';finish()")
    page.wait_for_timeout(300)
    assert '다시 도전해요' in page.inner_text('#dialog')
    click_dialog(page, '로비')
    page.wait_for_timeout(300)
    assert not page.evaluate("document.body.dataset.sysTint")
    # 포커 모드(기존)로 새 판을 열면 시스템 단계 해제
    assert not page.evaluate("!!nyamSysBattle.active")
    assert not errors, errors
    parent.close()


def main():
    node = subprocess.run(['node', str(ROOT / 'play/qa/test_sys_core.cjs')], capture_output=True, text=True)
    assert node.returncode == 0, node.stdout + node.stderr
    sim = subprocess.run([sys.executable, str(ROOT / 'tools/balance_sim.py'), '--check'], capture_output=True, text=True)
    assert sim.returncode == 0, sim.stdout + sim.stderr
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which('chromium'))
        new_player_flow(browser)
        for w, h in SIZES:
            hub_screens(browser, w, h)
        browser.close()
    print('test_systems_1215: ok')


if __name__ == '__main__':
    main()
