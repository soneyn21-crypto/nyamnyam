"""Discover a guardian outside the top three without changing instant merge priority."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright


def check(p,width,height):
    p.set_viewport_size({'width':width,'height':height})
    for i in range(4):
        for skip in (False,True):
            assert p.evaluate("""([i,skip])=>{
              if(modal)close();
              reset();playing=false;skipMerge=skip;guardianGoal=null;
              const g=guardians[i],s=player;
              [g.sources[0],g.sources[0],'raw0','raw1','raw3','raw4','raw5'].forEach((id,k)=>{
                s.board[k]=makeUnit(dish(id),2,0);
              });
              s.cooks=7;render();
              const rows=goalMerges(s,pairOptions(s)),view=comparisonChoices(s,pairOptions(s));
              return rows.findIndex(isSummonChoice)>=3&&view[2].p.id===g.id&&
                view.slice(0,2).every((r,j)=>r.a===rows[j].a&&r.b===rows[j].b)&&
                $('suggestPairs').innerText.includes('신수')&&!s.merges;
            }""",[i,skip]),(width,i,skip)
            button='#suggestPairs .mergeMore' if skip else '#suggestPairs .quickMergeBest'
            p.tap(button)
            assert p.evaluate("""()=>{
              const all=[...document.querySelectorAll('.mergePickChoice')];
              const small=[...document.querySelectorAll('#dialog .dialogBody,#dialog .options,.mergePickChoice')];
              return all.length===3&&all[2].innerText.includes('신수 소환')&&
                small.every(e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1)&&
                player.board.filter(Boolean).length===7&&!player.merges;
            }"""),(width,i,skip)
            if len(sys.argv)>2 and not skip and i==3:
                p.screenshot(path=Path(sys.argv[2])/f'summon-{width}.png')
            if skip:
                p.tap('#dialog .options .wide')
                assert p.evaluate('!modal&&!player.merges&&player.board.filter(Boolean).length===7')
                continue
            p.locator('.mergePickChoice').nth(2).tap()
            if p.evaluate('modal&&!player.merges'):
                p.tap('#dialog .options .primary')
            assert p.evaluate("i=>player.board[1]?.id===guardians[i].id&&player.merges===1",i)
    print('PASS',width,height,flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        p=b.new_page(has_touch=True,reduced_motion='reduce')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        p.goto(sys.argv[1])
        p.wait_for_selector('#boot',state='detached')
        p.evaluate("beginGame('solo');if(modal)close()")
        p.set_default_timeout(5000)
        for size in ((568,320),(844,390),(1280,720)):
            check(p,*size)
        assert not errors,errors
        b.close()
