"""python play/tools/test_reel_lever.py URL [screenshot-directory]"""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright


def check(page, width, height):
    page.set_viewport_size(dict(width=width, height=height))

    def capture(state):
        if len(sys.argv)>2:
            page.wait_for_selector(".discoveryNotice",state="hidden")
            page.screenshot(path=Path(sys.argv[2])/f'auto-{width}-{state}.png')

    def rack():
        return page.locator('#slots .slot').evaluate_all(
            'els=>els.map(e=>e.getBoundingClientRect().toJSON())')

    page.evaluate("""()=>{
        beginGame('solo',false,false,1);if(modal)close();playing=true;
        if(!player.hand)throw Error("missing opening hand");
        silenceReels();
        Object.assign(player,{coins:5,hand:[0,0,1,1,2],totalRolls:1,economy:'kill',draws:1,
            hold:[],exchanged:false,rerollCount:0,levelNo:1});
        drawBasket=()=>[1,0,4,1,7];
        render();
    }""")
    page.wait_for_timeout(800)
    assert not page.locator('#roll,#quickDraw,.reelLever').count()
    assert page.is_hidden('#turnStart')
    initial=rack()
    assert len(initial)==5
    page.evaluate("""()=>{window.spinSeen=false;const watch=new MutationObserver(()=>{
        if(document.querySelector('.rollWindow')){window.spinSeen=true;watch.disconnect()}
    });watch.observe($('slots'),{childList:true,subtree:true})}""")
    page.tap('#cook')
    assert page.evaluate('window.spinSeen')
    page.wait_for_function("player.cooks===1")
    assert page.evaluate("player.totalRolls===2 && player.coins===0 && !!player.hand && !stdTurn.handLocked()")
    page.wait_for_timeout(850)
    assert rack()==initial
    assert page.is_enabled('#cook') and page.is_disabled('#exchange') and page.is_disabled('#reroll')
    assert page.inner_text('#turnStart')=='바로 전투'
    capture('ready')
    page.tap('#cook')
    page.wait_for_selector('.handLocked #turnStart')
    page.wait_for_timeout(500)
    assert page.evaluate("player.cooks===2 && player.totalRolls===2 && !player.hand && stdTurn.handLocked()")
    assert page.is_hidden('#autoArrange') and page.inner_text('#turnStart')=='전투 시작'
    assert all(page.is_disabled('#'+i) for i in ['cook','exchange','reroll'])
    assert rack()==initial
    box=page.locator('#turnStart').bounding_box()
    assert box['height']>=height*.35 and box['width']>=initial[0]['width']*4
    capture('locked')
    source,dest,uid=page.evaluate("""()=>{
        const a=player.board.findIndex(Boolean),b=player.board.indexOf(null);
        return [...[a,b].map(i=>{const r=grids[i].getBoundingClientRect();
          return [r.x+r.width/2,r.y+r.height/2]}),player.board[a].uid];
    }""")
    page.mouse.move(*source)
    page.mouse.down()
    page.mouse.move(*dest,steps=6)
    page.mouse.up()
    assert page.evaluate("!modal && stdTurn.handLocked()")
    assert page.evaluate("([x,y])=>player.board[grids.indexOf(document.elementFromPoint(x,y).closest('.cell'))]?.uid",dest)==uid
    page.tap('#turnStart')
    assert page.evaluate("stdTurn.phase==='fight' && !stdTurn.handLocked() && $('turnStart').hidden")
    print(width,'auto-deal, final summon, lock, drag and fight passed')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(has_touch=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script("""window.stdTurnInTest=true;
            localStorage.setItem('nyamnyam.play.stageUnlock.v1','7');
            localStorage.setItem('nyamnyam.play.helper.v1','off');
            localStorage.setItem('nyamnyam.play.tutorial.v1','done')""")
        page.goto(sys.argv[1],wait_until='domcontentloaded')
        page.wait_for_selector('#boot',state='detached',timeout=45000)
        for size in [(568,320),(844,390),(915,412),(1280,590)]:
            check(page,*size)
        assert not errors,errors
        browser.close()
