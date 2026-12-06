from playwright.sync_api import sync_playwright
import json,time
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-precise-memory-info','--js-flags=--expose-gc']);pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500);pg.get_by_text('주형').last.click();pg.wait_for_timeout(3000)
    snap="""()=>{if(window.gc)gc();const G=__G();let s=0,n=0;for(const k of Object.keys(IMRAW)){const i=IMRAW[k];if(i&&i.naturalWidth){s+=i.naturalWidth*i.naturalHeight*4;n++}}
      return {heap:Math.round(performance.memory.usedJSHeapSize/1e6),img:[n,Math.round(s/1e6)],fx:G?G.fx.length:0,txt:G?G.txt.length:0,parts:G&&G.parts?G.parts.length:0,cf:G&&G.cfly?G.cfly.length:0,mons:G?G.mons.length:0,r:G?G.r:0,shots:G?G.shots.length:0,lb:+(imgMB().label),dmg:G&&G.dmgBy?Object.keys(G.dmgBy).length:0}}"""
    rows=[]
    for run in range(5):
        pg.evaluate("()=>{const M=__D.M();M.tut=1;M.autoPS=true;hide();__D.newRun(1);__D.play();const G=__G();['u63','u64','u65','u62','u59','u58','u57','u55','u45','u42','u41','u23'].forEach((k,i)=>{try{putUnit(i,k,1)}catch(e){}});G.auto=true}")
        for blk in range(8):
            # simulate ~40s of game per block in fast steps while rendering continues
            pg.evaluate("()=>{const G=__G();G.wt=Math.min(G.wt,0.5);__D.step(600,1/15);for(let i=0;i<6;i++)if(G.cells[i])castSkill(i)}")
            pg.wait_for_timeout(1500)
            for i in range(4): pg.mouse.click(80+i*70,600);pg.wait_for_timeout(120)
            r=pg.evaluate(snap);r['run']=run;r['blk']=blk;rows.append(r)
        pg.evaluate("()=>{try{endRun(false)}catch(e){};hide();home()}");pg.wait_for_timeout(1500)
        r=pg.evaluate(snap);r['run']=run;r['blk']='home';rows.append(r)
    for r in rows:print(json.dumps(r))
    print('errs',errs[:5]);b.close()
