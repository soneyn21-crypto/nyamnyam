"""Paired 1-1 five-ingredient dish pursuit using the real browser battle and advice."""
import argparse
import json
from pathlib import Path
from shutil import which
from statistics import mean
from playwright.sync_api import sync_playwright
from pantry_study import load, rate, paired

TRIAL = """({id,seeds,policy})=>{
 mode='solo'; economy='kill';
 const r=dish(id), deck=pantryGoalDeck(currentPantryDeck(1),r);
 if(!deck||r.need.length!==5)throw Error(id);
 function run(seed){
  const s=state(seed);player=s;ai=state(seed);
  Object.assign(s,{stageNo:1,levelNo:1,aiDelay:Infinity,ingredientDeck:deck,recipeDeck:[]});
  const stats={hands:0,near:0,shortCoins:0,noTrade:0,trades:0,wild:0,tickets:0,
    spent:0,retries:0,cooked:0,first:null};
  function decide(){
   const offer=nextOffer(s);
   if(offer)return applyJoker(s,offer.choices[0].id);
   if(!s.hand&&roll(s)){stats.hands++;return}
   if(!s.hand||free(s)<0)return mergeAIAvailable(s);
   const missing=recipeDeficit(r,s.hand);
   if(!missing.length){
    if(!cook(s,id))throw Error('cook '+id);
    stats.first??=+s.time.toFixed(1);stats.cooked++;return;
   }
   if(missing.length<=2){
    if(s.rerollCount===0&&!s.exchanged)stats.near++;
    const a=pantryAdvice(s,r);
    if(missing.length===1&&!a?.methods.length)stats.noTrade++;
    if(!a?.methods.length&&canReroll(s)&&!a?.odds)stats.shortCoins++;
    if(policy!=='natural'&&a?.methods.length){
     const method=a.methods[0],before=s.coins;
     if(method===-1){
      if(s.joker!=='wild'||s.hold.includes(a.slot))throw Error('wild');
      s.hand[a.slot]=missing[0];s.joker=null;stats.wild++;
     }else{
      if(!exchange(s,a.slot,missing[0],method))throw Error('trade');
      if(method)stats.tickets++;
     }
     if(recipeDeficit(r,s.hand).length)throw Error('incomplete');
     stats.spent+=before-s.coins;stats.trades++;return;
    }
    if(policy==='retry'&&a?.odds&&s.rerollCount<3&&s.coins>=a.cost+rollCost(s)){
     s.hold=a.hold.slice();
     const before=s.coins;
     if(!reroll(s))throw Error('reroll');
     stats.spent+=before-s.coins;stats.retries++;return;
    }
   }
   const pick=deckCookingChoices(s,options(s))[0];
   if(!pick||!cook(s,pick.r.id))throw Error('fallback');
  }
  for(let i=0;i<2110&&s.status==='live';i++){
   step(s,.1,true);
   if(i%16===0&&s.status==='live')decide();
  }
  if(s.status==='live'||stats.hands<s.cooks)throw Error('state');
  return {...stats,won:s.status==='won',cooks:s.cooks};
 }
 return seeds.map(run);
}"""


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path)
    parser.add_argument('--games',type=int,default=100)
    parser.add_argument('--port',type=int,default=8872)
    args=parser.parse_args()
    if args.games<1: parser.error('games must be positive')
    seeds=[(20261212+i*2654435761)%2**32 for i in range(args.games)]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=load(browser,f'http://127.0.0.1:{args.port}/play/',True)
        targets=page.evaluate("RECIPE_POOL.filter(r=>r.need.length===5).map(r=>r.id)")
        result=dict(build=page.locator('.top .tag').first.text_content(),seeds=seeds,targets={})
        for target in targets:
            rows=result['targets'][target]={}
            for policy in ['natural','trade','retry']:
                games=page.evaluate(TRIAL,dict(id=target,seeds=seeds,policy=policy))
                wins=[g['won'] for g in games]
                hits=[g['cooked']>0 for g in games]
                if policy=='natural':
                    baseline=wins
                rows[policy]=dict(wins=rate(wins),target=rate(hits),pairedWins=paired(baseline,wins),
                    hitTimes=[g['first'] for g in games if g['first'] is not None],
                    averages={k:mean(g[k] for g in games) for k in games[0] if k not in ('first','won')})
                print(target,policy,sum(hits),sum(wins),rows[policy]['averages'],flush=True)
            args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
        browser.close()


if __name__=='__main__':
    main()
