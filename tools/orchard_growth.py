"""Estimate 1-4/5 after one clear per earlier stage. Compare opt-in bonuses."""
from pathlib import Path
import json,random,sys
from shutil import which
from playwright.sync_api import sync_playwright
from orchard_curve import summary
from commerce_catalog import inject
from pantry_study import load
from r34_timeout import TRIALS


def main():
    seeds=random.Random(591212).sample(range(1,2**32),300)
    report={'seeds':seeds,'stages':{}}
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        p=load(b,'http://127.0.0.1:8872/play/',False)
        for level in (4,5):
            actor="""const hero=heroGrowthCore();
            let n=seed;
            const c=collectionCore([...R,...PANTRY],()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296));
            c.free();
            for(let i=1;i<s.levelNo;i++){
              const owner={status:'won',time:180,cooks:15,chef:{id:'loki'}};
              if(!c.matchReward(owner,'win')||!hero.award(owner,'win'))throw Error('payout');
            }
            hero.autoEquip();
            while(hero.train('power')){}
            while(c.state.tokens>=c.slots.me.cost){
              const r=c.draw(c.quote('me').id);c.upgrade(r.id);
            }
            collectionSnapshot=plan.cards?{...c.state.levels}:{};
            s.chef=makeChef(plan.hero,plan.growth?hero.stats():null);"""
            src=inject(TRIALS,'s.levelNo=1;',f's.levelNo={level};')
            src=inject(src,'if(plan.hero)s.chef=makeChef(plan.hero);',actor)
            for name,growth,cards in [('off',False,False),('hero',True,False),('both',True,True)]:
                plan=dict(hero='loki',trade=True,emptyDeck=True,growth=growth,cards=cards)
                rows=p.evaluate(src,dict(seeds=seeds,policy='ranked',plan=plan))['trials']
                if not growth:base=rows
                r=summary(rows,base)
                report['stages'][f'{level}/{name}']=r
                print(level,name,r['clear']['success'],r['lossWith'],flush=True)
        b.close()
    Path(sys.argv[1]).write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    main()
