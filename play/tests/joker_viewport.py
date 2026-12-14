"""5-7, wave 4. Exercise actual dealer, selection, fullscreen and rotation."""
from playwright.sync_api import sync_playwright
import sys, shutil

MEASURE="""()=>{
 const field=$('field'), terrain=field.querySelector('.stageTerrain'), clip=field.parentElement;
 const rect=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height].map(Math.round)};
 return {clip:rect(clip),field:rect(field),grid:rect($('grid')),terrain:rect(terrain),
    image:getComputedStyle(terrain.firstChild,'::before').backgroundSize,
    background:getComputedStyle(field).backgroundSize,scroll:[clip.scrollLeft,clip.scrollTop],
    scale:visualViewport.scale,transform:getComputedStyle(field).transform};
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':915,'height':412},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""window.stdTurnInTest=true;
      window.fullRequests=0;Element.prototype.requestFullscreen=async()=>{window.fullRequests++};
      localStorage.setItem('nyamnyam.play.tutorial.v1','done');
      localStorage.setItem('nyamnyam.play.tour.v1','done');
      localStorage.setItem('nyamnyam.play.story.v2','["opening:1"]');
      localStorage.setItem('nyamnyam.play.helper.v1','off')""")
    page.goto(sys.argv[1]+'?fx=1')
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("""()=>{
      beginGame('solo');if(modal)close();playing=false;
      const s=player;
      Object.assign(s,{stageNo:5,levelNo:7,wave:4,time:125,cooks:6,nextSpawn:1000});
      document.body.dataset.stage='5';paintStageEdges(5,7,'solo');
      s.board[0]=makeUnit(dish('eggRice'),3,0);
      stdTurn.start();render()
    }""")
    page.evaluate("""document.querySelectorAll('dialog[open]').forEach(d=>d.close())""")
    page.wait_for_timeout(650)
    before=page.evaluate(MEASURE)
    print('before',before,flush=True)
    for w,h in [(915,360),(412,915)]:
        page.evaluate("""()=>{
          const s=player;
          s.boostUntil=s.riskUntil=s.powerEnd=0;render();
          s.offer={event:{id:'mid',label:'웨이브 보상'},choices:[JOKERS.find(j=>j.id==='steadyFire'),...eligible(s).filter(j=>j.id!=='steadyFire').slice(0,2)]};
          maybeJoker()
        }""")
        page.wait_for_selector('.dealDealer',timeout=5000)
        card=page.locator('[data-joker-id]').first
        if w==915:
            page.wait_for_function("!document.querySelector('[data-joker-id]').disabled")
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_selector('.dealStage',state='detached')
        page.evaluate("Object.defineProperty(navigator, 'webdriver', {configurable:true,value:false})")
        if w==915:
            card.tap()
        page.set_viewport_size({'width':915,'height':412})
        if w!=915:
            card.tap()
        page.wait_for_function('!modal&&!player.offer')
        page.wait_for_timeout(600)
        after=page.evaluate(MEASURE)
        print(w,h,after,flush=True)
        assert page.locator('#field.jokerFire').count()==1
        assert before==after and after['clip']==after['field'],after
        assert not page.locator('.dealStage').count()
        assert page.evaluate('fullRequests')==0,'card triggered fullscreen'
        page.evaluate("delete navigator.webdriver")
    page.evaluate("Object.defineProperty(navigator, 'webdriver', {value:false})")
    page.touchscreen.tap(15,75)
    assert page.evaluate('fullRequests')>0
    assert not errors,errors
    browser.close()
