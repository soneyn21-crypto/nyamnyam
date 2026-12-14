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
    before=ev("""()=>{
     beginGame('solo');if(modal)close();
     const ids=['gTiger','ramen','eggRice','steak','gDragon','curryStew','sushi','gJelly','omelet','gCloud'];
     player.hand=[0,1,5,7,14];
     player.board.length=21;ai.board.length=20;player.board[20]=makeUnit(dish("ramen"),4,.12);
     ids.forEach((id,i)=>player.board[i*2+(i%2)]=makeUnit(dish(id),i%5+2,.12));
     player.cooks=ids.length;
     return player.board.map(u=>u?.uid||null);
    }""")
    page.reload()
    page.wait_for_selector('#boot',state='detached')
    page.wait_for_timeout(300)
    for _ in range(2):
        after=ev("player.board.map(u=>u?.uid||null)")
        assert after==before+[None]*7 and ev("ai.board.length===28&&ai.board.slice(20).every(u=>!u)"),after
        if not _:page.reload();page.wait_for_selector('#boot',state='detached')
    ev("""()=>{$('resumeGame').click();if(modal)close();document.querySelectorAll('dialog[open]').forEach(d=>d.close());
     playing=false;paused=false;render();stdTurn.prepare(player);
     if(!strategyAdjacent(0,7)||strategyAdjacent(6,7)||!strategyAdjacent(19,20)||!strategyAdjacent(13,20))throw Error('adjacency');
    }""")
    for w,h in [(568,320),(844,390),(1280,590)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(650)
        sizes=ev("""()=>{
         const cells=Array.from(document.querySelectorAll('#grid .cell'));
         const lane=$('enemies').getBoundingClientRect(),rect=cells[0].getBoundingClientRect();
         let delta=0;
         cells.forEach((c,i)=>{
          const r=c.getBoundingClientRect(),[x,y]=unitCenter(i);
          delta=Math.max(delta,Math.abs(r.x+r.width/2-lane.x-lane.width*x/100),Math.abs(r.y+r.height/2-lane.y-lane.height*y/100));
         });
         const art=cells[0].querySelector('.food .piece').getBoundingClientRect();
         return [cells.length,rect.width,rect.height,art.width,art.height,delta];
        }""")
        print(w,sizes,flush=True)
        if len(sys.argv)>2:page.screenshot(path=Path(sys.argv[2])/f'board-{w}.jpg',quality=92)
        assert sizes[0]==28 and sizes[-1]<3 and .89<=sizes[4]/sizes[2]<=1.01,sizes
    cells=page.locator('#grid .cell')
    cells.nth(0).drag_to(cells.nth(27))
    assert ev('player.board[27]?.uid')==before[0]
    cells.nth(27).drag_to(cells.nth(19))
    assert ev('player.board[19]?.uid')==before[0] and ev('player.board[27]?.uid')==before[19]
    assert not errors,errors
    browser.close()
