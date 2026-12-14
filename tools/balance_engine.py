"""Offline 1-1 balance bench. python tools/balance_engine.py > bench.json

Runs real step() against durable moving targets in a clean local browser.
Compare same-grade, one-slot contributions, not clear rates or rarity ranks.
Optional --scenario JSON is a separate sensitivity analysis. Resistance and
shred are fractions, crit_damage is a multiplier. No defaults enable new rules.
"""
import argparse
import json
import math
import shutil
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1] / "play"


def expected_dps(attack, interval, *, uptime=1, targets=1, crit=0, crit_damage=1,
                 element=1, magic_share=0, defense=0, resistance=0,
                 armor_shred=0, magic_shred=0, slots=1):
    """Hypothetical model only. targets includes falloff, e.g. 1 + 3*.43."""
    if any(not math.isfinite(x) or x < 0 for x in locals().values()):
        raise ValueError("expected finite nonnegative inputs")
    if not interval or not slots or max(crit, uptime, magic_share, defense, resistance,
                                        armor_shred, magic_shred) > 1:
        raise ValueError("invalid fraction, interval or slot count")
    physical = 1 - defense * (1 - armor_shred)
    magic = 1 - resistance * (1 - magic_shred)
    return (attack / interval * uptime * targets * element *
            (1 + crit * (crit_damage - 1)) *
            ((1 - magic_share) * physical + magic_share * magic) / slots)


BENCH = """({seed,grade,draws,lab})=>{
 if(lab!==RECIPE_LAB||tutorialActive||mode!=='solo'||economy!=='kill')throw Error('configuration');
 dish('raw0'); // initialize canonical index, including pantry and guardians
 const pool=[...dishIndex.values()];
 const s=state(seed),offers={},cost=rollCost(s);
 // Independent opening draws using the game's basket and eligibility logic.
 for(let i=0;i<draws;i++){
   s.hand=drawBasket(s);
   for(const id of new Set(options(s).map(r=>r.id)))offers[id]=(offers[id]||0)+1;
 }
 const seconds=15, dt=.1, hp=1e7, ally=dish('raw0');
 function measure(r,type,count,partner=false,stationary=false){
   const s=state(seed);
   s.stageNo=1;s.levelNo=1;s.nextSpawn=Infinity;s.aiDelay=Infinity;
   for(let i=0;i<count;i++){
     spawn(s,type);
     const e=s.enemies.at(-1);
     e.d=.01+i*.015;e.hp=e.max=hp;
   }
   const u=r?s.board[7]=makeUnit(r,grade,0):null;
   if(partner)s.board[0]=makeUnit(ally,grade,0);
   let shots=0,ready=0,slow=0,shred=0,mark=0,burn=0;
   const coins=s.coins;
   for(let i=0;i<seconds/dt;i++){
     // Isolate type multipliers at identical uptime on the left edge of slot 7.
     if(stationary||type==='armor')for(const e of s.enemies)e.d=.875;
     if(u&&s.enemies.some(e=>inUnitRange(7,u,e)))ready++;
     const before=u?.cd;
     step(s,dt,true);
     if(u&&u.cd>0&&before<=dt)shots++;
     for(const e of s.enemies){
       if(e.slow>0)slow++;
       if(e.shredUntil>s.time)shred++;
       if(e.markUntil>s.time)mark++;
       if(e.burnUntil>s.time)burn++;
     }
   }
   if(s.status!=='live'||s.kills||s.enemies.length!==count||s.cooks)throw Error('invalid bench');
   return {dps:s.enemies.reduce((sum,e)=>sum+hp-e.hp,0)/seconds,
     targetsHit:s.enemies.filter(e=>e.hp<hp).length,shots,
     inRangeFraction:ready*dt/seconds,coins:s.coins-coins,
     slowTargetSeconds:slow*dt,shredTargetSeconds:shred*dt,
     markTargetSeconds:mark*dt,burnTargetSeconds:burn*dt};
 }
 const baseline=measure(null,'armor',1,true).dps;
 const rows=pool.map(r=>{
   const u=makeUnit(r,grade,0),power=attackPower(u),interval=unitInterval(r,s,u);
   const armor=measure(r,'armor',1);
   const duo=measure(r,'armor',1,true).dps;
   const count=offers[r.id]||0;
   return {id:r.id,name:r.name,role:r.role,skill:r.skill||null,
     recipeTier:recipeRarity(r)||null,guardianSources:r.sources||null,
     base:recipeBasePower(r),power,interval,rate:1/interval,rawDps:power/interval,range:unitRange(u),
     opening:{offers:count,probability:count/draws,expectedDraws:count?draws/count:null,
       equivalentCoins:count?cost*draws/count:null},
     single:measure(r,'normal',1),cluster:measure(r,'normal',6),armor,
     fixedNormal:measure(r,'normal',1,false,true),fixedBoss:measure(r,'boss',1,false,true),
     boss:measure(r,'boss',1),fast:measure(r,'fast',1),
     armorTeamDps:duo,armorInteractionDps:duo-baseline-armor.dps};
 });
 const pairs=guardians.flatMap(g=>g.sources.map(id=>{
   const s=state(seed);
   for(const i of [0,1])s.board[i]=makeUnit(dish(id),2,0);
   const p=preview(s,0,1);
   if(!p||p.id!==g.id||!merge(s,0,1,p))throw Error('guardian merge '+id);
   return {source:id,result:p.id,grade:p.grade,coinCost:state(seed).coins-s.coins,
     inputs:2,slotsFreed:1,outputAttack:attackPower(s.board[1])};
 }));
 return {lab,seed,grade,seconds,dt,draws,openingCost:cost,ally:ally.id,allyArmorDps:baseline,
   gradeFactors:Array.from({length:9},(_,i)=>unitGradeFactor(i+1)),
   inheritanceProbe:inheritedTraits({rankBonus:.5,quality:.2},{rankBonus:.4,quality:.1}),
   pairs,rows};
}"""


def run(draws=10000, grade=3, seed=20261212):
    if draws < 1 or not 1 <= grade <= 9 or not 0 < seed < 2**32:
        raise ValueError("expected positive draws, grade 1..9 and nonzero uint32 seed")

    def local(route):
        uri = urlsplit(route.request.url)
        path = (ROOT / uri.path.lstrip("/")).resolve()
        if uri.hostname == "localhost" and path.is_relative_to(ROOT) and path.is_file():
            route.fulfill(path=path)
        else:
            route.abort()

    reports = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(service_workers='block')
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.route('**/*', local)
        for lab in (False, True):
            page.goto(f'http://localhost/index.html?recipeLab={int(lab)}')
            page.wait_for_selector('#boot', state='detached')
            reports['lab' if lab else 'standard'] = page.evaluate(
                BENCH, dict(draws=draws, grade=grade, seed=seed, lab=lab))
        browser.close()
    return reports


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--draws', type=int, default=10000)
    parser.add_argument('--grade', type=int, default=3)
    parser.add_argument('--seed', type=int, default=20261212)
    parser.add_argument('--scenario', type=Path)
    args = parser.parse_args()
    report = run(args.draws, args.grade, args.seed)
    report["notes"] = [
        "Fixed grade at board index 7, no hero, live movement, no kills, 15s.",
        "Armor interaction = duo minus both solo DPS, raw0 at index 12. Includes control.",
        "Opening cost assumes repeated first rolls, no exchanges. Null = no observations.",
        "Status target seconds sample post-step effects, not unique enemies.",
        "Coins are realized proc samples, never combined with damage."
    ]
    if args.scenario:
        params = json.loads(args.scenario.read_text())
        report['experimentalOnly'] = dict(parameters=params, dps={
            key: {r['id']: expected_dps(r['power'], r['interval'], **params)
                  for r in report[key]['rows']} for key in ('standard', 'lab')})
    print(json.dumps(report, ensure_ascii=False, allow_nan=False))
