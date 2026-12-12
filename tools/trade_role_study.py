"""Compare cooking now vs buying a higher rank when a cookable role disappears."""
import json
import sys
from collections import Counter
from pathlib import Path
from statistics import mean
from shutil import which
from playwright.sync_api import sync_playwright
from pantry_study import load, paired
from pantry_hero_study import scenario


def simulation():
    code=scenario()
    replacements=[
        ('seeds,id,policy,hero,reserve','seeds,id,policy,hero,reserve,lab,buy'),
        ('const deck=id?pantryGoalDeck(currentPantryDeck(1),dish(id)):currentPantryDeck(1);',
         'const deck=lab?currentPantryDeck(1):null;'),
        ('let negative=0','let info,skip=false;let negative=0'),
        ('const list=deckCookingChoices(s,options(s));','''if(!s.cooks){
      const plan=bestExchangeRank(s,0);
      if(!plan){skip=true;return}
      const a=exchangeRecipeMap(s,s.hand),b=exchangeRecipeMap(s,plan.hand);
      const roles=map=>new Set(Array.from(map.keys(),id=>roleName(dish(id).role).split(' · ')[0]));
      const before=roles(a),after=roles(b);
      const lost=[...before].filter(v=>!after.has(v));
      const gained=[...after].filter(v=>!before.has(v));
      const div=document.createElement('div');
      div.innerHTML=exchangeRecipeDelta(a,b);
      for(const [key,expected] of [['added',gained],['removed',lost]]){
        const marked=[...div.querySelectorAll('.'+key+' .tradeRole')].map(el=>el.textContent.slice(1,-1));
        if(marked.sort().join()!==expected.sort().join())throw Error('role mismatch');
      }
      if(!lost.length){skip=true;return}
      info={seed,lost,gained,hand:s.hand.slice(),before:tradeBonus(s,s.hand),
        after:tradeBonus(s,plan.hand),cost:exchangeCost(s,0)};
      if(buy&&!exchange(s,plan.slot,plan.material,0))throw Error('invalid trade');
    }
    const list=deckCookingChoices(s,options(s));
    if(!s.cooks)info.dish=list[0].r.id;'''),
        ('if(i%16===0&&s.status', '''if(skip)return null;
   if(i%16===0&&s.status'''),
        ('return {won,afterSpawn','return {info,won,afterSpawn')]
    for old,new in replacements:
        assert code.count(old)==1,old
        code=code.replace(old,new)
    return code


def main():
    seeds=json.loads((Path(sys.argv[1])/'r47/results.json').read_text())['seeds']
    report={}
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        for lab in (False,True):
            page=load(browser,'http://127.0.0.1:8872/play/',lab)
            runs=[]
            for buy in (False,True):
                games=page.evaluate(simulation(),dict(seeds=seeds,id='',hero='none',policy='defer',
                                                      reserve=False,lab=lab,buy=buy))
                runs.append([g for g in games if g])
            keep,trade=runs
            assert keep and [g['info']['seed'] for g in keep]==[g['info']['seed'] for g in trade]
            summary=dict(total=len(seeds),risk=len(keep),
                lost=Counter(r for g in keep for r in g['info']['lost']),
                wins=[sum(g['won'] for g in run) for run in runs],
                cooks=[mean(g['cooks'] for g in run) for run in runs],
                comparison=paired([g['won'] for g in trade],[g['won'] for g in keep]))
            print(lab,summary,flush=True)
            summary['cases']=[dict(**a['info'],afterDish=b['info']['dish'],wins=[a['won'],b['won']])
                              for a,b in zip(keep,trade)]
            report['deck' if lab else 'standard']=summary
            page.close()
        browser.close()
    Path(sys.argv[2]).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
