"""Export shop, progression, AI and local versus facts from the local play build.
python tools/commerce_catalog.py /tmp/commerce [--samples 16 --players 12]
Uses disposable browser storage. No external requests or purchases.
"""
import argparse
import inspect
import json
from pathlib import Path
import shutil
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
if __package__:
    from . import simulate_growth, rating_lab, duel_lab
else:
    import simulate_growth, rating_lab, duel_lab

ROOT = Path(__file__).resolve().parents[1]


def inject(text, anchor, replacement):
    if text.count(anchor) != 1:
        raise ValueError(f'Expected one source anchor: {anchor}')
    return text.replace(anchor, replacement)


def local(route):
    uri=urlsplit(route.request.url)
    path=(ROOT / uri.path.lstrip('/')).resolve()
    if path.is_dir():
        path /= 'index.html'
    if uri.hostname!='localhost' or not path.is_relative_to(ROOT/'play') or not path.is_file():
        route.abort()
        return
    # Observe the exact arrays used to build UI, in the disposable page only.
    if path.name in ('shop.js','themes.js'):
        if path.name=='shop.js':
            anchor='const filters=document.createElement'
            data='window.__shop={items,credits,guides:guideItems()};'
        else:
            anchor='const find=id=>manifest.find'
            data='window.__themes=manifest;'
        route.fulfill(body=inject(path.read_text(),anchor,data+anchor),content_type='text/javascript')
    else:
        route.fulfill(path=path)


def engine():
    # Use the existing simulator's actual AI matches, calendar and spending loop.
    code=simulate_growth.ENGINE
    for anchor,repl in [
        ('project(runs,minutes,slot,speed,index)', 'project(runs,minutes,slot,plan,index)'),
        ('elapsed=(day-1)*minutes;', '''const speed=plan==='trial'?(day===1?3:2):plan==='week'?(day<=7?3:2):plan;
     elapsed=(day-1)*minutes;'''),
        ('for(const speed of [1,2])', "for(const speed of [1,2,'trial','week',3])"),
        ('equipment:Object.keys', '''deckReady:Number(Object.keys(cards.state.cards).length>=COLLECTION_DECK_LIMIT),
         equipment:Object.keys'''),
        ('return {assumptions:{seed,', '''return {assumptions:{
    deckReady:'fraction owning at least '+COLLECTION_DECK_LIMIT+' distinct cards; does not infer an optimal deck',
    speedPolicy:'1, 2 free. trial models first day 3x then 2x. week models a hypothetical first seven days at 3x then 2x. 3 is a hypothetical permanent comparison. No paid cohort.',
    seed,''')]:
        code=inject(code,anchor,repl)
    return code


EXTRACT = """({seed,count})=>{
 const gear=heroGrowthCore(), core=collectionCore([...R,...PANTRY]);
 const products=__shop.items.map(({art,...v})=>({...v,status:'trialShop',preview:true,limit:1,equip:v.group,contents:v.detail,
   duration:'page',restore:'none',affordableInitially:v.price<=__shop.credits[v.currency]}));
 for(const guide of __shop.guides){
   const entry=core.catalog.find(c=>'guide-'+c.id===guide.id);
   const speed=entry?.id==='speed',free=guide.id==='freeTokens',mock=!!entry?.mock;
   products.push({...guide,catalogId:entry?.id??null,contents:entry?.desc??guide.detail,
     status:speed?'freeTrial':free?'claim':mock?'mockRecord':'information',
     limit:speed||free||mock?1:null,duration:speed?SPEED_DAY/3600000+' h':null,
     restore:free||mock?'collectionLocal':speed?'browserTrial':'none',
     preview:false,equip:null,price:null,currency:null});
 }
 const baskets={};
 for(const [key,v] of Object.entries(core.slots)){
   let n=seed,random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
   const c=collectionCore([...R,...PANTRY],random,()=>0), tiers=[0,0,0],base=c.odds(key);
   for(const item of base)tiers[c.cardProgress(item.id).tier]+=item.ppm;
   c.state.pity=9;
   const pity=c.odds(key);
   const observed=[0,0,0];
   c.state.tokens=count*v.cost+10*v.cost;
   for(let i=0;i<count;i++){
     c.state.pity=0; // conditional base distribution, no guarantee
     const draw=c.draw(c.quote(key).id);
     observed[c.cardProgress(draw.id).tier]++;
   }
   c.state.pity=9;
   const receipts=c.drawMany(c.quote(key).id,10);
   baskets[key]={...v,base,tiers,pityAtNine:pity,observed,count,
      forcedBatchFirst:c.cardProgress(receipts[0].id).tier,batch:receipts.length};
 }
 const rewards={};
 for(const [scenario,result,status] of [['win','win','won'],['loss','loss','lost'],
     ['drawCleared','draw','won'],['drawEliminated','draw','lost']]){
   const owner={status,time:31,cooks:1,chef:{id:'loki'}},before=core.state.tokens;
   core.matchReward(owner,result);
   rewards[scenario]={tokens:core.state.tokens-before,xp:gear.award(owner,result),
     repeat:core.matchReward(owner,result),repeatXP:gear.award(owner,result)};
 }
 const costs=[],item=core.list[0].id;
 core.state.cards[item]=100;
 while(core.cardProgress(item).ready){costs.push(core.cardProgress(item).cost);core.upgrade(item)}
 const table={};
 mode='ai';
 for(const x of ['live','lost','won'])for(const y of ['live','lost','won']){
   player.status=x;ai.status=y;
   table[x+'-'+y]=x==='live'&&y==='live'?null:battleOutcome();
 }
 const gearTrials=gear.items.map(item=>{
   const h=heroGrowthCore();
   h.st.xp=Math.max(0,(item.level-2)*60);
   const locked=item.level>1?!h.equip(item.id):null;
   h.st.xp=(item.level-1)*60;
   if(!h.equip(item.id))throw Error('equip failed: '+item.id);
   return {...item,lockedBelowLevel:locked,whenAlone:h.stats()};
 });
 return {build:document.querySelector('.top .tag').textContent,
   shop:{products:products.map(p=>({...p,gift:false,realPayment:false})),
     sessionCredits:__shop.credits,freePaletteStudies:__themes,existingSpeedNotice:SPEED_INFO,
     priceApproval:false,paidEntitlementRestore:false},
   progression:{gear:{slots:gear.slots,items:gearTrials,unlock:'hero level',grade:null,setBonus:null,
     itemEnhancement:null,duplicateHandling:null,stats:heroGrowthCore.toString().split('function stats()')[1].split('function autoEquip')[0].trim()},
     rewards,baskets,cardUpgradeCosts:costs,deckLimit:COLLECTION_DECK_LIMIT,
     duplicates:'owned card count +1',exchangeRule:core.exchange.toString()},
   versus:{outcomes:table,firstLosingEnemyCount:['solo','ai'].map(m=>({mode:m,count:Array.from({length:201},(_,i)=>i).find(n=>overflow(n,m))})),
     aiClock:'one shared clock',realPlayerServer:false}};
}"""


def generate(samples,players,count,seed):
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(service_workers='block')
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.route('**/*',local)
        page.goto('http://localhost/play/',wait_until='domcontentloaded')
        page.wait_for_selector('#boot',state='detached')
        report=page.evaluate(engine(),dict(samples=samples,players=players,seed=seed,overhead=30))
        info=page.evaluate(EXTRACT,dict(seed=seed,count=count))
        browser.close()
    report.update(info['progression'])
    report['paidCohort']=None
    report['speedComparison']=[]
    for row in report['projections']:
        if row['speed'] in (1,2):
            continue
        base=next(s for s in report['projections'] if s['speed']==2 and
                  s['minutes']==row['minutes'] and s['slot']==row['slot'])
        for trial,reference in zip(row['means'],base['means']):
            gap={k:round(trial[k]-reference[k],2)
                 for k in ['matches','earned','upgrades','deckReady','heroLevel','rare']}
            relative=round(100*gap['earned']/reference['earned'],2) if reference['earned'] else None
            report['speedComparison'].append(dict(day=trial['day'],minutes=row['minutes'],
                slot=row['slot'],scenario=row['speed'],deltaVs2x=gap,earnedPercentVs2x=relative))
    pvp=info['versus']
    params=inspect.signature(duel_lab.Lab).parameters
    pvp['localOnly']={'timerSeconds':{key:params[key].default for key in ['grace','wait','retention']},
        'activation':duel_lab.INIT,'clock':duel_lab.STEP,
        'matchmaking':'queue or private invite code','settlement':'no account, rank or rewards',
        'disconnect':inspect.getsource(duel_lab.Lab.expire).strip()}
    pvp['ratingExperiment']={'live':False,'base':rating_lab.BASE,
        'expected':inspect.getsource(rating_lab.expected).strip(),
        'transfer':inspect.getsource(rating_lab.change).strip(),
        'sameScore':'SQL rank, minimum placements per season',
        'settlement':'season fixed at match start, match ID unique, no transfer for cancellation or double disconnect',
        'promotionTiers':None,'simulation':'../../r27/ratings.json'}
    outputs={'SHOP_CATALOG':info['shop'],'ECONOMY_SIMULATION':report,'PVP_RULES':pvp}
    for data in outputs.values():
        data['build']=info['build']
    return outputs


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('directory',type=Path)
    for name,default in dict(samples=16,players=12,count=10000,seed=20261212).items():
        cli.add_argument('--'+name,type=int,default=default)
    args=vars(cli.parse_args())
    directory=args.pop('directory')
    if min(args.values())<1:
        cli.error('all counts and seed must be positive')
    directory.mkdir(parents=True,exist_ok=True)
    for key,data in generate(**args).items():
        (directory/(key+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
        print(key,data['build'])
