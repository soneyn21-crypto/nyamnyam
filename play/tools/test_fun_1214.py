"""python play/tools/test_fun_1214.py http://127.0.0.1:8933/ docs/fun_1214"""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

def check(url,out):
    out.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        p=b.new_page(viewport=dict(width=915,height=412),has_touch=True)
        errors=[]
        p.on('pageerror',lambda error:errors.append(str(error)))
        p.add_init_script("""window.stdRankFxInTest=true;window.stdTurnInTest=true;
        for(const [key,val] of Object.entries({'tutorial.v1':'done','story.v2':'[]',
          'helper.v1':'off','tour.v1':'done','beta.limits':'on'}))
          localStorage.setItem('nyamnyam.play.'+key,val)""")
        ev=p.evaluate
        p.goto(url)
        p.wait_for_selector('#boot',state='detached')
        p.set_default_timeout(7000)
        def shot(name):
            p.screenshot(path=out/(name+'.png'))
        assert not ev("localStorage.getItem('nyamnyam.play.firstBig')")
        p.wait_for_selector('#titleOrder')
        p.wait_for_timeout(350)
        shot('title')
        p.tap('#titleOrder')
        assert '+8%' in p.inner_text('#titleOrder')
        p.tap('#guest')
        p.tap('#deploy')
        p.tap('#stageOrder')
        assert '+8%' in p.inner_text('#stageOrder')
        shot('today')
        p.tap('#soloStart')
        p.wait_for_selector('.filmSkip')
        assert not p.locator('.rfx').count()
        p.tap('.filmSkip')
        p.wait_for_selector('.rfx')
        assert ev("handPower[rankKey(player.hand)]>=5&&player.time<180&&localStorage.getItem('nyamnyam.play.firstBig')==='1'")
        p.wait_for_function("getComputedStyle(document.querySelector('.rf-title')).opacity>.9")
        p.wait_for_timeout(130)
        shot('first-big')
        p.wait_for_selector('.rfx',state='detached')
        assert ev("""()=>{
          const rules=new Set();
          for(let d=1;d<=10;d++){
            const a=nyamFun.orderAt(new Date(2026,11,d,0,1));
            if(a!==nyamFun.orderAt(new Date(2026,11,d,23,59)))return false;
            rules.add(a[0]);
          }
          return rules.size===10&&!nyamFun.opening(player)
        }""")
        assert ev("""()=>{
          const r={need:[0,12]},u={grade:3,rankName:'원페어'},e={type:'boss'};
          for(const role of ['경제','속사','광역','감속','화력']){
            r.role=role;
            if(nyamFun.factor(r,u,e)===1.08)return true;
          }
          return false;
        }""")
        # Fixed legal fixtures for a 3+2, a four-step run and a single-suit hand.
        for i,hand in enumerate([[0,0,3,3,1],[0,1,3,7,6],[3,4,5,12,0]]):
            elapsed=ev("""h=>{
              const s=player;s.hand=h;s.hold=[];s.coins=30;s.exchanged=false;
              const t=performance.now();render();return performance.now()-t;
            }""",hand)
            print(hand,elapsed,p.inner_text('#oneMore'))
            assert elapsed<300 and p.is_visible('#oneMore')
            assert ev("""()=>{const el=document.querySelector('#oneMore'),r=el.getBoundingClientRect();
              return r.right<=innerWidth && r.left>=0 && r.height<30 && r.bottom<=document.querySelector('#slots').getBoundingClientRect().top+2}""")
            if i==0:
                assert '풀하우스' in p.inner_text('#oneMore')
                shot('one-more')
                p.wait_for_timeout(1600)
                ev('render()')
                assert not p.is_visible('#oneMore')
        ev('player.hand=[0,0,0,0,0];render()')
        assert not p.is_visible('#oneMore')
        assert not errors,errors
        b.close()


if __name__=="__main__":
    check(sys.argv[1],Path(sys.argv[2]))
