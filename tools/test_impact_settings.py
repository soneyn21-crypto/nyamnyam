"""Touch, reload, real hit and boss warning regression for presentation options."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(has_touch=True,viewport=dict(width=568,height=320))
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("""localStorage.setItem('nyamnyam.play.tutorial.v1','done');
        window.pulses=[];navigator.vibrate=value=>pulses.push(value)""")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    p.set_default_timeout(6000)
    p.evaluate('checkBetaVersion(true)')
    state=p.inner_text('#settingsStatus')
    print(state)
    assert state.count(p.text_content('.top .tag'))==2 and not p.locator('#betaUpdate').count()
    p.evaluate("beginGame('solo');if(modal)close();playing=false")
    def hit():
        return p.evaluate("""()=>{
          reset();playing=true;
          const s=player;s.board[0]=makeUnit(dish('ex46'),3,0);
          spawn(s,'normal');
          const enemy=s.enemies[0];enemy.d=.001;enemy.hp=10000;
          render();step(s,.1,false);
          const hp=enemy.hp;if(hp>=10000)throw Error('missing damage');
          syncHits(s);playing=false;
          pulses.length=0;pulse(8);
          return [hp,s.coins,s.time,!!document.querySelector('.hitLoss'),
            !!document.querySelector('.contactBurst'),pulses.includes(8)]
        }""")
    before=hit()
    print(before)
    assert all(before[3:])
    p.tap('#matchMenu')
    p.locator('.settingLink').filter(has_text='타격 연출').tap()
    switches=p.locator('#dialog [role=switch]')
    assert switches.count()==7
    for button in switches.all():
        button.tap()
        assert button.get_attribute('aria-checked')=='false'
    if len(sys.argv)>2:
        p.screenshot(path=Path(sys.argv[2])/'impact.png')
    p.tap('.settingDone')
    p.reload()
    p.wait_for_selector('#boot',state='detached')
    p.evaluate("beginGame('solo');if(modal)close();playing=false")
    after=hit()
    print(after)
    assert before[:3]==after[:3] and not any(after[3:])
    for rate in (1,2,3):
        assert p.evaluate("""rate=>{
          speed=rate;player.stageNo=2;player.time=134;player.bossWarned=false;
          player.bossSpawn=false;clearBattleMoment();renderStage(player);
          return !$('battleMoment').hidden&&$('battleMoment').innerText.includes('보스 접근')
        }""",rate)
    assert not errors,errors
    browser.close()
