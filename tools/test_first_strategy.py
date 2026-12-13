"""Exercise first-run decision cues and final-wave feedback in disposable solo sessions."""
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


def check(page, width, height):
    page.set_viewport_size(dict(width=width, height=height))
    run = page.evaluate

    def cue(label, token):
        info = run("""()=>{
          const e=$('contextGuide'),r=e.getBoundingClientRect();
          return [e.innerText,!e.hidden&&r.width>0&&r.height>0&&e.scrollHeight<=e.clientHeight+1
            &&e.scrollWidth<=e.clientWidth+1&&r.bottom<=innerHeight];
        }""")
        assert token in info[0] and info[1], (width,label,info)
        if len(sys.argv)>2:
            page.screenshot(path=Path(sys.argv[2])/f'{label}-{width}.png')

    run("""()=>{
      if(modal)close();reset();playing=true;guardianGoal=null;
      const s=player;s.chef=null;s.coins=50;s.cooks=2;
      s.board[0]=makeUnit(dish('omelet'),2,0);s.board[1]=makeUnit(dish('omelet'),2,0);
      render();
    }""")
    assert run("quickMergeView.best.gain<=0"),run("quickMergeView.best")
    cue('keep','두 마리 유지')
    assert run("$('suggestPairs').innerText.includes('합성 비교')")
    assert run("$('quickDraw').hasAttribute('data-guide')")
    assert run("!document.querySelector('#suggestPairs [data-guide]')")
    run("playing=true;player.time=25;player.chef=makeChef('midas');render()")
    cue('midas','5초')
    page.tap('#chefCast')
    page.tap('.strategyTargetChoice >> nth=0')
    assert run("!!player.chef.invest&&!$('chefCast').hasAttribute('data-guide')")
    page.tap('#chefCast')
    assert run("!player.chef.invest&&player.chef.strategyUsed")
    price = run("""()=>{
      reset();playing=true;const s=player;s.time=25;s.chef=makeChef('chronos');
      s.coins=80;roll(s);s.hold=[0,1];render();
      return [s.coins,rerollCost(s),$('chefCast').innerText,s.hand.slice(0,2)];
    }""")
    assert str(price[1])+'코인' in price[2],price
    page.tap('#chefCast')
    page.tap('.strategyFutureChoice >> nth=1')
    assert run("[player.coins,player.hand.slice(0,2)]")==[price[0]-price[1],price[3]]
    run("""()=>{
      reset();playing=false;const s=player;s.time=135;s.wave=4;s.chef=null;render();
    }""")
    cue('incoming','등장')
    for world in (1,5,10):
        run("""w=>{
          const s=player;s.stageNo=w;s.bossSpawn=true;s.stagePulses=0;s.stageNoticeUntil=0;s.dashUntil=0;s.enemies=[];spawn(s,'boss');
          s.enemies[0].hp=s.enemies[0].max*.42;
        }""",world)
        for n in range(3):
            run("n=>{player.time=147+n*12;stageTick(player);render()}",n)
            assert run("""()=>{
              const label=$('stageWaveLabel'),range=document.createRange();
              range.selectNodeContents(label);
              return label.title===bossName(player)&&range.getBoundingClientRect().right
                <=$('clockLabel').parentElement.getBoundingClientRect().left+1;
            }"""),(width,world)
            cue(f'warning-{world}-{n}',run("bossCounter(bossPlan(player)[player.stagePulses])"))
            assert run("player.stagePulses") == n
            assert run("""n=>{
              player.time=150+n*12;stageTick(player);render();
              return player.stagePulses===n+1&&!!player.stageNotice&&!$('contextGuide').textContent.includes('예고');
            }""",n)
    run("player.time=186;player.enemies[0].hp=player.enemies[0].max*.42;render()")
    cue('overtime','42%')
    assert run("resultCause({...player,status:'lost'}).includes('42%')")
    run("player.enemies=[];player.bossKills=1;spawn(player,'normal');render()")
    cue('clear','모두 잡으면 승리')
    assert run("showHints=false;render();$('contextGuide').hidden")
    run("showHints=true;render()")
    run("""()=>{
       // Jump across joker milestones without opening unrelated choices between assertions.
       window.restoreBattleClock=battleClockActive;battleClockActive=()=>false;
       reset();playing=true;ended=false;paused=false;showHints=true;
       const s=player;s.stageNo=1;s.levelNo=1;s.time=145;s.wave=5;s.cooks=2;
       s.bossSpawn=true;s.enemies=[];s.nextSpawn=999;
       spawn(s,'boss');spawn(s,'normal');
       s.enemies[0].max=1e7;s.enemies[0].hp=4200000;
       s.enemies[1].hp=s.enemies[1].max=1e6;
       s.board[0]=makeUnit(dish('omelet'),2,0);
       s.chef=makeChef('anubis');s.chef.next=999;render();
    }""")
    cue('boss-action','최후의 심판')
    assert run("$('chefCast').hasAttribute('data-guide')")
    run('player.time=147;render()')
    cue('boss-counter','예고')
    assert run("!$('chefCast').hasAttribute('data-guide')")
    run('player.time=181;player.stagePulses=3;render()')
    cue('boss-overtime','최후의 심판')
    page.tap('#chefCast')
    assert run('player.chef.request && (chefTick(player,false),render(),player.chef.casts===1)')
    assert run("!$('chefCast').hasAttribute('data-guide')&&player.chef.damage>0&&player.enemies[0].hp<4200000")
    for hero,skill in [('ice','서리 파동'),('team','집중 지휘'),('fire','화덕 일격'),('storm','연쇄 번개')]:
        run("id=>{player.chef=makeChef(id);player.chef.next=999;render()}",hero)
        cue('boss-'+hero,skill)
        page.tap('#chefCast')
        assert run('player.chef.request && (chefTick(player,false),render(),player.chef.casts===1)')
        assert run("!$('chefCast').hasAttribute('data-guide')")
        assert run("player.chef.id==='team'?player.chef.boostUntil>player.time:player.chef.damage>0")
    assert run("""()=>{
      player.chef=makeChef('fire');showHints=false;render();
      if(!$('contextGuide').hidden||$('chefCast').hasAttribute('data-guide'))return false;
      showHints=true;player.enemies=player.enemies.filter(e=>e.type!=='boss');render();
      return !$('chefCast').hasAttribute('data-guide');
    }""")
    run("""()=>{
      const s=player;s.claimed=['first','merge3','wave4'];s.bossKills=1;s.chef=null;s.enemies=[];s.hand=null;
      spawn(s,'armor');spawn(s,'normal');render();
    }""")
    cue('cleanup-count','방어형 1마리')
    for route,hand in [('recipePicker',[4,4,0,1,2]),('cook',[4,4,4,4,4])]:
        data=run("""hand=>{
          const s=player;s.hand=hand;s.hold=[];s.board.fill(null);render();
          return [activeRecipe,armorCounterDish(s)?.id,$('contextGuide').innerText];
        }""",hand)
        assert data[1]=='onionRoast' and (data[0]=='onionRoast')==(route=='cook'),data
        if route=='recipePicker':
            run("player.bossKills=0;player.stagePulses=0;player.time=145;spawn(player,'boss');render()")
            cue('armor-early','구운 양파')
            run("player.time=147;render()")
            cue('armor-warning','예고')
            assert run("!$('recipePicker').hasAttribute('data-guide')")
            run("player.stagePulses=3;player.time=181;render()")
            cue('armor-live','보스 체력')
            run("player.bossKills=1;player.enemies.pop();render()")
        cue('cleanup-'+route,'구운 양파')
        assert run("id=>$(id).hasAttribute('data-guide')",route)
        assert run("""()=>{
          const s=player;
          showHints=false;render();
          if(!$('contextGuide').hidden||armorCounterDish(s))return false;
          showHints=true;s.board[0]=makeUnit(dish('onionRoast'),2,0);render();
          if(armorCounterDish(s))return false;
          s.board.fill(makeUnit(dish('omelet'),2,0));render();
          if(armorCounterDish(s))return false;
          s.board.fill(null);render();return !!armorCounterDish(s);
        }""")
        if route=='recipePicker':
            page.tap('#recipePicker')
            button=page.locator('[data-counter="armor"]')
            assert '방어 무시' in button.inner_text()
            page.tap('#dialog .wide')
            assert run('!modal&&player.hand!==null&&!player.board.some(Boolean)')
        page.tap('#'+route)
        if route=='recipePicker':
            page.locator('[data-counter="armor"]').tap()
        assert run("""()=>{
          render();
          return !player.hand&&player.board.filter(Boolean).length===1&&
            player.board.some(u=>u?.id==='onionRoast')&&
            !$('cook').hasAttribute('data-guide')&&!$('recipePicker').hasAttribute('data-guide');
        }""")
    print('PASS cleanup routes',width,height)
    run("playing=false;battleClockActive=window.restoreBattleClock;delete window.restoreBattleClock")
    print('PASS boss hero cues',width,height)
    print('PASS',width,height)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(has_touch=True,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        # This scenario keeps a matching pair on the board for manual strategy cues.
        page.add_init_script("localStorage.setItem('nyamnyam.play.autoMerge.v1','off')")
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(sys.argv[1])
        page.wait_for_selector('#boot',state='detached')
        page.evaluate("beginGame('solo');if(modal)close()")
        page.set_default_timeout(4500)
        for size in [(568,320),(844,390),(1280,720)]:
            check(page,*size)
        page.goto(sys.argv[1].split('?')[0]+'?ingredientDeck=1',timeout=45000)
        page.wait_for_selector('#boot',state='detached',timeout=45000)
        page.evaluate("beginGame('solo');if(modal)close();paused=true;playing=false")
        for w,h in [(568,320),(844,390),(1280,720)]:
            page.set_viewport_size(dict(width=w,height=h))
            info=page.evaluate("""()=>{
              reset();guardianGoal=null;showHints=true;
              const s=player;s.cooks=2;s.coins=50;s.chef=null;
              for(const r of RECIPE_POOL){
                s.board[0]=makeUnit(r,2,0);s.board[1]=makeUnit(r,2,0);
                const q=rankedMergeOptions(s)[0];
                if(q&&q.gain<0&&!q.p.hidden&&!isSummonChoice(q)&&!protectedMerge(s,0,1))break;
              }
              render();
              const e=$('contextGuide');
              return [quickMergeView.best.gain,e.innerText,$('quickDraw').hasAttribute('data-guide'),
                !!document.querySelector('#suggestPairs [data-guide]'),e.scrollWidth<=e.clientWidth+1,
                e.scrollHeight<=e.clientHeight+1];
            }""")
            assert info[0]<0 and '두 마리 유지' in info[1] and info[2:]==[True,False,True,True], info
            if len(sys.argv)>2:page.screenshot(path=Path(sys.argv[2])/f'keep-pantry-{w}.png')
            assert page.evaluate("""()=>{
              const s=player;
              if(guideChoice(s,{space:false,merge:true})[0]!=='combine')return false;
              s.coins=0;render();
              if(!$('contextGuide').innerText.includes('두 마리 유지'))return false;
              const q=quickMergeView.best;
              if(deferPantryMerge(s,{...q,p:{...q.p,hidden:true}}))return false;
              if(deferPantryMerge(s,{...q,p:{id:guardians[0].id,grade:3}}))return false;
              return !deferPantryMerge(s,{...q,gain:.01});
            }""")
            print('PASS pantry keep',w,h,info)
        assert not errors,errors
        browser.close()
