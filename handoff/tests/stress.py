from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[];bad=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.on('response',lambda r:r.status>=400 and bad.append(r.url))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(3500);pg.get_by_text('주형').last.click();pg.wait_for_timeout(800)
    pg.evaluate("()=>{const M=__D.M();M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();G.r=25;const ks=Object.keys(UD).filter(k=>/^u\d+$/.test(k)).slice(-24);ks.forEach((k,i)=>{try{putUnit(i,k,1)}catch(e){}});for(let i=0;i<60;i++){const m=mkMon('bean',99999999,30,40);m.p=60+i*9;G.mons.push(m)}}")
    pg.wait_for_timeout(1500)
    for r in range(3):
        pg.evaluate("()=>{const G=__G();for(let i=0;i<G.cells.length;i++){try{if(G.cells[i])castSkill(i)}catch(e){console.error('cast'+i+':'+e.message)}}}");pg.wait_for_timeout(2500)
    st=pg.evaluate("()=>{const G=__G();return {fx:G.fx.length,txt:G.txt.length,mons:G.mons.length,voids:(G.voids||[]).length,pf:typeof PF!=='undefined'?PF.n/PF.s:-1,dpr:DPR,heap:performance.memory?performance.memory.usedJSHeapSize>>20:0}}")
    print(json.dumps(st));print('ERR',errs[:8]);print('404',bad[:10]);b.close()
