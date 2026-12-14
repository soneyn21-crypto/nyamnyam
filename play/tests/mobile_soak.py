"""python play/tests/mobile_soak.py URL low|normal|auto|baseline [minutes] [seconds per window] > log.jsonl
Replays the 300-enemy defeat boundary only in the isolated browser tab.
"""
import json, sys, shutil, time, math
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'tools'))
from integration_perf import SCENE
from playwright.sync_api import sync_playwright

url,mode=sys.argv[1:3]
minutes=int(sys.argv[3]) if len(sys.argv)>3 else 30
seconds=int(sys.argv[4]) if len(sys.argv)>4 else 60
assert mode in ('low','normal','auto','baseline') and seconds>=6 and minutes>0
setup=SCENE.split(' const cards=')[0]+"""
 const samples=[];
 let previous=0,plays=0,painted=0,next=0,dealers=0,overlap=0;
 const onPaint=(now,live)=>{
  if(!live)return;
  if(previous)samples.push(now-previous);
  previous=now;
  if(s.time>=22){s.time=0;plays++}
 };
 if(window.stdPower){
  const tick=stdPower.sample;
  stdPower.sample=(now,live)=>{tick(now,live);onPaint(now,live)};
 }else{
  const before=frame;
  frame=function(now){onPaint(now,battleClockActive());before(now)};
 }
 const paint=paintCrowd;
 paintCrowd=function(...args){
  if(crowdSize)painted++;
  return paint.apply(this,args);
 };
 const begin=performance.now();
 let checkpoint=begin;
 window.report=async duration=>{
  const stop=checkpoint+duration;
  while(performance.now()<stop){
   const t=await raf();
   if(t>=next){
    next=t+30000;
    const cards=[1,2,4].map((tier,i)=>{
      const el=document.createElement('button');el.dataset.jokerTier=tier;
      el.style.cssText='position:fixed;top:55%;width:100px;height:115px;left:'+(25+i*18)+'%';
      document.body.append(el);return el;
    });
    stdJokerFx(cards,()=>cards.forEach(c=>c.remove()));
    dealers++;
   }
   if(document.querySelector('.dealDealer')&&!$('unitAura').hidden&&crowdNumbers.some(n=>n.until>t))overlap++;
  }
  const now=performance.now(),seconds=(now-checkpoint)/1000;
  const data={seconds,elapsed:(now-begin)/1000,low:!!window.stdPower?.low,mode:window.stdPower?.mode||"baseline",
   plays,painted,dealers,overlap,count:crowdSize,units:s.board.filter(Boolean).length,
   speed,live:battleClockActive(),dt:samples.splice(0),heap:performance.memory.usedJSHeapSize};
  checkpoint=now;painted=overlap=0;return data;
 };
}"""
def stats(d):
    ordered=sorted(d)
    return dict(frames=len(d),fps=round(1000*len(d)/sum(d),2),
                p95ms=round(ordered[math.ceil(.95*len(d))-1],2),maxms=round(ordered[-1],2))

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-precise-memory-info'])
    page=browser.new_page(viewport=dict(width=915,height=412),device_scale_factor=1,is_mobile=True,has_touch=True)
    session=page.context.new_cdp_session(page)
    session.send('Emulation.setCPUThrottlingRate',{'rate':4})
    session.send('Emulation.setHardwareConcurrencyOverride',{'hardwareConcurrency':4 if mode=='low' else 8})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""window.stdTurnInTest=window.stdRankFxInTest=window.stdHandsInTest=window.stdBattleFxInTest=window.stdCoinFxInTest=true;
      for(const [k,v] of Object.entries({tutorial:'done',helper:'off',autoMerge:'on',power:'%s'}))
        localStorage.setItem('nyamnyam.play.'+k+'.v1',v);
      localStorage.setItem('nyamnyam.play.story.v2','["opening:1"]');"""%mode)
    start=time.monotonic()
    page.goto(url+'?fx=1',wait_until='domcontentloaded')
    page.wait_for_selector('#boot',state='detached',timeout=60000)
    page.wait_for_function("typeof stdJokerFx==='function' && typeof stdTurn==='object'")
    load_ms=round((time.monotonic()-start)*1000)
    assert page.evaluate("window.stdPower?.mode||'baseline'")==mode
    page.evaluate(setup)
    all_dt=[]
    for minute in range(minutes):
        row=page.evaluate('report('+str(seconds*1000)+')')
        row['readyMs']=load_ms
        dt=row.pop('dt')
        assert dt and not errors and row['count']==300 and row['units']==8 and row['live'] and row['speed']==3,(row,errors[:3])
        all_dt.extend(dt)
        print(json.dumps(dict(window=minute+1,**row,**stats(dt))),flush=True)
    print(json.dumps(dict(total=minutes,**stats(all_dt))),flush=True)
    browser.close()
