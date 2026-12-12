"""Browser-only actor fixture. Never writes a game asset or changes a live registry."""
import io, sys
from shutil import which
from PIL import Image
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(viewport=dict(width=844,height=390),has_touch=True)
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    strip=Image.new('RGBA',(48,16))
    for i,color in enumerate(('red','green','blue')):
        strip.paste(color,(16*i+2,2,16*i+14,14))
    data=io.BytesIO()
    strip.save(data,'WEBP',lossless=True)
    def fixture(route):
        html=route.fetch().text().replace('const approvedBattleArt={raw:{}',"""const approvedBattleArt={raw:{
          raw0:{src:'art/raw/raw0.webp',frames:3,hit:1,ms:90},
          raw1:{src:'art/raw/raw1.webp',frames:2,hit:1,ms:90}}""")
        route.fulfill(content_type='text/html',body=html)
    p.route(sys.argv[1],fixture)
    p.route('**/art/raw/*.webp',lambda r:r.fulfill(content_type='image/webp',body=data.getvalue()))
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    p.wait_for_function("readyActors.has('raw0')",timeout=5000)
    p.evaluate("""beginGame('ai');if(modal)close();playing=false;
        for(const s of [player,ai]){
          s.board[0]=makeUnit(dish('raw0'),1,0);
          s.board[1]=makeUnit(dish('raw1'),1,0);
        }
        player.hand=[0,1,2,3,4]; render()""")
    assert p.evaluate("""()=>!readyActors.has('raw1')&&rawBattleArt('raw1')===ingredientArt(1)&&
        !!grids[0].querySelector('.rawActor')&&!!$('rivalGrid').querySelector('.rawActor')&&
        !$('slots').querySelector('.rawActor')&&!!$('slots').querySelector('.piece')""")
    for speed in (1,2,3):
        assert p.evaluate("""n=>{
          speed=n;
          const a=strikeRawActor(grids[0],'raw0'),el=grids[0].querySelector('.rawActor');
          a.pause();a.currentTime=1;
          const hit=getComputedStyle(el).backgroundPositionX;
          a.currentTime=100/n;
          const end=getComputedStyle(el).backgroundPositionX;
          a.cancel();
          return hit==='50%'&&end==='100%'&&el.offsetWidth>0&&el.offsetHeight>0
            &&parseFloat(getComputedStyle(el).backgroundPositionX)===0;
        }""",speed),speed
    assert not errors, errors
    print('PASS synthetic strip, rival, icon slots, malformed sheet fallback, contact and recovery at 1/2/3x')
    browser.close()
