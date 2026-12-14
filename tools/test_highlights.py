"""Check direct damage attribution, lost enemies, best hand and one-tap replay."""
from pathlib import Path
import sys
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    p.set_default_timeout(5000)
    p.evaluate("beginGame('solo');if(modal)close()")
    for w,h in [(568,320),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        report=p.evaluate("""()=>{
          reset();playing=false;const s=player;
          s.hand=[0,0,0,0,0];cook(s,options(s)[0].id);
          s.hand=[1,1,2,3,4];cook(s,options(s)[0].id);
          const g=guardians[0];
          s.board.fill(null);
          for(const i of [0,1])s.board[i]=makeUnit(dish(g.sources[0]),2,0);
          merge(s,0,1,preview(s,0,1));
          spawn(s,'normal');s.enemies[0].d=.001;s.enemies[0].hp=7;
          step(s,.1,false);
          if(s.directLeader?.damage!==7)throw Error('overkill');
          s.board.fill(null);s.enemies=[];
          spawn(s,'armor');spawn(s,'fast');spawn(s,'fast');
          s.status='lost';s.time=210;finish();
          return document.querySelector('.matchHighlights').innerText
        }""")
        print(w,report)
        assert all(word in report for word in ['파이브','몽젤','직접 피해 1위','7,000','방어형 1','속도형 2'])
        line=p.locator('.matchHighlights')
        line.scroll_into_view_if_needed()
        assert line.evaluate('n=>n.scrollWidth<=n.clientWidth+1')
        if len(sys.argv)>2:
            p.screenshot(path=Path(sys.argv[2])/f'recap-{w}.png')
        p.locator('#dialog .options button').filter(has_text='다시 하기').tap()
        assert p.evaluate("player.status==='live'&&!modal&&!matchHighlights(player)")
    for lab in [0,1]:
        p.goto(sys.argv[1].split('?')[0]+'?ingredientDeck='+str(lab),timeout=45000)
        p.wait_for_selector('#boot',state='detached',timeout=45000)
        p.evaluate("beginGame('solo');if(modal)close()")
        counts=p.evaluate("""lab=>{
          const s=player;playing=false;
          let found=0,missing=0;
          for(let world=1;world<=(lab?10:1);world++){
            for(const strategy of (lab?['korean','chinese','japanese','western','dessert','seafood','veggie','joker']:['base'])){
              const deck=lab?PantryEngine.build({world,strategy}):null;
              for(const role of ['보스','방깎','광역','화력']){
                const test={...s,ingredientDeck:deck};
                const r=retryRecipe(test,role);
                const candidates=[...RECIPE_POOL,...PANTRY].filter(x=>x.role===role&&x.need.every(i=>singleDrawProbability(i,1,test)>0));
                if(!r){if(candidates.length)throw Error('skipped '+role);missing++;continue}
                if(r.role!==role||!candidates.includes(r))throw Error('role or pool');
                if(deck&&candidates.some(x=>pantryOpeningOdds(deck,x).natural>pantryOpeningOdds(deck,r).natural+1e-12))throw Error('odds');
                test.hand=recipeDeficit(r,[]);
                while(test.hand.length<5)test.hand.push(test.hand[0]);
                if(!options(test).some(x=>x.id===r.id))throw Error('not cookable '+r.id);
                found++;
              }
            }
          }
          return [found,missing];
        }""",lab)
        assert sum(counts)==(320 if lab else 4)
        for w,h in [(568,320),(844,390)]:
            p.set_viewport_size(dict(width=w,height=h))
            tip=p.evaluate("""()=>{
              reset();playing=false;const s=player;
              s.cooks=1;s.wave=5;s.time=210;s.bossSpawn=true;
              spawn(s,'boss');spawn(s,'armor');s.status='lost';
              const text=retryCookTip(s,'보스')||retryCookTip(s,'화력');
              finish();return text;
            }""")
            advice=p.locator('.resultSheet section').filter(has_text='다음 도전 추천')
            advice.scroll_into_view_if_needed()
            assert (tip or '단일 대상') in advice.inner_text()
            assert advice.evaluate('n=>n.scrollWidth<=n.clientWidth+1')
            if len(sys.argv)>2:p.screenshot(path=Path(sys.argv[2])/f'retry-{lab}-{w}.png')
            p.locator('#dialog .options button').filter(has_text='다시 하기').tap()
            assert p.evaluate("player.status==='live'&&!modal&&!battleAdvice(player)")
            name=p.evaluate("""()=>{
              reset();playing=false;const s=player;
              s.cooks=1;s.wave=5;s.time=210;s.bossSpawn=true;s.bossKills=1;
              for(const hp of [800.25,400.5,0]){
                spawn(s,'armor');s.enemies.at(-1).hp=hp;
              }
              spawn(s,'fast');
              s.status='lost';
              if(!battleAdvice(s).includes('체력 합계 120만'))throw Error('missing total');
              s.board[0]=makeUnit(dish('onionRoast'),1,0);
              finish();return foodMonsterName('onionRoast',1);
            }""")
            advice.scroll_into_view_if_needed()
            text=advice.inner_text()
            assert all(k in text for k in ('방어형 2마리','체력 합계 120만',name,'방어 무시 유지 여부')),text
            assert advice.evaluate('n=>n.scrollWidth<=n.clientWidth+1')
            if len(sys.argv)>2:p.screenshot(path=Path(sys.argv[2])/f'armor-retry-{lab}-{w}.png')
            p.locator('#dialog .options button').filter(has_text='다시 하기').tap()
            assert p.evaluate("player.status==='live'&&!modal&&!battleAdvice(player)")
            print('PASS armor retry',lab,w,name)
        print('PASS retry recipes',lab,counts,tip)
    assert not errors,errors
    browser.close()
