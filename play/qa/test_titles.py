"""Run with python3 play/qa/test_titles.py http://localhost:8766/play/ [screenshots]."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright


def run(page):
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.add_init_script("""localStorage.setItem('nyamnyam.play.tutorial.v1','done');
      const key='nyam.recipe.solo.progress.v1';
      if(!localStorage.getItem(key))localStorage.setItem(key, JSON.stringify({v:2,
        tracks:[[30,...Array(9).fill(0)],Array(10).fill(0),Array(10).fill(0)],
        legacy:0,worn:1,best:0}));""")

    def enter():
        page.goto(sys.argv[1], timeout=45000)
        page.wait_for_selector('#boot', state='detached')
        page.click('#guest')

    def capture(name):
        for width, height in [(568, 320), (844, 390), (1280, 590)]:
            page.set_viewport_size(dict(width=width, height=height))
            page.wait_for_timeout(280)
            if name == 'gear':
                page.locator('[data-gear-slot=weapon] button').last.evaluate(
                    "e=>e.scrollIntoView({block:'end'})")
            overflow = page.evaluate("""()=>[...document.querySelectorAll(
              'dialog[open] button,.statDelta,.lobTop,.lobWho,.titleEntry small,.titleEntry strong,.gearComparison'
            )].filter(e=>e.clientWidth&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1))
            .map(e=>[e.className,e.innerText.slice(0,25)])""")
            assert not overflow, (name, width, overflow)
            if len(sys.argv) > 2:
                folder = Path(sys.argv[2])
                folder.mkdir(parents=True, exist_ok=True)
                page.screenshot(path=folder/f'{width}-{name}.jpg', quality=90, animations='disabled')

    js = page.evaluate
    enter()
    assert js("stdTitles.current().id") == '1'
    assert not js("stdTitles.equip('a_win.3')")
    js("""stdDaily.recipes(150);
       for(let i=0;i<10;i++)dispatchEvent(new CustomEvent('stdstars',{detail:{n:3}}))""")
    page.click('.lobProfile')
    page.click('.titleOpen')
    page.click('.titleEntry[data-id="a_star.2"]')
    assert page.locator('.titleEntry[aria-pressed=true]').count() == 1
    assert js('stdTitles.current().attack') == 2
    assert js("new Set([...document.querySelectorAll('.titleEntry')].map(e=>e.dataset.titleRank)).size") == 7
    capture('book')
    page.click('.titleBook .stdX')
    enter()
    assert js("stdTitles.current().id") == 'a_star.2'
    assert page.locator('#worldWear').input_value() == 'a_star.2'
    capture('lobby')
    page.click('.lobProfile')
    capture('profile')
    page.click('.titleOpen')
    page.click('.titleBook .stdX')
    js("collectionLab.list.slice(0,20).forEach(r=>collectionLab.state.cards[r.id]=12)")
    page.evaluate("p16OpenOld('강화')");page.wait_for_selector('#collectionLab[open]');page.wait_for_timeout(600)
    assert page.locator('.forgeDetail [data-change=up]').count() >= 2
    capture('forge')
    page.click('.collectionClose')
    js("growthFor('loki').st.xp=420;growthFor('loki').st.equipped.weapon='pan';stdCharacter.open()")
    page.locator('[data-gear-slot=weapon] summary').click()
    swap = page.locator('[data-gear-slot=weapon] button').last
    assert swap.locator('[data-change=up]').count() == swap.locator('[data-change=down]').count() == 1
    capture('gear')
    swap.click()
    assert js("growthFor('loki').stats().skill") == 1.1
    assert js("growthFor('loki').stats().power") == 1
    enter()
    js("beginGame('solo',false); playing=false")
    assert js('player.titleAttack') == 2
    js("""const pick=document.getElementById('worldWear');
      pick.value='a_recipe.3';pick.dispatchEvent(new Event('change'))""")
    assert js('stdTitles.current().gold') == 3
    assert js('player.titleGold') == 0
    js("beginGame('solo',false,false,3); playing=false;player.wave=1")
    assert js('player.titleGold') == 3
    assert js("""()=>{const before=stdWallet.gold;
      for(let i=0;i<2;i++)dispatchEvent(new CustomEvent('stdmatchend',{detail:{status:'lost',kills:0}}));
      return stdWallet.gold-before}""") == 43
    js("beginGame('ai',false,false,3); playing=false")
    assert js("mode==='ai'&&!player.titleGold&&!player.titleAttack")
    assert js("stdTitles.equip('0')")
    enter()
    assert not js("stdTitles.current()")
    assert js("JSON.parse(localStorage.getItem('nyam.recipe.solo.progress.v1')).worn") == 1
    assert not errors, errors


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        run(browser.new_page())
        browser.close()
    print('PASS titles, legacy save, solo bonuses, stat comparisons and layout')
