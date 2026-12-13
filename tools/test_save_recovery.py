"""Isolated tab-close, repeated recovery and conflict checks against a supplied play URL."""
import shutil
import sys
from playwright.sync_api import sync_playwright

KEYS = """[COLLECTION_SAVE_KEY,HERO_SAVE_KEY,'nyam.recipe.solo.progress.v1']"""
FLUSH = """async()=>{await Promise.all([collectionLab.whenSaved(),heroSaveQueue,worldJourney.whenSaved()])}"""
STATE = """[collectionLab.state.tokens,growthFor('loki').st.xp,worldJourney.level()]"""


def open_game(context, url):
    page=context.new_page()
    page.goto(url)
    page.wait_for_selector('#boot',state='detached')
    page.evaluate(FLUSH)
    return page


def failure(page,mask):
    page.evaluate("""mask=>{
      const keys="""+KEYS+""";
      const write=window.realWrite=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        const i=keys.indexOf(k);
        if (i>=0 && (mask & (1<<i))) {
          if(i===1)throw new Error('write rejected');
          return;
        }
        return write.call(this,k,v);
      };
      mode='solo';tutorialActive=false;reset();sessionStarted=true;$('homeScreen').hidden=true;
      player.chef=makeChef('loki');player.status='won';player.time=180;player.cooks=2;
      finish();
    }""",mask)
    page.evaluate(FLUSH)


def check(browser,url,scenario):
    context=browser.new_context(viewport=dict(width=844,height=390))
    context.add_init_script("if(location.protocol.startsWith('http')){localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')}")
    events=[]
    context.on('page',lambda p:p.on('pageerror',lambda e:events.append(str(e))))
    page=open_game(context,url)
    keys=page.evaluate(KEYS)
    mask=5 if scenario=='mixed' else 7
    failure(page,mask)
    backups=page.evaluate("keys=>keys.map(k=>localStorage.getItem(k+'.pending.v1'))",keys)
    assert [bool(a) for a in backups]==[bool(mask&(1<<i)) for i in range(3)],scenario
    if scenario=='foreign':
        page.evaluate("""keys=>{
          const write=(k,v)=>window.realWrite.call(localStorage,k,JSON.stringify(v));
          const c=JSON.parse(JSON.parse(localStorage.getItem(keys[0]+'.pending.v1')).next);
          c.state.tokens=777;write(keys[0],c);
          write(keys[1],{version:2,owned:['loki'],future:1});write(keys[2],{cleared:3,worn:0});
        }""",keys)
    if scenario=='invalid':
        page.evaluate("keys=>keys.forEach(k=>localStorage.setItem(k+'.pending.v1','broken'))",keys)
    page.close()
    if scenario=='no-lock':
        unlocked=context.new_page()
        unlocked.add_init_script("Object.defineProperty(navigator,'locks',{value:undefined})")
        unlocked.goto(url)
        unlocked.wait_for_selector('#boot',state='detached')
        unlocked.evaluate("""()=>{
          mode='solo';tutorialActive=false;reset();sessionStarted=true;$('homeScreen').hidden=true;
          player.chef=makeChef('loki');player.status='won';player.time=180;player.cooks=2;
          finish();
        }""")
        unlocked.evaluate(FLUSH)
        assert unlocked.evaluate("keys=>keys.map(k=>localStorage.getItem(k+'.pending.v1'))",keys)==backups
        assert unlocked.evaluate("keys=>keys.every(k=>!localStorage.getItem(k))",keys)
        unlocked.close()
    first=open_game(context,url)
    expected={'foreign':[777,0,4],'invalid':[120,0,1]}.get(scenario,[132,30,2])
    for _ in range(2):
        assert first.evaluate(STATE)==expected,(scenario,first.evaluate(STATE))
        if scenario=='foreign':
            assert first.evaluate("JSON.parse(localStorage.getItem(HERO_SAVE_KEY)).future===1")
        elif scenario=='invalid':
            assert first.evaluate("keys=>keys.every(k=>!localStorage.getItem(k)&&localStorage.getItem(k+'.pending.v1')==='broken')",keys)
        else:
            assert first.evaluate("keys=>keys.every(k=>localStorage.getItem(k)&&!localStorage.getItem(k+'.pending.v1'))",keys)
        first.reload()
        first.evaluate(FLUSH)
    assert not events,events
    context.close()
    print('PASS recovery',scenario,flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        for scenario in ['all','mixed','foreign','invalid','no-lock']:
            check(browser,sys.argv[1],scenario)
        browser.close()
