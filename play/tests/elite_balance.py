"""Compare paired seeds in the real 8-wave turn loop, using the standard clear.py AI."""
from clear import RUN, open_game, shutil, sync_playwright, sys

# Separate sessions would allow differences in persistent settings. Change only
# the conversion function and restore it after each group of seeded runs.
sim=RUN.replace(' const wins=[];', ''' const wins=[];
 const roll=eliteMobs.roll;
 let count=0;
 eliteMobs.roll=(s,e)=>{
  if(!enabled)return;
  roll(s,e);
  if(e.elite)count++;
 };
''').replace(' return wins',''' eliteMobs.roll=roll;
 return [wins.filter(x=>x[0]==="won").length,count]''').replace(
    '([first,n,difficulty=0,span=1,tower=false])',
    '([first,n,enabled,difficulty=0,span=1,tower=false])')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    n=int(sys.argv[2]) if len(sys.argv)>2 else 40
    levels=list(map(int,sys.argv[3:])) or [1,10,30,90,150,300]
    deltas=[]
    print('level,off_wins,on_wins,trials,variants,delta_pp')
    for level in levels:
        page=open_game(browser,sys.argv[1])
        page.emulate_media(reduced_motion='reduce')
        base,_=page.evaluate(sim,[level,n,False])
        active,count=page.evaluate(sim,[level,n,True])
        delta=100*(active-base)/n
        print(level,base,active,n,count,round(delta,2),sep=',',flush=True)
        deltas.append(delta)
        assert count>0
        page.close()
    browser.close()
    print('mean delta pp',sum(deltas)/len(deltas),file=sys.stderr)
    assert abs(sum(deltas)/len(deltas))<=5
