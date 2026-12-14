# 족보 해금: 처음엔 쉬운 족보만, 클리어 수에 따라 열림. 잠긴 족보는 열린 족보 중 가장 높은 것으로 인정.
import sys, shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which("chromium"));p=b.new_page(viewport={'width':915,'height':412})
    errs=[];p.on('pageerror',lambda e:errs.append(str(e)[:200]))
    p.add_init_script("window.stdHandsInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1]);p.wait_for_timeout(2000)
    r=p.evaluate("""()=>{const out={};mode='solo';tutorialActive=false;
      const set=n=>{worldJourney.clearedCount=()=>n};
      const full=[0,0,0,1,1],flush=[3,4,5,12,13],four=[0,0,0,0,1];
      set(0);out.a=[rankKey(full),rankKey(flush),rankKey(four),rankKey([0,0,1,2,3]),stdHands.lockLabel('flush'),stdHands.trueKey(flush)];
      set(1);out.b=[rankKey(full),rankKey(flush)];
      set(3);out.c=[rankKey(flush),rankKey(four)];
      set(4);out.d=[rankKey(four),stdHands.lockLabel('4,1')];
      tutorialActive=true;set(0);out.t=rankKey(full);tutorialActive=false;mode='ai';out.ai=rankKey(full);mode='solo';
      return out}""")
    print(r)
    assert r['a']==['3,1,1','1,1,1,1,1','3,1,1','2,1,1,1','1-3 클리어 시 해금','flush'],r['a']
    assert r['b']==['3,2','1,1,1,1,1'] and r['c']==['flush','3,1,1'] and r['d']==['4,1',''] and r['t']=='3,2' and r['ai']=='3,2'
    assert not errs,errs
    print('PASS hand unlock by clears, fallback, tutorial and AI untouched');b.close()
