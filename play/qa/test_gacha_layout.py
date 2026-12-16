"""Check the featured portraits and the gap below the pull buttons in a fresh browser."""
import shutil
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(has_touch=True)
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot', state='detached')
    for count in (1, 8):
        page.evaluate("""count=>{
          const s=nyamSys, ids=Object.keys(s.byId).filter(id=>s.artOk(id));
          s.state.gacha.log=ids.slice(0,count).map((id,i)=>({id,rar:['UR','SSR','R','SR'][i%4]}));
          nyamSysUI.open('gacha');
        }""", count)
        page.wait_for_function("""()=>[...document.querySelectorAll('.sysShowFan .sysFrame')]
          .every(f=>f.naturalWidth>0)""")
        page.wait_for_timeout(450)
        for width, height in [(853,365), (844,390), (1280,591), (568,320)]:
            page.set_viewport_size(dict(width=width, height=height))
            assert page.evaluate("""count=>{
              const rect=n=>n.getBoundingClientRect();
              const fan=[...document.querySelectorAll('.sysShowFan .sysCard')];
              const log=[...document.querySelectorAll('.sysLog .sysCard')];
              const body=document.querySelector('#sysHub .sysBody');
              body.scrollTop=body.scrollHeight;
              const row=rect(document.querySelector('.sysPullRow'));
              return log.length===count && log.every(c=>rect(c).top>=row.bottom) &&
                rect(log.at(-1)).bottom<=rect(body).bottom && fan.length===3 && fan.every(c=>{
                  const art=rect(c.querySelector('.sysArt')), frame=rect(c.querySelector('.sysFrame'));
                  const center=(art.top+art.height/2-frame.top)/frame.height;
                  return Math.abs(frame.height-rect(c).height)<1 &&
                    Math.abs(art.left+art.width/2-frame.left-frame.width/2)<1 &&
                    center>=.39 && center<=.46 && art.bottom<rect(c.querySelector('.sysStars')).top;
                });
            }""", count), (count, width, height)
    browser.close()
