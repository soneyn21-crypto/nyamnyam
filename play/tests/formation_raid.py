"""Run against play/ in an ephemeral browser. No server writes."""
import sys
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    p = browser.new_page(viewport={'width':915,'height':412},has_touch=True)
    p.add_init_script("""window.stdTurnInTest=true;
      localStorage.setItem('nyamnyam.play.tutorial.v1','done')""")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    ev=p.evaluate
    p.click('#guest')
    ev("nyamSysUI.open('form')")
    p.tap('.sysSlot[data-slot="0"]')
    p.tap('.sysPickBtn.on')
    assert ev('!nyamSys.state.form.slots[0]')
    p.tap('.sysSlot[data-slot="0"]')
    p.tap('.sysPickBtn:not(.on)')
    assert ev('!!nyamSys.state.form.slots[0]')
    ev("nyamSysUI.open('codex')")
    portraits=p.locator('.fourBook .fourPortrait')
    assert portraits.count()==4
    portraits.evaluate_all('images=>Promise.all(images.map(img=>img.decode()))')
    assert len(set(portraits.evaluate_all('images=>images.map(img=>img.src)')))==4
    assert p.locator('.fourBook .sysName').first.is_visible()
    p.tap('.sysCodexCell:not(.unknown)')
    assert p.locator('.evoStep').count()==3
    p.tap('.unitGallery .galleryClose')
    ev('nyamSysUI.close()')
    p.tap('#shopOpen')
    p.tap('.stdTabs [data-section=skin]')
    p.tap('[data-id=map-market] .stdPrice')
    p.tap('#confirmEquip')
    p.wait_for_function("restTheme.current()==='market'")
    p.reload()
    p.wait_for_selector('#boot',state='detached')
    assert ev("restTheme.current()==='market'")
    if p.is_visible('#guest'):
        p.click('#guest')
    ev("""()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());
      beginGame('solo',false,false,1); if(modal)close();
      window.stdRankFx?.cancel();
      const s=player;
      s.cooks=3;s.board.fill(null);
      for(const i of [0,1])s.board[i]=makeUnit(dish('eggRice'),5,0);
      const q=preview(s,0,1);
      if(!q||!merge(s,0,1,q)||s.board[1]?.grade!==6||coveredBy(s.board).filter(x=>x===1).length!==4)throw Error('merge footprint');
      s.board.fill(null);
      for(let n=0;n<6;n++){
       const at=largeSpace(s.board);
       if(at<0)throw Error('packing');
       s.board[at]=Object.assign(makeUnit(dish('eggRice'),6,0),{largeAt:at});
      }
      if(largeSpace(s.board)!==-1||free(s)!==6)throw Error('overflow');
      const before=JSON.stringify(s.board);
      if(swapBoardUnits(s,0,6,s.board[0].uid,null)||JSON.stringify(s.board)!==before)throw Error('rollback');
      for(let i=1;i<s.board.length;i++)s.board[i]=null;
      render();
    }""")
    assert ev("getComputedStyle(document.querySelector('#field .stageTerrain')).backgroundImage.includes('market.webp')")
    cells=p.locator('#grid .cell')
    cells.nth(8).drag_to(cells.nth(27))
    assert ev('player.board[27]?.largeAt===19 && free(player)===0')
    ev('selectMode()')
    p.tap('#shopOpen')
    p.tap('.stdTabs [data-section=skin]')
    p.tap('[data-id=map-market] .stdPrice')
    p.wait_for_function("restTheme.current()==='house'")
    ev("store.close();paintStageEdges(1,8,'solo')")
    assert ev("getComputedStyle(document.querySelector('#field .stageTerrain')).borderImageSource.includes('map2-14.')")
    print('PASS picker, evolution, saved map, 2x2 merge, capacity, rollback, drag and skin removal')
    ui=Path(__file__).resolve().parents[1]/'league/ui.js'
    p.route('**/league/ui.js*',lambda r:r.fulfill(body=ui.read_text().replace("location.hostname.endsWith('.github.io')","true"),content_type='text/javascript'))
    p.route('**/league/cloud.js?v=sync93',lambda r:r.fulfill(body="""let n=0;
    export async function compete(cmd,mid,choice){
      if(cmd==='hit'){window.shots.push(choice);n+=choice===1?300:100}
      return {mine:n,total:n,weak:1,wait:0}
    }""",content_type='text/javascript'))
    ev("""async()=>{window.shots=[];window.chefCloud={user:'test'};
       (await import('./league/ui.js?v=test')).openLeague('test')}""")
    p.tap('[data-op=boss]')
    p.wait_for_selector('[data-op=deploy]:enabled')
    count=ev('nyamSys.state.form.slots.filter(Boolean).length')
    assert p.locator('.raider').count()==count and not p.locator('[data-op=hit]').count()
    p.tap('[data-op=deploy]')
    p.wait_for_selector('.missile')
    p.wait_for_selector('[data-op=guard]:enabled')
    p.tap('[data-op=guard]')
    p.wait_for_selector('.warning',state='hidden')
    assert ev('shots.every(i=>[1,2,3].includes(i))')
    assert p.locator('.unitLife i').evaluate_all('els=>els.every(e=>e.style.width==="100%")')
    p.wait_for_function('shots.length>0')
    p.wait_for_selector('.danger')
    p.wait_for_selector('.danger',state='detached')
    assert p.locator('.unitLife i').evaluate_all('els=>els.some(e=>e.style.width!=="100%")')
    p.tap('[data-op=deploy]')
    n=ev('shots.length')
    p.wait_for_timeout(1700)
    assert ev('shots.length')==n and not p.locator('.missile').count()
    print('PASS raid combat, defense, damage, withdrawal')
    browser.close()
