"""Verify the published ingredient atlas, target recipe planning and missing-image path."""
from hashlib import sha256
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

url=sys.argv[1].split('?')[0]+'?ingredientDeck=1'
out=Path(sys.argv[2]) if len(sys.argv)>2 else None
if out: out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for blocked in (False,True):
        p=browser.new_page(viewport=dict(width=844,height=390),has_touch=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        if blocked:
            p.route('**/pantry-icons.webp*',lambda r:r.abort())
        responses=[]
        p.on('response',lambda res:responses.append(res) if 'pantry-icons.webp' in res.url else None)
        p.goto(url,timeout=45000)
        p.wait_for_selector('#boot',state='detached')
        if not blocked:
            p.wait_for_function("pantryStamp('food/raw31').length>0")
            assert sha256(responses[0].body()).hexdigest()==p.evaluate('PANTRY_ICONS.sha256')
            result=p.evaluate("""()=>{
              const pool=[...RECIPE_POOL,...PANTRY];
              const check=(v,k)=>{if(!v)throw Error(k)};
              let count=0,locked=0;
              for(const key of PANTRY_ICONS.keys){
                const id=key.split('/')[1];
                const art=key.startsWith('ui/')?pantryStamp(key):id.startsWith('raw')?ingredientArt(+id.slice(3)):menuIcon(pool.find(r=>r.id===id));
                check(art.includes('data-art="'+key+'"'),key);
              }
              for(let w=1;w<=10;w++)for(const strategy of ['korean','chinese','japanese','western','dessert','seafood','veggie','joker']){
                const d={...PantryEngine.build({strategy,world:w}),strategy,world:w};
                for(const r of pool){
                  const next=pantryGoalDeck(d,r);
                  if(!next){
                    check(w===7&&r.need.includes(16)&&r.need.includes(17),'unexpected exclusion '+r.id);
                    check(pantryGoalDeck({...d,world:1},r),'no alternative');
                    locked++;continue;
                  }
                  check(next.ids.length===16&&new Set(next.ids).size===16,[w,strategy,r.id]);
                  const s=state(7);
                  s.ingredientDeck=next;s.hand=(r.pantry?[r.need[0],r.need[0]]:r.need).concat(next.common).slice(0,5);
                  check(s.hand.every(i=>next.probabilities[i]>0)&&options(s).some(m=>m.id===r.id),r.id);
                  count++;
                }
              }
              return [PANTRY_ICONS.keys.length,count,locked];
            }""")
            assert result==[71,15240,40],result
            print('PASS atlas and deck plans',result,flush=True)
        p.tap('#guest')
        p.tap('#deploy')
        p.tap('#aiStart')
        initial=p.evaluate('currentPantryDeck()')
        p.select_option('#pantryGoal','lobsterSeaRamen')
        assert p.evaluate('currentPantryDeck()')==initial
        assert p.locator('#pantryDeck .pantryStamp').count()>0 if not blocked else p.locator('#pantryDeck .pantryStamp').count()==0
        if not blocked and out:p.screenshot(path=out/'target.png')
        p.tap('#pantryApply')
        p.tap('#soloStart')
        assert p.evaluate("dish('lobsterSeaRamen').need.every(i=>player.ingredientDeck.ids.includes(i))")
        assert not errors,errors
        print('PASS goal applied, blocked atlas',blocked,flush=True)
        p.close()
    browser.close()
