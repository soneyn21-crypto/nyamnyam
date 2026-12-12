"""Test actual combat by changing the armor/order of two adjacent targets."""
from playwright.sync_api import sync_playwright
from shutil import which
import sys
from subprocess import check_output
from combat_catalog import SIM

PROBE="""()=> {
 beginGame('solo');if(modal)close();playing=false;
 const result=[];
 for(const rate of [1,2,3])for(const primary of ['normal','armor'])for(const hero of ['none','ice']){
   speed=rate;
   const s=player=state(20261212);
   s.stageNo=s.levelNo=1;s.nextSpawn=Infinity;s.aiDelay=Infinity;s.chef=makeChef(hero);
   const u=makeUnit(dish('gJelly'),3,0);
   const i=s.board.findIndex((_,j)=>inUnitRange(j,u,{d:0}));
   s.board[i]=u;
   for(const kind of [primary,primary==='armor'?'normal':'armor'])spawn(s,kind);
   const [a,b]=s.enemies;
   a.d=.001;b.d=0;a.max=b.max=a.hp=b.hp=10000;b.slow=1;
   step(s,.001,false);
   const expected=attackPower(u)*stageArmor(s,b)*chefPassive(s,u,b)*.43;
   result.push([rate,primary,hero,10000-b.hp,expected,10000-a.hp]);
 }
 return result;
}"""


def run(browser,url,old=False):
    p=browser.new_page()
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    if old:
        html=check_output(['git','show','9b17210:play/index.html'])
        p.route(url,lambda r:r.fulfill(content_type='text/html',body=html))
    p.goto(url)
    p.wait_for_selector('#boot',state='detached')
    rows=p.evaluate(PROBE)
    errors=[r for r in rows if abs(r[3]-r[4])>1e-7]
    print('old' if old else 'current',len(errors),'mismatches of',len(rows),rows[:4],flush=True)
    if not old:
        assert not errors
        assert all(rows[i][3:]==rows[i%4][3:] for i in range(4,len(rows)))
    if '--compare' in sys.argv:
        sim=p.evaluate(SIM,dict(rows=[dict(rule='kill',world=w,level=l) for w,l in [(1,1),(3,5),(6,8),(10,10)]],
                                 seeds=list(range(20261212,20261232))))
        results=[t for row in sim['rows'] for group in row['samples'].values() for t in group['trials']]
        print('battles',len(results),'wins',sum(t['won'] for t in results),'kills',sum(t['kills'] for t in results),flush=True)
        p.close()
        return results
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        if '--compare' in sys.argv:
            old=run(b,sys.argv[1],True)
        now=run(b,sys.argv[1])
        if '--compare' in sys.argv:
            print('changed outcome',sum(x['won']!=y['won'] for x,y in zip(old,now)))
        b.close()
