"""Offline free progression estimates. Run python tools/simulate_growth.py > growth.json.

Requires Playwright and Chromium. The disposable browser loads local play/ files
only. The AI controls a solo side in independent battles. Projections resample
measured runs from three difficulty bands, not a campaign or observed player telemetry.
No changes to live save files, gameplay, purchase state or game RNG.
"""
import argparse
import json
import shutil
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

ENGINE = """({samples,players,seed,overhead})=>{
 if(RECIPE_LAB||tutorialActive||mode!=='solo'||economy!=='kill')throw Error('unexpected game configuration');
 function randomFor(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
 const games=[],save={roll,reroll,exchange,cook},rankCounts={},coinSpend={roll:0,reroll:0,exchange:0};
 // Record only successful actions and the actual pre-action price.
 for(const [name,cost] of Object.entries({roll:rollCost,reroll:rerollCost,exchange:exchangeCost})){
   const wrap=(s,...args)=>{
     const price=name==='exchange'?cost(s,args[2]):cost(s);
     const ok=save[name](s,...args);
     if(ok)coinSpend[name]+=price;
     return ok;
   };
   if(name==='roll')roll=wrap;else if(name==='reroll')reroll=wrap;else exchange=wrap;
 }
 cook=(...args)=>{const r=save.cook(...args);if(r)rankCounts[r.rn]=(rankCounts[r.rn]||0)+1;return r};
 try{
   for(const [w,l] of [[1,1],[5,5],[10,10]])for(let i=0;i<samples;i++){
     const n=(seed+Math.imul(i,2654435761))>>>0,s=state(n);
     s.stageNo=w;s.levelNo=l;s.chef=makeChef('loki');
     const seen=new Set();
     let grade=0,firstMerge=null,firstGuardian=null;
     for(let tick=0;tick<2200&&s.status==='live';tick++){
       const before=s.cooks+s.merges;
       step(s,.1,true);
       if(s.merges&&firstMerge===null)firstMerge=s.time;
       if(s.cooks+s.merges!==before)for(const u of s.board)if(u){
         grade=Math.max(grade,u.grade);
         if(guardians.some(g=>g.id===u.id)){seen.add(u.id);firstGuardian??=s.time}
       }
     }
     if(s.status==='live')throw Error('battle did not finish');
     games.push({stage:w+'-'+l,seed:n,status:s.status,time:+s.time.toFixed(1),cooks:s.cooks,merges:s.merges,
       coins:s.coins,grade,firstMerge,firstGuardian,guardians:[...seen]});
   }
 }finally{roll=save.roll;reroll=save.reroll;exchange=save.exchange;cook=save.cook}
 const pool=[...R,...PANTRY],probe=collectionCore(pool),odds={};
 for(const [key,slot] of Object.entries(probe.slots)){
   const ppm=[0,0,0];
   for(const p of probe.odds(key))ppm[probe.cardProgress(p.id).tier]+=p.ppm;
   odds[key]={cost:slot.cost,ppm};
 }
 // Same seeds per strategy. Do not chain calendar weeks or unfinished battles
 // across days. First acquisitions include initial free pulls at minute 0.
 function project(runs,minutes,slot,speed,index){
   const rng=randomFor(seed+Math.imul(index,2654435761)),pick=randomFor(seed+Math.imul(index,2654435761)+314159);
   let elapsed=0,day=1,earned=0,spent=0,draws=0,upgrades=0,wins=0,matches=0;
   const hero=heroGrowthCore(),cards=collectionCore(pool,rng,()=>day*86400000);
   const first={},seen=new Set(),owned=[0,0,0],got=[0,0,0],rows=[];
   const start=cards.state.tokens;
   cards.free();
   const grant=cards.state.tokens-start;
   function mark(key,t=elapsed){first[key]??=+t.toFixed(2)}
   function spend(){
     while(cards.state.tokens>=cards.slots[slot].cost){
       const r=cards.draw(cards.quote(slot).id);
       if(!r)throw Error('draw failed');
       const p=cards.cardProgress(r.id);
       draws++;spent+=r.cost;got[p.tier]++;
       if(!r.duplicate)owned[p.tier]++;
       mark(['common','advanced','rare'][p.tier]);
       if(cards.upgrade(r.id)){
         upgrades++;mark('upgrade');
         if(cards.cardProgress(r.id).level===5)mark('maxCard');
       }
     }
   }
   spend();
   for(;day<=30;day++){
     elapsed=(day-1)*minutes;
     for(;;){
       const g=runs[(wins<33?0:wins<66?1:2)*samples+Math.floor(pick()*samples)],seconds=g.time/speed+overhead;
       if(elapsed+seconds/60>day*minutes)break;
       const owner={...g,chef:{id:'loki'}},result=g.status==='won'?'win':'loss';
       if(g.firstMerge!==null)mark('evolution',elapsed+g.firstMerge/60/speed);
       if(g.firstGuardian!==null)mark('guardian',elapsed+g.firstGuardian/60/speed);
       elapsed+=seconds/60;matches++;wins+=Number(result==='win');
       for(const id of g.guardians)seen.add(id);
       if(seen.size===guardians.length)mark('allGuardiansSeen');
       const before=cards.state.tokens;
       cards.matchReward(owner,result);earned+=cards.state.tokens-before;
       hero.award(owner,result);hero.autoEquip();
       if(hero.level()===10)mark('heroCap');
       if(Object.keys(hero.st.equipped).length===hero.slots.length)mark('allGearSlots');
       spend();
     }
     if([1,7,30].includes(day)){
       if(start+grant+earned-spent!==cards.state.tokens)throw Error('token mismatch');
       rows.push({day,matches,wins,earned,spent,balance:cards.state.tokens,draws,mileage:cards.state.mileage,
         common:owned[0],advanced:owned[1],rare:owned[2],rareDraws:got[2],upgrades,
         highestCard:Math.max(0,...Object.values(cards.state.levels)),heroLevel:hero.level(),xp:hero.st.xp,
         equipment:Object.keys(hero.st.equipped).length,guardiansSeen:seen.size});
     }
   }
   return {rows,first};
 }
 const projections=[];
 const average=a=>+(a.reduce((n,v)=>n+v,0)/a.length).toFixed(2);
 for(const minutes of [15,30,60])for(const speed of [1,2])for(const slot of ['me','mom']){
   const group=Array.from({length:players},(_,i)=>project(games,minutes,slot,speed,i));
   const means=group[0].rows.map((r,i)=>Object.fromEntries(Object.keys(r).map(k=>[k,average(group.map(p=>p.rows[i][k]))])));
   const milestones={};
   for(const key of ['common','rare','upgrade','maxCard','heroCap','allGearSlots','evolution','guardian','allGuardiansSeen']){
     const observed=group.map(g=>g.first[key]).filter(t=>t!==undefined).sort((a,b)=>a-b);
     // Median remains unknown when fewer than half reached the milestone.
     milestones[key]={reached:observed.length,medianMinutes:observed[Math.ceil(players/2)-1]??null};
   }
   projections.push({minutes,speed,slot,means,milestones});
 }
 return {assumptions:{seed,samplesPerStage:samples,playersPerScenario:players,overheadSeconds:overhead,
    combat:'solo kill economy, Loki, AI decisions, 0.1s ticks, no stat bonuses; resample 1-1 for wins 0–32, 5-5 for 33–65, 10-10 thereafter',
    spending:'one free claim, single basket, upgrade immediately, keep mileage, no purchases, no daily login grant, auto-equip hero',
    interpretation:'cumulative minutes budgeted; overhead after each match; unfinished runs discarded; evolution = first merge, guardian sightings are not permanent unlocks; null = median not reached by day 30'},
    odds,recipeCount:pool.length,guardianCount:guardians.length,rankCounts,coinSpend,games,projections};
}"""


def simulate(samples=32, players=24, seed=20261212, overhead=30):
    def local(route):
        uri = urlsplit(route.request.url)
        path = (ROOT / uri.path.lstrip('/')).resolve()
        if path.is_dir():
            path /= 'index.html'
        if uri.hostname == 'localhost' and path.is_relative_to(ROOT) and path.is_file():
            route.fulfill(path=path)
        else:
            route.abort()

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(service_workers='block')
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.route('**/*', local)
        page.goto('http://localhost/play/', wait_until='domcontentloaded')
        page.wait_for_selector('#boot',state='detached')
        report = page.evaluate(ENGINE, dict(samples=samples, players=players, seed=seed, overhead=overhead))
        browser.close()
        return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--samples', type=int, default=32)
    parser.add_argument('--players', type=int, default=24)
    parser.add_argument('--seed', type=int, default=20261212)
    parser.add_argument('--overhead', type=int, default=30)
    args = parser.parse_args()
    if min(args.samples, args.players) < 1 or args.overhead < 0:
        parser.error('samples and players must be positive; overhead must be nonnegative')
    print(json.dumps(simulate(**vars(args)), indent=2, ensure_ascii=False))
