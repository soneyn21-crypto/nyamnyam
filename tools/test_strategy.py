"""Execute exchange and merge actions on an isolated Playwright page."""
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent))
from automerge_js import INSTALL


def verify(page):
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      beginGame('solo');if(modal)close();
      const s=player;
      check(!$('autoMergeRule').disabled && !$('autoStrategySettings').disabled,'assist disabled');
      check($('autoMergeRule').value==='off','automation must be opt-in');
      s.coins=10;s.hand=[0,0,0,0,5];s.exchangeCoupon=3;s.joker='wild';
      const snapshot=JSON.stringify(s),normal=bestExchangeRank(s);
      check(normal.method===0&&normal.slot===4&&normal.material===0,'keep premium ticket');
      check(JSON.stringify(s)===snapshot,'guide consumed');
      s.hold=[4];check(bestExchangeRank(s)?.slot!==4,'held');
      s.hold=[];s.coins=0;
      check(bestExchangeRank(s).method===3,'free ticket when coins missing');
      s.hand=[16,16,16,16,2];s.exchangeCoupon=2;
      check(bestExchangeRank(s).method===-1,'wild beats high coupon');
      s.exchangeCoupon=3;
      check(bestExchangeRank(s).method===3,'premium eligible');
      s.hand=[17,17,17,17,1];
      check(bestExchangeRank(s).material===17,'second premium ingredient');
      s.exchanged=true;
      check(bestExchangeRank(s).method===-1,'wild after exchange');
      s.exchanged=false;showHints=true;render();
    }""")
    page.evaluate(INSTALL)
    page.locator('.exchangeGuideLine').click()
    assert page.evaluate("modal&&player.exchangeCoupon===3&&!player.exchanged&&player.joker==='wild'")
    page.locator('.exchangeGuideChoice').first.click()
    assert page.evaluate("!player.exchangeCoupon&&player.exchanged&&player.coins===0&&player.hand[4]===17")
    page.evaluate("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      reset();const s=player;
      const policy={merge:'safe'};
      for(let i=0;i<8;i++)s.board[i]=makeUnit(i%2?R[0]:base(1),1,0);
      check(!autoActionPlan(s,{merge:'off'}),'off');
      const q=autoActionPlan(s,policy);
      check(q&&q.kind==='merge'&&q.gain>=0,'safe merge');
      check(!autoActionPlan(s,{merge:'space'}),'space threshold');
      const alt=autoActionPlan(s,policy,R[0].id);
      check(!alt||[alt.a,alt.b].every(i=>s.board[i].id!==R[0].id),'pinned recipe');
      s.mergeSpice=true;check(!autoActionPlan(s,policy),'spice');s.mergeSpice=false;
      s.hand=[1,1,1,1,2];check(!autoActionPlan(s,policy),'hand');s.hand=null;
      mode='ai';check(!autoActionPlan(s,policy),'AI');mode='solo';
      $('autoMergeRule').value='safe';$('autoMergeRule').dispatchEvent(new Event('change'));
      playing=true;autoInput.last=performance.now();runAutoAction(s);
      check(!s.merges,'recent manual input');
      autoInput.last=-Infinity;runAutoAction(s);
      check(s.merges===1&&!modal,'one automatic merge');
      runAutoAction(s);check(s.merges===1,'throttled');
      // card-fit: no merge preview window; locked units are what protect a pair.
      s.board.forEach(u=>u&&(u.mergeLocked=true));
      check(!autoActionPlan(s,policy)&&!autoTick(4),'locked units protected');
      s.board.forEach(u=>u&&(u.mergeLocked=false));
    }""")
    page.click('#matchMenu')
    page.click('.goalPicker')
    page.locator('.guardianPick').filter(has_text='몽젤').click()
    page.evaluate("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      reset(); const s=player;
      check(battleGoal(s)?.id==='gJelly','selected goal');
      const unit=id=>makeUnit(dish(id),2,0);
      s.board[0]=unit('omelet');
      s.hand=[0,1,5,7,14];render();
      check($('recipes').querySelector('[data-dish]').dataset.goal==='gJelly','goal recipe first');
      check($('cook').innerText.includes('목표')&&activeRecipe==='omelet','visible goal');
      s.hand=null;
      for(let i=1;i<8;i++)s.board[i]=unit(i===1?'omelet':'eggRice');
      check(preview(s,0,1)?.id==='gJelly','goal pair summons');
      check(!goalSummon(guardianGoal,{id:'gJelly',grade:4}),'no false summon on upgrade');
      check(goalMerges(s,pairOptions(s))[0].p.id==='gJelly','guardian priority');
      const q=autoActionPlan(s,{merge:'safe'});
      check(!q||[q.a,q.b].every(i=>i>1),'preserve goal pair');
      // Automatic merge: the goal pair becomes the guardian; goal material is never fed to an unrelated dish.
      const snap=s.board.map(u=>u&&u.id);
      autoTick(4);document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(modal)close();
      check(s.merges===1&&s.board.some(u=>u?.id==='gJelly')&&!s.board[0]&&s.board.slice(2,8).every((u,k)=>u?.id===snap[k+2]),'goal pair merged first '+JSON.stringify(s.board.slice(0,8).map(u=>u&&u.id)));
      reset();
      for(let i=0;i<8;i++)s.board[i]=unit(i===0?'omelet':'eggRice');
      selected=-1;
      for(const g of guardians){
        guardianGoal=g;
        for(const id of g.sources){
          s.board[0]=unit(id);s.board[1]=unit(id);
          const result=preview(s,0,1);
          check(goalSummon(g,result),'G2 summon '+id);
          check(goalIngredient(g,{id,grade:2})&&!goalIngredient(g,{id,grade:3}),'grade gate '+id);
        }
      }
      mode='ai';check(!battleGoal(s),'no AI goal');
    }""")
    page.evaluate("""()=>{
      mode='solo';guardianGoal=guardians.find(g=>g.id==='gJelly');
      skipMerge=false;reset();player.hand=[0,1,5,7,14];
      player.board[0]=makeUnit(dish('omelet'),2,0);render();
    }""")
    page.click('#cook')
    page.wait_for_function("player.cooks===1")
    # card-fit: the cooked omelet and the board omelet merge automatically into the goal guardian.
    page.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(modal)close()")
    assert page.evaluate('autoTick(4)')==1
    assert page.evaluate("player.merges===1 && player.board.some(u=>u?.id==='gJelly')")
    page.reload()
    page.wait_for_selector('#boot',state='detached')
    assert page.input_value('#guardianGoal')=='gJelly'
    page.evaluate("$('homeSettings').click()")
    page.select_option('#guardianGoal','')
    assert page.evaluate("!guardianGoal&&!localStorage.getItem('nyamnyam.play.guardianGoal.v1')")
    assert page.evaluate("$('autoMergeRule').value==='safe'")


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(viewport=dict(width=915,height=412),reduced_motion='reduce')
        page.set_default_timeout(4000)
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(sys.argv[1])
        verify(page)
        assert not errors,errors
        print('PASS strategic exchange, opt-in merge, protected units')
        browser.close()
