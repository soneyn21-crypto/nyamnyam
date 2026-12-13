"""Validate history scoping, incompatible payloads and browsers without Navigation API."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys


def check(browser,url):
    context=browser.new_context(viewport=dict(width=844,height=390),has_touch=True)
    context.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')")
    p=context.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url)
    p.wait_for_selector('#boot',state='detached')
    run=p.evaluate
    run("beginGame('ai',false)")
    p.tap('#quickDraw')
    run("""()=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
        window.copy=navigation.currentEntry.getState();
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
    }""")
    assert run("copy.player.hand.length===5&&!navigation.currentEntry.getState()")
    other=context.new_page()
    other.goto(url)
    other.wait_for_selector('#boot',state='detached')
    assert other.evaluate("!sessionStarted&&!navigation.currentEntry.getState()")
    other.close()
    print('PASS hidden snapshot cleared on return, fresh tab empty')
    run("sessionStorage.setItem('qa.fixture',JSON.stringify(copy))")
    for field in ["data.build='unrelated'","data.entry='other'","data.player.hold=[5]",
                  "data.player.status='won'","data.ai.time=1","data.player.seed=-1",
                  "data.player.board=[]","data.player.offer={choices:[{id:'unknown'}]}"]:
        run("""()=>{
          const data=JSON.parse(sessionStorage.getItem('qa.fixture'));
          if(data.entry!==navigation.currentEntry.key)throw Error('lost test entry');
          """+field+""";
          navigation.updateCurrentEntry({state:data});
          sessionStarted=false;
          for(const name of ['visibilitychange','pagehide'])
            addEventListener(name,e=>e.stopImmediatePropagation(),true);
        }""")
        p.reload()
        p.wait_for_selector('#boot',state='detached')
        assert run("!sessionStarted&&!navigation.currentEntry.getState()&&collectionLab.state.tokens===120"),field
    print('PASS incompatible build, foreign history, invalid slots, terminal match, AI clock, seed, board and joker rejected')
    run("navigation.updateCurrentEntry({state:{kind:'other',id:42}});beginGame('ai',false)")
    p.tap('#quickDraw')
    p.reload()
    p.wait_for_selector('#boot',state='detached')
    assert run("!sessionStarted&&navigation.currentEntry.getState().id===42")
    p.add_init_script("Object.defineProperty(window,'navigation',{value:undefined})")
    p.reload()
    p.wait_for_selector('#boot',state='detached')
    run("beginGame('ai',false)")
    p.tap('#quickDraw')
    assert run('player.hand.length===5') and not errors,errors
    print('PASS unrelated entry preserved, unsupported navigation still playable')
    context.close()


with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    check(b,sys.argv[1])
    b.close()
