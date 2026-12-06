from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(4500)
    # full real-time run: play 25s at speed 3 with auto summon/merge/drops, then go home and check idle
    pg.evaluate("()=>{const M=__D.M();M.tut=1;hide();__D.newRun(1);__D.play();speed=3;window.__iv=setInterval(()=>{const G=__G();if(!G)return;G.coins+=50;__D.summon();if(Math.random()<.3)mergeAll();G.aimX=40+Math.random()*320;dropFruit()},300)}")
    pg.wait_for_timeout(25000)
    print(pg.evaluate("()=>{clearInterval(__iv);const G=__G();return [G.r,G.fruits.length,G.cb&&G.cb.best,G.coins|0]}"))
    pg.evaluate("()=>{endRun&&0;hide();home();__D.M().idle.last=Date.now()-3600e3}");pg.wait_for_timeout(300);pg.evaluate("()=>home()");pg.wait_for_timeout(3000)
    print(pg.evaluate("()=>__D.M().idle"));print(errs);b.close()
