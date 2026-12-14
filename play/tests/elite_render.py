"""Render-only comparison at the 300-monster defeat boundary, without advancing the game."""
from swarm import open_game, sync_playwright, shutil, sys

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = open_game(browser, sys.argv[1])
    page.evaluate("localStorage.setItem('nyamnyam.play.power.v1','low')")
    page.reload()
    page.wait_for_selector('#boot', state='detached')
    result = page.evaluate("""async()=>{
      beginGame('solo');if(modal)close();
      const s=player;
      playing=false;s.cooks=4;s.enemies=[];s.stageNo=5;s.levelNo=7;
      stdTurn.start();render();
      const ids=Object.keys(eliteMobs.types);
      for(let i=0;i<300;i++){
        spawn(s,'normal');
        Object.assign(s.enemies.at(-1),{d:i/300,lane:(i%3-1)*.033});
      }
      const plain=s.enemies,marked=plain.map((e,i)=>i%17===0?{...e,elite:ids[i/17%7]}:e);
      const frame=()=>new Promise(r=>requestAnimationFrame(r));
      async function sample(mobs){
        s.enemies=mobs;syncEnemies(mobs);
        const start=await frame();
        let prev=start,n=0,ms=0;
        while(prev-start<2700){
          const now=await frame(),dt=(now-prev)/1000;
          s.time+=dt;
          for(const e of mobs)e.d+=dt*.073;
          syncEnemies(mobs);
          if(prev-start>700){n++;ms+=now-prev}
          prev=now;
        }
        if(crowdSize!==300||!stdPower.low||markedCrowd.length!==(mobs===marked?18:0))throw Error('incomplete batch');
        return n*1000/ms;
      }
      // ABBA cancels a linear warm-up trend.
      const a=await sample(plain),b=await sample(marked),c=await sample(marked),d=await sample(plain);
      return {plain:[a,d],marked:[b,c],mean:[(a+d)/2,(b+c)/2]};
    }""")
    print(result)
    browser.close()
