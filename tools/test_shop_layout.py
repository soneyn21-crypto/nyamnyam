"""Guest-only touch navigation. Does not redeem offers or change balances."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(has_touch=True,reduced_motion='reduce')
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.set_default_timeout(6000)
    p.goto(sys.argv[1],timeout=45000)
    p.wait_for_selector('#boot',state='detached',timeout=30000)
    if p.locator('#guest').is_visible():p.tap('#guest')
    p.tap('#shopOpen')
    for w,h in [(568,320),(667,375),(844,390),(915,412),(1280,720),(390,844),(360,800)]:
        p.set_viewport_size(dict(width=w,height=h))
        for section in ('featured','draw','bundle','utility','skin','money','free'):
            tab=p.locator('.stdTabs [data-section="'+section+'"]')
            tab.tap()
            assert tab.get_attribute('aria-pressed')=='true'
            if len(sys.argv)>2 and section=='featured':
                p.screenshot(path=Path(sys.argv[2])/f'store-{w}.png')
            errors=p.evaluate("""()=>{
              const rect=n=>n.getBoundingClientRect(),nav=rect(document.querySelector('.stdTabs'));
              const store=rect(document.getElementById('store')),errors=[];
              for(const n of document.querySelectorAll('.stdTabs button,#store .sheetHead button,#store .stdNote')){
                if(!n.getClientRects().length)continue;
                const r=rect(n),box=n.closest('.stdTabs')?nav:store;
                if(r.left<box.left-1||r.right>box.right+1||r.bottom>box.bottom+1||r.top<box.top-1||
                   n.scrollWidth>n.clientWidth+1||n.matches('button')&&(r.width<44||r.height<44||!n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))))errors.push(n.innerText);
              }
              for(const n of document.querySelectorAll('#store .stdName,#store .stdArt,#store .stdPrice')){
                if(n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1||n.matches('button')&&rect(n).height<44)errors.push(n.innerText);
              }
              return errors;
            }""")
            assert not errors,(w,section,errors)
        print('PASS store layout',w,flush=True)
    b.close()
