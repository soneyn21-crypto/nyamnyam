"""Compare first-hand trades without committing inventory on preview."""
import sys
from shutil import which
from pathlib import Path
from playwright.sync_api import sync_playwright


def check(p, lab, w, h, out):
    p.set_viewport_size(dict(width=w,height=h))
    for action in ['cancel','manual','held','rank','food']:
        info=p.evaluate("""lab=>{
          if(modal)close();reset();playing=true;paused=false;guardianGoal=null;pinned=null;showHints=true;
          const s=player;
          Object.assign(s,{hand:lab?[12,1,36,22,29]:[6,13,14,9,16],hold:[],totalRolls:1,
             draws:1,coins:11,chef:null,exchangeCoupon:0,joker:null,cooks:0});
          render();
          const plan=bestExchangeRank(s),alt=openingFoodTrade(s,plan);
          if(!alt){
            if(!plan||plan.recipeId.startsWith('raw'))throw Error('missing stronger opening dish');
            return {direct:true,rank:plan.hand,raw:s.hand,recipe:plan.recipeId,slot:plan.slot};
          }
          if(openingFoodTrade({...s,totalRolls:2},plan)||openingFoodTrade({...s,coins:0},plan))
             throw Error('eligibility');
          return {rank:plan.hand,food:s.hand.map((v,i)=>i===alt.slot?alt.material:v),
            raw:s.hand,recipe:alt.recipe,slot:alt.slot};
        }""",lab)
        p.locator('.exchangeGuideLine').tap()
        assert p.evaluate('player.coins===11&&!player.exchanged')
        if info.get('direct'):
            # A winning cooked dish now goes directly to the same red recommendation.
            choice=p.locator('.exchangeGuideChoice')
            assert choice.count()==1
            if action=='cancel':
                p.locator('.exchangeNav button').filter(has_text='취소').tap()
            elif action=='manual':
                p.locator('.exchangeNav button').filter(has_text='다른 칸').tap()
                assert p.evaluate('modal') and not choice.count()
            else:
                if action=='held':
                    p.evaluate('i=>player.hold.push(i)',info['slot'])
                choice.tap()
            paid=action in ('rank','food')
            assert p.evaluate('[player.hand,player.coins,!!player.exchanged,player.cooks]')==[
                info['rank' if paid else 'raw'],8 if paid else 11,paid,0]
            if paid:
                assert p.evaluate('activeRecipe')==info['recipe']
            continue
        food=p.locator('.foodTrade')
        assert info['recipe'] in food.inner_text() and '300G' in food.inner_text()
        assert p.evaluate("""()=>[...document.querySelectorAll('.openingTrade')].every(el=>{
          const r=el.getBoundingClientRect();
          return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth+1&&
            el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1
        })""")
        if out and action=='cancel':
            p.screenshot(path=str(out/f'trade-{lab}-{w}.png'))
        if action=='cancel':
            p.locator('#dialog').get_by_text('취소',exact=True).tap()
        elif action=='manual':
            p.locator('#dialog').get_by_text('직접 고르기',exact=True).tap()
            assert p.evaluate('!!modal') and not food.count()
        else:
            if action=='held':
                p.evaluate('i=>player.hold.push(i)',info['slot'])
            p.locator('.rankTrade' if action=='rank' else '.foodTrade').tap()
        paid=action in ('rank','food')
        assert p.evaluate('[player.hand,player.coins,!!player.exchanged,player.cooks]')==[
            info[action if paid else 'raw'],8 if paid else 11,paid,0]
    print('PASS opening trade',lab,w,info['recipe'],flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        page=b.new_page(has_touch=True,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        for lab in (0,1):
            page.goto(sys.argv[1]+('&' if '?' in sys.argv[1] else '?')+'ingredientDeck='+str(lab),timeout=45000)
            page.wait_for_selector('#boot',state='detached')
            page.evaluate("beginGame('solo');if(modal)close();window.requestAnimationFrame=()=>0")
            page.set_default_timeout(5500)
            for size in [(568,320),(844,390),(1280,720)]:
                check(page,lab,*size,Path(sys.argv[2]) if len(sys.argv)>2 else None)
        assert not errors,errors
        b.close()
