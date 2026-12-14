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
     const s=player;s.board.fill(null);s.cooks=5;
     ['gTiger','ramen','gJelly','gDragon','kimbap'].forEach((id,i)=>s.board[[1,9,10,5,19][i]]=makeUnit(dish(id),4,.99));
     s.hand=[0,1,5,7,14];render();stdTurn.prepare(s);
    }""")
    ev("""()=>{
      const saved=player.board.slice();
      for(const [id,n] of [['gTiger',1],['ramen',2],['gJelly',3]]){
       const u=makeUnit(dish(id),4,0);
       if(unitRange(u)!==n)throw Error(id);
       for(let i=0;i<21;i++){
        selected=i;player.board[i]=u;paintUnitRange();
        const b=$('rangeArea').getBBox();
        for(let k=0;k<512;k++){
         const d=(k+.37)/512,[x,y]=pos(d);
         const col=Math.floor((x-16)*7/68),row=Math.floor((y-18)*3/64);
         const want=Math.max(Math.abs(col-i%7),Math.abs(row-Math.floor(i/7)))<=n;
         const lit=x>=b.x&&x<b.x+b.width&&y>=b.y&&y<b.y+b.height;
         if(inUnitRange(i,u,{d})!==want||lit!==want)throw Error([i,n,k]);
        }
       }
      }
      player.board=saved;selected=-1;paintUnitRange();
    }""")
    def snap(name):
        if len(sys.argv)>2:
            page.screenshot(path=Path(sys.argv[2])/f'{name}.jpg',quality=93)
    for w,h in [(568,320),(844,390),(915,412),(1280,590)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(350)
        assert ev("""()=>{
          const tokens=[...document.querySelectorAll('#grid .cell>.rangeToken')];
          return tokens.length===5&&tokens.every(b=>{
           const t=b.parentNode.querySelector('.unitbonus'),r=b.getBoundingClientRect();
           return t.textContent==='+99%'&&r.width>0&&r.left>=t.getBoundingClientRect().right;
          });
        }"""),w
        for i,n in ([(1,1),(9,2),(10,3)] if w==915 else [(1,1)]):
            cell=page.locator('#grid .cell').nth(i)
            cell.tap(timeout=3000)
            page.wait_for_timeout(200)
            assert ev("Number($('unitRangeLayer').dataset.reach)")==n
            assert page.locator('#rangeArea').is_visible()
            snap(f'{w}-{n}')
            cell.tap(timeout=3000)
            page.locator('#rangeArea').wait_for(state='hidden',timeout=2000)
    b=page.locator('#grid .cell').nth(9).bounding_box()
    page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2)
    page.mouse.down()
    page.wait_for_timeout(550)
    assert page.locator('#rangeArea').is_visible()
    page.mouse.up()
    ev("()=>{showHome();enterLobby();$('collectionOpen').click()}")
    page.locator('.labNav button').nth(2).tap(timeout=4000)
    page.locator('.recipeCard .rangeToken').first.wait_for(timeout=3000)
    snap('album')
    assert not errors,errors
    browser.close()
    print('PASS 32256 path checks, badges, selection, hold and album')
