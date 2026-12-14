"""Run with python play/qa/test_card_shop.py http://127.0.0.1:8766/play/"""
from pathlib import Path
from shutil import which
import sys

from playwright.sync_api import sync_playwright


def check(browser, width, height):
    page = browser.new_page(viewport=dict(width=width, height=height))
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    # Supply a temporary cover only for basket. Other packs must retain their art.
    sample = Path(__file__).resolve().parents[1] / "art/joker-frame-2.webp"
    page.route("**/art/packs/*.webp", lambda route: route.fulfill(status=404))
    page.route("**/art/packs/basket.webp", lambda route: route.fulfill(path=sample))
    page.goto(sys.argv[1])
    page.wait_for_selector("#boot", state="detached")
    page.click("#guest")
    page.click("#shopOpen")
    page.click(".stdTabs [data-section=draw]")
    page.wait_for_selector('.booster[data-key=me] img')
    assert page.locator(".booster .packHero").count() == 3
    assert page.is_visible("#store[open] .stdTabs [data-section=draw][aria-pressed=true]")
    assert page.evaluate("""()=> {
      const packs=[...document.querySelectorAll('.packSlot')];
      return packs.length===4 && new Set(packs.map(n=>n.offsetTop)).size===1 &&
       packs.every(n=>n.getBoundingClientRect().bottom<=innerHeight);
    }""")
    assert page.locator('.guestRibbon').inner_text() == '주간 한정'
    page.locator(".packDetails").last.click()
    assert page.evaluate("Object.values(collectionLab.slots).map(s=>s.name)") == [
        '당근 기사단', '홍염의 용왕', '철판의 투사', '황혼의 주문']
    assert page.evaluate("""()=>{
      let now=2971*604800000;
      // Isolate weekly weighting with five registered cards in the same pack and tier.
      const ids={7:'pudding',13:'curryStew',8:'cheeseToast',9:'pasta',12:'spicyNoodles'};
      const lab=collectionCore([7,13,8,9,12].map(i=>({id:ids[i],need:[i]})),()=>0,()=>now);
      const stale=lab.quote('visit');
      for(const ingredient of [13,8,9,12,7,13]){
        const rows=lab.odds('visit');
        if(lab.slots.visit.likes[0]!==ingredient||rows.reduce((n,p)=>n+p.ppm,0)!==1000000)return false;
        const featured=rows.find(p=>p.id===ids[ingredient]);
        if(rows.length!==5||!featured||!rows.every(p=>p===featured||Math.abs(featured.ppm-2*p.ppm)<=2))return false;
        now+=604800000;
      }
      return lab.draw(stale.id)===null&&lab.state.tokens===120;
    }""")
    first = page.locator(".weeklyGuest>b").inner_text()
    odds = page.evaluate("collectionLab.odds('visit')")
    page.clock.set_fixed_time(page.evaluate("Date.now()/1000+604800"))
    page.locator(".labNav button").first.click()
    page.locator(".packDetails").last.click()
    assert first != page.locator(".weeklyGuest>b").inner_text()
    assert odds != page.evaluate("collectionLab.odds('visit')")
    assert page.locator(".collectionBody").evaluate("e=>e.scrollHeight<=e.clientHeight+1")
    page.locator(".labNav button").first.click()
    page.evaluate("stdFoil.state.pity=59")
    ledger = "[collectionLab.state.tokens,stdFoil.state.pulls,collectionLab.state.rev]"
    tokens, pulls, rev = page.evaluate(ledger)
    page.locator(".bannerDraw.ten").first.click()
    page.wait_for_selector(".packOpening .seal img")
    page.mouse.move(width*.42, height*.35)
    page.mouse.down()
    page.mouse.move(width*.65, height*.35)
    page.mouse.up()
    page.wait_for_selector('.packOpening[data-phase=torn]')
    page.evaluate("""()=>{for(let i=0;i<10;i++)document.querySelector('.packOpening .advance').click()}""")
    assert page.locator(".packOpening.finalCard").get_attribute("data-grade") in ("SSR", "UR")
    page.click(".packOpening .skip")
    assert page.evaluate(ledger) == [tokens-50, pulls+10, rev+10]
    assert page.locator(".resultTiles .recipeCard").count() == 10
    assert page.locator(".resultTiles u").count() > 0
    page.evaluate("collectionLab.list.slice(0,15).forEach(r=>collectionLab.state.cards[r.id]=4)")
    page.locator(".labNav button").nth(1).click()
    assert page.locator(".cwPill").count() == 2
    assert page.locator(".cardTiles article").nth(9).evaluate("e=>e.getBoundingClientRect().bottom<=innerHeight")
    page.get_by_text("강화 · 3장 소모", exact=True).first.click()
    assert page.evaluate("collectionLab.list.some(r=>collectionLab.state.cards[r.id]===1 && collectionLab.state.levels[r.id]===1)")
    page.locator(".labNav button").nth(2).click()
    page.locator(".cardTiles").evaluate("grid=>grid.scrollTop=grid.scrollHeight")
    page.wait_for_selector(".cardTiles article:last-child .recipeCard")
    page.click(".collectionClose")
    page.evaluate("collectionLab.state.usedFree=true;collectionLab.state.owned.growth=true;localStorage.setItem(SPEED_TRIAL_KEY,'1')")
    page.click("#homePaid")
    assert "지금 받을 보상이 없어요" in page.locator(".rewardMail").inner_text()
    assert not errors, errors
    page.close()
    print("PASS", width, height)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    for size in [(915, 412), (1280, 720)]:
        check(browser, *size)
    browser.close()
