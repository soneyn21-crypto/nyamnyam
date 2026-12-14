"""Run with a play/ URL and an optional output directory."""
import sys,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':915,'height':412},has_touch=True,reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.add_init_script("""window.stdTurnInTest=true;
    for(const [k,v] of Object.entries({'tutorial.v1':'done','story.v2':'["opening:1"]','autoMerge.v1':'off','helper.v1':'off'}))
     localStorage.setItem('nyamnyam.play.'+k,v);""")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot',state='detached')
    ev=page.evaluate
    ev("""()=>{
     beginGame('solo');if(modal)close();playing=false;paused=false;
     const s=player;s.stageNo=5;s.levelNo=12;document.body.dataset.stage=5;paintStageEdges(5,12,'solo');
     s.board.fill(null);s.cooks=6;
     ['gTiger','ramen','gJelly','gDragon','kimbap','gJelly'].forEach((id,i)=>s.board[[7,2,10,5,19,4][i]]=makeUnit(dish(id),4,.99));
     s.hand=[0,1,5,7,14];render();stdTurn.prepare(s);selected=7;paintUnitRange();
    }""")
    old=ev('N===21')
    for w,h in [(568,320),(844,390),(915,412),(1280,590),(2400,1080)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(500)
        sizes=ev("""()=>{
         const rect=e=>e.getBoundingClientRect(), f=rect($('field')), g=rect($('grid'));
         const cells=Array.from(document.querySelectorAll('#grid .cell'),rect);
         const stats=[f.width,f.height,g.width,g.height,cells[0].width,cells[0].height];
         if(N!==21){
          if(cells.length!==28||cells.some(c=>Math.abs(c.width/c.height-1)>.1||
             Math.abs(c.width-cells[0].width)>.1||Math.abs(c.height-cells[0].height)>.1))throw Error(stats);
          if(document.querySelectorAll("#field .routeMarker img").length!==2)throw Error("missing markers");
          for(const marker of document.querySelectorAll('#field .routeMarker')){
           const r=rect(marker);
           if(!marker.querySelector("img").naturalWidth||!r.width||r.right>g.left||r.left<f.left||r.top<f.top)throw Error('marker bounds');
          }
         }
         return stats
        }""")
        print(w,sizes,flush=True)
        if len(sys.argv)>2:
            page.screenshot(path=Path(sys.argv[2])/f'{"before" if old else "after"}-{w}.jpg',quality=93)
    if not old:
        page.set_viewport_size(dict(width=915,height=412))
        page.emulate_media(reduced_motion='no-preference')
        uid=ev("""()=>{
          tutorialActive=true;tutorialStep=11;practiceMoved=false;selected=7;
          practiceGuide(player);
          const i=grids.indexOf(document.querySelector('#grid [data-practice-target]'));
          if(i<0||player.board[i]||!inUnitRange(i,player.board[7],{d:0}))throw Error('guide target');
          tutorialActive=false;practiceGuide(player);selected=-1;
          playing=true;paused=modal=ended=false;stdTurn.start();render();
          if(!battleClockActive()||getComputedStyle(document.querySelector('.spawnGate img')).animationName!=='gateOpen')throw Error('gate');
          return player.board[7].uid
        }""")
        cells=page.locator('#grid .cell')
        cells.nth(7).drag_to(cells.nth(27),timeout=4000)
        assert ev("player.board[27]?.uid")==uid
    assert not errors,errors
    browser.close()
