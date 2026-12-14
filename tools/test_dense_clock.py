"""Count actual combat events and inspect each mapped actor immediately after the tick."""
import sys,json
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

PROBE="""([size,rate])=>{
 const raf=window.requestAnimationFrame,queue=queuePose;
 window.requestAnimationFrame=()=>0;
 try{
  clearPoses();reset();clearBattleClock();speed=rate;
  const s=player=state(803),ids=['gTiger','gCloud','gDragon','gJelly','raw1','raw3','raw22','raw30'];
  s.nextSpawn=Infinity;s.chef=null;
  for(let i=0;i<size;i++){
   // Keep melee beside the lane. The three inner cells require long reach.
   const slot=i===7?8:i===8?7:i===9?13:i===13?9:i;
   const id=slot>=9&&slot<=11?'gJelly':ids[i%8];
   s.board[slot]=makeUnit(dish(id),3,0);s.board[slot].cd=.2+i*.02;
  }
  for(let i=0;i<80;i++){
   spawn(s,'normal');const e=s.enemies[i];e.hp=e.max=100000;e.d=i/100;
  }
  playing=true;paused=ended=modal=false;prev=1000;render();
  const events=new Set(),seen=new Set(),last=new Map();
  let hits=0,late=0,restarts=0,stale=0;
  queuePose=(state,i,u,target)=>{
   queue(state,i,u,target);
   if(state===s)events.add(i);
  };
  for(let j=1;j<=360/rate;j++){
   events.clear();
   frame(1000+j*1000/60);
   for(const i of events){
    hits++;seen.add(i);
    const clip=motionBank.get(s.board[i].id).body;
    const el=grids[i].querySelector('[data-motion="body"]');
    if(!el||Number(el.dataset.frame)!==clip.hitFrame)late++;
    last.set(i,{el,time:s.time});
   }
   for(const [i,{el,time}] of last){
    if(el&&time===s.time&&!el.isConnected)restarts++;
   }
   for(const e of s.enemies){
    const n=mobNodes.get(e);
    if(n?n.value!==e.hp:enemyPoints.get(e)?.lastHP!==e.hp/e.max)stale++;
   }
  }
  return {size,rate,hits,late,stale,restarts,actors:seen.size,time:s.time,seed:s.seed,
    damage:s.enemies.reduce((v,e)=>v+e.max-e.hp,0)};
 }finally{playing=false;queuePose=queue;window.requestAnimationFrame=raf}
}"""

def main():
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        p=b.new_page(viewport=dict(width=844,height=390),service_workers='block')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        # Keep all duplicate actors on the board for the full six-second sample.
        p.add_init_script("localStorage.setItem('nyamnyam.play.autoMerge.v1','off')")
        p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        # Verify full motion strips at both display cadences. The capped
        # power-saving canvas has its own contact and timing tests.
        p.add_init_script("localStorage.setItem('nyamnyam.play.power.v1','normal')")
        p.goto(sys.argv[1],timeout=45000)
        p.wait_for_selector('#boot',state='detached')
        assert p.evaluate('motionBank.ready')==8
        assert p.evaluate("beginGame('solo');if(modal)close();playing=false;startSpeedTrial()")
        p.wait_for_function("()=>['gTiger','gCloud','gDragon','gJelly','raw1','raw3','raw22','raw30'].every(id=>motionBank.get(id)?.body)")
        rows=[p.evaluate(PROBE,[size,rate]) for size in (9,20) for rate in (1,2,3)]
        b.close()
        assert not errors,errors
    if len(sys.argv)>2:Path(sys.argv[2]).write_text(json.dumps(rows,indent=2)+'\n')
    print(rows)
    for size in (9,20):
        assert len({(r['damage'],r['seed'],r['hits']) for r in rows if r['size']==size})==1
    assert all(abs(r['time']-6)<1e-6 and r['actors']==r['size'] and r['hits']>0 and
               not (r['late'] or r['stale'] or r['restarts']) for r in rows)
    print('PASS dense clock',sum(r['hits'] for r in rows))

if __name__=='__main__':
    main()
