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
    for(const [k,v] of Object.entries({'tutorial.v1':'done','story.v2':'["opening:1"]','autoMerge.v1':'off','helper.v1':'off','sys.v1':'{"legacy":true}'}))
     localStorage.setItem('nyamnyam.play.'+k,v);""")
    page.goto(sys.argv[1])
    page.add_script_tag(path=str(Path(__file__).with_name('range_fixture.js')))
    page.wait_for_selector('#boot',state='detached')
    ev=page.evaluate
    ev("""()=>{
     beginGame('solo');if(modal)close();playing=false;paused=false;
     const s=player;s.board.fill(null);s.cooks=6;
     ['gTiger','ramen','gJelly','gDragon','kimbap','gJelly'].forEach((id,i)=>s.board[[1,2,10,5,19,4][i]]=makeUnit(dish(id),4,.99));
     s.hand=[0,1,5,7,14];render();stdTurn.prepare(s);
    }""")
    ev("""()=>{
      const saved=player.board.slice();
      for(const [id,n] of [['gTiger',1],['ramen',2],['gJelly',3]]){
       const u=makeUnit(dish(id),4,0);
       if(unitRange(u)!==n)throw Error(id);
       for(let i=0;i<28;i++){
        selected=i;player.board[i]=u;paintUnitRange();
        const b=$('rangeArea').getBBox();
        const dy=n===3&&[1,2].includes(Math.floor(i/7))?2:1;
        const inside=(x,y)=>Math.abs(x-i%7)<=n&&Math.abs(y-Math.floor(i/7))<=dy;
        let tiles=0;
        for(let y=-1;y<=4;y++)for(let x=-1;x<=7;x++)
         if((x===-1||x===7||y===-1||y===4)&&inside(x,y))tiles++;
        const box=rangeBox(i,n);
        if(box.tiles!==tiles||box.vertical!==dy||box.ys.length!==2*dy+2)throw Error([i,n,tiles]);
        for(let k=0;k<512;k++){
         const d=(k+.37)/512,[x,y]=pos(d);
         const col=Math.floor((x-15)/10),row=Math.floor(y*6/100-1);
         const want=inside(col,row);
         const lit=x>=b.x&&x<b.x+b.width&&y>=b.y&&y<b.y+b.height;
         if(inUnitRange(i,u,{d})!==want||lit!==want)throw Error([i,n,k]);
        }
       }
      }
      player.board=saved;selected=-1;paintUnitRange();
      // In the six innermost positions medium units cannot reach either horizontal lane.
      const mixed=Array.from({length:28},(_,i)=>makeUnit(dish(i<6?'gJelly':'ramen'),4,0));
      const plan=boardFormation.plan(mixed);
      if(plan.some((u,i)=>!u||!rangeBox(i,unitRange(u)).tiles))throw Error('unreachable auto placement');
      if(![9,10,11,16,17,18].every(i=>unitRange(plan[i])===3))throw Error('middle row assignment');
    }""")
    def snap(name):
        if len(sys.argv)>2:
            page.screenshot(path=Path(sys.argv[2])/f'{name}.jpg',quality=93)
    for w,h in [(568,320),(844,390),(915,412),(1280,590)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(350)
        assert ev("""()=>{
          const tokens=[...document.querySelectorAll('#grid .cell>.rangeToken')];
          return tokens.length===6&&tokens.every(b=>{
           const t=b.parentNode.querySelector('.unitbonus'),r=b.getBoundingClientRect();
           return t.textContent==='+99%'&&r.width>0&&r.left>=t.getBoundingClientRect().right;
          });
        }"""),w
        for i,n in ([(1,1),(2,2),(4,3),(10,3)] if w==915 else [(4,3)]):
            cell=page.locator('#grid .cell').nth(i)
            cell.tap(timeout=3000)
            page.wait_for_timeout(200)
            assert ev("Number($('unitRangeLayer').dataset.reach)")==n
            assert page.locator('#rangeArea').is_visible()
            v=2 if i==10 else 1
            badge=cell.locator('.rangeToken')
            assert badge.get_attribute('data-vertical')==str(v)
            assert badge.get_attribute('data-reach')==str(n)
            assert ev("Number($('unitRangeLayer').dataset.vertical)")==v
            snap(f'{w}-{n}x{v}')
            cell.tap(timeout=3000)
            page.locator('#rangeArea').wait_for(state='hidden',timeout=2000)
    b=page.locator('#grid .cell').nth(2).bounding_box()
    page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2)
    page.mouse.down()
    page.wait_for_timeout(550)
    assert page.locator('#rangeArea').is_visible()
    page.mouse.up()
    ev("()=>{showHome();enterLobby();$('collectionOpen').click()}")
    page.locator(".sysCodexTop .p16Old").tap(timeout=7500)
    page.wait_for_timeout(350)
    page.locator('.labNav button').nth(2).tap(timeout=4000)
    page.locator('.recipeCard .rangeToken').first.wait_for(timeout=3000)
    snap('album')
    assert not errors,errors
    browser.close()
    print('PASS 43008 path checks, badges, selection, hold and album')
