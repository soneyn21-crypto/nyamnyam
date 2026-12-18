"""Run with a play/ URL and an optional output directory."""
import sys,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':915,'height':412},has_touch=True,reduced_motion='reduce')
    page.set_default_timeout(6000)
    out=Path(sys.argv[2]) if len(sys.argv)>2 else None
    if out:out.mkdir(parents=True,exist_ok=True)
    def snap(name):
        if out:page.screenshot(path=out/f'{name}.jpg',quality=92)
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.add_init_script("""window.stdTurnInTest=true;
    for(const [k,v] of Object.entries({'tutorial.v1':'done','story.v2':'["opening:1"]','autoMerge.v1':'off','helper.v1':'off'}))
     localStorage.setItem('nyamnyam.play.'+k,v);""")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot',state='detached')
    ev=page.evaluate
    play="""()=>{
     beginGame('solo',false,false,1);if(modal)close();playing=false;paused=false;
     const s=player;s.board.fill(null);s.cooks=4;
     ['kimbap','gTiger','caviarCanape','bibimbap'].forEach((id,i)=>s.board[[10,9,0,11][i]]=makeUnit(dish(id),i===3?6:4,0));
     s.hand=[0,1,5,7,14];render();stdTurn.prepare(s);
    }"""
    ev(play)
    sizes=[(568,320),(844,390),(915,412),(1280,590)]
    for w,h in sizes:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(350)
        assert not page.locator('#autoArrange,#formationDock').count()
        assert '자동 배치' not in page.locator('.wrap').inner_text()
        snap(f'locked-{w}')
    page.reload()
    page.wait_for_selector('#boot',state='detached')
    page.set_viewport_size(dict(width=915,height=412))
    if page.locator('#guest').is_visible():page.tap('#guest')
    page.tap('#shopOpen')
    assert not page.locator('[data-id=i-formation]').count()
    for tab in ('featured','utility','skin'):
        page.tap('.stdTabs [data-section='+tab+']')
        assert '자동 배치' not in page.inner_text('#store')
    ev("""()=>{
     const k=(window.NYAM_RELEASE===true?'nyamnyam.play.release.':'nyamnyam.play.')+'wallet.v1';
     const w=JSON.parse(localStorage.getItem(k));
     localStorage.setItem(k,JSON.stringify({...w,gold:1100000,cash:1200000,formation:true}));
    }""")
    for _ in range(2):
        page.reload()
        page.wait_for_selector('#boot',state='detached')
        assert ev('[stdWallet.gold,stdWallet.cash]')==[1101500,1200000]
        assert ev("typeof boardFormation==='undefined'&&!stdWallet.purchaseFormation")
    ev(play)
    before=ev("player.board.map(u=>u?.id??null)")
    for w,h in [(568,320),(915,412),(1280,720),(1560,720)]:
        page.set_viewport_size(dict(width=w,height=h))
        ev("selected=10;render()")
        page.wait_for_timeout(300)
        assert not page.locator('#autoArrange,#formationDock').count()
        assert page.is_visible('#inspect')
        assert page.locator('.slot:visible').count()==5
        assert ev("player.board.map(u=>u?.id??null)")==before
        snap(f'refund-{w}')
    ev("stdTurn.start();render()")
    assert not page.locator('#autoArrange,#formationDock').count()
    assert not errors,errors
    print('PASS retired formation, no shop listing, single refund, unchanged board, inspection')
