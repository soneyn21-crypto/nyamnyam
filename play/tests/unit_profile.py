"""Verify the portrait, stat panel and session-only merge lock against a play/ URL."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(has_touch=True, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""window.stdTurnInTest=true;
        localStorage.setItem('nyamnyam.play.tutorial.v1','done');
        localStorage.setItem('nyamnyam.play.controls.v1','left')""")
    page.goto(sys.argv[1])
    page.wait_for_function("typeof beginGame==='function'&&!document.querySelector('#gameScripts')")
    page.evaluate("""async ()=>{
      beginGame('solo');document.querySelector('.filmSkip')?.click();if(modal)close();
      const recipes=soloCatalog.recipes;
      if(recipes.length!==53)throw Error('pantry');
      await Promise.all(recipes.map(async r=>{
        const art=summonedArt(r,4);
        if(!art.includes('data-evo-form="1"')||art.includes('recipeIngredientPreview'))throw Error(r.id);
        const img=new Image();img.src=foodEvolutionHQ07[r.id];await img.decode();
        if(img.naturalHeight!==3*img.naturalWidth)throw Error(img.src);
      }));
      player.board[0]=makeUnit(dish('cheeseBurger'),4,0);
      selected=0;render();$('inspect').click();
    }""")
    for w,h in [(568,320),(390,844),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.evaluate('document.fonts.ready')
        assert page.evaluate("""()=>{
          const d=$('dialog'),rect=el=>el.getBoundingClientRect();
          const hero=d.querySelector('.inspectActor .evoActor');
          const chips=[...d.querySelectorAll('.unitIngredients>span')];
          const stats=[...d.querySelectorAll('.unitStats b')].map(n=>parseFloat(n.textContent));
          const u=player.board[0],r=dish(u.id);
          return hero.dataset.evoForm==='1'&&rect(hero).height>100&&chips.length===3&&
            chips.every(c=>rect(c).top===rect(chips[0]).top&&rect(c).top>=rect(hero).bottom)&&
            stats.join()===[+attackPower(u).toFixed(1),unitRange(u),+unitInterval(r,player,u).toFixed(2)].join()&&
            rect(d.querySelector('.stdPath')).bottom<=innerHeight&&
            !/재료 미리보기|원본 요리/.test(d.innerText);
        }"""), (w,h)
    page.tap('.unitLock')
    assert page.evaluate("player.board[0].mergeLocked&&preview({...player,board:[player.board[0],makeUnit(dish('cheeseBurger'),4,0)]},0,1)===null")
    page.tap('.unitLock')
    assert page.evaluate("!player.board[0].mergeLocked&&localStorage.getItem('nyamnyam.play.controls.v1')==='left'")
    assert not errors, errors
    print("PASS 53 atlases, ★4 card, stats, lock and controls")
    browser.close()
