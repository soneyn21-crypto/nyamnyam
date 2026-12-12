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
              // Independent oracle: enumerate unordered hands with exact multinomial
              // mass. A one-trade neighbor shares four slots with a winning hand.
              const deck=pantryGoalDeck(currentPantryDeck(1),dish('lobsterSeaRamen'));
              const samples=[dish('lobsterSeaRamen'),PANTRY[deck.common[0]],RECIPE_POOL.find(r=>r.need.length===2&&r.need.every(i=>deck.ids.includes(i)))];
              const hands=[],neighbors=samples.map(()=>new Map()),s=state(44);
              s.ingredientDeck=deck;
              function visit(hand,start,p,run){
                if(hand.length===5){
                  s.hand=hand;
                  const ready=new Set(options(s).map(r=>r.id));
                  const keys=hand.map((_,i)=>hand.filter((_,j)=>i!==j).join(','));
                  samples.forEach((r,k)=>{
                    if(ready.has(r.id))keys.forEach((key,i)=>{
                      const m=neighbors[k];
                      m.set(key,Math.min(m.get(key)??Infinity,VALUE[hand[i]]));
                    });
                  });
                  hands.push({keys,p,ready});return;
                }
                for(let i=start;i<deck.ids.length;i++){
                  const id=deck.ids[i],n=hand.at(-1)===id?run+1:1;
                  visit([...hand,id],i,p*deck.probabilities[id]/n,n);
                }
              }
              visit([],0,120,0);
              check(hands.length===15504&&Math.abs(hands.reduce((t,h)=>t+h.p,0)-1)<1e-10,'hand mass');
              samples.forEach((r,k)=>{
                const actual=pantryOpeningOdds(deck,r);
                for(const [field,cap] of Object.entries({natural:0,ordinary:2,advanced:4,premium:7})){
                  const expected=hands.reduce((t,h)=>t+(h.ready.has(r.id)||h.keys.some(key=>neighbors[k].get(key)<=cap)?h.p:0),0);
                  check(Math.abs(actual[field]-expected)<1e-10,[r.id,field,actual[field],expected]);
                }
              });
              let count=0,locked=0;
              // Decode CSS percentages back to the source cell, including the partial last row.
              const {keys,cols,sha256}=PANTRY_ICONS, rows=Math.ceil(keys.length/cols);
              const probe=document.createElement('div');
              for(const [index,key] of keys.entries()){
                const id=key.split('/')[1];
                const art=key.startsWith('ui/')?pantryStamp(key):id.startsWith('raw')?ingredientArt(+id.slice(3)):menuIcon(pool.find(r=>r.id===id));
                probe.innerHTML=art;
                const stamp=probe.querySelector('.pantryStamp');
                check(stamp?.dataset.art===key,key);
                const css=stamp.style;
                check(css.backgroundImage.includes('pantry-icons.webp?v='+sha256),key+' source');
                check(css.backgroundSize===cols*100+'% '+rows*100+'%',key+' scale');
                const x=parseFloat(css.backgroundPositionX)*(cols-1)/100;
                const y=parseFloat(css.backgroundPositionY)*(rows-1)/100;
                check(Math.abs(x-index%cols)<.001&&Math.abs(y-Math.floor(index/cols))<.001,key+' crop');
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
                  const o=pantryOpeningOdds(next,r);
                  check(o.natural>0&&o.natural<=o.ordinary&&o.ordinary<=o.advanced&&o.advanced<=o.premium&&o.premium<=1,r.id);
                  count++;
                }
              }
              return [PANTRY_ICONS.keys.length,count,locked];
            }""")
            print('PASS opening odds 15504 hands',flush=True)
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
        p.tap('#pantryOpening summary')
        assert p.locator('#pantryOpening').is_visible()
        assert p.evaluate('currentPantryDeck()')==initial
        if not blocked and out:p.screenshot(path=out/'opening.png')
        p.tap('#pantryApply')
        p.tap('#soloStart')
        assert p.evaluate("dish('lobsterSeaRamen').need.every(i=>player.ingredientDeck.ids.includes(i))")
        assert not errors,errors
        print('PASS goal applied, blocked atlas',blocked,flush=True)
        p.close()
    browser.close()
