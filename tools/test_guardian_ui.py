"""Verify actual atlas positions and guide hit areas on a disposable game page."""
from playwright.sync_api import sync_playwright
import shutil
import sys


def check(page, width, height):
    page.set_viewport_size(dict(width=width, height=height))
    for row in range(4):
        page.evaluate("""row=>{
          if(modal)close();
          skipMerge=false;
          reset();
          const g=guardianGoal=guardians[row];
          for(let i=0;i<2;i++)player.board[i]=makeUnit(dish(g.sources[0]),2,0);
          render();
        }""", row)
        assert page.evaluate("""()=>{
          const guide=$('contextGuide'),button=$('suggestPairs').querySelector('button');
          const a=guide.getBoundingClientRect(),b=button.getBoundingClientRect();
          return !guide.hidden && a.height>0 && a.bottom<=b.top && b.height>=39
            && button.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
        }"""), (width,row)
        page.tap('#suggestPairs button')
        assert page.evaluate("""async row=>{
          const item=document.querySelector('.mergePickChoice .guardianActor');
          if(!item)return false;
          const text=item.closest('button').innerText;
          const role=['밀집한 적','방어 무시','보스 우선','밀집한 적'][row];
          if(!text.includes('전장 기본 초당 공격력')||!text.includes(role))return false;
          const css=getComputedStyle(item),box=item.getBoundingClientRect();
          if(!css.backgroundImage.includes('guardian-actions.webp')||css.backgroundSize!=='200% 400%')return false;
          const img=new Image();img.src='guardian-actions.webp';await img.decode();
          return Math.abs(parseFloat(css.backgroundPositionY)-row*100/3)<.01
            && css.backgroundPositionX==='0%' && box.width>=22 && box.height>=22
            && $('dialog').scrollWidth<=$('dialog').clientWidth+1;
        }""",row),(width,row)
        page.tap('.mergePickChoice')
        if page.evaluate('modal && !player.merges'):
            page.tap('#dialog .options .primary')
        assert page.evaluate("""row=>{
          const actor=$('grid').querySelector('.guardianActor');
          return player.merges===1 && player.board[1]?.id===guardians[row].id
            && actor && getComputedStyle(actor).backgroundImage.includes('guardian-actions.webp');
        }""",row),(width,row)
    print(width,height,'4 guardians OK',flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(has_touch=True,reduced_motion='reduce')
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(sys.argv[1])
        page.wait_for_selector('#boot',state='detached')
        page.evaluate("beginGame('solo');if(modal)close()")
        page.set_default_timeout(4500)
        for size in [(568,320),(667,375),(844,390),(915,412),(1280,720)]:
            check(page,*size)
        assert not errors,errors
        browser.close()
