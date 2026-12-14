"""Landscape hand preference, rotation, hit targets and storage failure."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright


def layout(left):
    return p.evaluate("""left=>{
      const [board,kitchen]=[...document.querySelectorAll('.layout>.panel')].map(n=>n.getBoundingClientRect());
      const cells=[...document.querySelectorAll('#grid .cell')], cards=player.hand?[...slots]:[];
      if(!(left?kitchen.right<=board.left:board.right<=kitchen.left))throw Error('panel order');
      if(cells.length!==N||(player.hand&&cards.length!==5))throw Error('count');
      return [...cells,...cards].map((n,i)=>{
        const r=n.getBoundingClientRect(),base=i<cells.length?board:kitchen;
        if(r.width<=0||r.left<0||r.right>innerWidth+1||r.bottom>innerHeight+1||
           (i>cells.length&&cards[i-cells.length-1].getBoundingClientRect().right>r.left+1))throw Error('target '+i+' '+JSON.stringify(r));
        return [r.left-base.left,r.top-base.top,r.width,r.height]
      })
    }""",left)


def switch(left,temporary=False):
    p.tap('#matchMenu')
    p.tap('.controlSide')
    assert p.get_attribute('.controlSide','aria-checked')==str(left).lower()
    assert p.is_visible('#controlsStatus')==temporary
    if len(sys.argv)>2 and p.viewport_size['width']==568 and left:
        p.screenshot(path=Path(sys.argv[2])/'settings-568.png')
    p.tap('.settingDone')


def check(w,h,mode):
    p.set_viewport_size(dict(width=w,height=h))
    run("m=>{if(modal)close();mode=m;reset();render()}",mode)
    p.tap('#quickDraw')
    p.wait_for_function("!document.querySelector('.rankStamp')")
    p.locator('#slots .slot').nth(1).tap()
    assert run('player.hold.includes(1)')
    hand=run('player.hand')
    original=layout(False)
    switch(True)
    assert run('player.hand')==hand and run('player.hold.includes(1)')
    for a,b in zip(original,layout(True)):
        assert max(abs(x-y) for x,y in zip(a,b))<1,(w,mode,a,b)
    if mode=='ai':
        assert not p.locator('#rivalArena button').count() and p.is_visible('#rivalArena')
    if len(sys.argv)>2 and w in (568,844):
        p.screenshot(path=Path(sys.argv[2])/f'left-{mode}-{w}.png')
    p.tap('#cook')
    p.wait_for_function('player.time>0')
    src=run('playing=false;player.board.findIndex(Boolean)')
    assert src>=0
    dst=(src+1)%run("N")
    def point(i):
        r=p.locator('#grid .cell').nth(i).bounding_box()
        return r['x']+r['width']/2,r['y']+r['height']/2
    p.mouse.move(*point(src))
    p.mouse.down()
    p.mouse.move(*point(dst),steps=5)
    assert p.is_visible('.unitDragGhost')
    p.mouse.up()
    assert run(f'!player.board[{src}]&&!!player.board[{dst}]')
    p.set_viewport_size(dict(width=h,height=w))
    # card-fit + D7(세로 기본): 세로 화면도 그대로 플레이하므로 회전 안내(#rotateNotice)는 숨겨져 있어야 한다.
    p.wait_for_selector('#rotateNotice',state='hidden')
    p.set_viewport_size(dict(width=w,height=h))
    p.wait_for_selector('#rotateNotice',state='hidden')
    layout(True)
    # Interrupt a second drag with the settings shortcut and release after switching.
    p.mouse.move(*point(dst))
    p.mouse.down()
    p.mouse.move(*point(src),steps=4)
    assert p.is_visible('.unitDragGhost')
    run("openBattleSettings();quickPresses.set(7,{})")
    p.locator('.controlSide').press('Enter')
    p.mouse.up()
    assert run(f'!quickPresses.size&&!dragRange&&!!player.board[{dst}]&&!leftControls()')
    assert not p.locator('.unitDragGhost').count()
    p.tap('.settingDone')
    layout(False)
    print('PASS',mode,w,h,'hold, cook, drag, rotate, restore')


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    p.set_default_timeout(6000)
    run=p.evaluate
    run("beginGame('ai',false)")
    for mode in ('solo','ai'):
        for size in [(568,320),(620,350),(621,350),(844,390),(1280,720)]:
            check(*size,mode)
    switch(True)
    p.reload()
    p.wait_for_selector('#boot',state='detached')
    assert run('leftControls()')
    run("beginGame('ai',false)")
    layout(True)
    run("""window.savedStorageWriter=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k===controlsKey)throw Error('no space');
        return window.savedStorageWriter.call(this,k,v)
      };void 0""")
    switch(False,True)
    layout(False)
    assert run("localStorage.getItem(controlsKey)==='left'")
    run("Storage.prototype.setItem=window.savedStorageWriter;localStorage.setItem(controlsKey,'unknown')")
    p.reload()
    p.wait_for_selector('#boot',state='detached')
    assert not run('leftControls()') and not errors,errors
    print('PASS persistence, session fallback, invalid preference')
    browser.close()
