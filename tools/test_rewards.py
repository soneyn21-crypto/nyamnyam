"""Exercise real result UI and Web Locks in isolated Chromium contexts."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def reward_test(browser, url, mask):
    page = browser.new_page(viewport={"width": 844, "height": 390})
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')")
    page.goto(url)
    page.wait_for_selector('#boot', state='detached')
    page.evaluate("""async mask=>{
      const keys=[COLLECTION_SAVE_KEY,HERO_SAVE_KEY,'nyam.recipe.solo.progress.v1'];
      const write=Storage.prototype.setItem;
      window.writes=[0,0,0];
      Storage.prototype.setItem=function(k,v){
        const i=keys.indexOf(k);
        if(i>=0 && ++writes[i]===1 && (mask & (1<<i)))return;
        return write.call(this,k,v);
      };
      mode='solo';tutorialActive=false;reset();sessionStarted=true;$('homeScreen').hidden=true;
      player.chef=makeChef('loki');player.status='won';player.time=180;player.cooks=2;
      finish();finish();
      await Promise.all([collectionLab.whenSaved(),heroSaveQueue,worldJourney.whenSaved()]);
    }""", mask)
    retry = page.locator('[data-retry-result]')
    assert retry.count() == 1 and page.locator('#journeySync').count() == 1
    assert page.evaluate("writes") == [1, 1, 1]
    if mask:
        retry.click()
        retry.wait_for(state="hidden")
    else:
        assert retry.is_hidden()
    assert page.evaluate("writes") == [1+((mask >> i) & 1) for i in range(3)]
    assert "이 기기에 저장" in page.locator("#dialog [data-collection-save-status]").inner_text()
    assert "저장 처리됨" in page.locator("#dialog [data-hero-save-status]").inner_text()
    page.reload()
    assert page.evaluate("[collectionLab.state.tokens,growthFor('loki').st.xp,worldJourney.level()]") == [132,30,2]
    assert not errors, errors
    page.close()
    print('PASS failure mask',mask,flush=True)


def check_two_tabs(browser, url):
    context = browser.new_context(viewport={"width": 844, "height": 390})
    context.add_init_script("if(location.protocol.startsWith('http'))localStorage.setItem('nyamnyam.play.beta.limits','on')")
    pages = [context.new_page(),context.new_page()]
    for page in pages:
        page.goto(url)
    # Both tabs read the same revision. Only one may claim the free tokens.
    for page in pages:
        assert page.evaluate('collectionLab.free()')
    # Which renderer acquires the Web Lock first is unspecified.
    saved = [page.evaluate('collectionLab.whenSaved()') for page in pages]
    assert sorted(saved) == [False, True], saved
    if saved[1]:
        pages.reverse()
    assert not pages[1].evaluate('collectionLab.needsRetry()')
    assert '다른 창' in pages[1].evaluate('collectionLab.saveLabel()')
    pages[1].reload()
    assert pages[1].evaluate('collectionLab.state.tokens') == 140
    assert not pages[1].evaluate('collectionLab.free()')
    # A future field must survive reload and writes from an older build.
    before = pages[1].evaluate("""()=>{
      const data=JSON.parse(localStorage.getItem(COLLECTION_SAVE_KEY));
      data.future='preserve';const text=JSON.stringify(data);
      localStorage.setItem(COLLECTION_SAVE_KEY,text);return text;
    }""")
    pages[1].reload()
    assert pages[1].evaluate('collectionLab.state.tokens') == 140
    assert not pages[1].evaluate('collectionLab.setTrialGrowth(true);collectionLab.whenSaved()')
    assert pages[1].evaluate('localStorage.getItem(COLLECTION_SAVE_KEY)') == before
    context.close()
    print('PASS concurrent tabs and newer save format')


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root))) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=which('chromium'))
            for mask in range(8):
                reward_test(browser,f'http://127.0.0.1:{server.server_port}/play/', mask)
            check_two_tabs(browser,f'http://127.0.0.1:{server.server_port}/play/')
            browser.close()
        server.shutdown()
