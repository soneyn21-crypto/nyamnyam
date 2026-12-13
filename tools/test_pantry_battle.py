"""Opt-in deck smoke test. Uses a clean profile, real UI and deterministic battle fixtures."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8871/play/'
out=Path(sys.argv[2]) if len(sys.argv)>2 else None
if out: out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(viewport={'width':844,'height':390},has_touch=True)
    p.set_default_timeout(12000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    def boot():
        p.wait_for_selector('#boot',state='detached',timeout=40000)
        p.tap('#guest')
    p.goto(url,timeout=45000)
    boot()
    # codex/all-recipes(a3927b9): 지역 재료가 기본 판에도 들어와 재료 목록이 처음부터 74종이다.
    assert p.evaluate('M.length===74&&!RECIPE_LAB')
    p.tap('#homeSettings')
    p.locator('#settingsSheet .settingsHelp summary').tap()
    p.tap('#pantryLaunch')
    p.wait_for_url('**/?ingredientDeck=1')
    boot()
    p.tap('#deploy')
    p.tap('#aiStart')
    # Preview counts are relative to the current draft, not the last saved deck.
    original=p.evaluate('currentPantryDeck()')
    for slot,added,lost in [(0,4,6),(1,3,2),(2,4,5),(3,4,4),(4,4,3),(5,4,4)]:
        p.tap(f'[data-slot="{slot}"]')
        fish=p.locator('[data-swap="9"]')
        assert f'+{added} −{lost}' in fish.text_content(),fish.text_content()
    p.tap('[data-slot="0"]')
    fish.tap()
    p.select_option('#pantryGoal','grilledFish')
    p.tap('[data-slot="0"]')
    loss=p.locator('[data-swap="19"]')
    assert '+6 −4' in loss.text_content(),loss.text_content()
    assert '목표 해제' in loss.text_content() and '보스 특화 제외' in loss.text_content()
    assert '조리 종류 확대' not in p.inner_text('#pantryStats')
    for w,h in [(568,320),(844,390),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        loss.scroll_into_view_if_needed()
        assert loss.evaluate('b=>b.scrollHeight<=b.clientHeight+1&&b.scrollWidth<=b.clientWidth+1')
        if out:p.screenshot(path=out/f'swap-{w}.png')
    loss.tap()
    assert not p.input_value('#pantryGoal')
    assert p.evaluate('currentPantryDeck()')==original
    p.tap('#pantryRecent')
    print('PASS swap preview, six slots, boss and goal warnings, active deck unchanged')
    for w,h in [(390,844),(640,320),(844,390)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.tap('[data-slot="0"]')
        p.locator('[data-swap]').first.tap()
        p.select_option('#pantryStrategy','dessert')
        p.tap('#pantrySave')
        p.select_option('#pantryStrategy','seafood')
        p.tap('#pantryLoad')
        assert p.eval_on_selector('#pantryDeck','d=>d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1')
        assert p.eval_on_selector_all('[data-slot],[data-swap]',
            'bs=>bs.every(b=>b.scrollHeight<=b.clientHeight+1&&b.scrollWidth<=b.clientWidth+1)'),(w,h)
        if out: p.screenshot(path=out/f'deck-{w}.png')
    p.tap('#pantryApply')
    p.reload()
    boot()
    p.tap('#deploy')
    p.tap('#soloStart')
    print(p.evaluate("""()=>{
      const check=(v,msg)=>{if(!v)throw Error(msg)};
      const s=player,d=s.ingredientDeck;
      check(d.strategy==='dessert'&&d.selected.includes(30)&&new Set(d.ids).size===16,'restore');
      check(new Set(M.map((_,i)=>ingredientMask([i]))).size===74,'mask');
      check(roll(s),'roll');
      const fixed=s.hand[0];s.hold=[0];s.coins=100;
      check(reroll(s)&&fixed===s.hand[0],'hold');
      s.exchangeCoupon=3;
      check(!exchange(s,0,30,3)&&!exchange(s,1,32,3)&&s.exchangeCoupon===3,'invalid');
      const rare=d.rare.find(i=>i!==s.hand[1]);
      check(!exchange(s,1,rare,0)&&exchange(s,1,rare,3)&&!s.exchangeCoupon,'coupon');
      for(let j=0;j<500;j++)check(drawBasket(s).every(i=>d.ids.includes(i)),'leak');
      s.hand=[30,7,64,55,31];render();
      return {deck:d.ids,available:options(s).map(r=>r.id)};
    }"""))
    if out: p.screenshot(path=out/'hand.png')
    print(p.evaluate("""()=>{
      const ids=[];
      for(const r of PANTRY_DATA.recipes){
        const s=state(27);s.stageNo=1;s.levelNo=1;
        s.hand=r.need.concat([0,1,4,6,7]).slice(0,5);
        const result=cook(s,r.id);
        if(!result||dish(result.u.id).skill!==r.skill)throw Error(r.id+' cook');
        spawn(s,'normal');const e=s.enemies[0];e.d=.12;const hp=e.hp;
        for(let i=0;i<120;i++)step(s,1/30,true);
        if(!(e.hp<hp))throw Error(r.id+' damage');
        ids.push(r.id);
      }
      return {cookedAndAttacked:ids.length};
    }"""))
    p.goto(url,timeout=45000)
    boot()
    # codex/all-recipes(a3927b9): 지역 재료가 기본 판에도 들어와 재료 목록이 처음부터 74종이다.
    assert p.evaluate('M.length===74&&!RECIPE_LAB')
    assert not errors,errors
    browser.close()
    print('PASS pantry launch, mobile presets, reload, solo deck, reroll, exchange, combat, normal mode')
