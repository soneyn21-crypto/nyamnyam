"""Audit ingredient-deck lab in the browser. Run against a local play/ server.

python tools/pantry_study.py results.json --url http://127.0.0.1:8871/play/
"""
import argparse
import json
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

if __package__:
    from .balance_alerts import describe, rate, paired
    from .r34_timeout import TRIALS
else:
    from balance_alerts import describe, rate, paired
    from r34_timeout import TRIALS


STRATEGIES = "korean chinese japanese western dessert seafood veggie joker".split()


HANDS = r"""({size,seed,trials,strategy})=>{
 const deck=window.PantryEngine.build({world:1,strategy,size});
 const groups=['common','selected','regional','rare'];
 const expected=[.45,.40,.10,.05];
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 assert(mode==='solo'&&!tutorialActive,'lab scenario');
 assert(new Set(deck.ids).size===size&&deck.ids.length===size,'bad deck size');
 const data=window.PANTRY_DATA.ingredients;
 const byId={};
 const groupOdds={};
 groups.forEach((g,j)=>{
   let p=0;
   for(const i of deck[g]){
     assert(deck.ids.includes(i)&&!byId[i]&&!data[i].seasoning,'bad group '+g+' '+i);
     byId[i]=g;
     p+=deck.probabilities[i];
   }
   assert(Math.abs(expected[j]-p)<1e-10,'unexpected group odds '+g+' '+p);
   groupOdds[g]=p;
 });
 assert(Object.keys(byId).length===size,'missing group');
 const fresh=()=>({
   ranks:Object.fromEntries(Object.keys(RANK).map(k=>[k,0])),
   rareHand:0,regular:0,cooked:0,options:0,sameSuit:0,sameCategory:0,bonus:0
 });
 const reached=new Set();
 const s=state(seed);
 s.ingredientDeck=deck;
 function measure(out,h,mass){
   const k=rankKey(h);
   out.ranks[k]+=mass;
   out.bonus+=RANK[k][1]*mass;
   if(h.some(i=>byId[i]==='rare'))out.rareHand+=mass;
   if(h.every(i=>data[i].category===data[h[0]].category))out.sameCategory+=mass;
   if(h.every(i=>INGREDIENT_SUIT[i]===INGREDIENT_SUIT[h[0]]))out.sameSuit+=mass;
   s.hand=h;
   const recipes=options(s).filter(r=>!r.id.startsWith('raw'));
   for(const r of recipes){
     if(mass<1)reached.add(r.id);
     for(const i of r.need){
       if(data[i].seasoning)continue;
       assert(h.includes(i)&&(!r.pantry||h.indexOf(i)!==h.lastIndexOf(i)),
              'unavailable '+r.id+' in '+h);
     }
   }
   if(recipes.length)out.cooked+=mass;
   if(recipes.some(r=>!r.pantry))out.regular+=mass;
   out.options+=recipes.length*mass;
   return {strength:rankStrength(k),cooked:!!recipes.length};
 }
 // Enumerate multisets once, restoring the probabilities of all slot orders.
 const exact=fresh(), factorial=[1,1,2,6,24,120];
 let multisets=0,orders=0;
 function enumerate(start,h,p,repeat,ways){
   if(h.length===5){
     multisets++;orders+=ways;
     measure(exact,h,p*ways);
     return;
   }
   for(let i=start;i<size;i++){
     const n=h.length&&i===start?repeat+1:1;
     const id=deck.ids[i];
     enumerate(i,[...h,id],p*deck.probabilities[id],n,ways/n);
   }
 }
 enumerate(0,[],1,0,factorial[5]);
 assert(orders===size**5,'lost an order');
 assert(Math.abs(Object.values(exact.ranks).reduce((a,b)=>a+b,0)-1)<1e-9,'mass');
 assert(Math.abs(exact.rareHand-(1-(1-groupOdds.rare)**5))<1e-9,'rare hand');
 const possible=[...RECIPE_POOL,...PANTRY].filter(r=>r.need.every(i=>deck.ids.includes(i)));
 for(const r of possible)assert(reached.has(r.id),'missing recipe '+r.id);
 assert(reached.size===possible.length,'duplicate or unexpected recipe');
 const first=fresh(),after=fresh(),slots=Object.fromEntries(deck.ids.map(i=>[i,0]));
 const changes={attempts:0,coins:0,up:0,down:0,same:0,gainedCook:0,lostCook:0,held:[0,0,0,0,0,0]};
 const retry=state(seed^0x5a5a5a5a);
 retry.ingredientDeck=deck;
 for(let j=0;j<trials;j++){
   const control={seed:s.seed};
   const h=drawBasket(s);
   if(j<256){
     const oracle=Array.from({length:5},()=>window.PantryEngine.draw(deck,()=>rng(control)));
     assert(h.join()===oracle.join(),'drawBasket differs from documented engine '+h+' vs '+oracle);
   }
   for(const i of h){assert(i in slots,'foreign draw '+i);slots[i]++}
   const a=measure(first,h,1);
   retry.hand=h.slice();
   retry.hold=h.flatMap((i,index)=>h.indexOf(i)!==h.lastIndexOf(i)?[index]:[]);
   retry.coins=16;retry.rerollCount=0;
   changes.held[retry.hold.length]++;
   if(retry.hold.length<5){
     const price=rerollCost(retry);
     const replay={seed:retry.seed};
     const expectedHand=j<256?h.map((i,t)=>retry.hold.includes(t)?i:
         window.PantryEngine.draw(deck,()=>rng(replay))):null;
     assert(reroll(retry)&&retry.coins===16-price,'reroll charge');
     if(expectedHand)assert(expectedHand.join()===retry.hand.join(),'reroll does not use deck');
     assert(retry.hold.every(i=>retry.hand[i]===h[i]),'hold');
     assert(retry.hand.every(i=>i in slots),'foreign reroll');
     changes.attempts++;changes.coins+=price;
   }
   const b=measure(after,retry.hand,1);
   changes[b.strength>a.strength?'up':b.strength<a.strength?'down':'same']++;
   if(b.cooked!==a.cooked)changes[b.cooked?'gainedCook':'lostCook']++;
 }
 return {size,possibleRecipes:[...reached].sort(),multisets,orders,groupOdds,groups:Object.fromEntries(groups.map(g=>[g,deck[g]])),
   probabilities:deck.probabilities,slots,exact,first,after,changes,
   labels:Object.fromEntries(Object.entries(RANK).map(([k,r])=>[k,r[0]]))};
}"""


def check_count(observed, n, p, label):
    # Predefined broad gate for sampling noise. Impossible events must never occur.
    p = min(1, max(0, p))
    limit = 6*(n*p*(1-p))**.5 + 3 if 0 < p < 1 else 0
    if abs(observed-n*p) > limit:
        raise ValueError(f"{label}: observed {observed}, expected {n*p}")


def verify(result, n):
    slots = result["slots"]
    if sum(slots.values()) != n*5:
        raise ValueError("missing slots")
    for i, count in slots.items():
        check_count(count, n*5, result["probabilities"][i], i)
    result["groupRates"] = {}
    for group, ids in result["groups"].items():
        count = sum(slots[str(i)] for i in ids)
        check_count(count, n*5, result["groupOdds"][group], group)
        result["groupRates"][group] = count/(n*5)
    first, exact = result["first"], result["exact"]
    for rank, p in exact["ranks"].items():
        check_count(first["ranks"][rank], n, p, rank)
    for k in ["rareHand", "regular", "cooked", "sameCategory", "sameSuit"]:
        check_count(first[k], n, exact[k], k)
    for stage in ["first", "after"]:
        raw = result[stage]
        if sum(raw["ranks"].values()) != n:
            raise ValueError("rank count mismatch")
        result[stage+"Rates"] = {k:v/n for k,v in raw.items() if k!="ranks"}
        result[stage+"Rates"]["ranks"] = {k:v/n for k,v in raw["ranks"].items()}
    changes = result["changes"]
    if changes["gainedCook"]-changes["lostCook"] != result["after"]["cooked"]-first["cooked"]:
        raise ValueError("cook transitions")
    changes["meanCostPerAttempt"] = changes["coins"]/changes["attempts"] if changes["attempts"] else None
    changes["improvedPerAttempt"] = changes["up"]/changes["attempts"] if changes["attempts"] else None
    changes["bonusChangePerCoin"] = (result["after"]["bonus"]-first["bonus"])/changes["coins"] if changes["coins"] else None


def load(browser, url, deck):
    page = browser.new_page(service_workers="block")
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(url+"?ingredientDeck="+str(int(deck)))
    page.wait_for_selector("#boot", state="detached")
    page.evaluate("()=>{beginGame('solo');paused=true;if(modal)close();playing=false}")
    return page


def battles(page, seeds, strategy, size=None):
    # Reuse the R34 bot and unchanged in-game tick, offer, cook and merge logic.
    source = TRIALS
    if size:
        anchor = "const s=state(seed);"
        if source.count(anchor) != 1:
            raise RuntimeError("review R34 battle bot")
        source = source.replace(anchor, anchor+"""
          s.ingredientDeck=window.PantryEngine.build({world:1,strategy:plan.strategy,size:plan.size});
        """)
    trials = page.evaluate(source,dict(seeds=seeds,policy="baseline",
        plan=dict(size=size,strategy=strategy,record=True,emptyDeck=True)))["trials"]
    wins = [t["won"] for t in trials]
    return dict(wins=rate(wins),winSeeds=[s for s,w in zip(seeds,wins,strict=True) if w],
                cooks=describe(t["cooks"] for t in trials),
                merges=describe(t["merges"] for t in trials),
                kills=describe(t["kills"] for t in trials),
                remainingHP=describe(sum(v["hp"] for v in t["remaining"].values()) for t in trials),
                firstCook=describe(t["first"] for t in trials),
                guardians=rate(t["guardianAt"] is not None for t in trials),
                guardianSeconds=describe(t["guardianSeconds"] for t in trials))


def run(url, trials=100000, seed=20261212, battles_per_size=100, strategy="korean", presets=False):
    seeds = [(seed+i*2654435761) % 2**32 for i in range(battles_per_size)]
    report = dict(seed=seed, handsPerSize=trials, stage="1-1",strategy=strategy,
        assumptions=[
            "Conditional on specified preset with all ingredients available. Local browser, no tutorial.",
            "Five independent initial slots. Exact mass from unordered hands with permutation weights.",
            "cooked: at least one non-raw option including repeated-ingredient pantry. regular: excludes pantry. Availability, not selection.",
            "Hold every repeated ingredient. One legal reroll from 16 coins unless all five held. No strategic exceptions. Separate seeded reroll stream.",
            "Bonus is rank multiplier increment before jokers. Strength uses rankStrength. sameSuit and sameCategory are descriptive, not extra ranks.",
            "Battles use R34 baseline, kill economy, first joker, empty collection deck, no hero, exchanges or rerolls. One action per 1.6s, ticks of 0.1s. Bot outcomes are not human win rates.",
            "Control is ordinary local play with lab disabled. Comparisons across sizes include preset ingredient changes."
        ],sizes={},battleSeeds=seeds,battles={})
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        page = load(browser,url,True)
        report["build"]=page.locator(".top .tag").first.text_content()
        report["content"] = page.evaluate("""()=>({
          recipes:RECIPE_POOL.length, pantry:PANTRY.length,
          extraRecipes:PANTRY_DATA.recipes.length, ingredients:PANTRY_DATA.ingredients.length
        })""")
        for size in (12,16,18):
            row = page.evaluate(HANDS,dict(size=size,trials=trials,seed=seed,strategy=strategy))
            verify(row,trials)
            report["sizes"][str(size)]=row
            print("Verified",size,trials,row["groupRates"],flush=True)
        if presets:
            report["otherPresets16"]={}
            for style in STRATEGIES:
                if style==strategy:
                    continue
                row=page.evaluate(HANDS, dict(size=16,trials=trials,seed=seed,strategy=style))
                verify(row,trials)
                row["battle"]=battles(page,seeds,style,16)
                report["otherPresets16"][style]=row
                print(style,row["firstRates"]["cooked"],row["battle"]["wins"]["rate"],flush=True)
        for size in (12,16,18,None):
            if size is None:
                page.close()
                page=load(browser,url,False)
            sample=battles(page,seeds,strategy,size)
            report["battles"][str(size or "control")]=sample
            print("Battle",size,sample["wins"],flush=True)
        browser.close()
    def wins(key):
        won=set(report["battles"][key]["winSeeds"])
        return [seed in won for seed in seeds]
    report["pairedVs16"]={k:paired(wins(k),wins("16")) for k in ("control","12","18")}
    return report


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output",type=Path)
    parser.add_argument("--url",default="http://127.0.0.1:8871/play/")
    parser.add_argument("--seed",type=int,default=20261212)
    parser.add_argument("--battles",type=int,default=100)
    parser.add_argument("--trials",type=int,default=100000)
    parser.add_argument("--presets",action="store_true",help="also test other 16-ingredient presets")
    parser.add_argument("--strategy",choices=STRATEGIES,default="korean")
    args=parser.parse_args()
    target=urlsplit(args.url)
    if target.hostname not in ("localhost","127.0.0.1","::1") or target.query or target.fragment:
        parser.error("--url must be a local play/ base URL")
    if args.trials<1 or args.battles<1:
        parser.error("positive sample sizes required")
    result=run(args.url,args.trials,args.seed,args.battles,args.strategy,args.presets)
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
