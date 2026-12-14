"""Isolated guest account, real mission claims and reload."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which('chromium'))
    p = b.new_page(viewport={'width':568,'height':320})
    p.set_default_timeout(15000)
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1],timeout=30000)
    p.wait_for_selector('#boot',state='detached',timeout=30000)
    p.click('#guest')
    p.evaluate("['play','win','hand','draw'].forEach(k=>stdDaily.bump(k,5))")
    p.click('#dailyMission')
    p.click('.msAll')
    p.click('.batchOK')
    p.click('.rewardShow')
    p.evaluate("document.querySelector('.stdDaily').close()")
    p.evaluate('collectionLab.whenSaved()')
    p.click('#shopOpen')
    p.click('[data-section=pass]')
    assert p.locator('.claimPass').count()==30
    assert p.locator('.claimPass:enabled').count()==1
    before = p.evaluate('stdWallet.gold')
    p.click('.claimPass:enabled')
    p.wait_for_selector('.rewardShow')
    assert p.evaluate('stdWallet.gold') == before+500
    p.click('.rewardShow')
    assert p.locator('.claimPass:enabled').count()==0
    p.evaluate("Object.values(collectionLab.state.passClaims)[0].xp=1000;collectionLab.setTrialGrowth(false);collectionLab.whenSaved()")
    p.evaluate("document.querySelector('.passBook').close()")
    p.click('[data-section=pass]')
    p.locator('.claimPass').nth(9).click()
    p.wait_for_selector('.rewardShow')
    p.reload(timeout=30000)
    p.wait_for_selector('#boot',state='detached',timeout=30000)
    assert p.evaluate('Object.values(collectionLab.state.passClaims)[0].taken') == [1,10]
    assert p.evaluate('Object.values(collectionLab.state.attendance.cards)[0].grade') == 6
    b.close()
    print('PASS season')
