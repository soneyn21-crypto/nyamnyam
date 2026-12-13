"""Measure tab loss before queued Web Locks. No writes outside fresh browser contexts."""
import shutil
import sys
from playwright.sync_api import sync_playwright
sys.dont_write_bytecode=True
from test_save_recovery import open_game, FLUSH, KEYS, STATE

def check(browser,url):
    for scenario in ('waiting','normal','newer'):
        interrupt=scenario!='normal'
        c=browser.new_context()
        c.add_init_script("if(location.protocol.startsWith('http')){localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')}")
        keeper=open_game(c,url)
        game=open_game(c,url)
        before=game.evaluate(STATE)
        keys=game.evaluate(KEYS)
        keeper.evaluate("""keys=>Promise.all(keys.map(k=>new Promise(ok=>{
          window.releases??=[];
          navigator.locks.request(k,()=>new Promise(done=>{releases.push(done);ok(true)}));
        })))""",keys)
        game.evaluate("""()=>{
          mode='solo';tutorialActive=false;reset();sessionStarted=true;$('homeScreen').hidden=true;
          player.chef=makeChef('loki');player.status='won';player.time=180;player.cooks=2;
          finish();
        }""")
        keeper.wait_for_function("async keys=>{const s=await navigator.locks.query();return keys.every(k=>s.pending.some(p=>p.name===k))}",arg=keys,timeout=3500)
        if interrupt:
            game.close()
            assert keeper.evaluate('''keys=>keys.every(k=>localStorage.getItem(k)===null&&
                localStorage.getItem(k+'.closing.v1')!==null)''',keys)
        if scenario=='newer':
            keeper.evaluate('''keys=>{
              const rec=JSON.parse(localStorage.getItem(keys[0]+'.closing.v1'));
              const collection=JSON.parse(rec.next);
              collection.state.tokens=777;
              localStorage.setItem(keys[0],JSON.stringify(collection));
              localStorage.setItem(keys[2],JSON.stringify({cleared:4,worn:0}));
            }''',keys)
        keeper.evaluate("releases.forEach(f=>f())")
        if not interrupt:
            game.evaluate(FLUSH)
            game.close()
        keeper.wait_for_function("async()=>{const s=await navigator.locks.query();return !s.held.length&&!s.pending.length}")
        result=open_game(c,url).evaluate(STATE)
        print(scenario,'before',before,'reopened',result,flush=True)
        assert result==([777,30,5] if scenario=='newer' else [132,30,2])
        if scenario!='newer':
            assert keeper.evaluate("keys=>keys.every(k=>localStorage.getItem(k+'.closing.v1')===null)",keys)
        second=open_game(c,url)
        assert second.evaluate(STATE)==result
        c.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        check(browser,sys.argv[1])
        browser.close()
