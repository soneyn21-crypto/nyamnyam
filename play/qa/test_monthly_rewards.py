"""Run against a local play/ server with an isolated portrait guest."""
from shutil import which
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    page.set_default_timeout(16000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(sys.argv[1])
    page.wait_for_selector('iframe')
    game=page.query_selector('iframe').content_frame()
    game.wait_for_selector('#guest',state='attached')
    game.wait_for_selector('#boot',state='detached')
    game.tap('#guest')
    game.tap('.passAward:last-child')
    assert game.locator('.claimPass:enabled').count()==0
    game.evaluate("document.querySelector('.passBook').close()")
    game.evaluate("""()=>{beginGame('solo');if(modal)close();playing=false;
      for(let i=0;i<2;i++)dispatchEvent(new CustomEvent('stdmatchend',{detail:{status:'won',kills:2,wave:5}}))}""")
    game.wait_for_function("Object.keys(collectionLab.state.passClaims).some(k=>k.startsWith('calendar-'))")
    game.evaluate('openPass(true)')
    assert game.locator('.claimPass:enabled').count()==1
    assert game.locator('.paidClaim:enabled').count()==0
    before=game.evaluate('stdWallet.gold')
    game.tap('.claimPass:enabled')
    game.tap('.rewardShow')
    assert game.evaluate('stdWallet.gold')==before+200
    game.tap('.passUnlock')
    game.tap('.batchOK')
    game.tap('.paidClaim:enabled')
    game.tap('.rewardShow')
    assert game.evaluate('stdWallet.gold')==before+600
    assert game.locator('.claimPass:enabled,.paidClaim:enabled').count()==0
    assert not errors, errors
    browser.close()
    print('PASS monthly rewards')
