"""The single Loki button must stay above all four cards in the framed dialog."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport=dict(width=853, height=394), has_touch=True,
                            reduced_motion='reduce')
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot', state='detached')
    page.evaluate("""()=>{
      beginGame('solo'); if(modal)close(); playing=false;
      $('dialog').classList.add('r16Panel');
      player.chef=makeChef('loki');
      player.offer={event:{id:'first',label:'2웨이브 도달'},choices:eligible(player).slice(0,4)};
      maybeJoker();
    }""")
    button = page.locator('.jokerUtilityR07')
    button.wait_for()
    for w, h in [(853,394), (1280,591), (568,320), (844,390)]:
        page.set_viewport_size(dict(width=w, height=h))
        page.wait_for_function("!document.querySelector('[data-joker-id]').disabled")
        assert button.evaluate("""b=>{
          const r=b.getBoundingClientRect(), d=$('dialog').getBoundingClientRect();
          const cards=document.querySelectorAll('#dialog [data-joker-id]');
          return cards.length===4 && r.left>d.left+d.width/2 && r.right<=d.right &&
            r.top>=d.top && [...cards].every(c=>r.bottom<=c.getBoundingClientRect().top) &&
            b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }"""), (w,h)
    button.tap(timeout=5000)
    assert page.evaluate('player.chef.lokiUsed')
    browser.close()
