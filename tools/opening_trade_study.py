"""Paired bot experiment restricted to first hands without a cooked dish."""
from pathlib import Path
from shutil import which
from statistics import mean
import sys
import json
from playwright.sync_api import sync_playwright
from pantry_study import load, paired
from pantry_hero_study import scenario


def experiment():
    src=scenario()
    for old,new in [
        ('seeds,id,policy,hero,reserve','seeds,id,policy,hero,reserve,lab,trade'),
        ('const deck=id?pantryGoalDeck(currentPantryDeck(1),dish(id)):currentPantryDeck(1);',
         'const deck=lab?currentPantryDeck(1):null;'),
        ('let negative=0', '''let first=null;
  let negative=0'''),
        ('const list=deckCookingChoices(s,options(s));', '''if(!s.cooks&&!first){
      const hasDish=t=>options(t).some(r=>!r.id.startsWith('raw'));
      if(hasDish(s))return;
      const rankPlan=bestExchangeRank(s,0);
      const valid=rankPlan&&hasDish({...s,hand:rankPlan.hand});
      let plan=rankPlan;
      if(!valid){
        plan=null;
        for(let i=0;i<5;i++)for(const j of (deck?.ids||M.map((_,k)=>k))){
          const t={...s,hand:s.hand.slice()};
          if(!exchange(t,i,j,0)||!hasDish(t))continue;
          const top=deckCookingChoices(t,options(t)).find(c=>!c.r.id.startsWith('raw'));
          const strength=rankStrength(rankKey(t.hand));
          if(!plan||strength>plan.strength||strength===plan.strength&&top.score>plan.utility)
            plan={slot:i,material:j,strength,utility:top.score};
        }
      }
      const action=trade==='rank'?rankPlan:trade==='food'?plan:null;
      first={seed,raw:s.hand.slice(),valid:!!valid,rankExists:!!rankPlan,
        cost:action?exchangeCost(s,0):0,rankBefore:rankKey(s.hand)};
      if(action&&!exchange(s,action.slot,action.material,0))throw Error('invalid action');
      first.rankAfter=rankKey(s.hand);
      first.lowered=rankStrength(first.rankAfter)<rankStrength(first.rankBefore);
      first.food=hasDish(s);
    }
    const list=deckCookingChoices(s,options(s));
    if(!s.cooks)first.dish=list[0].r.id;'''),
        ('if(i%16===0&&s.status', '''if(!s.cooks&&s.hand&&options(s).some(r=>!r.id.startsWith('raw')))return null;
   if(i%16===0&&s.status'''),
        ('return {won,afterSpawn','return {first,won,afterSpawn')
    ]:
        assert src.count(old)==1,old
        src=src.replace(old,new)
    return src


def main():
    root=Path(sys.argv[1])
    seeds=json.loads((root/'r47/results.json').read_text())['seeds']
    report={}
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        for lab in [False,True]:
            page=load(b,'http://127.0.0.1:8872/play/',lab)
            runs={}
            for trade in ['none','rank','food']:
                result=page.evaluate(experiment(),dict(seeds=seeds,lab=lab,trade=trade,id='',hero='none',
                                                         reserve=False,policy='defer'))
                runs[trade]=[g for g in result if g]
            base=runs['none']
            rows={}
            for key,group in runs.items():
                assert [(g['first']['seed'],g['first']['raw']) for g in group]==[
                    (g['first']['seed'],g['first']['raw']) for g in base]
                rows[key]=dict(n=len(group),won=sum(g['won'] for g in group),
                    cooked=sum(not g['first']['dish'].startswith('raw') for g in group),
                    lower=sum(g['first']['lowered'] for g in group),
                    cost=mean(g['first']['cost'] for g in group),
                    diff=paired([g['won'] for g in group],[g['won'] for g in base]))
            missing=[g['first'] for g in runs['food'] if not g['first']['valid']]
            report['deck' if lab else 'standard']=dict(rows=rows,exceptions=missing)
            print(lab,rows,flush=True)
            page.close()
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
