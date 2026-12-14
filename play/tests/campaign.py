"""Run against play/ in a clean Chromium profile. No real player data."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 915, 'height': 412})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script("""window.stdTurnInTest=true;
      localStorage.setItem('nyamnyam.play.tutorial.v1','done');
      localStorage.setItem('nyamnyam.play.helper.v1','off');
      localStorage.setItem('nyamnyam.play.beta.limits','on');
      localStorage.setItem('nyamnyam.play.stars.v1','{"10-1":2}');
      localStorage.setItem('nyam.recipe.solo.progress.v1',JSON.stringify({
        v:2,legacy:0,best:9,worn:1,tracks:[Array(10).fill(30),Array(10).fill(0),Array(10).fill(0)]}));""")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot', state='detached')
    page.evaluate("worldOpen.click()")
    page.wait_for_timeout(400)
    page.evaluate("""()=>{
      function check(ok,msg){if(!ok)throw Error(msg)}
      const buttons=[...worldLevels.children];
      check(buttons.length===30&&new Set(buttons.map(b=>b.offsetTop)).size===3,'10 x 3');
      check(buttons.filter(b=>b.dataset.boss).map(b=>b.firstChild.textContent).join()==='10-10,10-20,10-30','bosses');
      for(const b of [...buttons,...worldModes.children,...worldLevels.querySelectorAll('small,.stageNum')]){
       const r=b.getBoundingClientRect();
       check(r.bottom<=412&&r.left>=0&&r.right<=915&&r.top>=0&&b.scrollWidth<=b.clientWidth+1,b.outerHTML);
      }
      check(buttons[0].querySelectorAll('.on').length===2,'normal stars');
      mode='solo';tutorialActive=false;playing=false;
      check(defeatLimit()===300,'limit');
      for(let w=1;w<=10;w++)for(let l=1;l<=30;l++){
       const s=player=Object.assign(state(5),{stageNo:w,levelNo:l});
       const types=new Set();
       for(let wave=1;wave<=5;wave++)for(let i=0;i<55;i++)types.add(stageEnemy(s,wave,i,'normal'));
       check(!types.has(undefined),'deck '+w+'-'+l);
       for(let r=1;r<=8;r++)specialWave(s,r);
       check((s.enemies.length>0)===(l%5===0)&&s.enemies.every(e=>e.escort),'special '+l);
       for(let wave=2;wave<=5;wave++){
        s.wave=wave;regionalWave(s,wave);
        const count=s.enemies.length;
        regionalWave(s,wave);
        check(s.enemies.length===count&&s.enemies.every(e=>e.escort),'wave replay');
       }
       finalPack(s);
       check((s.enemies.at(-1).type==='boss')===(l%10===0||w===1&&l===1),'boss '+l);
      }
      let hp;
      for(const d of [0,1,2]){
       worldModes.children[d].click();
       check(worldLevels.children[1].disabled===!!d,'gate');
       worldLevels.children[0].click();
       const s=player=state(12);assignStage(s,{},'solo');
       check(s.difficulty===d&&s.stageNo===10&&s.levelNo===1,'selection');
       for(let i=0;i<10;i++)spawnPack(s,'normal',1);
       check(s.enemies.length===[50,55,59][d]&&s.enemies.filter(e=>!e.escort).length===10,'count');
       if(!d)hp=s.enemies[0].hp;
       check(Math.abs(s.enemies[0].hp/hp-[1,1.10,1.18][d])<1e-6,'HP');
       Object.assign(s,{status:'won',time:180,wave:5,kills:2000,chef:makeChef('loki'),cooks:2});
       const gold=stdWallet.gold,tokens=collectionLab.state.tokens,hero=heroGrowthCore();
       for(let i=0;i<2;i++)dispatchEvent(new CustomEvent('stdmatchend',{detail:{status:'won',kills:s.kills}}));
       collectionLab.matchReward(s,'win');collectionLab.matchReward(s,'win');
       check(stdWallet.gold-gold===[220,330,484][d],'gold');
       check(collectionLab.state.tokens-tokens===[12,18,26][d],'tokens');
       check(hero.award(s,'win')===[30,45,66][d]&&!hero.award(s,'win'),'xp');
       check(stdStars.get('10-1')===3,'normal star preserved');
       worldOpen.click();
      }
      worldModes.lastChild.click();
      const t=player=state(9);assignStage(t,{},'solo');
      check(t.floor===10&&bossStage(t),'tower');
      t.floor++;check(!bossStage(t)&&stageStrength(t)>stageStrength({...t,floor:10}),'next floor');
    }""")
    assert not errors, errors
    print('PASS 915x412, 300 formations, waves, selection, stars, HP/count, gold/tokens/XP, tower')
    browser.close()
