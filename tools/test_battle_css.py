"""Late waves must stay readable even if the battlefield stylesheet fails."""
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright


def verify(browser, url, blocked):
    page=browser.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    if blocked:
        page.route('**/battlefield.css*',lambda r:r.abort())
    page.goto(url)
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("""()=>{
      beginGame('solo');if(modal)close();reset();playing=false;
      player=state(2674696973);
      Object.assign(player,{stageNo:1,levelNo:1,chef:null,recipeDeck:[]});
      for(let i=0;i<1470;i++)step(player,.1,true);
      render();
    }""")
    assert page.evaluate("""()=>[...document.styleSheets].some(s=>{try{return s.href?.includes('/battlefield.css')&&s.cssRules.length>0}catch{return false}})""") != blocked
    for w,h in [(568,320),(844,390),(1280,720)]:
        page.set_viewport_size({'width':w,'height':h})
        # trailer-fullscreen(main): 웨이브 중 보스 소개 영상(cinema.js filmScreen)과 소개 창이 전장을 덮는 건 의도된 연출이라 닫고 검사한다.
        page.evaluate("document.querySelectorAll('dialog.filmScreen').forEach(d=>d.close());if(modal)close();render()")
        bounds=page.evaluate("""()=>[...document.querySelectorAll('#grid .cell .food .piece')].map(el=>{
          const a=el.getBoundingClientRect(),cell=el.closest('.cell'),b=cell.getBoundingClientRect();
          const center=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
          return [a.width,a.height,Math.min(b.width,b.height),cell.contains(center)];
        })""")
        assert len(bounds)>=5 and all(12<=min(x,y) and max(x,y)<=size*1.5 and hit
                                     for x,y,size,hit in bounds),(w,blocked,bounds)
        if len(sys.argv)>2 and w==844:
            page.screenshot(path=Path(sys.argv[2])/f'css-{blocked}.png')
        print('PASS',w,h,'blocked',blocked,len(bounds))
    assert not errors,errors
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        for blocked in (False,True):
            verify(browser,sys.argv[1],blocked)
        browser.close()
