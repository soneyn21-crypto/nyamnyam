from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(600)
    r=pg.evaluate("()=>{M.tut=1;M.maps=2;hide();__D.newRun(201);__D.play();const G=__G();const a={startR:G.startR,r:G.r,coins:G.coins,hp201:Math.round(hpBase(201)),can0:canSettle()};for(let i=0;i<200;i++)__D.step(1,1/30);a.rAfter=G.r;G.r=226;a.cl=settleCl();a.can=canSettle();const s=settleNow();a.v=s&&s.v;a.exp=pearlFor(25);return a}")
    print(r,errs)
    # 홈 화면에 맵 선택 버튼이 있는지
    t=pg.evaluate("()=>{state='home';G=null;home&&home();return document.body.innerText.match(/맵[^\\n]{0,30}/g)}")
    print(t)
    b.close()
