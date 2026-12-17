"""Check damage bursts and notification layout at 3x without mocking animation time."""
import shutil
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8192/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    for width, height in [(568, 320), (915, 412), (1280, 720)]:
        page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script("""window.stdTurnInTest=window.stdCoinFxInTest=window.stdBattleFxInTest=true;
          localStorage.setItem("nyamnyam.play.power.v1","normal");
          localStorage.setItem("nyamnyam.play.tutorial.v1","done");
          const raf=requestAnimationFrame;
          window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);""")
        page.goto(url)
        page.wait_for_selector("#boot", state="detached")
        page.evaluate("""()=>{
          beginGame('solo');if(modal)close();
          document.querySelectorAll('dialog[open]').forEach(d=>d.close());
          const s=player;s.enemies=[];s.coins=12;s.economy='kill';
          s.board[7]=makeUnit(dish('gDragon'),7,0);s.board[7].cd=10;
          for(let i=0;i<10;i++){
            spawn(s,['normal','fast','armor'][i%3]);const e=s.enemies.at(-1);
            e.hp=e.max=80;e.d=.07+i*.041;e.shieldFloor=0;
          }
          s.cooks=1;render();stdTurn.start();speed=3;stdCoinFx.tick();
          syncEnemies(s.enemies);
        }""")
        page.wait_for_function("laneWidth>0 && laneHeight>0")
        # Compare the isolated damage surface with the existing battlefield theme.
        assert page.evaluate("""()=>{
          const lane=$('enemies'),surface=damageParent($('field'));
          const sample=document.createElement('span');
          sample.className='hitLoss emph';sample.style.animation='none';
          sample.innerHTML='<span class="damageRow">600</span><span class="damageRow crit"><small>치명</small>1200</span>';
          const metrics=parent=>{
            parent.append(sample);
            return [sample,...sample.querySelectorAll('*')].map(el=>{
              const s=getComputedStyle(el);
              return [s.font,s.color,s.textShadow,s.webkitTextStroke,s.position,s.paintOrder];
            });
          };
          const ref=metrics(lane),actual=metrics(surface);
          sample.remove();
          return surface!==lane&&JSON.stringify(ref)===JSON.stringify(actual);
        }""")
        result = page.evaluate("""()=>{
          const s=player;playing=true;paintEnemyMotion(s,1);
          const nodes=new Set([...mobNodes.values()].map(n=>n.el));
          let reads=0;const original=Element.prototype.getBoundingClientRect;
          Element.prototype.getBoundingClientRect=function(){
            if(nodes.has(this))reads++;return original.call(this)
          };
          try{for(const e of s.enemies)dealDamage(e,8000)}
          finally{Element.prototype.getBoundingClientRect=original}
          step(s,.001,false);syncHits(s);syncEnemies(s.enemies);stdCoinFx.tick();
          const effects=document.querySelector('.jzLayer').shadowRoot.querySelectorAll('.jzP');
          return [s.kills,s.coins,reads,effects.length,Array.from(effects).every(
            el=>getComputedStyle(el).maskImage!=='none' && el.getAnimations().length>0)];
        }""")
        print(width, result, flush=True)
        assert result[:3] == [10, 22, 0] and result[3] > 0 and result[4], result
        page.wait_for_function("!document.querySelector('.jzLayer').shadowRoot.querySelector('.jzP')", timeout=6000)
        page.wait_for_selector('.killLayer,.killBurst,.cfxCoin',state='detached',timeout=6000)
        page.evaluate("""()=>{
          for(let i=0;i<2;i++){
            const el=document.createElement('div');el.className='ui-toast';
            el.style.cssText='position:fixed;top:30px;left:40px;width:120px;height:25px;animation:none!important';
            el.textContent='보상';el.dataset.fixture=i;document.body.append(el);
          }
        }""")
        page.wait_for_function("""()=>{
          const [a,b]=[...document.querySelectorAll('[data-fixture]')].map(e=>e.getBoundingClientRect());
          return a.height>0 && b.top>=a.bottom
        }""", timeout=5000)
        page.evaluate("document.querySelector('[data-fixture]').remove()")
        page.wait_for_function("!document.querySelector('[data-fixture]').style.marginTop", timeout=5000)
        assert not errors, errors
        page.close()
    browser.close()
