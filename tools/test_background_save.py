"""Validate same-tab recovery with a synthetic background transition, without a pagehide save."""
from shutil import which
import sys
from playwright.sync_api import sync_playwright
from test_save_recovery import open_game, FLUSH, KEYS, STATE


def check(browser,url,scenario):
    context=browser.new_context(viewport={'width':844,'height':390})
    context.add_init_script("""if(location.protocol.startsWith('http')){
      localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on');
      // Isolate the no-pagehide path even when a normal reload fires it.
      addEventListener('pagehide',e=>e.stopImmediatePropagation(),true);
    }""")
    keeper=open_game(context,url)
    page=open_game(context,url)
    keys=page.evaluate(KEYS)
    keeper.evaluate("""keys=>Promise.all(keys.map(k=>new Promise(started=>{
      window.release??=[];
      navigator.locks.request(k,()=>new Promise(done=>{release.push(done);started(true)}));
    })))""",keys)
    page.evaluate("""()=>{
      mode='solo';tutorialActive=false;reset();sessionStarted=true;$('homeScreen').hidden=true;
      player.chef=makeChef('loki');player.status='won';player.time=180;player.cooks=2;
      finish();
    }""")
    keeper.wait_for_function("async keys=>{const s=await navigator.locks.query();return keys.every(k=>s.pending.some(p=>p.name===k))}",arg=keys,timeout=3500)
    # Headless Chromium keeps the active tab visible. Drive only that event,
    # then exercise real Web Locks, storage and navigation.
    page.evaluate("""()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    has="keys=>keys.map(k=>!!sessionStorage.getItem(k+'.background.v1'))"
    assert page.evaluate(has,keys)==[True]*3,page.evaluate(has,keys)
    assert keeper.evaluate(has,keys)==[False]*3
    assert keeper.evaluate("keys=>keys.every(k=>!localStorage.getItem(k)&&!localStorage.getItem(k+'.closing.v1'))",keys)
    if scenario=='foreign':
        keeper.evaluate("k=>localStorage.setItem(k,JSON.stringify({cleared:4,worn:0}))",keys[2])
    if scenario!='resume':
        page.reload()
        page.wait_for_selector('#boot',state='detached')
    keeper.evaluate('release.forEach(f=>f())')
    page.evaluate(FLUSH)
    expected=[132,30,5 if scenario=='foreign' else 2]
    assert page.evaluate(STATE)==expected,page.evaluate(STATE)
    assert page.evaluate(has,keys)[:2]==[False,False]
    fresh=open_game(context,url)
    assert fresh.evaluate(STATE)==expected,fresh.evaluate(STATE)
    print('PASS',scenario,expected,flush=True)
    context.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        for scenario in ('reload','resume','foreign'):
            check(browser,sys.argv[1],scenario)
        browser.close()
