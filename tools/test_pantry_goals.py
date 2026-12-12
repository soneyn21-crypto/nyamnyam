"""Verify a pantry goal across preview, edits, preset, reload and combat."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

url=sys.argv[1].split('?')[0]+'?ingredientDeck=1'
out=Path(sys.argv[2]) if len(sys.argv)>2 else None
if out: out.mkdir(parents=True,exist_ok=True)
goal='lobsterSeaRamen'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(viewport=dict(width=844,height=390),has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")

    def enter():
        p.wait_for_selector('#boot',state='detached',timeout=45000)
        for b in ('guest','deploy','aiStart'):
            p.tap('#'+b)

    p.goto(url,timeout=60000)
    enter()
    pick=p.locator('#pantryGoal')
    pick.select_option(goal)
    p.tap('#pantrySave')
    p.tap('[data-slot="0"]')
    assert pick.input_value()==goal
    pick.select_option('')
    assert not pick.input_value()
    p.tap('#pantryLoad')
    assert pick.input_value()==goal
    assert p.evaluate('!currentPantryDeck().goalId')
    p.tap('#pantryApply')
    saved=p.evaluate('currentPantryDeck()')
    assert saved['goalId']==goal
    p.reload()
    enter()
    assert pick.input_value()==goal
    assert p.evaluate('currentPantryDeck()')==saved
    p.tap('#pantryApply')
    p.tap('#soloStart')
    assert p.evaluate('pinned')==goal
    assert p.evaluate("document.querySelector('.pinstatus').textContent.includes(dish(pinned).name)")
    if out:p.screenshot(path=out/'goal-start.png')
    assert p.evaluate("""()=>{
        const s=player,r=dish(pinned);
        if(!roll(s))return false;
        s.hand=r.need.slice();
        const before=JSON.stringify([s.coins,s.exchangeCoupon,s.hand]);
        render();
        return document.querySelectorAll('.slot.pinned').length===5 &&
          document.querySelector('.pinstatus').textContent.includes('조리 가능') &&
          JSON.stringify([s.coins,s.exchangeCoupon,s.hand])===before;
    }""")
    if out:p.screenshot(path=out/'goal-ready.png')
    assert p.evaluate('activeRecipe===pinned&&!bestExchangeRank(player)')
    p.tap('#cook')
    p.wait_for_function('player.board.some(u=>u?.id===pinned)')
    assert p.evaluate("""()=>{
      const d=currentPantryDeck();
      return !commitPantryDeck({...d,goalId:'unknown'})&&
        !pantryGoalRecipe({...d,ids:[]})&&
        commitPantryDeck({selected:d.selected,strategy:d.strategy})&&
        !currentPantryDeck().goalId&&player.ingredientDeck.goalId===pinned;
    }""")
    assert not errors,errors
    tested=p.evaluate("""()=>{
      const s=player;
      const pool=[...RECIPE_POOL,...PANTRY];
      let tested=0;
      for(const r of pool){
        const d=pantryGoalDeck(currentPantryDeck(1),r);
        if(!d||pantryGoalRecipe(d)!==r)throw Error('missing '+r.id);
        s.ingredientDeck=d;pinned=r.id;
        s.hand=(r.pantry?[r.need[0],r.need[0]]:r.need).concat(d.common).slice(0,5);
        render();
        const plan=bestExchangeRank(s);
        if(activeRecipe!==pinned||plan&&recipeDeficit(r,plan.hand).length)throw Error('lost '+r.id);
        tested++;
      }
      return tested;
    }""")
    assert tested==191,tested
    print("PASS protected goals",tested)
    assert not errors,errors
    print('PASS pantry goal preview, preset, reload, combat, legacy deck')
    browser.close()
