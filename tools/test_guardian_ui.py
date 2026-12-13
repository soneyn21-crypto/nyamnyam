"""Verify actual atlas positions and guide hit areas on a disposable game page.

card-fit removed the merge suggestion button (#suggestPairs) and its comparison
window; the guardian is summoned by the automatic merge (updateAutoMerge). This still
checks the guide is visible and does not cover the control it points to, and that the
summoned guardian uses the right row of guardian-actions.webp on the board."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from automerge_js import INSTALL


def check(page, width, height):
    page.set_viewport_size(dict(width=width, height=height))
    for row in range(4):
        page.evaluate("""row=>{
          document.querySelectorAll('dialog[open]').forEach(d=>d.close());
          if(modal)close();
          reset();
          const g=guardianGoal=guardians[row];
          for(let i=0;i<2;i++)player.board[i]=makeUnit(dish(g.sources[0]),2,0);
          render();
        }""", row)
        assert page.evaluate("""()=>{
          const guide=$('contextGuide'),target=document.querySelector('[data-guide]');
          if(guide.hidden||!target)return false;
          const a=guide.getBoundingClientRect(),b=target.getBoundingClientRect();
          const overlap=Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
          return a.height>0&&b.height>=39&&!overlap&&a.bottom<=innerHeight&&b.bottom<=innerHeight+1
            &&target.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
        }"""), (width,row)
        assert page.evaluate('autoTick(4)')==1,(width,row)
        page.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(modal)close();render()")
        assert page.evaluate("""async row=>{
          const actor=$('grid').querySelector('.guardianActor');
          if(!(player.merges===1&&player.board[1]?.id===guardians[row].id&&actor))return false;
          const css=getComputedStyle(actor),box=actor.getBoundingClientRect();
          if(!css.backgroundImage.includes('guardian-actions.webp')||css.backgroundSize!=='200% 400%')return false;
          const img=new Image();img.src='guardian-actions.webp';await img.decode();
          return Math.abs(parseFloat(css.backgroundPositionY)-row*100/3)<.01
            && box.width>=22 && box.height>=22;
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
        page.evaluate("beginGame('solo');if(modal)close();window.requestAnimationFrame=()=>0")
        page.evaluate(INSTALL)
        page.set_default_timeout(4500)
        for size in [(568,320),(667,375),(844,390),(915,412),(1280,720),(390,844),(360,780)]:
            check(page,*size)
        assert not errors,errors
        browser.close()
