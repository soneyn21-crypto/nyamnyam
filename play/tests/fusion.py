"""Run against a local play/ URL with Chromium."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 844, 'height': 390}, has_touch=True)
    page.add_init_script("window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(sys.argv[1])
    page.wait_for_function("typeof beginGame==='function'&&!document.querySelector('#gameScripts')")
    page.evaluate("""()=>{
      beginGame('solo');if(modal)close();playing=false;
      const s=player,check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const unit=(id,n=1)=>makeUnit(dish(id),n,0);
      check(!$('suggestPairs')&&!document.querySelector('.mergeMore,.directMergeNow'),'manual controls');
      for(const [x,y,out] of [['bulgogi','riceBowl','ex01'],['grilledFish','raw56','lemonFish'],['burger','raw8','cheeseBurger'],['bulgogi','grilledFish','bulgogi']]){
        for(const [a,b] of [[x,y],[y,x]]){
          s.board.fill(null);s.board[0]=unit(a);s.board[1]=unit(b);
          const q=preview(s,0,1);check(q?.id===out,[a,b,q?.id,out].join(' '));
        }
      }
      check(bookEntry(dish('cheeseBurger'),0,null,53).includes('→ '+cardUnitName('cheeseBurger')),'book');
      s.board.fill(null);s.cooks=2;
      s.board[0]=unit('burger');s.board[1]=unit('raw8');s.board[2]=unit('raw2');
      s.board[0].mergeLocked=true;
      check(bestAutoPair(s).a===1,'lock');
      s.board[0].mergeLocked=false;
      const dps=u=>attackPower(u)/unitInterval(dish(u.id),s,u);
      const gain=q=>dps(q.p)-dps(s.board[q.a])-dps(s.board[q.b]);
      check(gain(bestAutoPair(s))===Math.max(...pairOptions(s).map(gain)),'power');
      s.board[2]=null;s.board[0].mergeLocked=true;
      stdTurn.start();s.board[0].mergeLocked=false;
      updateAutoMerge(s,1);check(!s.merges,'combat');
      s.wave=1;s.time=35.95;s.nextSpawn=44;playing=true;
      step(s,.1,false);
      check(stdTurn.phase==='prep'&&s.merges===1&&s.board[1].id==='cheeseBurger','prep '+s.merges);
      check(document.querySelectorAll('.fusionFly').length===2&&document.querySelector('.fusionPop').textContent.includes(foodMonsterName(s.board[1].id,s.board[1].grade)),'flight');
    }""")
    page.wait_for_timeout(650)
    assert not page.locator('.fusionFly').count()
    assert not errors, errors
    print('PASS recipes, hints, power, locks, deferred combat, animated preparation')
    browser.close()
