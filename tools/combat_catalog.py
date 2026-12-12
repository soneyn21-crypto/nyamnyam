"""Read the trusted local play build in an isolated Chromium context, without remote assets.

python tools/combat_catalog.py OUTPUT_DIRECTORY [--seeds 2]
"""
import argparse
import ast
import re
import json
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright
if __package__:
    from .balance_engine import BENCH, ROOT, expected_dps
else:
    from balance_engine import BENCH, ROOT, expected_dps

DETAILS = """()=>{
 dish('raw0');
 const rows=[...dishIndex.values()].map(r=>{
   const id=r.id, u=makeUnit(r,3,0), art=summonedArt(r,3);
   const raw=id.startsWith('raw');
   const graphic=art.includes('recipeIngredientPreview')?'ingredientPreview':
    raw?'ingredientIcon':r.sources?'guardian':art.includes('evoActor')?'evolution':
    actorFrames.has(id)?'actor':'food';
   const active=EXTRA_MAP.has(id)&&(RECIPE_LAB||ROYAL_RECIPE_IDS.has(id));
   return {id,kind:r.sources?'guardian':raw?'ingredient':id==='hiddenTteok'?'hidden':r.pantry?'pantry':'dish',
     motif:r.name,forms:[1,3,6].map(g=>foodMonsterName(id,g)),
     need:r.need.map(i=>({id:'raw'+i,name:M[i][0]})),gradeFloor:r.sources?3:raw?1:id==='hiddenTteok'?null:recipeGradeFloor(r),
     target:r.role==='보스'?'보스 우선, 이후 사거리 내 진행도 최대':'사거리 내 진행도 최대',
     rangeClass:rangeClass(u),roleBypassesArmor:r.role==='방깎',
     skillDescription:active?skillText(r,state(1)):null,
     royal:ROYAL_RECIPE_IDS.has(id),attackPowerByGrade:Array.from({length:9},(_,j)=>attackPower(makeUnit(r,j+1,0))),
     animation:{route:graphic,atlasG3:art.match(/url[(]([a-z0-9.-]+[.]webp)[)]/i)?.[1]||(r.sources?'guardian-actions.webp':null),
       launchFrame:null,hitFrame:null},fx:contactStyle(u,{type:'normal'}),bossFx:contactStyle(u,{type:'boss'}),
     audioId:null,criticalChance:null,damageType:null};
 });
 const enemies=Object.entries(E).map(([id,v])=>{
   const s=state(3);s.stageNo=s.levelNo=1;s.nextSpawn=Infinity;s.aiDelay=Infinity;
   spawn(s,id);const e=s.enemies[0];e.slow=1;
   const slowSpeedFactor=enemyMoveFactor(s,e);e.hp=0;
   const before=s.coins;step(s,.1,true);
   return {id,...v,slowSpeedFactor,killCoins:s.coins-before,children:s.enemies.map(x=>x.type),
     magicResistance:null,flight:null};
 });
 const bosses=bossProfiles.slice(1).map(({name,pattern},j)=>({
   world:j+1,name,pattern:pattern.map(kind=>({kind,name:stageSkills[kind],counter:bossCounter(kind)})),
   hpPhases:null,attackAnimation:null,deathAnimation:null
 }));
 const heroes=Object.entries(CHEF_JOBS).map(([id,job])=>({id,...job,initial:makeChef(id),strategy:strategyHero(id)}));
 return {rows,enemies,bosses,heroes,build:document.querySelector('.top .tag').textContent};
}"""

# The spawn trace discards regular mobs after counting them and keeps the boss
# alive to see all three skill pulses, independent of any player's strategy.
STAGES = """()=>{
 const out=[];
 for(let w=1;w<=10;w++)for(let l=1;l<=10;l++){
  for(const rule of ['kill','fixed']){
   economy=rule;
   const s=state(1);s.stageNo=w;s.levelNo=l;s.aiDelay=Infinity;
   const waves=Array.from({length:TOTAL/WAVE},()=>({})),pulses=[];
   let bossAt=null,warningAt=null;
   for(let i=0;i<1800;i++){
    const last=s.stagePulses||0, start=s.enemies.length;
    step(s,.1,true);
    if(!s.bossSpawn&&stageCue(s).startsWith('⚠')&&!warningAt)warningAt=+(s.time.toFixed(1));
    if((s.stagePulses||0)>last)pulses.push(+s.time.toFixed(1));
    for(const e of s.enemies.slice(start)){
     const entry=waves[s.wave-1][e.type]??={count:0,hp:e.max};entry.count++;
     if(e.type==='boss')bossAt=+s.time.toFixed(1);
    }
    s.enemies=s.enemies.filter(e=>e.type==='boss');
   }
   out.push({world:w,level:l,name:STAGE_NAMES[w],rule,initialCoins:state(1).coins,
     waves,bossAt,warningAt,pulses,boss:bossName(s),tip:stageAdvice[w]});
  }
 }
 return out;
}"""

SIM = """({rows,seeds})=>{
 const owned=Object.fromEntries([...RECIPE_POOL,...PANTRY].map(r=>[r.id,1]));
 const styles=['rapid','power'];
 const decks=Object.fromEntries(styles.map(k=>[k,collectionDeckRecommend([...RECIPE_POOL,...PANTRY],owned,{},k)]));
 function decision(s){
  const offer=nextOffer(s);
  if(offer){applyJoker(s,offer.choices[0].id);return}
  if(s.hand&&free(s)>=0){
   const choice=deckCookingChoices(s,options(s))[0];
   if(choice)cook(s,choice.r.id);
   return;
  }
  if(!s.hand&&roll(s))return;
  mergeAIAvailable(s);
 }
 function trial(row,seed,interval,style){
  economy=row.rule;const s=state(seed);player=s;ai=state(seed);
  s.stageNo=row.world;s.levelNo=row.level;s.aiDelay=Infinity;s.recipeDeck=decks[style];
  const offers=[];let first=null,guardianTicks=0;
  for(let i=0;i<2110&&s.status==='live';i++){
   const guardian=s.board.some(u=>u&&dish(u.id).sources);
   if(guardian)guardianTicks++;
   step(s,.1,true);
   if(i%interval===0&&s.status==='live')decision(s);
   if(s.claimed.length>offers.length)offers.push(+s.time.toFixed(1));
   if(!first&&s.board.some(u=>u&&dish(u.id).sources))first=+s.time.toFixed(1);
  }
  return {won:s.status==='won',time:+s.time.toFixed(1),offers,cooks:s.cooks,merges:s.merges,kills:s.kills,
    coins:s.coins,guardianOnBoard:guardianTicks/10,guardianAt:first,remaining:first?+(s.time-first).toFixed(1):null};
 }
 for(const row of rows){
  row.samples={};
  for(const style of styles)for(const interval of [16,32]){
    const samples=seeds.map(seed=>trial(row,seed,interval,style));
    row.samples[style+interval]={clearFraction:samples.filter(v=>v.won).length/seeds.length,
      meanCooks:samples.reduce((x,v)=>x+v.cooks,0)/seeds.length,trials:samples};
  }
 }
 return {rows,decks};
}"""


def extract(out, seeds):
    def local(route):
        uri = urlsplit(route.request.url)
        path = (ROOT / uri.path.lstrip("/")).resolve()
        if uri.hostname == "localhost" and path.is_relative_to(ROOT) and path.is_file():
            route.fulfill(path=path)
        else:
            route.abort()

    out.mkdir(parents=True, exist_ok=True)
    def save(name, **fields):
        (out / (name + '.json')).write_text(json.dumps(dict(build=build, **fields), indent=2,
            ensure_ascii=False, allow_nan=False) + '\n', encoding='utf-8')

    modes = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        page = browser.new_page(service_workers="block")
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.route("**/*", local)
        for lab in [True, False]:
            page.goto(f"http://localhost/index.html?recipeLab={int(lab)}")
            page.wait_for_selector("#boot", state="detached")
            detail = page.evaluate(DETAILS)
            build = detail["build"]
            bench = page.evaluate(BENCH, dict(seed=20261212, grade=3, draws=5000, lab=lab))
            for unit, fields in zip(bench["rows"], detail["rows"], strict=True):
                assert fields["id"] == unit["id"]
                assert abs(unit["rawDps"] - expected_dps(unit["power"],unit["interval"])) < 1e-7
                unit.update(fields)
            modes["recipeLab" if lab else "standard"] = bench
            print("Units", lab, len(bench["rows"]), flush=True)
        # Preserve the displayed hero wording separately from measured combat data.
        literal = next(line for line in (ROOT/"index.html").read_text().splitlines()
                       if line.startswith("const roles={midas:"))
        roles = ast.literal_eval(re.sub(r"([,{])([a-z]+):", r"\1'\2':", literal.split("=",1)[1].rstrip(";")))
        for h in detail["heroes"]:
            h["uiDescription"] = roles.get(h["id"])
        for m in modes.values():
            for row in m["rows"]:
                # Single-target penalties measured on the same clock and grade.
                row["armorDpsRatio"] = row["armor"]["dps"]/row["single"]["dps"] if row["single"]["dps"] else None
                row["bossDpsRatio"] = row["boss"]["dps"]/row["single"]["dps"] if row["single"]["dps"] else None
                row["clusterDpsRatio"] = row["cluster"]["dps"]/row["single"]["dps"] if row["single"]["dps"] else None
        for enemy in detail["enemies"]:
            # Proxy for counter selection, not a recommendation for all encounters.
            metric={"normal":"single","fast":"fast","armor":"armor","boss":"boss"}.get(enemy["id"])
            enemy["benchMetric"]=metric
            enemy["topDpsIds"]=None if metric is None else [r["id"] for r in
                sorted(modes["standard"]["rows"],key=lambda r:-r[metric]["dps"])[:3]]
        save("UNIT_COMBAT_CATALOG", modes=modes, heroes=detail["heroes"])
        save("ENEMY_BOSS_CATALOG", enemies=detail["enemies"], bosses=detail["bosses"])
        stages = page.evaluate(STAGES)
        print("Stages",len(stages),flush=True)
        result = []
        for n in range(0,len(stages),20):
            batch = page.evaluate(SIM,dict(rows=stages[n:n+20],seeds=seeds))
            result.extend(batch["rows"])
            print("Simulated",len(result),flush=True)
        save("STAGE_BALANCE_TABLE",seeds=seeds, decks=batch["decks"], rows=result)
        browser.close()


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--seeds",type=int,default=2)
    args=parser.parse_args()
    if not 1<=args.seeds<=1000:
        parser.error("Choose 1..1000 seeds")
    extract(args.output,list(range(20261212,20261212+args.seeds)))
