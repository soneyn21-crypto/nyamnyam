"""Mobile stress replay. The live 299/300 boundary is separately tested by crowd.py."""
import json
import shutil
import sys
import time
from playwright.sync_api import sync_playwright

SCENE = """async () => {
 beginGame('solo'); if(modal)close();
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 const s=player;
 playing=false;
 if(!stdTurn.on()||!overflow(300)||overflow(299))throw Error('wrong rules');
 // Keep the defeat frame alive in this isolated tab, never in production.
 overflow=()=>false;
 s.nextSpawn=Infinity;s.chef=null;s.cooks=8;
 for(let i=0;i<8;i++)s.board[i]=Object.assign(makeUnit(dish(['gTiger','gCloud','gDragon','gJelly'][i%4]),7,0),{mergeLocked:true});
 for(let i=0;i<300;i++){
  spawn(s,['normal','fast','armor','split'][i%4]);
  const e=s.enemies.at(-1);e.hp=1e12;e.max=2e12;e.d=i/300;
 }
 batchEnemies(s.enemies);await Promise.all([...crowdArt.values()].map(img=>img.decode()));
 playing=true;paused=ended=modal=false;speed=preferredSpeed=3;render();stdTurn.start();
 const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 const warm=await raf();while(await raf()-warm<1300){}
 const cards=[1,2,4].map((tier,i)=>{
  const el=document.createElement('button');el.dataset.jokerTier=tier;
  el.style.cssText='position:fixed;top:55%;width:100px;height:115px;left:'+(25+i*18)+'%';
  document.body.append(el);return el;
 });
 const start=await raf(),t=s.time;
 let last=start,aura=0,dealer=0,numbers=0,overlap=0;
 const frames=[];
 stdJokerFx(cards,()=>cards.forEach(c=>c.remove()));
 while(last-start<6500){
  const now=await raf();
  const a=!$('unitAura').hidden,b=!!document.querySelector('.dealDealer'),c=crowdNumbers.some(n=>n.until>now);
  aura+=a;dealer+=b;numbers+=c;overlap+=a&&b&&c;
  frames.push([last-start,now-last,b,performance.memory.usedJSHeapSize]);last=now;
 }
 if(s.status!=='live'||speed!==3||s.enemies.length!==300||crowdSize!==300||!dealer||!numbers||!overlap||s.board.filter(Boolean).length!==8||s.time<=t)
  throw Error(JSON.stringify({speed,status:s.status,count:crowdSize,dealer,numbers,aura,time:s.time}));
 function stats(rows){
  if(!rows.length)return {fps:0,p95ms:null};
  const dt=rows.map(r=>r[1]).sort((a,b)=>a-b);
  return {fps:+(1000*rows.length/dt.reduce((a,b)=>a+b,0)).toFixed(1),p95ms:+dt[Math.floor(.95*dt.length)].toFixed(1)};
 }
 return {all:stats(frames),dealer:stats(frames.filter(r=>r[2])),battle:stats(frames.filter(r=>!r[2])),
  seconds:Array.from({length:6},(_,i)=>stats(frames.filter(r=>Math.floor(r[0]/1000)===i)).fps),
  heapPeakMiB:+(Math.max(...frames.map(r=>r[3]))/1048576).toFixed(1),
  units:s.board.filter(Boolean).length,frames:frames.length,aura,dealerFrames:dealer,numbers,overlap,simSeconds:+(s.time-t).toFixed(1)};
}"""

def measure(browser, url):
    page = browser.new_page(viewport={'width':915,'height':412}, is_mobile=True,
                            device_scale_factor=1, has_touch=True)
    session = page.context.new_cdp_session(page)
    session.send('Emulation.setCPUThrottlingRate', {'rate':4})
    session.send('Emulation.setHardwareConcurrencyOverride', {'hardwareConcurrency':8})
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.add_init_script("""
      localStorage.setItem('nyamnyam.play.story.v2','["opening:1"]');
      window.stdTurnInTest=window.stdRankFxInTest=window.stdHandsInTest=window.stdBattleFxInTest=window.stdCoinFxInTest=true;
      for(const [k,v] of Object.entries({tutorial:'done',helper:'off',autoMerge:'on'}))
        localStorage.setItem('nyamnyam.play.'+k+'.v1',v);""")
    start = time.monotonic()
    page.goto(url+'?fx=1',wait_until='domcontentloaded')
    page.wait_for_selector('#boot',state='detached',timeout=60000)
    page.wait_for_function("typeof stdJokerFx==='function' && typeof stdTurn==='object'")
    load = round((time.monotonic()-start)*1000)
    result = page.evaluate(SCENE)
    result['readyMs'] = load
    result['heapEndMiB'] = round(session.send('Runtime.getHeapUsage')['usedSize']/1048576,1)
    assert not errors, errors
    page.close()
    return result

if __name__=='__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-precise-memory-info'])
        for _ in range(int(sys.argv[2]) if len(sys.argv)>2 else 1):
            print(json.dumps(measure(browser,sys.argv[1])),flush=True)
        browser.close()
