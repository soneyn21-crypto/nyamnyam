"""python play/tools/test_reel_lever.py URL [screenshot-directory]"""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright


def check(page, width, height):
    page.set_viewport_size(dict(width=width, height=height))

    def capture(state):
        if len(sys.argv)>2:
            page.screenshot(path=Path(sys.argv[2])/f'reel-{width}-{state}.png')

    def rack():
        return page.locator('#slots .slot').evaluate_all(
            'els=>els.map(e=>e.getBoundingClientRect().toJSON())')

    def pull(dx, dy):
        x = box['x']+box['width']/2
        y = box['y']+box['height']*.38
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+dx,y+dy,steps=5)
        page.mouse.up()

    page.evaluate("""()=>{
        silenceReels();
        Object.assign(player,{coins:50,hand:null,totalRolls:6,economy:'kill',draws:0,
            hold:[],exchanged:false,rerollCount:0,levelNo:1});
        // Pin the result to exercise the extra pause before a high hand.
        drawBasket=()=>[7,7,0,7,7];
        render();
    }""")
    page.wait_for_timeout(500)
    assert page.locator('.reelBack:visible').count()==5
    assert page.locator('#quickDraw small').inner_text()=='600G'
    box=page.locator('#quickDraw').bounding_box()
    assert min(box['width'],box['height'])>=48
    initial=rack()
    capture('empty')
    pull(-40,4)
    assert page.evaluate('player.hand===null && player.coins===50')
    pull(0,54)
    page.wait_for_timeout(1850)
    assert page.evaluate('[player.coins,player.rerollCount,player.totalRolls]')==[44,0,7]
    assert page.locator('#reroll').bounding_box()==box and initial==rack()
    assert page.locator('#reroll small').inner_text()=='300G'
    capture('hand')
    page.tap('#slots .slot')
    assert page.evaluate('player.hold')==[0]
    cost=page.evaluate('rerollCost(player)')
    pull(0,38)
    page.wait_for_timeout(1250)
    assert page.evaluate('[player.hand[0],player.coins,player.rerollCount]')==[7,44-cost,1]
    page.evaluate('()=>{player.hand=null;player.hold=[];player.draws=0;render()}')
    page.tap('#slots .slot:nth-child(4)')
    assert page.evaluate('player.totalRolls===8 && player.rerollCount===0')
    page.wait_for_timeout(1400)
    print(width,'drag, cancel, tap, hold, prices and zero slot drift passed')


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
        page.evaluate("()=>{beginGame('solo');if(modal)close();playing=true;render()}")
        for size in [(568,320),(844,390),(1280,590)]:
            check(page,*size)
        assert not errors,errors
        browser.close()
