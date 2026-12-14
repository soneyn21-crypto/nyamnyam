"""Run with python3 play/qa/rank-fx/check.py http://127.0.0.1:8766/play/"""
from shutil import which
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(viewport={"width": 915, "height": 412}, device_scale_factor=2, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(sys.argv[1], wait_until="domcontentloaded", timeout=90000)
    page.wait_for_selector("#boot", state="detached", timeout=60000)
    result = page.evaluate("""() => {
      window.stdRankFxInTest=true;
      tutorialActive=ended=paused=modal=false;
      player=state(803);
      player.nextSpawn=Infinity;
      $('homeScreen').hidden=true;
      for(let i=0;i<300;i++)spawn(player,'normal');
      playing=true;
      speed=3;
      const h=[14,3,5,12,17], key=rankKey(h), clock=player.time;
      if(key!=='straightFlush'||!battleClockActive())throw Error('fixture');
      stdRankFx(key,false,h,2.2);
      const root=document.querySelector('.rfx');
      const ms=root.getAnimations()[0].effect.getTiming().duration;
      for(let i=0;i<30;i++)step(player,.1,false);
      const frozen=player.time===clock && !battleClockActive() && stdRankPaused();
      const bonus=root.querySelector('.rf-title span').textContent;
      playing=false; // Avoid triggering the real defeat threshold on the first resumed frame.
      return [player.enemies.length,frozen,bonus,ms,speed];
    }""")
    assert result == [300, True, '공격 +220%', 2100, 3], result
    page.touchscreen.tap(455, 206)
    assert page.evaluate("!document.querySelector('.rfx') && !stdRankPaused()")
    assert page.evaluate("""() => {
      playing=false;
      const h=[1,1,1,1,1];
      impactPrefs.sprites=false;
      stdRankFx('5',false,h);
      const simple=!document.querySelector('.rf-star,.rf-rays,.rf-cut')&&
        document.querySelectorAll('.rf-card').length===5;
      stdRankFx.cancel();
      impactPrefs.sprites=true;
      stdRankFx('5',true,h);
      const still=document.querySelector('.rfx').getAnimations({subtree:true})
        .every(a=>a.playState==='paused');
      stdRankFx.cancel();
      return simple&&still&&!stdRankPaused();
    }""")
    assert page.evaluate("""() => {
      const timer=window.setTimeout, vibrate=navigator.vibrate;
      const events=[], pulses=[];
      try {
        window.setTimeout=(fn,ms)=>{events.push([fn,ms]);return 0};
        navigator.vibrate=value=>pulses.push(value);
        for(const on of [false,true]){
          impactPrefs.arrivalHaptic=on;
          events.length=0;
          stdRankFx('royal',false,[15,16,17,0,10]);
          const impact=events.find(([,ms])=>Math.round(ms)===1150);
          impact[0]();
          if(pulses.length!==Number(on))return false;
          stdRankFx.cancel();
        }
        return pulses.length===2 && pulses[1]===0;
      } finally {
        window.setTimeout=timer;
        navigator.vibrate=vibrate;
      }
    }""")
    assert not errors, errors
    print("PASS", result, "skip, reduced motion, sprites off, haptics on/off")
    browser.close()
