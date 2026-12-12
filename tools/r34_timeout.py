"""Diagnose 1-1 deadline failures with player-legal merge choices. No tuning changes."""
import argparse
import json
from hashlib import sha256
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright
if __package__:
    from .balance_alerts import ROOT, describe, rate, paired
else:
    from balance_alerts import ROOT, describe, rate, paired


TRIALS = """({seeds,policy,plan={}})=>{
 const owned=Object.fromEntries([...RECIPE_POOL,...PANTRY].map(r=>[r.id,1]));
 const deck=collectionDeckRecommend([...RECIPE_POOL,...PANTRY],owned,{},'rapid');
 mode='solo';economy='kill';
 const guardian=u=>u&&dish(u.id).sources;
 function decision(s){
  const offer=nextOffer(s);
  if(offer)return applyJoker(s,offer.choices[0].id);
  if(s.hand&&free(s)>=0){
   // One decision per interval. Leave enough coins to draw the next hand.
   if(plan.trade && (!plan.deferFirst || s.cooks>0) && !s.exchanged && s.coins>=exchangeCost(s,0)+rollCost(s)){
    const best=bestExchangeRank(s,0);
    if(best){
     const event=plan.trace?{time:+s.time.toFixed(1),coins:s.coins,hand:s.hand.slice(),
       slot:best.slot,material:best.material,rank:rankKey(s.hand),nextRank:best.rankId,
       before:deckCookingChoices(s,options(s)).map(v=>v.r.id)}:null;
     if(event)s.tradeTrace.push(event);
     if(!event||s.tradeTrace.length!==plan.skip){
      if(!exchange(s,best.slot,best.material,0))throw Error('Invalid trade recommendation');
      if(event){
       event.after=deckCookingChoices(s,options(s)).map(v=>v.r.id);
       event.cost=event.coins-s.coins;
      }
      s.studyTrades++;return
     }
    }
   }
   const list=deckCookingChoices(s,options(s));
   if(plan.retry && !s.exchanged && !s.rerollCount &&
      list.every(v=>v.r.id.startsWith('raw')) && s.coins>=rerollCost(s)+rollCost(s) &&
      reroll(s)){s.studyRetries++;return}
   const pick=(policy==='guardian'&&list.find(v=>v.ready))||list[0];
   if(pick && cook(s,pick.r.id))s.studyFirst??=s.time;
   return;
  }
  if(!s.hand&&roll(s))return;
  if(policy==='baseline')return mergeAIAvailable(s);
  if(policy==='spaceOnly'&&free(s)>=0)return;
  const ranked=rankedMergeOptions(s);
  const best=policy==='guardian'?ranked.find(p=>guardian(p.p))||
    ranked.find(p=>!guardian(s.board[p.a])&&!guardian(s.board[p.b])):ranked[0];
  if(best&&(free(s)<0||best.gain>=0||guardian(best.p)))merge(s,best.a,best.b,best.p);
 }
 function trial(seed){
  const s=state(seed);player=s;ai=state(seed);
  s.stageNo=1;s.levelNo=1;s.aiDelay=Infinity;s.recipeDeck=plan.emptyDeck?[]:deck;
  if(plan.hero)s.chef=makeChef(plan.hero);
  if(plan.trace)s.tradeTrace=[];
  s.studyTrades=0;s.studyRetries=0;
  let guardianAt=null,guardianTicks=0,firingTicks=0,shots=0,bossAt=null;
  const phases={};
  for(let i=0;i<2110&&s.status==='live';i++){
   const active=s.board.filter(guardian);
   if(active.length)guardianTicks++;
   const cds=active.map(u=>u.cd);
   step(s,.1,true);
   const hit=active.filter((u,j)=>u.cd>0&&cds[j]<=.1).length;
   if(hit)firingTicks++;
   shots+=hit;
   if(s.bossKills&&bossAt===null)bossAt=+s.time.toFixed(1);
   if(i%16===0&&s.status==='live')decision(s);
   if(guardianAt===null&&s.board.some(guardian))guardianAt=+s.time.toFixed(1);
   if([1439,1679,1799].includes(i))phases[(i+1)/10]={
      count:s.enemies.length,units:s.board.filter(Boolean).length,kills:s.kills,
      hp:s.enemies.reduce((n,e)=>n+e.hp,0)};
  }
  if(s.status==='live')throw Error("Unresolved battle");
  const remaining={};
  for(const e of s.enemies){
   const entry=remaining[e.type]??={n:0,hp:0};
   entry.n++;entry.hp+=e.hp;
  }
  return {seed,won:s.status==='won',time:+s.time.toFixed(1),remaining,phases,
   guardianAt,guardianSeconds:guardianTicks/10,firingTicks,shots,bossAt,
   ...(plan.trace?{trace:s.tradeTrace}:{}),
   ...(plan.record?{first:s.studyFirst??null,trades:s.studyTrades,retries:s.studyRetries,heroHits:s.chef?.hits||0}:{}),
   cooks:s.cooks,merges:s.merges,kills:s.kills,units:s.board.filter(Boolean).length};
 }
 return {deck,trials:seeds.map(trial)};
}"""


# Only alter spawn health inside an isolated Chromium evaluation. Restore
# immediately so no scenario can leak its multiplier into another trial.
HP_TRIALS = """({seeds,factors})=>{
 const original=stageHealth;
 try {
  stageHealth=(s,t)=>original(s,t)*(factors[t]??factors.all??1);
  return (""" + TRIALS + """)({seeds,policy:'ranked'});
 } finally {stageHealth=original}
}"""
FACTORS={"control":{}, "boss50":{"boss":.5},"armor50":{"armor":.5},
         "both50":{"boss":.5,"armor":.5},"all75":{"all":.75},"all50":{"all":.5}}


def run(n,hp=False,plans=None,*,seeds=None):
    def local(route):
        uri = urlsplit(route.request.url)
        path = (ROOT/uri.path.lstrip("/")).resolve()
        if uri.hostname=="localhost" and path.is_relative_to(ROOT) and path.is_file():
            route.fulfill(path=path)
        else:
            route.abort()
    result = dict(indexSha256=sha256((ROOT/"index.html").read_bytes()).hexdigest(),policies={})
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which("chromium"))
        page=browser.new_page(service_workers="block")
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.route("**/*",local)
        page.goto("http://localhost/index.html?recipeLab=0")
        page.wait_for_selector("#boot",state="detached")
        result["build"]=page.locator(".top .tag").first.text_content()
        if hp:
            result["factors"]=FACTORS
        if plans and hp:raise ValueError("Separate HP tests from action plans")
        for policy in (FACTORS if hp else plans or ["baseline","spaceOnly","ranked","guardian"]):
            params=dict(policy=policy,seeds=list(range(20261212,20261212+n)) if seeds is None else seeds)
            if plans:
                params.update(policy="ranked",plan=dict(record=True,**plans[policy]))
            if hp:
                params["factors"]=FACTORS[policy]
            data=page.evaluate(HP_TRIALS if hp else TRIALS,params)
            result["deck"]=data["deck"]
            result["policies"][policy]=data["trials"]
            print(policy,sum(t["won"] for t in data["trials"]),flush=True)
        browser.close()
    return result


def findings(trials,baseline):
    if [t['seed'] for t in trials] != [t['seed'] for t in baseline]:
        raise ValueError("unmatched trial order")
    losses=[t for t in trials if not t['won']]
    timeouts=[t for t in losses if t['time']>=210]
    kinds=sorted({k for t in timeouts for k in t['remaining']})
    summoned=[t for t in trials if t['guardianAt'] is not None]
    return dict(
        clear=rate(t['won'] for t in trials),
        vsBaseline=paired([t['won'] for t in trials],[t['won'] for t in baseline]),
        timeouts=len(timeouts),otherLoss=len(losses)-len(timeouts),
        timeoutBossOnly=sum(set(t['remaining'])=={'boss'} for t in timeouts),
        timeoutBossAndOthers=sum('boss' in t['remaining'] and len(t['remaining'])>1 for t in timeouts),
        timeoutBossAlreadyDead=sum(t['bossAt'] is not None for t in timeouts),
        timeoutRemaining={k:dict(
            battles=sum(k in t['remaining'] for t in timeouts),
            enemies=sum(t['remaining'].get(k,{}).get('n',0) for t in timeouts),
            totalHp=sum(t['remaining'].get(k,{}).get('hp',0) for t in timeouts)
        ) for k in kinds},
        phases={p:{k:describe(t['phases'][p][k] for t in trials if p in t['phases'])
                   for k in ('count','units','kills','hp')} for p in ('144','168','180')},
        guardian=rate(t['guardianAt'] is not None for t in trials),
        guardianNeverAttacked=sum(t['shots']==0 for t in summoned),
        guardianOnBoardFraction=describe(t['guardianSeconds']/t['time'] for t in summoned),
        guardianShots=describe(t['shots'] for t in summoned),
        **{key:describe(t[key] for t in trials) for key in
           ('guardianAt','bossAt','kills','cooks','merges','units','time')}
    )


def save(out,raw):
    out.mkdir(parents=True,exist_ok=True)
    report={k:v for k,v in raw.items() if k!='policies'}
    report["scope"]=[
        "1-1, kill, rapid, recipeLab=0. No tutorial, hero, growth, reroll or exchange. First joker. 1 action per 1.6s, dt 0.1s.",
        "R33 baseline merges first available pair whenever unable to roll. spaceOnly waits for full board, then takes ranked first.",
        "ranked uses rankedMergeOptions when unable to roll, declines negative gain unless guardian or full board.",
        "guardian also prioritizes ready recipes and guardian pairs, preserving summoned guardians in fallback merges.",
        "Snapshots at 144, 168, 180s. BossAt is boss kill time. Timeouts are losses at >=210s. Remaining enemy totals are across timeout trials.",
        "Guardian is dish.sources, not a confirmed rarity. Shots count positive cooldown resets from ready state, not individual damage events. Guardian usage statistics conditional on summon.",
        "Same seed order across policies. Simulated bot outcomes are not human telemetry."
    ]
    hp="factors" in raw
    prefix="HP_SANDBOX" if hp else "TIMEOUT"
    baseline="control" if hp else "baseline"
    if hp:
        report["scope"].append("Counterfactual only. Ranked policy for every scenario, including control. Multipliers affect stageHealth only. No change to deployed or local game.")
    report["policies"]={p:findings(ts,raw["policies"][baseline]) for p,ts in raw["policies"].items()}
    (out/f'{prefix}_DIAGNOSIS.json').write_text(json.dumps(report,indent=2,ensure_ascii=False,allow_nan=False)+'\n')
    (out/f'{prefix}_TRIALS.json').write_text(json.dumps(raw,ensure_ascii=False,allow_nan=False)+'\n')
    return report


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output",type=Path)
    parser.add_argument("--seeds",type=int,default=300)
    parser.add_argument("--hp",action="store_true",help="isolated alternate HP scenarios on ranked policy")
    args=parser.parse_args()
    if not 1<=args.seeds<=5000:
        parser.error("Choose 1..5000 seeds")
    save(args.output,run(args.seeds,args.hp))
