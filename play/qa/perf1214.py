"""python play/qa/perf1214.py http://127.0.0.1:3123/play/"""
import json
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

fixture = Path(__file__).with_name('fixture1214.js').read_text()
sample = """async()=>{
 const d=[], start=performance.now();
 let t=start;
 do {
  await new Promise(requestAnimationFrame);
  const now=performance.now();
  d.push(now-t);
  t=now;
 } while(t-start<8000);
 d.sort((a,b)=>b-a);
 const tail=d.slice(0,Math.ceil(d.length*.01));
 return {fps:d.length*1000/(t-start), low:1000*tail.length/tail.reduce((a,b)=>a+b),
         long:d.filter(x=>x>50).length, frames:d.length, heap:performance.memory.usedJSHeapSize,
         state:window.checkState()};
}"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'),
                                 args=['--enable-precise-memory-info'])
    for stage in [1, 40, 43, 50]:
        page = browser.new_page(viewport=dict(width=915, height=412), is_mobile=True, has_touch=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        cdp = page.context.new_cdp_session(page)
        cdp.send('Emulation.setCPUThrottlingRate', dict(rate=4))
        cdp.send('Network.enable')
        cdp.send('Network.setCacheDisabled', dict(cacheDisabled=True))
        transfers = []
        cdp.on('Network.loadingFinished', lambda e: transfers.append(e['encodedDataLength']))
        page.add_init_script("""window.stdTurnInTest=window.stdBattleFxInTest=window.stdCoinFxInTest=true;
          localStorage.setItem('nyamnyam.play.tutorial.v1','done');
          localStorage.setItem('nyamnyam.play.helper.v1','off');
          new MutationObserver((_,obs)=>{
            if(document.readyState!=='loading'&&!document.querySelector('#boot')&&typeof beginGame==='function'){
              window.bootTime=performance.now();obs.disconnect()
            }
          }).observe(document,{childList:true,subtree:true});""")
        page.goto(sys.argv[1])
        page.wait_for_selector('#boot', state='detached')
        load = page.evaluate('window.bootTime||performance.now()')
        initial = sum(transfers)
        page.evaluate(fixture, stage)
        page.wait_for_timeout(3700 if stage == 50 else 1300)
        start = page.evaluate('checkState()[0]')
        row = page.evaluate(sample)
        assert not errors and row['state'][0] > start and not row['state'][3], (errors, row)
        print(json.dumps(dict(stage=stage, load=load, initial=initial, **row)), flush=True)
        page.context.close()
    browser.close()
