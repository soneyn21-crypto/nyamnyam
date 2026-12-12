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
    print('PASS',width,height)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(has_touch=True,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(sys.argv[1])
        page.wait_for_selector('#boot',state='detached')
        page.evaluate("beginGame('solo');if(modal)close()")
        page.set_default_timeout(4500)
        for size in [(568,320),(844,390),(1280,720)]:
            check(page,*size)
        assert not errors,errors
        browser.close()
