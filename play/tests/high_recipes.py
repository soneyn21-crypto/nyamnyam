"""Chromium regression for the live solo catalog. Pass /play/ URL, then optional screenshot directory."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
import sys

def run(browser):
    p = browser.new_page(viewport={'width':915,'height':412}, has_touch=True,reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    def snap(name):
        p.wait_for_timeout(350)
        if len(sys.argv)>2:
            p.screenshot(path=Path(sys.argv[2])/(name+'.jpg'),quality=90)
    p.add_init_script("""window.stdTurnInTest=true;
    for(const [k,v] of Object.entries({'tutorial.v1':'done','story.v2':'["opening:1"]','beta.limits':'on'}))
     localStorage.setItem('nyamnyam.play.'+k,v);""")
    p.goto(sys.argv[1])
    def boot():
        p.wait_for_selector('#boot',state='detached')
        p.wait_for_function("typeof stdDaily!=='undefined'")
        p.evaluate('enterLobby()')
    boot()
    ev=p.evaluate
    ev("""async()=>{
     const c=collectionLab;c.state.cards.riceBowl=4;c.state.levels.riceBowl=2;c.state.pity=6;
     c.setTrialGrowth(false);await c.whenSaved();
     localStorage.setItem('nyamnyam.play.daily.v1',JSON.stringify({v:1,att:{n:6,last:''},day:'',prog:{},got:[],allGot:false}));
    }""")
    p.reload()
    boot()
    ev('stdDaily.openAttendance()')
    go=p.locator('.attClaim')
    go.wait_for(timeout=4000)
    snap('day7')
    go.tap()
    page_choice=p.locator('.rewardChoice')
    assert page_choice.count()==3
    page_choice.first.tap()
    go.tap()
    p.tap(".batchConfirm .batchOK")
    p.wait_for_function('collectionLab.state.attendance?.n===7')
    ev('collectionLab.whenSaved()')
    p.reload()
    boot()
    ev('stdDaily.openAttendance()')
    assert go.is_disabled()
    ev("""()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());
     const c=collectionLab,st=c.state,leg=c.list.filter(r=>nyamUnits.grade(r)===8);
     if(leg.length!==7||leg.reduce((n,r)=>n+(st.cards[r.id]||0),0)!==1||st.tokens!==220||
      st.mileage!==40||st.pity!==6||st.cards.riceBowl!==4||st.levels.riceBowl!==2)throw Error(JSON.stringify(st));
     const offered=new Set();
     for(const key of ['me','mom','dad','visit']){
      const odds=c.odds(key);
      if(odds.reduce((n,r)=>n+r.ppm,0)!==1000000)throw Error(key);
      for(const x of odds.filter(x=>x.ppm)){
       if(offered.has(x.id))throw Error('overlap '+x.id);
       offered.add(x.id);
      }
     }
     if(HIGH_RECIPES.some(r=>!offered.has(r.id)))throw Error('missing pack');
     $('collectionOpen').click();
    }""")
    p.locator('.labNav button').nth(2).tap(timeout=4000)
    p.get_by_role('button',name='상위 요리몬',exact=True).tap(timeout=4000)
    # The album lazy-loads rows. Only unreleased art uses a silhouette.
    assert p.locator('.cardTiles article').count()==16
    p.locator('.cardTiles article').last.scroll_into_view_if_needed()
    p.wait_for_function("document.querySelectorAll('.cardTiles .recipeCard').length===16")
    hidden=ev("HIGH_RECIPES.filter(r=>highKitchen.portrait(r.id)).length")
    assert p.locator('.cardTiles .highSecret').count()==hidden
    snap('album')
    assert ev("[...document.querySelectorAll('.cardTiles .highRoute i')].every(n=>n.scrollWidth<=n.clientWidth+1)")
    ev("()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());openRecipeBook()}")
    p.locator('[data-category="상위"]').tap(timeout=4000)
    assert p.locator('#recipeResults > div').count()==16
    assert p.locator('#recipeResults .highSecret').count()==hidden
    snap('book')
    print(ev("""()=>{
     close();beginGame('solo');if(modal)close();playing=false;
     const s=player;s.stageNo=10;s.levelNo=30;
     const old=[...RECIPE_POOL.filter(r=>!r.highGrade),...PANTRY,...guardians,dish('hiddenTteok')];
     // Test the original unscaled signature budget. The paired range test
     // evaluates live per-weapon values with path coverage and team effects.
     const dps=(r,g)=>{const u={...makeUnit(r,g,0),collectionBoost:1};
      return attackPower(u)/rangeBudget(u,0)/baseUnitInterval(r)};
     const ratios=[],skills=new Set(old.map(r=>r.skill));
     if([5,6,7,8].map(g=>HIGH_RECIPES.filter(r=>r.highGrade===g).length).join()!=='6,5,3,2')throw Error('grades');
     for(const r of HIGH_RECIPES){
      s.hand=r.hand.slice().reverse();
      if(skills.has(r.skill)||!r.need.every(i=>marketOdds(s,2).weights[i]>0)||!options(s).includes(r)||
       cookingChoices(s,options(s))[0]?.r!==r||rankKey(s.hand)!==r.key||!summonedArt(r,r.highGrade)||summonedArt(r,r.highGrade).includes('highSecret')!==!!highKitchen.portrait(r.id))throw Error(r.id);
      skills.add(r.skill);
      const hand=s.hand.slice();s.hand[0]=(hand[0]+1)%18;
      if(options(s).includes(r)||recipeMissingCount(r,s.hand)!==1)throw Error('counterfeit '+r.id);
      s.hand=hand;
      const u=cook(s,r.id).u;
      if(u.grade!==r.highGrade)throw Error('grade '+r.id);
      const e={uid:1,hp:1e7,max:1e7,type:'normal',d:.5};s.enemies=[e];
      for(let k=0;k<r.period;k++)extraSkill(s,0,u,e,1000,true,1000);
      const boost=(e.max-e.hp)/1000/r.period;
      const mean=old.reduce((n,x)=>n+dps(x,u.grade),0)/old.length;
      const ratio=dps(r,u.grade)*(1+boost)/mean;
      if(Math.abs(boost-.056)>.001||Math.abs(ratio-1)>.1)throw Error([r.id,ratio,boost]);
      const pool=Array.from({length:12},(_,j)=>({...e,uid:j+2,hp:j%2?1e6:1e7,d:j/12,type:['boss','fast','armor'][j%3]}));
      s.enemies=[e,...pool];
      const health=()=>s.enemies.reduce((n,t)=>n+t.hp,0),before=health();
      for(let k=0;k<r.period;k++)extraSkill(s,0,u,e,10000,true,10000);
      if(Math.abs(before-health()-560*r.period)>5)throw Error('uncapped '+r.id);
      ratios.push(ratio);
     }
     return {legacy:old.length,cooked:ratios.length,min:Math.min(...ratios),max:Math.max(...ratios)};
    }"""))
    p.emulate_media(reduced_motion='no-preference')
    ev("""()=>{
      summonCine.cancel();stdSummonTest('gJelly',4);
      const scene=document.querySelector('.summonScene.jade');
      if(scene.querySelector('small').textContent!=='★4')throw Error('title');
      for(const a of scene.getAnimations({subtree:true})){
       a.pause();a.currentTime=a.effect.getTiming().duration*.68;
      }
    }""")
    snap('cutin')
    assert not errors,errors
    p.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    run(browser)
    browser.close()
