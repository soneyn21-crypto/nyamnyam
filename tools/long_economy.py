"""Extend R32 battle resampling to day 180 using the live collection/gear functions.
python tools/long_economy.py /path/to/R32/ECONOMY_SIMULATION.json /tmp/economy
"""
from pathlib import Path
import argparse
import hashlib
import json
import shutil

from playwright.sync_api import sync_playwright

if __package__:
    from .commerce_catalog import engine, inject, local
else:
    from commerce_catalog import engine, inject, local


def long_projection():
    # Keep the same combat samples and spending order to make days 1–30 comparable.
    script=engine()
    start=script.index(' const games=[]')
    end=script.index(' const pool=[...R,...PANTRY]',start)
    script=script[:start]+script[end:]
    for old,new in [
        ('samples,players,seed,overhead','samples,players,seed,overhead,games'),
        ('rankCounts,coinSpend,games,projections','projections'),
        ('day<=30','day<=180'),
        ('day 30','day 180'),
        ('[1,7,30]', '[1,7,30,90,180]'),
        ('const first={},seen=', 'let postCapPulls=0;const first={},seen='),
        ('draws++;spent+=','if(p.level===5)postCapPulls++;draws++;spent+='),
        ('if(!r.duplicate)owned[p.tier]++;', '''if(!r.duplicate){
          owned[p.tier]++;
          const unique=owned[0]+owned[1]+owned[2];
          // Legacy R32 collection milestone before 806ed5a removed preferred decks.
          if(unique===12)mark('deckReady');
          if(unique===pool.length)mark('allCards');
       }'''),
        ("'evolution','guardian','allGuardiansSeen'","'evolution','guardian','allGuardiansSeen','deckReady','allCards'"),
        ('rows.push({day,matches', '''const capped=Object.keys(cards.state.levels).filter(id=>cards.state.levels[id]===5);
       const waste=capped.reduce((sum,id)=>sum+cards.state.cards[id]-1,0);
       if(waste!==postCapPulls)throw Error('surplus duplicate mismatch');
       rows.push({deckReady:Number(owned[0]+owned[1]+owned[2]>=12),maxedCards:capped.length,postCapPulls,
         duplicates:draws-owned[0]-owned[1]-owned[2],allCards:Number(owned[0]+owned[1]+owned[2]===pool.length),
         day,matches'''),
    ]:
        script=inject(script,old,new)
    return script


CHECKS="""seed=>{
 const pool=[...R,...PANTRY],newCore=(rng=()=>0)=>collectionCore(pool,rng,()=>0);
 const core=newCore(), tests=[];
 const assert=(ok,label)=>{if(!ok)throw Error(label);tests.push(label)};
 const baskets={};
 for(const key of Object.keys(core.slots)){
   let n=seed; const random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
   const c=newCore(random),slot=c.slots[key],count=10000;
   c.state.tokens=count*slot.cost;
   const pulls=[0,0,0];let forced=0,duplicates=0;
   for(let i=0;i<count;i+=10){
     let pity=c.state.pity;
     const q=c.quote(key),seq=c.drawMany(q.id,10);
     if(!seq||seq.length!==10)throw Error('invalid receipt count');
     if(c.draw(q.id)!==null)throw Error('duplicate quote');
     for(const r of seq){
       const tier=c.cardProgress(r.id).tier;
       pulls[tier]++;duplicates+=Number(r.duplicate);
       if(slot.high&&pity===9){forced++;if(tier!==2)throw Error('guarantee missed')}
       if(slot.high)pity=tier===2?0:pity+1;
     }
     if(pity!==c.state.pity)throw Error('pity mismatch');
   }
   assert(c.state.tokens===0&&c.state.mileage===(slot.high?count:0),key+' balance and mileage');
   const before=JSON.stringify(c.state);
   assert(!c.drawMany(c.quote(key).id,10)&&JSON.stringify(c.state)===before,key+' no partial debit');
   baskets[key]={count,pulls,forced,duplicates,cost:slot.cost,observedRareRate:pulls[2]/count};
 }
 const high=newCore();
 high.state.pity=9;
 high.draw(high.quote('me').id);
 assert(high.state.pity===9,'basic pull preserves high pity');
 const h=high.draw(high.quote('dad').id);
 assert(high.cardProgress(h.id).tier===2&&high.state.pity===0,'high pity reset after rare');
 high.state.mileage=19;
 assert(!high.exchange(h.id)&&high.state.mileage===19,'reject exchange below 20');
 high.state.mileage=20;
 const copies=high.cardProgress(h.id).cards;
 assert(high.exchange(h.id)&&high.cardProgress(h.id).cards===copies+1&&high.state.mileage===0&&!high.exchange(h.id),'one 20 mileage exchange');
 const hero=heroGrowthCore(),keys=hero.slots.map(([key])=>key);
 const loadouts=[];
 function walk(i,list){
   if(i===keys.length){
     const h=heroGrowthCore();h.st.xp=540;
     for(const id of list)if(!h.equip(id))throw Error('gear not equippable');
     loadouts.push({items:list,stats:h.stats()});return;
   }
   for(const item of hero.items.filter(v=>v.slot===keys[i]))walk(i+1,[...list,item.id]);
 }
 walk(0,[]);
 const envelopes={};
 for(const k of Object.keys(loadouts[0].stats)){
   const vals=loadouts.map(x=>x.stats[k]),lower=['interval','cooldown'].includes(k);
   const best=lower?Math.min(...vals):Math.max(...vals),tops=loadouts.filter(x=>x.stats[k]===best);
   envelopes[k]={min:Math.min(...vals),max:Math.max(...vals),best,count:tops.length,
       presentInEveryTop:tops[0].items.filter(id=>tops.every(x=>x.items.includes(id)))};
 }
 const levelCurve=[];
 for(let xp=0;xp<=540;xp+=60){
   const h=heroGrowthCore();h.st.xp=xp;
   const stats=h.autoEquip();
   levelCurve.push({xp,level:h.level(),stats,equipped:h.st.equipped,points:h.points()});
 }
 hero.st.xp=540;
 for(const k of Object.keys(hero.st.invest)){
   for(let i=0;i<6;i++)if(!hero.train(k))throw Error('training failed');
   assert(!hero.train(k),k+' rejects seventh point');
 }
 const trained=hero.autoEquip();
 return {build:document.querySelector('.top .tag').textContent,tests,baskets,
  gear:{untrainedFullSets:loadouts.length,envelopes,levelCurve,trainedAuto:trained,
    limitation:'All equipment combinations at level 10 without training. Extremes by stat do not predict deck win rates.'}};
}"""


def derive(baseline,result,audit):
    # From a fresh counter, every non-rare advances exactly one pity state.
    # Compare dependent high pulls against their own finite-horizon expectation.
    for key,row in audit['baskets'].items():
        odds=baseline['baskets'][key]
        prob=odds['tiers'][2]/1_000_000
        counter=[1.]+[0.]*9
        rare=forced=0.
        for n in range(row['count']):
            guarantee=counter[9] if odds['high'] else 0.
            hit=guarantee+(1-guarantee)*prob
            rare+=hit
            forced+=guarantee
            if odds['high']:
                counter=[hit]+[(1-prob)*p for p in counter[:9]]
        row.update(baseRare=prob,expectedForced=round(forced,4),
                   expectedRareRate=round(rare/row['count'],7),
                   rareAtLeastOnceInFreshTen=1. if odds['high'] else round(1-(1-prob)**10,7))
    result['speedComparison']=[]
    index={(s['minutes'],s['slot'],s['speed']):s for s in result['projections']}
    for s in result['projections']:
        base=index[s['minutes'],s['slot'],2]
        for r,b in zip(s['means'],base['means']):
            r['postCapShare']=round(r['postCapPulls']/r['draws'],5) if r['draws'] else None
            if s['speed']==2 or r['day']<90:
                continue
            result['speedComparison'].append({
                'minutes':s['minutes'],'slot':s['slot'],'speed':s['speed'],'day':r['day'],
                'earnedRatioVs2':round(r['earned']/b['earned'],4) if b['earned'] else None,
                'maxedCardsDeltaVs2':round(r['maxedCards']-b['maxedCards'],2),
                'surplusCopiesDeltaVs2':round(r['postCapPulls']-b['postCapPulls'],2)})
    return result,audit


def simulate(baseline):
    assumptions=baseline['assumptions']
    samples=assumptions['samplesPerStage']
    games=baseline['games']
    if [g["stage"] for g in games]!=[s for s in ('1-1','5-5','10-10') for _ in range(samples)]:
        raise ValueError('R32 sample bands changed')
    params=dict(samples=samples,players=assumptions['playersPerScenario'],games=games,
                seed=assumptions['seed'],overhead=assumptions['overheadSeconds'])
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(service_workers='block')
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.route('**/*',local)
        page.goto('http://localhost/play/', wait_until='domcontentloaded')
        page.wait_for_selector('#boot',state='detached')
        audit=page.evaluate(CHECKS,params['seed'])
        result=page.evaluate(long_projection(),params)
        browser.close()
    result['build']=audit['build']
    result['sourceBattleBuild']=baseline['build']
    result['assumptions']['excess']='Post-cap duplicate copies count only. Mileage stays unused, so no mileage exchanges.'
    result['assumptions']['limitations']='Fixed R32 combat sample. No real user cohort, paid transaction, random login bonus, turnover or bonus-event model.'
    return derive(baseline,result,audit)


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('baseline',type=Path)
    cli.add_argument('output',type=Path)
    args=cli.parse_args()
    source=args.baseline.read_bytes()
    result,audit=simulate(json.loads(source))
    result['baselineSHA256']=hashlib.sha256(source).hexdigest()
    args.output.mkdir(exist_ok=True,parents=True)
    for name,data in [('LONG_ECONOMY',result),('GACHA_EQUIPMENT_AUDIT',audit)]:
        (args.output/(name+'.json')).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
        print(name,data['build'])
