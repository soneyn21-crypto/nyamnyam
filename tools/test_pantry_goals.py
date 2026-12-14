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
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')")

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
    # Compare exact odds with all ordered outcomes for one, two and repeated needs.
    print(p.evaluate("""()=>{
      const deck=player.ingredientDeck,[a,b]=deck.ids;
      for(const missing of [[a],[a,b],[b,b]])for(let n=1;n<=5;n++){
        let exact=0;
        function visit(depth,need,weight){
          if(!need.length){exact+=weight;return}
          if(!depth)return;
          for(const id of deck.ids){
            const next=need.slice(),k=next.indexOf(id);
            if(k>=0)next.splice(k,1);
            visit(depth-1,next,weight*deck.probabilities[id]);
          }
        }
        visit(n,missing,1);
        if(Math.abs(exact-pantrySpinOdds(deck,missing,n))>1e-9)throw Error('odds '+missing+' '+n);
      }
      return 'PASS exact odds 15';
    }"""))
    p.evaluate("""()=>{
      const s=player,r=dish(pinned);
      if(!roll(s))throw Error('roll');
      s.coins=20;s.exchangeCoupon=3;s.joker='wild';
      s.hand=r.need.slice();s.hand[4]=s.hand[0];s.hold=[0];render();
    }""")
    assert p.evaluate('pantryAdvice(player,dish(pinned)).methods')==[3,-1]
    before=p.evaluate('[player.coins,player.exchangeCoupon,player.joker,player.hand]')
    print(p.evaluate("""()=>{
      const s=state(20261212),deck=s.ingredientDeck=player.ingredientDeck;
      const a=deck.common[0],b=deck.rare[0],n=200000;
      const cases=[[a],[b],[a,a],[a,b],[b,b]],hits=cases.map(()=>0);
      for(let i=0;i<n;i++){
        let ca=0,cb=0;
        for(let j=0;j<5;j++){
          const m=drawMat(s);
          if(m===a)ca++;
          if(m===b)cb++;
        }
        if(ca)hits[0]++;
        if(cb)hits[1]++;
        if(ca>=2)hits[2]++;
        if(ca&&cb)hits[3]++;
        if(cb>=2)hits[4]++;
      }
      return cases.map((need,i)=>{
        const p=pantrySpinOdds(deck,need,5);
        if(Math.abs(hits[i]-p*n)>5*Math.sqrt(n*p*(1-p)))throw Error('draw mismatch '+need);
        return {need,p,hits:hits[i],n};
      });
    }"""))
    p.set_viewport_size(dict(width=568,height=320))
    p.evaluate("""()=>{
        const s=player;
        s.coins=4;s.exchangeCoupon=0;s.joker=null;
        render();
    }""")
    assert '500 골드 부족' in p.inner_text('.pantryBlocker')
    if out:p.screenshot(path=out/'short.png')
    p.evaluate("""()=>{
        const s=player;
        s.hand=dish(pinned).need.slice();s.hand[0]=s.hand[1];
        s.coins=1;s.hold=[];render();
    }""")
    assert '목표 교환 · 300 골드 중 200 골드 부족' in p.inner_text('.pantryBlocker')
    p.evaluate("""()=>{
        const s=player;
        s.hand=dish(pinned).need.slice();s.hand[4]=s.hand[0];
        s.coins=20;s.hold=[0,4];s.exchangeCoupon=3;s.joker='wild';render();
    }""")
    assert '고정 해제 시 목표 교환 가능' in p.inner_text('.pantryBlocker')
    if out:p.screenshot(path=out/'held.png')
    assert p.evaluate('[player.coins,player.exchangeCoupon,player.joker,player.hand]')==before
    assert p.evaluate('player.hold')==[0,4]
    p.evaluate('player.hold=[0];render()')
    print('PASS goal blockers')
    p.locator('.pantryAdvice').wait_for()
    if out:p.screenshot(path=out/'advice.png')
    p.tap('.pantryAdvice')
    if out:p.screenshot(path=out/'advice-detail.png')
    assert p.locator('.pantryForecast').is_visible()
    print(p.evaluate("""()=>{
      const deck=player.ingredientDeck;
      const [a,,c,d,e]=deck.common,b=deck.rare[0];
      const seed=state(143);
      const rows=[];
      for(const [goal,economy,coins,coupon,chef,limit] of [
        [[a],'kill',33,false,'',3],[[a,b],'fixed',40,false,'',2],
        [[a,b],'kill',14,true,'demeter',3],[[a,a],'kill',16,false,'',2],
        [[a],'kill',9,false,'',1],[[a],'fixed',40,true,'',2]
      ]){
        const s={...seed,ingredientDeck:deck,chef:{id:chef},economy,extraReroll:0};
        const start=goal.length===1?[c,d,e,c,d]:[c,d,e,d,e];
        const fixed=goal.length===1?[0,1,2,3]:[0,1,2];
        const original={coins,rerollCoupon:coupon,rerollCount:0,hand:start,hold:fixed};
        Object.assign(s,original);
        const before=JSON.stringify(s);
        const model=pantryForecast(s,{missing:goal,hold:fixed});
        if(before!==JSON.stringify(s)||model.limit!==limit)throw Error(JSON.stringify({goal,model,coins}));
        let won=0,spent=0,count=0;
        const trials=20000;
        for(let i=0;i<trials;i++){
          Object.assign(s,original);
          for(let t=0;t<3;t++){
            if(!reroll(s))break;
            count++;
            const left=goal.slice();
            s.hold=fixed.slice();
            for(let j=fixed.length;j<5;j++){
              const k=left.indexOf(s.hand[j]);
              if(k>=0){s.hold.push(j);left.splice(k,1)}
            }
            if(!left.length){won++;break}
          }
          spent+=coins-s.coins;
        }
        const p=model.chance;
        if(Math.abs(won-p*trials)>5*Math.sqrt(trials*p*(1-p))||
           Math.abs(spent/trials-model.meanCost)>.2||Math.abs(count/trials-model.meanSpins)>.02)
           throw Error(JSON.stringify({won,spent,count,model}));
        rows.push({goal,economy,coins,coupon,chef,model,won,trials,avg:spent/trials});
      }
      return rows;
    }"""))
    print('PASS forecast 120000')
    p.tap('.pantryHold')
    assert p.evaluate('player.hold')==[0,1,2,3]
    p.tap('.pantryAdvice')
    p.locator('.pantryTrade').first.tap()
    assert p.evaluate('[player.coins,player.exchangeCoupon,player.joker,player.hand]')==before
    p.tap('.exchangeGuideChoice')
    assert p.evaluate("!player.exchangeCoupon&&player.coins===20&&player.joker==='wild'&&!recipeDeficit(dish(pinned),player.hand).length")
    p.evaluate("""()=>{
      const s=player,r=dish(pinned);
      s.hold=[];s.exchanged=false;s.exchangeCoupon=3;
      const i=r.need.findIndex(m=>VALUE[m]<=2);
      s.hand[i]=r.need[(i+1)%5];
      const plan=pantryAdvice(s,r);
      if(plan.methods.join()!=='0,3,-1')throw Error('payment order');
      s.hand[(i+1)%5]=r.need[(i+2)%5];
      s.hand[i]=s.hand[(i+1)%5];
      const two=pantryAdvice(s,r);
      if(!two.odds||two.methods.length)throw Error('two');
      s.hold=[0,1,2,3];
      if(pantryAdvice(s,r))throw Error('blocked');
      s.hold=[];s.exchangeCoupon=0;s.joker=null;
    }""")
    print('PASS goal advice, hold and explicit payment')
    p.set_viewport_size(dict(width=844,height=390))
    assert p.evaluate("""()=>{
        const s=player,r=dish(pinned);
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
