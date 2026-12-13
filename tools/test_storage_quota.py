"""Exhaust only a disposable Chromium profile. No Storage API monkey patches."""
import shutil
import sys
from playwright.sync_api import sync_playwright
from test_save_recovery import open_game, FLUSH, KEYS, STATE


def verify(browser, url):
    context=browser.new_context(viewport={'width':844,'height':390},has_touch=True)
    context.add_init_script("if(location.protocol.startsWith('http')){localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')}")
    errors=[]
    context.on('page',lambda p:p.on('pageerror',lambda e:errors.append(str(e))))
    page=open_game(context,url)
    keys=page.evaluate(KEYS)
    read="keys=>keys.flatMap(k=>[localStorage.getItem(k),localStorage.getItem(k+'.pending.v1')])"
    before=page.evaluate(read,keys)
    size=page.evaluate("""()=>{
      // Grow a single test value to the quota using binary search.
      const k='qa.disposable.quota';
      if(localStorage.getItem(k)!==null)throw Error('expected fresh profile');
      let lo=0,hi=16*1024*1024;
      while(hi-lo>1){
        const mid=(lo+hi)>>1;
        try{localStorage.setItem(k,'q'.repeat(mid));lo=mid}
        catch(e){if(e.name!=='QuotaExceededError')throw e;hi=mid}
      }
      return lo;
    }""")
    assert 0<size<16*1024*1024-1,size
    page.evaluate("""()=>{
      mode='solo';tutorialActive=false;reset();sessionStarted=true;$('homeScreen').hidden=true;
      player.chef=makeChef('loki');player.status='won';player.time=180;player.cooks=2;
      finish();finish()
    }""")
    page.evaluate(FLUSH)
    again=page.locator('[data-retry-result]')
    again.wait_for(state='visible',timeout=5000)
    assert page.evaluate(read,keys)==before
    again.tap()
    page.evaluate(FLUSH)
    assert again.is_visible() and page.evaluate(read,keys)==before
    page.evaluate("localStorage.removeItem('qa.disposable.quota')")
    again.tap()
    again.wait_for(state='hidden',timeout=5000)
    for _ in range(2):
        page.reload()
        page.wait_for_selector('#boot',state='detached')
        page.evaluate(FLUSH)
        assert page.evaluate(STATE)==[132,30,2],page.evaluate(STATE)
    assert not errors,errors
    context.close()
    print('PASS quota, failed retry, freed space, retry and two reloads',size)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        verify(browser,sys.argv[1])
        browser.close()
