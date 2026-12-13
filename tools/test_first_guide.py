"""Run with python tools/test_first_guide.py (Playwright and Chromium)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(browser, url, width, height):
    page = browser.new_page(viewport={"width": width, "height": height}, has_touch=True)
    page.set_default_timeout(3500)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    page.evaluate("""() => {
      localStorage.setItem('nyamnyam.play.tutorial.v1','done');
      localStorage.setItem('nyamnyam.play.firstGuide.v1','shop');
    }""")
    page.reload()
    dialog = page.locator("#collectionLab[open]")
    guide = dialog.locator(".firstCollectionGuide")
    later = guide.locator(".guideLater")
    advance = guide.locator("button").first

    def current(screen):
        page.wait_for_selector(f'#collectionLab[open][data-screen="{screen}"]')
        assert dialog.locator('[aria-current=page][aria-pressed=true]').count() == 1
        assert dialog.evaluate("d=>d.scrollWidth <= d.clientWidth + 1")
        if screen in ("shop", "cards", "deck"):
            assert guide.evaluate("""g => g.scrollWidth <= g.clientWidth+1 &&
              [...g.querySelectorAll('button')].every(b=>b.offsetHeight>=44)""")

    current("shop")
    scale = page.add_style_tag(content=".firstCollectionGuide *{font-size:200%!important}")
    current("shop")
    scale.evaluate("node=>node.remove()")
    assert "20개" in guide.inner_text()
    dialog.get_by_text("무료 토큰 받기", exact=True).tap()
    assert "20개" not in guide.inner_text()
    advance.tap()
    current("cards")
    assert "건너뛰어도" in guide.inner_text()
    later.tap()
    assert page.evaluate("localStorage.getItem('nyamnyam.play.firstGuide.v1')") == "cards"
    # The lobby is landscape-only. Exercise rotation before opening its shortcuts.
    if width < height:
        page.set_viewport_size({"width": height, "height": width})
    # card-fit(806ed5a) retired the lobby deck shortcut (#homeDeck); the deck screen is still reached from the guide.
    for button, screen in [("homePaid", "paid"), ("collectionOpen", "cards")]:
        page.locator("#" + button).tap()
        current(screen)
        if screen != "cards":
            dialog.locator(".collectionClose").tap()
    page.set_viewport_size({"width": width, "height": height})
    page.reload()
    current("cards")
    # card-fit(806ed5a) retired deck preferences, so the guide ends after the cards screen.
    advance.tap()
    assert not dialog.count()
    assert page.evaluate("localStorage.getItem('nyamnyam.play.firstGuide.v1')") is None
    if width < height:
        page.set_viewport_size({"width": height, "height": width})
    page.locator("#collectionOpen").tap()
    assert not guide.count()
    assert page.evaluate("""() => {
      const boost = {id:'a', collectionBoost:1.02};
      return mergeCollectionNote({id:'b'}, [boost]).includes('보유 카드')
        && !mergeCollectionNote({id:'a'}, [boost])
        && !mergeCollectionNote({id:'b',hidden:true}, [boost])
        && !mergeCollectionNote({id:'b'}, [{id:'a',collectionBoost:1}]);
    }""")
    assert not errors, errors
    page.close()
    print(f"PASS {width}x{height}")


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=str(ROOT))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=which("chromium"))
            for w, h in [(667, 375), (844, 390), (390, 844)]:
                check(browser, f"http://127.0.0.1:{server.server_port}/play/", w, h)
            browser.close()
        server.shutdown()
