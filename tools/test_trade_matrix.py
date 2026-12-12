"""Check recipe preview sets against ingredient requirements for every unordered hand."""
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
        result=page.evaluate("""()=>{
          beginGame('solo');if(modal)close();playing=false;
          const snapshot=JSON.stringify(player), recipes=[...RECIPE_POOL,...PANTRY];
          const covered=new Set();
          let count=0;
          function visit(hand,start){
            if(hand.length<5){
              for(let i=start;i<M.length;i++)visit([...hand,i],i);
              return;
            }
            const actual=exchangeRecipeMap(player,hand);
            let size=0;
            for(const r of recipes){
              if(!r.need.every(i=>hand.includes(i)&&(!r.pantry||hand.indexOf(i)!==hand.lastIndexOf(i))))continue;
              if(actual.get(r.id)!==r.name)throw Error('Missing '+r.id+' in '+hand);
              covered.add(r.id);
              size++;
            }
            if(size!==actual.size)throw Error('Unexpected recipe '+hand);
            count++;
          }
          visit([],0);
          if(JSON.stringify(player)!==snapshot||covered.size!==recipes.length)throw Error('Mutation or missing recipe');
          return {count,recipes:covered.size};
        }""")
        assert result['count']==total,result
        print('PASS',lab,result,flush=True)
        page.close()
    browser.close()
