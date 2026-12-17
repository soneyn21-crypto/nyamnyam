"""Chromium guest profiles only. Optional second argument is a screenshot directory."""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright

KEY = "nyamnyam.play.daily.v1"
URL = sys.argv[1]
OUTPUT = Path(sys.argv[2]) if len(sys.argv) > 2 else None


def page_for(context, width, height, errors):
    p = context.new_page()
    p.set_viewport_size(dict(width=width, height=height))
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.add_init_script("""localStorage.setItem('nyamnyam.play.tutorial.v1','done');
      localStorage.setItem('nyamnyam.play.beta.limits','on')""")
    p.goto(URL)
    enter(p)
    return p


def enter(p):
    p.wait_for_selector("#boot", state="detached")
    p.click("#guest")


def snap(p, name):
    p.wait_for_timeout(550)
    assert p.evaluate("""()=>[...document.querySelectorAll(`.attendance h3,.attMessage,.attClaim,
      .rewardCell b,.rewardChoice>span,.recipeCard strong,.recipeCard i,.attContent,.attendance`)]
      .every(x=>x.scrollWidth<=x.clientWidth+2 && x.scrollHeight<=x.clientHeight+2)""")
    if OUTPUT:
        OUTPUT.mkdir(parents=True, exist_ok=True)
        p.screenshot(path=OUTPUT / f"{p.viewport_size['width']}-{name}.png")


def stored(p):
    return p.evaluate("key=>JSON.parse(localStorage.getItem(key))", KEY)


def tomorrow(p):
    p.clock.set_fixed_time(p.evaluate("Date.now()/1000+86400"))


def claim(p):
    p.click(".attClaim")
    if p.is_visible(".batchOK"):
        p.click(".batchOK")
    p.wait_for_selector(".packOpening[open]")
    p.click(".packOpening .skip")
    p.wait_for_selector(".attResult")
    p.click(".attClaim")


def check(browser, width, height):
    context = browser.new_context()
    errors = []
    p = page_for(context, width, height, errors)
    p.evaluate("""key=>localStorage.setItem(key,JSON.stringify({v:1,day:'',att:{n:0,last:''},
        stat:{win:13},ach:{a_win:2},custom:'keep'}))""", KEY)
    for day in range(1, 7):
        p.click("#dailyAtt")
        if day == 1:
            snap(p, "week")
        if day == 5:
            p.click(".attClaim")
            p.wait_for_selector('.packOpening .booster[data-key=visit]')
            p.click(".packOpening .skip")
            p.click(".attClaim")
        else:
            claim(p)
        assert stored(p)["att"]["n"] == day
        assert p.evaluate("Object.values(collectionLab.state.cards).reduce((a,b)=>a+b,0)") == day
        if day == 3:
            assert p.evaluate("Object.values(collectionLab.state.attendance.cards).some(c=>c.grade===4)")
        tomorrow(p)
    p.click("#dailyAtt")
    snap(p, "day7")
    p.click(".attClaim")
    snap(p, "selection")
    names = p.locator(".rewardChoice strong").all_text_contents()
    assert len(set(names)) == 3
    badges = p.locator(".rewardChoice .recipeCard > b").all_text_contents()
    assert len(badges) == 3 and all(text.startswith("★6") for text in badges)
    # Isolate attendance from the separate idle reward earned by advancing the clock.
    p.evaluate("localStorage.removeItem('nyamnyam.play.ads.idle')")
    p.reload()
    enter(p)
    assert stored(p)["att"]["n"] == 6
    p.click("#dailyAtt")
    p.click(".attClaim")
    assert names == p.locator(".rewardChoice strong").all_text_contents()
    p.locator(".rewardChoice").first.click()
    duplicate = "보유 중" in p.locator(".rewardChoice").first.inner_text()
    p.evaluate("document.querySelector('.attClaim').click();document.querySelector('.attClaim').click()")
    assert p.locator(".batchConfirm").count()==1
    p.click(".batchOK")
    p.click(".packOpening .advance")
    p.wait_for_selector(".packOpening.finalCard[data-grade=UR]")
    snap(p, "foil")
    p.click(".packOpening .skip")
    snap(p, "received")
    p.click(".attClaim")
    # Isolate attendance from the separate idle reward earned by advancing the clock.
    p.evaluate("localStorage.removeItem('nyamnyam.play.ads.idle')")
    p.reload()
    enter(p)
    state = stored(p)
    assert state["att"]["n"] == 7 and state["custom"] == "keep"
    assert state["stat"]["win"] == 13 and state["ach"]["a_win"] == 2
    assert p.evaluate("Object.values(collectionLab.state.cards).reduce((a,b)=>a+b,0)") == (10 if duplicate else 8)
    assert p.evaluate("[collectionLab.state.tokens,collectionLab.state.mileage,collectionLab.state.pity,stdFoil.state.pulls]") == [360,70,0,0]
    p.click("#dailyAtt")
    assert p.evaluate("Object.values(collectionLab.state.attendance.cards).filter(c=>c.grade===8).length===1")
    assert p.locator(".attClaim").is_disabled()
    p.click(".attendance .stdX")
    p.evaluate("p16OpenOld('')");p.wait_for_selector("#collectionLab[open]")
    for tab in [1, 2]:
        p.locator(".labNav button").nth(tab).click()
        p.locator(".cardLibrary aside button").get_by_text("LR", exact=True).click()
        assert names[0] in p.locator(".cardTiles strong").all_text_contents()
        if tab == 2:
            snap(p, "album")
    p.click(".collectionClose")
    p.click("#dailyMission")
    assert "★5 이상 요리몬" in p.locator(".msList").inner_text()
    assert "폭식" not in p.locator(".msList").inner_text()
    p.locator(".msTabs button").nth(1).click()
    assert "★6 이상 요리몬 3마리" in p.locator(".msList").inner_text()
    p.click(".stdDaily .stdX")
    tomorrow(p)
    p.evaluate("""k=>{const s=JSON.parse(localStorage.getItem(k));s.att.n=13;
      localStorage.setItem(k,JSON.stringify(s))}""", KEY)
    p.click("#dailyAtt")
    p.click(".attClaim")
    assert not set(names).intersection(p.locator(".rewardChoice strong").all_text_contents())
    snap(p, "week2")
    assert not errors, errors
    context.close()
    print("PASS attendance", width, height)


def check_interrupted_claim(browser):
    context = browser.new_context()
    errors = []
    p = page_for(context, 915, 412, errors)
    p.evaluate("""key=>{
      localStorage.setItem(key,JSON.stringify({v:1,day:'',att:{n:6,last:'2001-01-01'}}));
      collectionLab.state.cards.steak=1;
      collectionLab.setTrialGrowth(false);
      return collectionLab.whenSaved();
    }""", KEY)
    other = page_for(context, 915, 412, errors)
    for tab in (p, other):
        tab.click("#dailyAtt")
        tab.click(".attClaim")
        tab.locator(".rewardChoice").first.click()
        assert "강화 재료 3장" in tab.locator(".rewardChoice").first.inner_text()
    # Simulate interruption after the collection receipt, before the daily counter.
    p.evaluate("""key=>{
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k===key)throw Error('simulated storage outage');
        return set.call(this,k,v);
      };
    }""", KEY)
    claim(p)
    assert stored(p)["att"]["n"] == 6
    other.click(".attClaim")
    other.click(".batchOK")
    other.wait_for_function("document.querySelector('.attMessage').textContent.includes('새로고침')")
    assert other.evaluate("collectionLab.state.cards.steak") == 1
    # Isolate attendance from the separate idle reward earned by advancing the clock.
    p.evaluate("localStorage.removeItem('nyamnyam.play.ads.idle')")
    p.reload()
    enter(p)
    p.click("#dailyAtt")
    assert p.locator(".attClaim").is_disabled()
    assert p.evaluate("collectionLab.state.cards.steak") == 4
    assert p.evaluate("collectionLab.cardProgress('steak').ready")
    assert not errors, errors
    context.close()
    print("PASS duplicate conversion, stale tab and interrupted write")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
    for viewport in [(915, 412), (1280, 720)]:
        check(browser, *viewport)
    check_interrupted_claim(browser)
    browser.close()
