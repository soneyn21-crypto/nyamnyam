"""Paired 1-1 game-engine trials. python tools/balance_alerts.py OUTPUT --seeds 300"""
import argparse
import hashlib
import json
import math
import statistics
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright
if __package__:
    from .combat_catalog import ROOT, BENCH, SIM
else:
    from combat_catalog import ROOT, BENCH, SIM


# Candidate bands, kept separate from actual game tuning.
TARGETS = {
    "guidedNovice1_1": (.9, .95),
    "regular": (.65, .85),
    "challenge": (.35, .60),
    "skilledMythicSummon": (.50, .75),
    "mythicUseFraction": (.20, .35),
    "primordial": (.005, .02),
}


def screen(name, estimate):
    """Only pass rates for the corresponding tier and player population."""
    if estimate is None:
        return "unmeasured"
    low, high = TARGETS[name]
    if estimate < low:
        return "below"
    if estimate > high:
        return "above"
    return "within"


def simulation(focus):
    if not focus:
        return SIM
    # Keep the R32 policy unchanged except for guardian choices.
    js = SIM
    for before, after in [
        ("if(s.hand&&free(s)>=0){", """
        const pairs=pairOptions(s);
        const ready=pairs.find(({p})=>dish(p.id).sources);
        if(ready)return merge(s,ready.a,ready.b,ready.p);
        if(s.hand&&free(s)>=0){"""),
        ("const choice=deckCookingChoices(s,options(s))[0];",
         "const list=deckCookingChoices(s,options(s));const choice=list.find(v=>v.ready)||list[0];"),
        ("mergeAIAvailable(s);", """
        const safe=pairs.find(({a,b})=>![a,b].some(i=>dish(s.board[i].id).sources));
        if(safe)merge(s,safe.a,safe.b,safe.p);""")]:
        if js.count(before)!=1:
            raise RuntimeError("R32 policy changed, review focused simulation")
        js=js.replace(before, after)
    return js


def run(seeds):
    def route_local(route):
        uri = urlsplit(route.request.url)
        path = (ROOT / uri.path.lstrip("/")).resolve()
        if uri.hostname == "localhost" and path.is_relative_to(ROOT) and path.is_file():
            route.fulfill(path=path)
        else:
            route.abort()
    raw = {"seeds":seeds, "indexSha256":hashlib.sha256((ROOT/"index.html").read_bytes()).hexdigest(),
           "groups":{}}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        page = browser.new_page(service_workers="block")
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.route("**/*", route_local)
        page.goto("http://localhost/index.html?recipeLab=0")
        page.wait_for_selector("#boot", state="detached")
        raw["build"] = page.locator(".top .tag").first.text_content()
        bench = page.evaluate(BENCH, dict(seed=seeds[0],grade=3,draws=5000,lab=False))
        page.evaluate("()=>{mode='solo'}")
        for policy in ["baseline","focus"]:
            rows = [{"rule":rule,"world":1,"level":1} for rule in ["kill","fixed"]]
            result = page.evaluate(simulation(policy=="focus"),dict(rows=rows,seeds=seeds))
            raw["decks"] = result["decks"]
            for row in result["rows"]:
                for style, sample in row["samples"].items():
                    raw["groups"][f"{row['rule']}/{policy}/{style}"] = sample["trials"]
            print(policy,len(seeds),flush=True)
        browser.close()
    return raw, bench


def describe(values):
    xs = sorted(x for x in values if x is not None)
    if not xs:
        return None
    def percentile(p):
        i = (len(xs)-1)*p/100
        j = math.floor(i)
        return xs[j]+(xs[math.ceil(i)]-xs[j])*(i-j)
    return dict(n=len(xs),mean=statistics.mean(xs),sd=statistics.pstdev(xs),
                **{f"p{p}":percentile(p) for p in (5,25,50,75,95)})


def rate(values):
    xs = list(values)
    n = len(xs)
    p = sum(xs)/n
    z = 1.95996398454
    denominator = 1+z*z/n
    center = (p+z*z/(2*n))/denominator
    delta = z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/denominator
    return dict(success=sum(xs),n=n,rate=p,wilson95=[max(0.,center-delta),min(1.,center+delta)])


def paired(a,b):
    differences = [int(x)-int(y) for x,y in zip(a,b,strict=True)]
    left,right = differences.count(1),differences.count(-1)
    n = left+right
    tail = sum(math.comb(n,i) for i in range(min(left,right)+1))/2**n
    return dict(n=len(differences),leftOnly=left,rightOnly=right,
                delta=statistics.mean(differences),mcnemarExactP=min(1.,2*tail))


def report(raw,bench):
    groups = raw["groups"]
    if len(set(raw["seeds"])) != len(raw["seeds"]):
        raise ValueError("duplicate seeds")
    out = {k:v for k,v in raw.items() if k!="groups"}
    out.update(groups={},paired={},roles={},alerts=[],
        candidateTargets={k:dict(band=v,status=screen(k,None)) for k,v in TARGETS.items()},
        assumptions=[
            "1-1 solo standard, tutorial skipped. All recipes available for recommendation. No hero, no reroll, no exchange. 180s + 30s deadline. 0.1s game ticks, actions every 16 or 32 ticks. First joker.",
            "R32 baseline versus immediate guardian fusion, ready recipe preference and guardian preservation. Matched by seed index across all groups.",
            "Guardian means dish.sources only. Presence counts ticks with >=1 guardian, including idle time. Duration summaries conditional on fusion. No myth or primordial classification.",
            "95% Wilson intervals per binary rate. Linear percentiles and population SD. Paired two-sided exact McNemar descriptive only, no multiple-test correction.",
            "Candidate screens only. 1-1 target 90–95% for guided novices applied as a comparison to bots, not a novice measurement. Deck gap >10 percentage points.",
            "Role statistics across G3 units using R32 15s synthetic encounters, not deck win attribution."
        ])
    for name, trials in groups.items():
        if len(trials)!=len(raw["seeds"]):
            raise ValueError("incomplete paired sample")
        clear = rate(t["won"] for t in trials)
        low,high=TARGETS["guidedNovice1_1"]
        if clear["rate"]<low or clear["rate"]>high:
            lo,hi = clear["wilson95"]
            out["alerts"].append(dict(group=name,metric="botClear",target=[low,high],
                                      intervalExcludesTarget=hi<low or lo>high))
        summoned = [t for t in trials if t["guardianAt"] is not None]
        losses = [t for t in trials if not t["won"]]
        out["groups"][name] = dict(clear=clear,
            lossesAtOrAfter210s=sum(t["time"]>=210 for t in losses),
            lossesBefore210s=sum(t["time"]<210 for t in losses),
            guardian=rate(t["guardianAt"] is not None for t in trials),
            guardianTimeFraction=describe(t["guardianOnBoard"]/t["time"] for t in summoned),
            **{key:describe(t[key] for t in summoned) for key in ("guardianAt","guardianOnBoard","remaining")},
            **{key:describe(t[key] for t in trials) for key in ("time","cooks","merges","kills","coins")})
        for old,new in [("rapid","power"),("focus","baseline")]:
            if old not in name:
                continue
            other = name.replace(old,new)
            def compare(key):
                return paired(map(key,trials),map(key,groups[other]))
            clear_diff = compare(lambda t:t["won"])
            label = name+" - "+other
            out["paired"][label] = dict(clear=clear_diff,guardian=compare(lambda t:t["guardianAt"] is not None))
            if old=="rapid" and abs(clear_diff["delta"])>.1:
                out["alerts"].append(dict(group=label,metric="deckGap",threshold=.1))
    rows = bench["rows"]
    for role in sorted(set(u["role"] for u in rows)):
        units = [u for u in rows if u["role"]==role]
        out["roles"][role] = dict(ids=[u["id"] for u in units],
            armorInteractionDps=describe(u["armorInteractionDps"] for u in units),
            **{k:describe(u["cluster"][k] for u in units) for k in
               ("coins","slowTargetSeconds","shredTargetSeconds","markTargetSeconds","burnTargetSeconds")},
            **{k+"Dps":describe(u[k]["dps"] for u in units) for k in ("single","boss","cluster","armor","fast")})
    return out


def compare(before,after):
    """Compare two PAIRED_TRIALS.json objects from the same experiment."""
    for field in ("seeds","decks"):
        if before[field]!=after[field]:
            raise ValueError("unmatched "+field)
    if before["groups"].keys()!=after["groups"].keys():
        raise ValueError("unmatched policies")
    rows = {}
    for name,old in before["groups"].items():
        new=after["groups"][name]
        if len(old)!=len(before["seeds"]):
            raise ValueError("incomplete trials")
        rows[name]={}
        for key,get in [("clear",lambda t:t["won"]),("guardian",lambda t:t["guardianAt"] is not None)]:
            x,y=list(map(get,new)),list(map(get,old))
            rows[name][key]=dict(before=rate(y),after=rate(x),afterMinusBefore=paired(x,y))
        for key in ("kills","guardianOnBoard"):
            rows[name][key]=dict(before=describe(t[key] for t in old),after=describe(t[key] for t in new))
    return dict(beforeIndexSha256=before["indexSha256"],afterIndexSha256=after["indexSha256"],
                seeds=before["seeds"],groups=rows)


def save(output,raw,bench):
    output.mkdir(parents=True, exist_ok=True)
    summary = report(raw,bench)
    for name,data in [("BALANCE_ALERTS",summary),("PAIRED_TRIALS",raw)]:
        (output/(name+".json")).write_text(json.dumps(data,ensure_ascii=False,allow_nan=False,
            indent=2 if name=="BALANCE_ALERTS" else None)+"\n",encoding="utf-8")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output",type=Path)
    parser.add_argument("--seeds",type=int,default=300)
    parser.add_argument("--compare",type=Path,help="previous PAIRED_TRIALS.json")
    args=parser.parse_args()
    if not 1<=args.seeds<=5000:
        parser.error("Choose 1..5000 seeds")
    raw,bench=run(list(range(20261212,20261212+args.seeds)))
    if args.compare:
        diff=compare(json.loads(args.compare.read_text(encoding="utf-8")),raw)
        args.output.mkdir(parents=True,exist_ok=True)
        (args.output/"BEFORE_AFTER.json").write_text(json.dumps(diff,indent=2)+"\n",encoding="utf-8")
    save(args.output,raw,bench)
