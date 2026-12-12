"""Paired R59 repeat-farming stress test. Only this lab spends spares automatically."""
import json,random,sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
from orchard_economy import games
from long_economy import long_projection
from commerce_catalog import inject
from pantry_study import load

TRADE="""if(cost){
      const ids=Object.keys(cards.state.cards);
      for(const from of ids){
        const a=cards.cardProgress(from);
        if(a.level!==5)continue;
        while(cards.state.cards[from]>cost){
          const to=ids.filter(id=>cards.acceptsCopy(id)&&cards.cardProgress(id).tier===a.tier)
              .sort((x,y)=>cards.cardProgress(x).missing-cards.cardProgress(y).missing)[0];
          if(!to)break;
          if(!cards.tradeSpare(from,to,cards.state.rev))throw Error('transfer');
          swaps++;
          if(cards.upgrade(to))upgrades++;
        }
      }
    }
    """


def main():
    script=long_projection()
    for a,b in [('({samples,players','({cost,samples,players'),('(wins<33?0:wins<66?1:2)*samples+',''),
                ('[15,30,60]','[30]'),("[1,2,'trial','week',3]",'[1,2]'),
                ('let postCapPulls=0','let swaps=0,postCapPulls=0'),
                ('if([1,7,30,90,180]',TRADE+'if([1,7,30,90,180]'),
                ('waste!==postCapPulls','waste+swaps*cost!==postCapPulls'),
                ('maxedCards:capped.length','swaps,waste,maxedCards:capped.length')]:
        script=inject(script,a,b)
    result={}
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        page=load(b,'http://127.0.0.1:8872/play/',False)
        sample=games(page,random.Random(591212).sample(range(1,2**32),300))
        original=page.evaluate('collectionCore.toString()')
        for cost in [0,5,10,20]:
            source=inject(original,'const spareCost='+str(page.evaluate('collectionLab.spareCost'))+';',f'const spareCost={cost or 10};')
            model=inject(script,' const pool=[...R,...PANTRY]',source+'\n const pool=[...R,...PANTRY]')
            r=page.evaluate(model,dict(cost=cost,samples=len(sample),players=16,seed=591212,overhead=30,games=sample))
            result[cost]=[dict(minutes=x['minutes'],speed=x['speed'],slot=x['slot'],rows=x['means']) for x in r['projections']]
            for i,series in enumerate(result[cost]):
                for row,ref in zip(series['rows'],result[0][i]['rows']):
                    for key in ['draws','earned','spent','xp','common','rare','advanced','matches','wins']:
                        assert row[key]==ref[key],(cost,i,key)
                last=series['rows'][-1]
                print(cost,series['speed'],series['slot'],*[last[k] for k in ['waste','swaps','upgrades','maxedCards']],flush=True)
        b.close()
    Path(sys.argv[1]).write_text(json.dumps(result,indent=2)+'\n')


if __name__=='__main__':
    main()
