"""python play/tools/test_hand_panel_stable.py http://localhost:3012/play/"""
import shutil
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright


MEASURE = """() => [...document.querySelectorAll(
    '#reroll,#exchange,#cook'
)].map(b => {
    const {x,y,width,height}=b.getBoundingClientRect();
    return [b.id,x,y,width,height];
})"""


def check(page, width, height):
    page.set_viewport_size(dict(width=width, height=height))
    page.evaluate("""()=>{
        beginGame('solo',false,false,1);
        if(modal)close();
        player.hand=[0,0,1,1,2];player.coins=0;player.hold=[];
        render();
    }""")
    page.wait_for_selector('#cook:enabled')
    page.wait_for_timeout(650)
    page.evaluate("document.fonts.ready")
    initial = page.evaluate(MEASURE)
    assert len(initial) == 3 and all(min(r[3:]) >= 48 for r in initial), initial
    _, x, y, w, h = next(r for r in initial if r[0] == 'cook')
    before = page.evaluate('[player.totalRolls,player.cooks,player.coins,rollCost(player)]')
    # Tap the original physical location, never re-locate the target between taps.
    start = time.monotonic()
    for i in range(20):
        time.sleep(max(0, start + i * .150 - time.monotonic()))
        page.touchscreen.tap(x+w/2, y+h/2)
        current = page.evaluate(MEASURE)
        assert initial == current, (width, i, initial, current)
    assert page.evaluate('[player.totalRolls,player.cooks,player.coins,!!player.hand,modal,stdTurn.phase]') == [
        before[0], before[1]+1, 0, False, False, 'prep']
    # A hand with multiple possible dishes still exposes a single full-width result.
    page.evaluate("()=>{player.coins=100;player.hand=[0,0,1,2,3];render()}")
    page.wait_for_selector('#cook')
    assert page.evaluate('''()=>{
        const cook=$('cook'), row=cook.parentElement;
        return options(player).length>1 && cook.textContent.includes(foodMonsterName(activeRecipe,cookGrade(dish(activeRecipe),player.hand)))
            && row.querySelectorAll('button').length===1
            && !document.querySelector('#recipePicker,.recipePickChoice,.emptyPick,#recipes button')
            && Math.abs(cook.getBoundingClientRect().width-row.getBoundingClientRect().width)<1;
    }''')
    assert page.evaluate(MEASURE) == initial
    cook = page.locator('#cook').bounding_box()
    if len(sys.argv)>2:
        page.screenshot(path=Path(sys.argv[2])/f'hand-{width}.png')
    page.evaluate("()=>{player.hand=[0,0,0,0,0];player.exchanged=true;render()}")
    page.wait_for_selector('#pokerChaseActions', state='hidden', timeout=2000)
    assert page.locator('#cook').bounding_box() == cook
    assert page.evaluate(MEASURE) == initial
    if len(sys.argv)>2:
        page.screenshot(path=Path(sys.argv[2])/f'no-guide-{width}.png')
    # New choices must ignore pointer clicks during the transition, then accept them.
    page.evaluate("()=>{player.exchanged=false;render()}")
    page.wait_for_timeout(300)
    page.tap('#exchange')
    assert page.evaluate("""()=>{
        const choice=document.querySelector('#dialog .options button');
        return !choice.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));
    }"""), 'new exchange option accepted a rapid tap'
    page.wait_for_timeout(300)
    assert page.evaluate("""()=>{
        const choice=document.querySelector('#dialog .options button');
        const accepted=choice.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}));
        const changed=!choice.isConnected;
        if(modal)close();
        return accepted&&changed;
    }"""), 'exchange option still blocked'
    # Different grades keep the pair out of automatic fusion. A swap must not open a merge dialog.
    ids = page.evaluate("""()=>{
        player.board[0]=makeUnit(dish('omelet'),2,0);
        player.board[1]=makeUnit(dish('eggRice'),3,0);
        render();
        return player.board.slice(0,2).map(u=>u.uid);
    }""")
    a,b = page.evaluate("grids.slice(0,2).map(c=>{const r=c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})")
    page.mouse.move(*a)
    page.mouse.down()
    page.mouse.move(*b, steps=6)
    page.mouse.up()
    assert page.evaluate("player.board.slice(0,2).map(u=>u?.uid)") == ids[::-1]
    assert page.evaluate("!modal && $('overlay').hidden && player.merges===0")
    assert page.evaluate(MEASURE) == initial
    if width == 1280:
        page.evaluate("()=>{player.cooks=1;player.board[10]=player.board[0];player.board[0]=null;render()}")
        page.wait_for_function("!document.querySelector('#turnStart').disabled")
        page.wait_for_timeout(300)
        before = page.evaluate('player.board.map(u=>u?.uid)')
        page.tap('#autoArrange')
        assert page.evaluate('player.board.map(u=>u?.uid)') != before
        page.tap('#autoArrange')
        assert page.evaluate('player.board.map(u=>u?.uid)') == before
        page.tap('#turnStart')
        assert page.evaluate("stdTurn.phase==='fight' && document.querySelector('#turnStart').disabled")
        assert page.is_visible('.fightReport') and page.is_hidden('#cook')
        assert page.evaluate("!!player.hand && document.querySelectorAll('#slots .ingredientName').length===5")
    print(f'PASS {width}x{height} 20 taps @ 150 ms, 0 px drift', initial)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(has_touch=True, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""window.stdTurnInTest=true;
        localStorage.setItem("nyamnyam.play.wallet.v1",JSON.stringify({gold:1500,cash:300,formation:true}));
        localStorage.setItem('nyamnyam.play.stageUnlock.v1','7');
        localStorage.setItem('nyamnyam.play.tutorial.v1','done');
        localStorage.setItem('nyamnyam.play.helper.v1','off')""")
    page.goto(sys.argv[1], timeout=60000)
    page.wait_for_selector('#boot', state='detached')
    for size in [(915, 412), (1280, 720)]:
        check(page, *size)
    assert not errors, errors
    browser.close()
