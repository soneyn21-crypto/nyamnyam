"""Run with a play/ URL and an optional output directory."""
import sys,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':915,'height':412},has_touch=True,reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.add_init_script("""window.stdTurnInTest=true;
    for(const [k,v] of Object.entries({'tutorial.v1':'done','story.v2':'["opening:1"]','autoMerge.v1':'off','helper.v1':'off'}))
     localStorage.setItem('nyamnyam.play.'+k,v);""")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot',state='detached')
    ev=page.evaluate
    ev("""()=>{
     beginGame('solo');if(modal)close();playing=false;paused=false;
     const s=player;s.board.fill(null);s.cooks=4;
     ['kimbap','gTiger','caviarCanape','bibimbap'].forEach((id,i)=>s.board[[10,9,0,11][i]]=makeUnit(dish(id),i===3?6:4,0));
     s.hand=[0,1,5,7,14];render();stdTurn.prepare(s);
    }""")
    state="player.board.map(u=>u?.uid??0)"
    before=ev(state)
    button=page.locator('#autoArrange')
    for w,h in [(568,320),(844,390),(915,412),(1280,590)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(350)
        if len(sys.argv)>2:
            page.screenshot(path=Path(sys.argv[2])/f'formation-{w}.jpg')
        assert button.is_visible() and button.inner_text()=='자동 배치', (w,errors)
        button.tap(timeout=2500)
        after=ev(state)
        assert before!=after and sorted(after)==sorted(before) and button.inner_text()=='되돌리기',(w,after,errors)
        assert ev("player.board.findIndex(u=>u?.id==='kimbap')!==10")
        button.tap()
        assert ev(state)==before and button.inner_text()=='자동 배치'
    button.tap()
    ev("()=>{player.board[player.board.indexOf(null)]=makeUnit(dish('omelet'),2,0);render()}")
    page.wait_for_timeout(400)
    assert button.inner_text()=='자동 배치'
    ev("()=>{stdTurn.start();render()}")
    assert button.is_hidden()
    assert not errors,errors
    print('PASS formation, undo, invalidation, combat lock')
    browser.close()
