"""Run from repo root. Pass the /play/ URL and viewport width."""
import json, sys, re
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
sys.path.insert(0,'play/tools')
from test_tutorial_targets import run

ROOT=Path(__file__).parent
URL=sys.argv[1]
W=int(sys.argv[2])
H={844:390,1280:720,390:844}[W]
OUT=ROOT/'screens'/f'{W}x{H}'
OUT.mkdir(parents=True,exist_ok=True)

class Audit:
    def __init__(self):
        self.log=[]
        self.errors=[]

    def attach(self,p):
        p.on('pageerror',lambda e:self.errors.append(str(e)))
        p.on('console',lambda e:self.errors.append(e.text) if e.type=='error' else None)
        p.on('response',lambda r:self.errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
        p.on('requestfailed',lambda r:self.errors.append(r.url+' '+str(r.failure)) if r.resource_type=='image' and r.failure!='net::ERR_ABORTED' else None)

    def capture(self,p,name):
        path=OUT/f'{len(self.log)+1:02}-{name}.jpg'
        p.screenshot(path=path,quality=86)
        findings=p.evaluate((ROOT/'inspect.js').read_text())
        self.log.append(dict(screen=name,path=str(path.relative_to(ROOT)),errors=self.errors[:],**findings))
        self.errors.clear()
        print(path.name,findings['warnings'][:3],flush=True)
        (OUT/'checks.json').write_text(json.dumps(self.log,ensure_ascii=False,indent=1))

    def continue_game(self,p):
        p.evaluate('window.stdTourInTest=false')
        for wave in range(1,4):
            p.wait_for_function("stdTurn.phase==='fight'")
            p.wait_for_timeout(700)
            self.capture(p,'wave'+str(wave))
            # Keep the renderer live at either end, advance the same 100ms simulation ticks between shots.
            p.wait_for_function("""()=>{
                for(let i=0;i<10 && stdTurn.phase==='fight' && battleClockActive();i++){
                    step(player,.1,false);finish();if(!ended)maybeJoker();
                    if(battleClockActive()){
                        if(!player.hand&&boardReady()&&dealNext(player))render();
                        runAutoAction(player);
                    }
                }
                return stdTurn.phase==='prep'||modal||ended;
            }""",timeout=90000)
            p.wait_for_timeout(400)
            print('wave',p.evaluate('[player.wave,player.status,modal,player.time,player.cooks]'),flush=True)
            if p.is_visible('#dialog [data-joker-id]'):
                p.wait_for_timeout(700)
                self.capture(p,'joker-offer')
                p.locator('#dialog [data-joker-id]').first.tap()
            assert p.evaluate("player.status==='live' && stdTurn.phase==='prep'")
            self.capture(p,'after'+str(wave))
            if wave==3:break
            for _ in range(3):
                p.wait_for_function("!summonCine.active && !document.querySelector('.rollWindow,[data-hand-wait]')")
                if not p.evaluate('!!player.hand'):break
                p.tap('#cook')
                p.wait_for_timeout(900)
            p.tap('#turnStart')
        p.tap('#matchMenu')
        p.locator('#dialog button').filter(has_text='로비').first.tap()
        p.wait_for_selector('#shopOpen')
        self.capture(p,'lobby')
        p.tap('#shopOpen')
        p.wait_for_timeout(500)
        self.capture(p,'shop')
        p.tap('#store .stdTabs [data-section=draw]')
        p.wait_for_selector('.bannerDraw.ten')
        self.capture(p,'packs')
        p.locator('.bannerDraw.ten').first.tap()
        p.wait_for_selector('.packOpening .skip')
        p.tap('.packOpening .skip')
        p.wait_for_selector('.resultTiles .recipeCard')
        self.capture(p,'result')
        for i,name in [(1,'upgrade'),(2,'album')]:
            p.locator('.labNav button').nth(i).tap()
            p.wait_for_selector('.cardTiles article')
            self.capture(p,name)
        p.tap('.collectionClose')
        if p.is_visible('#store'):p.tap('#store [aria-label="상점 닫기"]')
        p.tap('#homeSettings')
        p.wait_for_selector('#settingsSheet')
        self.capture(p,'settings')
        self.joker(p)

    def joker(self,p):
        # On a clean account Joker offers are gated until level 4.
        q=p.context.browser.new_page(viewport=dict(width=W,height=H),has_touch=True)
        self.attach(q)
        q.add_init_script('''window.stdTurnInTest=true;
           localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.stageUnlock.v1','4')''')
        q.goto(URL,wait_until='domcontentloaded')
        q.wait_for_selector('#boot',state='detached',timeout=45000)
        q.evaluate('''()=>{enterLobby();beginGame('solo',false,false,1);
           if(modal)close();render()}''')
        q.wait_for_selector('#cook:enabled',timeout=10000)
        q.tap('#cook')
        q.tap('#turnStart')
        q.wait_for_function('''()=>{
          for(let i=0;i<8 && stdTurn.phase==='fight' && battleClockActive();i++){
            step(player,.1,false);finish();if(!ended)maybeJoker();
          }
          return player.wave>=2
        }''',timeout=60000)
        q.wait_for_selector('#dialog [data-joker-id]',timeout=18000)
        q.wait_for_timeout(700)
        self.capture(q,'joker-live')
        q.locator('#dialog [data-joker-id]').first.tap()
        q.wait_for_selector('#dialog [data-joker-id]',state='hidden')
        self.capture(q,'joker-picked')

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        audit=Audit()
        try:run(b,URL,ROOT/'screens',W,H,audit)
        except Exception:
            p=b.contexts[0].pages[0]
            print(p.locator('body').inner_text()[-450:],audit.errors)
            p.screenshot(path='/tmp/stop'+str(W)+'.jpg')
            raise
        finally:b.close()
