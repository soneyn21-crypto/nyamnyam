from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(800);E=pg.evaluate
    E("()=>{M.tut=1;M.tk.g=3;M.gpity=7;hide();gachaPanel()}");pg.wait_for_timeout(800);pg.screenshot(path='/tmp/s_gacha.png')
    E("()=>{hide();__D.newRun(1);__D.play();M.un=UD.filter(u=>u.g<=3).map(u=>u.id).concat(['u35']);recipePanel()}");pg.wait_for_timeout(800);pg.screenshot(path='/tmp/s_recipe.png')
    E("()=>{hide();paused=false;const G=__G();G.r=12;for(let i=0;i<6;i++)toast('알림 '+i);banner('보스 등장!');milestone('첫 신수 강림!','주작이 내려왔어요')}");
    for k in range(20):E("()=>__D.step(1,1/30)")
    pg.wait_for_timeout(300);pg.screenshot(path='/tmp/s_notify.png')
    E("()=>{const G=__G();G.r=31;G.startR=1;pausePanel()}");pg.wait_for_timeout(600);pg.screenshot(path='/tmp/s_pause.png')
    print(errs);b.close()
