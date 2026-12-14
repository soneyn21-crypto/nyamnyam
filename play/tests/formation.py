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
    item=page.locator('[data-aisle=gear] [data-id=i-formation] .stdPrice')
    assert page.locator('[data-aisle=gear]').get_attribute('aria-label')=='장비/편의'
    price=ev('stdWallet.formationPrice')
    ev('stdWallet.gold=stdWallet.formationPrice-1')
    item.tap()
    assert not ev("$('buySheet').open||stdWallet.formation")
    ev("stdWallet.gold=stdWallet.formationPrice+700")
    page.tap('#store [aria-label="상점 닫기"]')
    page.tap('#shopOpen')
    page.locator('[data-aisle=gear] [data-id=i-formation] .stdArt').tap()
    if ev("!!document.querySelector('dialog[open]:not(#store)')"):
        ev("document.querySelector('dialog[open]:not(#store)').close()")
    page.wait_for_timeout(350)
    ev("document.querySelector('[data-aisle=gear]').previousElementSibling.scrollIntoView({block:'start'})")
    page.wait_for_timeout(250)
    snap('shop')
    item.tap()
    assert ev("$('buySheet').open&&$('confirmEquip').hidden&&$('buySheet').innerText.includes('영구')")
    snap('confirm')
    page.tap('#cancelBuy')
    assert ev('stdWallet.gold')==price+700 and not ev('stdWallet.formation')
    item.tap()
    ev("""()=>{window.realSet=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k==='nyamnyam.play.wallet.v1')throw Error('quota');
        realSet.call(this,k,v)
      }}""")
    page.tap('#confirmBuy')
    assert ev('stdWallet.gold')==price+700 and not ev('stdWallet.formation')
    ev("()=>{Storage.prototype.setItem=realSet}")
    item.tap()
    ev("()=>{window.repeatPurchase=$('confirmBuy').onclick}")
    page.tap('#confirmBuy')
    ev('repeatPurchase()')
    assert ev("stdWallet.gold===700&&stdWallet.formation&&JSON.parse(localStorage.getItem('nyamnyam.play.wallet.v1')).gold===700")
    assert item.is_disabled()
    page.reload()
    page.wait_for_selector('#boot',state='detached')
    assert ev("stdWallet.formation")
    ev(play)
    state="player.board.map(u=>u?.uid??0)"
    before=ev(state)
    button=page.locator('#autoArrange')
    for w,h in sizes:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(350)
        snap(f'owned-{w}')
        assert ev('''()=>{
          const b=$('autoArrange'),r=b.getBoundingClientRect(),f=$('field').getBoundingClientRect();
          return !b.closest('.kitchen')&&r.width>=44&&r.height>=44&&r.top>=f.bottom&&
            Math.abs(r.left-f.left)<12&&r.bottom<=innerHeight&&
            b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&
            [...document.querySelectorAll('.layout button')].every(n=>{
              const x=n.getBoundingClientRect();
              return n===b||!x.width||!x.height||x.left>=r.right+6||x.right<=r.left-6||x.top>=r.bottom+6||x.bottom<=r.top-6
            })
        }'''),w
        assert button.is_visible() and button.get_attribute('aria-label')=='자동 배치', (w,errors)
        button.tap(timeout=2500)
        after=ev(state)
        assert before!=after and sorted(after)==sorted(before) and button.get_attribute('aria-label')=='되돌리기',(w,after,errors)
        assert ev("player.board.findIndex(u=>u?.id==='kimbap')!==10")
        button.tap()
        assert ev(state)==before and button.get_attribute('aria-label')=='자동 배치'
    button.tap()
    ev("()=>{player.board[player.board.indexOf(null)]=makeUnit(dish('omelet'),2,0);render()}")
    page.wait_for_timeout(400)
    assert button.get_attribute('aria-label')=='자동 배치'
    ev("()=>{stdTurn.start();render()}")
    assert button.count()==0 and ev("!!document.querySelector('#field #contextGuide')")
    assert not errors,errors
    print('PASS formation, undo, invalidation, combat lock')
    browser.close()
