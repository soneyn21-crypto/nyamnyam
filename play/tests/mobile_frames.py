"""Local Chromium touch emulation. Pass the play URL and optionally seconds."""
import json
from shutil import which
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for world,level,width,height in [(4,10,844,390),(5,3,390,844)]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True,device_scale_factor=2)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("""window.stdTurnInTest=window.stdBattleFxInTest=true;
          localStorage.setItem('nyamnyam.play.tutorial.v1','done');
          localStorage.setItem('nyamnyam.play.story.v2','["opening:1"]')""")
        p.goto(sys.argv[1])
        p.wait_for_function("typeof beginGame==='function'&&!document.querySelector('#gameScripts')")
        stats=p.evaluate("""async ([world,level,seconds])=>{
          beginGame('solo');document.querySelector('.filmSkip')?.click();if(modal)close();
          const s=player;
          s.stageNo=world;s.levelNo=level;s.wave=4;s.time=108;s.nextSpawn=109;
          stdTurn.prepare(s);
          ['cheeseBurger','lemonFish','bulgogi','ramen','pudding'].forEach((id,i)=>{
            s.board[i+6]=makeUnit(dish(id),i+1,0);
          });
          s.cooks=5;s.seed=20261214;s.claimed=['first','full','merge3'];
          for(let i=0;i<30;i++){spawn(s,'normal');s.enemies.at(-1).d=i/32}
          playing=true;speed=1;stdTurn.start();render();
          const frame=()=>new Promise(requestAnimationFrame);
          await frame();await new Promise(resolve=>setTimeout(resolve,1000));
          const start=await frame(),clock=s.time,delta=[];
          let t=start,total=0;
          while(t-start<seconds*1000){
            const next=await frame();delta.push(next-t);t=next;total+=s.enemies.length;
          }
          delta.sort((a,b)=>a-b);
          return {fps:delta.length*1000/(t-start),frames:delta.length,p95:delta[Math.floor(delta.length*.95)],
            meanEnemies:total/delta.length,gameSeconds:s.time-clock,phase:stdTurn.phase,modal,dialog:modal?$('dialog').innerText.slice(0,50):'',status:s.status};
        }""",[world,level,int(sys.argv[2]) if len(sys.argv)>2 else 10])
        print(world,level,width,height,browser.version,json.dumps(stats),flush=True)
        assert not errors,errors
        assert stats['phase']=='fight' and stats['gameSeconds']>0 and not stats['modal']
        p.close()
    browser.close()
