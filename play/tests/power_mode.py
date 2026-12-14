"""Test real quality settings and pause/resume in Chromium. Pass the /play/ URL."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for cores, memory, dpr in [(8, 8, 1), (4, 8, 2), (8, 2, 1)]:
        page = browser.new_page(viewport=dict(width=915, height=412), device_scale_factor=dpr, has_touch=True)
        errors = []
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.add_init_script("""
          Object.defineProperty(navigator,'hardwareConcurrency',{value:%d});
          Object.defineProperty(navigator,'deviceMemory',{value:%d});
          window.stdTurnInTest=true;
          for(const [k,v] of Object.entries({'tutorial.v1':'done','story.v2':'["opening:1"]','helper.v1':'off'}))
            localStorage.setItem('nyamnyam.play.'+k,v);
        """ % (cores, memory))
        page.goto(sys.argv[1])
        page.wait_for_selector('#boot',state='detached')
        ev = page.evaluate
        assert ev("stdPower.mode==='auto' && stdPower.low") == (cores<=4 or memory<=2)
        ev("()=>{for(let i=1;i<=70;i++)stdPower.sample(i*40,true)}")
        assert ev("stdPower.low && document.documentElement.classList.contains('lowPower')")
        assert ev("stdPower.asset('art/mob/cat.webp')") == f'compact/{48*dpr}-mob-cat.webp'
        ev("$('powerMode').click()")
        assert ev("stdPower.low && stdPower.mode==='low'")
        ev("""async ()=>{
          beginGame('solo');if(modal)close();paused=false;
          const s=player;s.enemies.length=0;
          for(let i=0;i<300;i++){spawn(s,'normal');s.enemies.at(-1).d=i/300}
          batchEnemies(s.enemies);await Promise.all([...crowdArt.values()].map(img=>img.decode()));
          paintCrowd(1);
          const text=[],draw=CanvasRenderingContext2D.prototype.fillText;
          CanvasRenderingContext2D.prototype.fillText=function(t,...rest){text.push(t);draw.call(this,t,...rest)};
          try{crowdDamage([{loss:2,enemy:s.enemies[0]},{loss:3,enemy:s.enemies[1]}])}
          finally{CanvasRenderingContext2D.prototype.fillText=draw}
          if(crowdSize!==300||text.length!==1||text[0]!==fmtDmg(5))throw Error([crowdSize,text]);
          $('powerMode').click();paintCrowd(1);
        }""")
        assert ev("stdPower.mode==='normal'&&!stdPower.low")
        ev("()=>{if(!paused)$('pause').click()}")
        page.wait_for_timeout(180)
        assert ev("paused && !gameFrame && document.documentElement.classList.contains('battleSleeping')"), errors
        ev("$('pause').click()")
        page.wait_for_function("!paused && !!gameFrame && !document.documentElement.classList.contains('battleSleeping')",timeout=3000)
        ev("""()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});
           document.dispatchEvent(new Event('visibilitychange'))}""")
        assert ev("!gameFrame")
        ev("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
        page.reload()
        page.wait_for_selector('#boot',state='detached')
        assert ev("stdPower.mode==='normal' && !stdPower.low")
        assert not errors, errors
        page.close()
        print('PASS cores, memory, DPR',cores,memory,dpr,flush=True)
    browser.close()
