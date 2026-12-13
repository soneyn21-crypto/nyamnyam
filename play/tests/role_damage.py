"""Compare effective damage over 10 seconds, including skills and status effects."""
import csv
from swarm import *

SCENARIOS="""()=>{
 playing=false;autoMergeEnabled=false;
 const recipes=[...RECIPE_POOL,...PANTRY,...guardians,dish('hiddenTteok')];
 function damage(r,boss){
  const s=player=state(1214);
  Object.assign(s,{stageNo:1,levelNo:1,cooks:1,nextSpawn:Infinity});
  stdTurn.prepare(s);
  s.board[7]=makeUnit(r,3,0);
  for(let j=0;j<(boss?1:24);j++){
   spawn(s,boss?'boss':'normal');
   const e=s.enemies.at(-1);
   e.hp=e.max=1e8;e.age=20;e.d=j/256;
  }
  stdTurn.start();
  for(let j=0;j<100;j++)step(s,.1,false);
  if(s.time<9.99)throw Error(r.id+' stalled');
  return Math.round(s.enemies.reduce((sum,e)=>sum+e.max-e.hp,0)/10);
 }
 return recipes.map(r=>[r.id,r.name,r.role,damage(r,false),damage(r,true)]);
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=open_game(browser,sys.argv[1])
    p.emulate_media(reduced_motion='reduce')
    rows=p.evaluate(SCENARIOS)
    out=csv.writer(sys.stdout,lineterminator='\n')
    out.writerow(['id','요리몬','역할','일반 24기 DPS','보스 1기 DPS'])
    out.writerows(rows)
    assert all(min(row[3:])>0 for row in rows)
