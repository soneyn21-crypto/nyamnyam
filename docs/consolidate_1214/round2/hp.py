"""Compare actual spawned HP against the pre-cleanup engine, including controls."""
from pathlib import Path
from shutil import which
import csv, sys, subprocess
from playwright.sync_api import sync_playwright

def sample(browser,old):
    p=browser.new_page()
    p.add_init_script("window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    if old:
        source=subprocess.check_output(['git','show','90f8c9b:play/turn.js'])
        p.route('**/turn.js*',lambda route:route.fulfill(body=source,content_type='application/javascript'))
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    records=p.evaluate("""()=>{
     mode='solo';tutorialActive=false;const s=player=state(123),rows=[];
     if(!stdTurn.on())throw Error('turn disabled');
     for(let round=1;round<=8;round++){
      s.wave=round===8?5:Math.min(round,4);s.turnExtra=Math.min(3,Math.max(0,round-4));
      if(stdTurn.roundOf(s)!==round)throw Error(round);
      for(const type of Object.keys(E)){
       const hp=[];
       for(const income of ['kill','fixed'])for(let d=0;d<3;d++)for(let n=1;n<=300;n++){
        Object.assign(s,{economy:income,difficulty:d,stageNo:Math.ceil(n/30),levelNo:1+(n-1)%30});
        spawn(s,type);hp.push(s.enemies.pop().max);
       }
       rows.push([round,type,hp]);
      }
     }
     return rows
    }""")
    p.close()
    return records

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    old=sample(b,True)
    new=sample(b,False)
    b.close()
assert len(old)==len(new)==48
with Path(__file__).with_name('hp.csv').open('w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['라운드','적','검사 수','1-1 처치 보통 전','1-1 처치 보통 후','전체 최소 전','전체 최소 후','전체 최대 전','전체 최대 후','비율'])
    for (r,k,a),(r2,k2,b) in zip(old,new):
        ratio=1 if k=='boss' or r>5 else .89+r*.01
        assert (r,k)==(r2,k2) and len(a)==len(b)==1800
        assert all(x>0 and abs(y/x-ratio)<1e-8 for x,y in zip(a,b)),(r,k,a[0],b[0])
        w.writerow([r,k,len(a),*[round(v,3) for v in (a[0],b[0],min(a),min(b),max(a),max(b),ratio)]])
