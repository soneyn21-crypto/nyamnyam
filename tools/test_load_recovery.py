"""Network fault injection against a disposable game page. No remote writes."""
from pathlib import PurePosixPath
import shutil
import sys
from urllib.parse import urlsplit, parse_qs
from playwright.sync_api import sync_playwright


def check(browser, url, mode):
    page=browser.new_page(viewport={'width':667,'height':375},has_touch=True)
    errors=[]
    requests=[]
    broken={'stages.js','dishes.js','save-recovery.js','shop.js','enemy-sprites.js',
            'battlefield.css','pieces.webp','enemy-sprites.webp','dishes.webp'}
    if mode in ('persistent','late'):
        target='save-recovery.js' if mode=='persistent' else 'shop.js'
        broken={target}
    if mode=='images':
        broken={'pieces.webp','enemy-sprites.webp'}
    page.on('pageerror',lambda error:errors.append(str(error)))
    # 3차(backlog #21): 손패가 매번 같도록 Math.random 고정(시드 LCG). 무작위 손패에 따라 붙던 실패 제거.
    page.add_init_script("""(()=>{let x=20261214;Math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)})();
                            localStorage.setItem('nyamnyam.play.tutorial.v1','done');
                            if(!localStorage.getItem('sentinel'))localStorage.setItem('sentinel','ok')""")

    def route(r):
        parsed=urlsplit(r.request.url)
        asset=PurePosixPath(parsed.path).name
        if asset in broken:
            retry='retry' in parse_qs(parsed.query)
            requests.append((asset,retry))
            if mode!='transient' or not retry:
                return r.abort()
        r.continue_()

    page.route('**/*',route)
    page.goto(url)
    if mode in ('persistent','late'):
        page.wait_for_selector('#boot button')
        assert page.evaluate("document.querySelector('#boot').role==='alert'")
        assert page.evaluate("typeof beginGame==='undefined'")==(mode=='persistent')
        assert requests.count((target,True))==1,requests
        assert page.evaluate(r"""()=>{
          const b=document.querySelector('#boot button'),s=getComputedStyle(b);
          const light=c=>c.match(/\d+/g).slice(0,3).reduce((sum,n,i)=>{
            const v=n/255;
            return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
          },0);
          return (light(s.backgroundColor)+.05)/(light(s.color)+.05)>=4.5
            &&b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth+1;
        }"""),mode
        page.evaluate("localStorage.setItem('sentinel','preserved')")
        broken.clear()
        with page.expect_navigation():
            page.tap('#boot button')
        assert page.evaluate("localStorage.getItem('sentinel')==='preserved'")
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("beginGame('solo');if(modal)close()")
    page.tap('#quickDraw')
    assert page.evaluate("player.hand?.length===5")
    if mode=='transient':
        page.wait_for_function("document.documentElement.classList.contains('retryEnemy')")
        assert all((name,True) in requests for name in broken),requests
        assert page.evaluate("""()=>{
          // pieces.webp 를 쓰는 기본 재료(0~17) 칸을 고른다(새 재료는 자체 그림).
          const k=Math.max(0,player.hand.findIndex(i=>i<18));
          const img=getComputedStyle(document.querySelectorAll('#slots .slot > .food > .piece')[k]).backgroundImage;
          const css=[...document.styleSheets].find(s=>s.href?.includes('battlefield.css'));
          return css.href.includes('retry=1')&&css.cssRules.length>0&&/pieces\\.webp\\?(?:v=[\\w.-]+&)?retry=1/.test(img)
            &&document.documentElement.classList.contains('retryDishes');
        }"""),requests
    if mode=='images':
        page.wait_for_function("document.documentElement.matches('.simpleEnemy.simpleIngredients')")
        assert page.evaluate("""()=>{
          // The 18 classic ingredients live on pieces.webp and fall back to their symbol. Newer ingredients
          // (index 18+) are drawn from their own art, so they are not affected by a broken pieces.webp.
          const slots=[...document.querySelectorAll('#slots .slot > .food > .piece')];
          return slots.length===5&&player.hand.length===5&&slots.every((x,i)=>player.hand[i]>=18||x.dataset.symbol===M[player.hand[i]][1]);
        }""")
    assert not errors,errors
    print('PASS',mode)
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        for mode in ('transient','persistent','late','images'):
            check(browser,sys.argv[1],mode)
        browser.close()
