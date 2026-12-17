"""Check the actual adventure damage hook without changing player saves."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(viewport=dict(width=568,height=320))
    p.add_init_script("""window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done');
      localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))""")
    p.goto(sys.argv[1],timeout=90000)
    p.wait_for_selector('#boot',state='detached')
    p.click('#guest')
    p.wait_for_timeout(750)
    p.evaluate("""()=>{
      const S=nyamSys, info=S.stageInfo(2,5,0);
      const unit=S.units.find(u=>S.COUNTER[info.gimmicks[0]].includes(u.skill)||S.COUNTER[info.gimmicks[0]].includes(u.range));
      S.state.cards[unit.id]={N:1};S.state.form.slots.fill(null);S.state.form.slots[0]=unit.id;
      nyamSysUI.open('camp');nyamSysUI.stageSheet(info);
    }""")
    for w,h in [(568,320),(915,412),(1280,720)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(350)
        assert p.evaluate("""()=>{const tip=document.querySelector('.sysMatchPlan span');
         return tip.textContent.includes('+4%') && tip.scrollWidth<=tip.clientWidth+1 && tip.scrollHeight<=tip.clientHeight+1}"""),w
    ratios=p.evaluate("""()=>{
      nyamSysUI.close();nyamSysBattle.start(nyamSys.stageInfo(2,5,0));playing=false;
      const m=nyamSysBattle.mods,original=m.counter,u=makeUnit(dish('gDragon'),7,0);
      const r=dish(u.id);
      return ['normal','boss'].map(type=>{
        const target={type,max:1e8,hp:1e8};
        m.counter=0;const base=unitStrikeDamage(player,u,r,target,1000);
        m.counter=original;return unitStrikeDamage(player,u,r,target,1000)/base;
      });
    }""")
    print('normal/boss',ratios)
    assert abs(ratios[0]-1)<1e-6 and abs(ratios[1]-1.04)<1e-6
    browser.close()
