"""Assess visible solo choices across two consecutive hands, with no auto-merge."""
from pathlib import Path
import json
from statistics import mean
import sys
from shutil import which
from playwright.sync_api import sync_playwright
from pantry_study import load

TRIAL=r"""({seeds,lab})=>{
 const rows=[];
 for(const seed of seeds){
  const s=state(seed);player=s;
  Object.assign(s,{stageNo:1,levelNo:1,aiDelay:Infinity,recipeDeck:[],chef:makeChef('none')});
  if(lab)s.ingredientDeck=currentPantryDeck(1);
  if(!roll(s))throw Error('opening');
  const hand=s.hand.slice(),first=deckCookingChoices(s,options(s));
  const measure=t=>{
    const food=options(t).filter(r=>!r.id.startsWith('raw'));
    return {food:food.length,roles:new Set(food.map(r=>r.role)).size,cost:s.coins-t.coins};
  };
  const current=measure(s),actions={current};
  const recommended=bestExchangeRank(s,0);
  if(recommended){
    const t={...s,hand:hand.slice()};
    if(!exchange(t,recommended.slot,recommended.material,0))throw Error('invalid recommendation');
    actions.rankTrade=measure(t);
  }else actions.rankTrade=current;
  const alt=openingFoodTrade(s,recommended);
  if(alt){
    if(current.food||actions.rankTrade.food)throw Error('redundant guide');
    const t={...s,hand:hand.slice()};
    if(!exchange(t,alt.slot,alt.material,0)||rankStrength(rankKey(t.hand))<rankStrength(rankKey(hand))
       ||!options(t).some(r=>r.name===alt.recipe&&!r.id.startsWith('raw')))throw Error('invalid comparison');
    actions.foodTrade=measure(t);
  }else actions.foodTrade=actions.rankTrade;
  const keep=hand.findIndex(i=>VALUE[i]===Math.max(...hand.map(j=>VALUE[j])));
  for(const [key,hold] of [['reroll',[]],['oneHold',[keep]]]){
    const t={...s,hand:hand.slice(),hold};
    if(!reroll(t)||hold.some(i=>t.hand[i]!==hand[i]))throw Error(key);
    actions[key]=measure(t);
  }
  // An upper bound on role breadth only. Keep the original when no action improves it.
  let best=current;
  for(let i=0;i<5;i++)for(const m of (s.ingredientDeck?.ids||M.map((_,j)=>j))){
    const t={...s,hand:hand.slice()};
    if(exchange(t,i,m,0)){
      const score=measure(t);
      if(score.roles>best.roles)best=score;
    }
  }
  actions.optionalTrade=best;
  if(hand.join()!==s.hand.join())throw Error('mutated baseline');
  if(!cook(s,first[0].r.id))throw Error('first cook');
  if(!roll(s))throw Error('second roll');
  const second=deckCookingChoices(s,options(s));
  const paths=secondCookPaths(s,second);
  const label=id=>roleName(dish(id).role).split(' · ')[0];
  let changed=0;
  const candidates=second.map(c=>{
    const trial={...s,hand:s.hand.slice(),board:s.board.slice(),claimed:[],jokerQueue:[]};
    if(!cook(trial,c.r.id))throw Error('candidate not cookable');
    const result=preview(trial,0,1),displayed=paths.get(c.r.id);
    if(result&&!result.hidden){
      if(displayed?.id!==result.id||displayed.grade!==result.grade)throw Error('wrong path');
      if(displayed.initial!==label(s.board[0].id)||displayed.result!==label(result.id))throw Error('role mismatch');
      if(displayed.initial!==displayed.result)changed++;
      return result.id;
    }
    if(displayed)throw Error('hidden or impossible path');
    return null;
  });
  const available=candidates.filter(Boolean);
  rows.push({actions,changed,n:first.length,food:current.food,roles:current.roles,
   alt:second.length-1,merges:available.length,results:new Set(available).size,
   otherOnly:!candidates[0]&&available.length>0,guardian:available.some(id=>dish(id).sources),
   key:hand.join(','),id:first[0].r.id,second:s.hand.join(',')});
 }
 return rows;
}"""


def main():
    root=Path(sys.argv[1])
    seeds=json.loads((root/'r47/results.json').read_text())['seeds']
    samples={}
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        for lab in [False,True]:
            p=load(b,'http://127.0.0.1:8872/play/',lab)
            rows=p.evaluate(TRIAL,dict(seeds=seeds,lab=lab))
            p.close()
            stats=dict(n=len(rows),distinct=len({r['key'] for r in rows}),
                       rawOnly=sum(not r['food'] for r in rows),multiFood=sum(r['food']>1 for r in rows),
                       multiRole=sum(r['roles']>1 for r in rows),canMerge=sum(r['merges']>0 for r in rows),
                       differentResults=sum(r['results']>1 for r in rows),
                       otherOnly=sum(r['otherOnly'] for r in rows),guardian=sum(r['guardian'] for r in rows))
            stats['rawRescued']=sum(r['food']==0 and r['actions']['rankTrade']['food']>0 for r in rows)
            stats['extraTrades']=sum(r['actions']['rankTrade']!=r['actions']['foodTrade'] for r in rows)
            stats['shownPaths']=sum(r['merges'] for r in rows)
            stats['roleChanges']=sum(r['changed'] for r in rows)
            stats['mixedRoles']=sum(0<r['changed']<r['merges'] for r in rows)
            stats['verified']=sum(r['alt']+1 for r in rows)
            stats['actions']={}
            for action in rows[0]['actions']:
                values=[r['actions'][action] for r in rows]
                stats['actions'][action]=dict(
                    rawOnly=sum(v['food']==0 for v in values),
                    multiRole=sum(v['roles']>1 for v in values),
                    more=sum(v['roles']>r['roles'] for v,r in zip(values,rows)),
                    fewer=sum(v['roles']<r['roles'] for v,r in zip(values,rows)),
                    meanCost=mean(v['cost'] for v in values))
            print(lab,stats,flush=True)
            stats['examples']=[r for r in rows if r['otherOnly']][:4]
            samples['deck' if lab else 'standard']=stats
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(samples,indent=2)+'\n')


if __name__=='__main__':
    main()
