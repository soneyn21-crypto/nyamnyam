"""1-1 seeded paired diagnosis of spare-space merge timing on s22 or later."""
import argparse
import json
from pathlib import Path
from shutil import which
from statistics import mean
from playwright.sync_api import sync_playwright
from pantry_study import load, paired, rate

SIM="""({seeds,id,policy})=>{
 mode='solo';economy='kill';
 const deck=id?pantryGoalDeck(currentPantryDeck(1),dish(id)):currentPantryDeck(1);
 return seeds.map(seed=>{
  const s=state(seed);player=s;ai=state(seed);
  Object.assign(s,{stageNo:1,levelNo:1,aiDelay:Infinity,ingredientDeck:deck,recipeDeck:[]});
  let negative=0,spare=0,loss=0,firstLoss=0;
  function action(){
   const offer=nextOffer(s);
   if(offer)return applyJoker(s,offer.choices[0].id);
   if(s.hand&&free(s)>=0){
    const list=deckCookingChoices(s,options(s));
    const choice=list.find(v=>v.r.id===id)||list[0];
    if(!cook(s,choice.r.id))throw Error('cook');
    return;
   }
   if(!s.hand&&roll(s))return;
   const space=free(s)>=0;
   if(policy==='full'&&space)return;
   const q=rankedMergeOptions(s)[0];
   if(!q)return;
   if(policy==='defer'&&space&&q.gain<=0&&!q.p.hidden&&!dish(q.p.id).sources)return;
   if(policy==='baseline'&&space&&!q.p.hidden&&q.gain<-.35&&s.coins>=rollCost(s))return;
   if(!merge(s,q.a,q.b,q.p))throw Error('merge');
   if(space)spare++;
   if(q.gain<0&&space){negative++;loss+=q.delta;if(s.merges===1)firstLoss++}
  }
  for(let i=0;i<2110&&s.status==='live';i++){
   step(s,.1,true);
   if(i%16===0&&s.status==='live')action();
  }
  if(s.status==='live')throw Error('timeout');
  const won=s.status==='won';
  return {won,negative,firstLoss,spare,loss,merges:s.merges,cooks:s.cooks,
    deadline:!won&&s.time>=209.9,boss:!won&&s.enemies.some(e=>e.type==='boss'),
    remaining:s.enemies.length,hp:s.enemies.reduce((n,e)=>n+e.hp,0),time:s.time};
 });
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
        for target in ['',*targets]:
            rows=result['targets'][target or 'korean']={}
            for policy in ['baseline','defer','full']:
                games=page.evaluate(SIM,dict(id=target,seeds=seeds,policy=policy))
                wins=[g['won'] for g in games]
                if policy=='baseline':
                    baseline=wins
                rows[policy]=dict(wins=rate(wins),pairedWins=paired(wins,baseline),
                    averages={k:mean(g[k] for g in games) for k in games[0] if k!='won'})
                print(target,policy,sum(wins),rows[policy]['averages'],flush=True)
            args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
        browser.close()


if __name__=='__main__':
    main()
