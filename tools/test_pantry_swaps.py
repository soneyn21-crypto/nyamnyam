"""Check every manual swap button in the eight W1 starter previews."""
import json
from shutil import which
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':844,'height':390},has_touch=True)
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(sys.argv[1].split('?')[0]+'?ingredientDeck=1',timeout=60000)
    page.wait_for_selector('#boot',state='detached',timeout=45000)
    for key in ('guest','deploy','aiStart'):
        page.tap('#'+key)
    data=page.evaluate("""()=>{
      const initial=JSON.stringify(currentPantryDeck());
      const recipes=[...RECIPE_POOL,...PANTRY];
      const eligible=d=>new Set(recipes.filter(r=>r.need.every(i=>d.probabilities[i]>0)));
      const boss=set=>Array.from(set).some(r=>r.role==='보스');
      const result={buttons:0,warnings:0,evenTrades:0,strategies:0};
      const picker=document.querySelector('#pantryStrategy');
      const modes=Array.from(picker.options,o=>o.value).filter(Boolean);
      // The stock presets either lack boss dishes or have redundant paths.
      // Include a modified Korean deck where removing fish closes the last one.
      for(const name of [...modes,'fishOnly']){
        const strategy=name==='fishOnly'?'korean':name;
        if(name!=='fishOnly')result.strategies++;
        picker.value=strategy;
        picker.dispatchEvent(new Event('change'));
        let deck=PantryEngine.build({world:1,strategy});
        if(name==='fishOnly'){
          document.querySelector('[data-slot="0"]').click();
          document.querySelector('[data-swap="9"]').click();
          deck=PantryEngine.build({world:1,strategy,selected:[9,...deck.selected.slice(1)]});
        }
        const old=eligible(deck);
        for(let i=0;i<6;i++){
          document.querySelector('[data-slot="'+i+'"]').click();
          const buttons=document.querySelectorAll('[data-swap]');
          if(!buttons.length)throw Error('no candidates');
          for(const button of buttons){
            const selected=deck.selected.slice();
            selected[i]=Number(button.dataset.swap);
            const next=eligible(PantryEngine.build({world:1,strategy,selected}));
            const added=[...next].filter(r=>!old.has(r)).length;
            const lost=[...old].filter(r=>!next.has(r)).length;
            const warning=boss(old)&&!boss(next);
            const label=button.getAttribute('aria-label');
            if(!label.includes('추가 '+added+'종 · 제외 '+lost+'종')||
                label.includes('보스 특화 제외')!==warning||
                label.includes('목표 해제')||button.scrollWidth>button.clientWidth+1||
                button.scrollHeight>button.clientHeight+1)throw Error(strategy+' '+i+' '+label);
            result.buttons++;
            if(warning)result.warnings++;
            if(added===lost&&lost>0)result.evenTrades++;
          }
        }
      }
      if(initial!==JSON.stringify(currentPantryDeck()))throw Error('preview wrote to active deck');
      return result;
    }""")
    assert data['strategies']==8 and all(data.values()),data
    print('PASS swap matrix',json.dumps(data))
    browser.close()
