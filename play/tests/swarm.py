"""Run against a local play/ URL with Python Playwright and Chromium."""
import sys, shutil, json
from playwright.sync_api import sync_playwright

def open_game(browser, url):
    page = browser.new_page(viewport=dict(width=915, height=412))
    page.on('pageerror',lambda e:print(e,file=sys.stderr))
    page.add_init_script("""window.stdTurnInTest=window.stdRankFxInTest=window.stdHandsInTest=
      window.stdBattleFxInTest=window.stdCoinFxInTest=true;
      for(const [k,v] of Object.entries({tutorial:'done',helper:'off',autoMerge:'off'}))
        localStorage.setItem('nyamnyam.play.'+k+'.v1',v);""")
    page.goto(url)
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("""()=>{
      beginGame('solo');if(modal)close();
      document.querySelectorAll('dialog[open]').forEach(d=>d.close());
      if(!stdTurn.on())throw Error('turn disabled');
    }""")
    return page

def benchmark(page,count):
    return page.evaluate("""async count=>{
      const s=player;
      s.nextSpawn=Infinity;s.chef=null;s.cooks=8;
      for(let i=0;i<8;i++)s.board[i]=makeUnit(dish(['gTiger','gCloud','gDragon','gJelly'][i%4]),7,0);
      for(let i=0;i<count;i++){
        spawn(s,'normal');const e=s.enemies[i];e.hp=e.max=1e12;e.d=i/count;
      }
      if(defeatLimit()!==Math.max(300,count+1)||overflow(count))throw Error('unexpected defeat limit');
      playing=true;paused=ended=modal=false;speed=preferredSpeed=3;render();stdTurn.start();
      const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      const warm=await raf();while(await raf()-warm<1200){}
      const start=await raf(),t=s.time;let now=start,n=0,auraFrames=0;
      const aura=document.getElementById('unitAura');
      while(now-start<6000){now=await raf();n++;if(aura&&!aura.hidden)auraFrames++}
      if(speed!==3||s.status!=='live'||s.time<=t||s.enemies.length!==count)throw Error([speed,s.time,t,s.enemies.length]);
      const canvases=document.querySelectorAll('#enemies canvas:not([hidden])').length;
      const nodes=document.querySelectorAll('#enemies .enemy').length;
      if(canvases!==1||nodes!==0||crowdSize!==count)throw Error('incomplete crowd batch');
      return {count,fps:n*1000/(now-start),seconds:s.time-t,canvases,nodes,auraFrames,frames:n};
    }""",count)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        for count in (120,240):
            p=open_game(browser,sys.argv[1])
            print(benchmark(p,count),flush=True)
            p.close()
