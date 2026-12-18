"""python play/tests/range_dps.py URL [trials] [levels ...]"""
import json
from pathlib import Path
from clear import RUN, open_game, shutil, sys, sync_playwright

# Keep the real turn loop. Count effective direct and secondary damage, including idle time.
meter = """
 const strike=jokerStrike,seconds=[0,0,0],damage=[0,0,0],scaled=[0,0,0];
 jokerStrike=function(s,u,e,amount){
  const hp=e.hp,result=strike(s,u,e,amount),n=unitRange(u)-1;
  const dealt=hp-Math.max(0,e.hp);
  damage[n]+=dealt;scaled[n]+=dealt/unitGradeFactor(u.grade);
  return result;
 };
"""
sim = RUN.replace(' const wins=[];',meter+' const wins=[];').replace(
    '    stdTurn.start();','    s.board=boardFormation.plan(s.board);stdTurn.start();').replace(
    '   step(s,.1,false);','''   for(const u of s.board)if(u)seconds[unitRange(u)-1]+=.1;
   step(s,.1,false);''').replace(' return wins',''' jokerStrike=strike;
 return {won:wins.filter(r=>r[0]==='won').length,seconds,damage,scaled}''')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=open_game(browser,sys.argv[1])
    page.add_script_tag(path=str(Path(__file__).with_name('range_fixture.js')))
    for level in list(map(int,sys.argv[3:])) or [1,5,10,30,150,300]:
        result=page.evaluate(sim,[level,int(sys.argv[2]) if len(sys.argv)>2 else 40])
        assert min(result['seconds'])>0
        for key in ('damage','scaled'):
            result[key+'Dps']=[round(x/t,3) for x,t in zip(result[key],result['seconds'])]
        print(json.dumps(dict(level=level,**result)),flush=True)
    browser.close()
