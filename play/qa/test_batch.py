"""Isolated guest tests for bulk previews, cancellation, receipts and persistence."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

OUT=Path(sys.argv[2]) if len(sys.argv)>2 else None
if OUT:
    OUT.mkdir(exist_ok=True,parents=True)


def check(browser,w,h):
    p=browser.new_page(viewport=dict(width=w,height=h))
    p.set_default_timeout(9000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1],timeout=45000)
    p.wait_for_selector('#boot',state='detached')
    click=p.click
    ev=p.evaluate
    click('#guest')

    def shot(key):
        p.wait_for_timeout(180)
        if OUT:
            p.screenshot(path=OUT/f'{w}-{key}.png',animations='allow' if key=='receipt' else 'disabled')
        if p.is_visible('.batchConfirm'):
            assert ev("""()=>[...document.querySelectorAll('.batchConfirm footer button')].every(b=>{
              const r=b.getBoundingClientRect();return r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth
               && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})""")

    def collect(selector,key):
        shot(key+'-before')
        click(selector)
        shot(key)
        click('.batchOK')
        p.wait_for_selector('.rewardShow')
        click('.rewardShow')

    ev("""()=>{
      const c=collectionLab,s=c.state;
      window.testIds=c.list.slice(0,4).map(r=>r.id);
      testIds.forEach((id,i)=>s.cards[id]=[36,9,3,15][i]);
      s.levels[testIds[3]]=5;
      c.setTrialGrowth(false);return c.whenSaved()
    }""")
    state='testIds.map(id=>[collectionLab.state.cards[id],collectionLab.state.levels[id]||0])'
    # A stale plan may not spend anything, even if it once had enough copies.
    assert ev('''async()=>{
      const plan=collectionLab.levelPreview();
      collectionLab.setTrialGrowth(false);
      return !await collectionLab.upgradeAll(plan)
    }''')
    before=ev(state)
    gold=ev('stdWallet.gold')
    click('#dailyAtt')
    shot('attendance')
    click('.stdDaily .stdX')
    ev("()=>p16OpenOld('강화')");p.wait_for_selector('#collectionLab[open] .batchAction')
    shot('forge')
    click('.batchAction')
    assert '43장' in p.inner_text('.batchConfirm')
    click('.batchConfirm footer button:first-child')
    assert before==ev(state)
    click('.batchAction')
    shot('preview')
    click('.batchOK')
    p.wait_for_selector('.rewardShow')
    p.wait_for_timeout(980)
    shot('receipt')
    assert '43장' in p.text_content('.rewardShow')
    click('.rewardShow')
    assert ev(state)==[[1,5],[1,2],[3,0],[15,5]]
    assert ev('stdWallet.gold')==gold and p.is_disabled('.batchAction')
    click('.collectionClose')
    click('#homePaid')
    shot('mail')
    collect('.rewardMail .batchAction','mail-confirm')
    assert ev('collectionLab.state.usedFree&&collectionLab.state.owned.growth')
    click('.collectionClose')
    ev("""()=>{
      for(const id of ['play','win','hand','guardian','draw'])stdDaily.bump(id,10);
      const k='nyamnyam.play.daily.v1',s=JSON.parse(localStorage.getItem(k));
      s.wprog={w_win:10,w_hand:20,w_guardian:3,w_daily:4};
      s.stat={recipes:80,win:10,draw:100};
      localStorage.setItem(k,JSON.stringify(s))
    }""")
    click('#dailyMission')
    collect('.msAll','daily')
    daily="JSON.parse(localStorage.getItem('nyamnyam.play.daily.v1'))"
    assert ev(daily+'.allGot')
    p.locator('.msTabs button').nth(1).click()
    collect('.msAll','weekly')
    assert len(ev(daily+'.wgot'))==4
    click('.stdDaily .stdX')
    ev("()=>p16OpenOld('도감')");p.wait_for_timeout(700)
    collect('.batchAction','album')
    assert ev(daily+'.ach.a_recipe')==3 and ev(daily+'.ach.a_draw')==2
    assert p.is_disabled('.batchAction')
    click('.collectionClose')
    click('#dailyMission')
    p.locator('.msTabs button').nth(2).click()
    collect('.msAll','ach')
    assert ev(daily+'.ach.a_win')==2 and not p.locator('.msAll').count()
    click('.stdDaily .stdX')
    ev("""()=>{Object.values(collectionLab.state.passClaims)[0].xp=1000;
      collectionLab.setTrialGrowth(false);return collectionLab.whenSaved()}""")
    click('#shopOpen')
    click('[data-section=pass]')
    shot('pass')
    gold=ev('stdWallet.gold')
    collect('.passAll','pass-confirm')
    assert p.is_disabled('.passAll') and ev('stdWallet.gold')==gold+2500
    p.locator('.passBook header button').last.click()
    click('.stdTabs [data-section=draw]')
    shot('packs')
    p.locator('.bannerDraw.ten').first.click()
    p.wait_for_selector('.packOpening')
    shot('skip')
    click('.packOpening .skip')
    shot('result')
    p.get_by_role('button',name='모두 확인',exact=True).click()
    assert p.is_visible('#store[open] .packShelf')
    ev('collectionLab.whenSaved()')
    assert not errors,errors
    p.reload(timeout=45000)
    p.wait_for_selector('#boot',state='detached')
    assert ev('Object.values(collectionLab.state.passClaims)[0].taken')==list(range(1,11))
    assert ev('collectionLab.list.slice(0,4).map(r=>collectionLab.state.levels[r.id]||0)')==[5,2,0,5]
    assert not errors,errors
    print('PASS batch',w,flush=True)
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for size in [(568,320),(844,390),(1280,590)]:
        check(browser,*size)
    browser.close()
