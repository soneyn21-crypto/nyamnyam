"""Check recipe preview sets against ingredient requirements for classic hands and each regional unlock."""
import shutil, sys
from urllib.parse import urlsplit,parse_qsl,urlencode
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    url=urlsplit(sys.argv[1])
    for lab,total in [(0,26334),(1,278256)]:
        page=browser.new_page()
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(url._replace(query=urlencode(dict(parse_qsl(url.query),recipeLab=lab))).geturl())
        page.wait_for_selector('#boot',state='detached')
        result=page.evaluate("""limit=>{
          beginGame('solo');if(modal)close();playing=false;
          const snapshot=JSON.stringify(player), recipes=[...RECIPE_POOL,...PANTRY];
          const covered=new Set();
          let count=0;
          function visit(hand,start){
            if(hand.length<5){
              for(let i=start;i<limit;i++)visit([...hand,i],i);
              return;
            }
            check(hand,1,1,false);
            count++;
          }
          function check(hand,stage,wave,recipeCombo){
            const s={...player,stageNo:1+Math.floor((stage-1)/30),levelNo:(stage-1)%30+1,
                     ingredientDeck:null,wave,recipeCombo};
            const actual=exchangeRecipeMap(s,hand);
            let size=0;
            for(const r of recipes){
              if(globalThis.soloCatalog&&(r.pantry ? ingredientStage[r.need[0]]>stage : opensAt(r)>stage))continue;
              if(r.hidden&&(wave<2||!recipeCombo))continue;
              if(!r.need.every(i=>hand.includes(i)&&(!r.pantry||hand.indexOf(i)!==hand.lastIndexOf(i))))continue;
              if(actual.get(r.id)!==r.name)throw Error('Missing '+r.id+' in '+hand);
              covered.add(r.id);
              size++;
            }
            if(size!==actual.size)throw Error('Unexpected recipe '+hand+' stage '+stage);
          }
          visit([],0);
          if(globalThis.soloCatalog&&covered.has('kimchiRice'))throw Error('early regional recipe');
          for(const r of recipes){
            const stage=globalThis.soloCatalog?opensAt(r):1;
            if(!Number.isFinite(stage))continue;
            const hand=r.need.slice();
            while(hand.length<5)hand.push(hand[0]);
            if(stage>1)check(hand,stage-1,2,true);
            if(r.hidden){check(hand,stage,1,true);check(hand,stage,2,false)}
            check(hand,stage,2,true);
            if(!covered.has(r.id))throw Error('unreachable '+r.id);
          }
          if(!covered.has('kimchiRice'))throw Error('missing regional recipe');
          if(JSON.stringify(player)!==snapshot||covered.size!==recipes.filter(r=>!globalThis.soloCatalog||Number.isFinite(opensAt(r))).length)throw Error('Mutation or missing recipe');
          return {count,recipes:covered.size};
        }""",30 if lab else 18)
        assert result['count']==total,result
        print('PASS',lab,result,flush=True)
        page.close()
    browser.close()
