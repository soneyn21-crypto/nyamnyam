"""Drive the actual frame loop at fixed display cadences, with no real time sleeps."""
import sys,json
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

PROBE="""([ids,hz,rate])=>{
 const original=window.requestAnimationFrame;
 window.requestAnimationFrame=()=>0;
 try{
  const runs=[];
  for(const id of ids){
   clearPoses();reset();clearBattleClock();speed=rate;
   const s=player=state(803),u=s.board[0]=makeUnit(dish(id),3,0);
   s.stageNo=s.levelNo=1;s.nextSpawn=Infinity;s.chef=null;
   spawn(s,'normal');const e=s.enemies[0];
   s.freezeTime=20;e.hp=e.max=100000;e.d=(unitCenter(0)[0]-8)/336;
   u.cd=.28;u.effects=[{tag:'속사'}];
   playing=true;paused=ended=modal=false;prev=1000;render();
   const clip=motionBank.get(id).body;
   let attacks=0,late=0,staleHP=0,noPrep=0,prepared=false;
   for(let j=1;j<=6*hz/rate;j++){
    const prevHP=e.hp;
    frame(1000+j*1000/hz);
    const el=grids[0].querySelector('[data-motion="body"]');
    const n=el?Number(el.dataset.frame):-1;
    if(e.hp<prevHP){
     attacks++;
     if(!prepared)noPrep++;
     prepared=false;
     if(n!==clip.hitFrame||pendingPoses.get(s)?.has(0))late++;
     if(mobNodes.get(e)?.value!==e.hp)staleHP++;
    }else if(n>=0&&n<clip.hitFrame)prepared=true;
   }
   if(speed!==rate||Math.abs(s.time-6)>1e-6||!attacks)throw Error('invalid clock '+id+' '+s.time);
   runs.push({id,hz,rate,attacks,late,staleHP,noPrep,damage:100000-e.hp,coins:s.coins,seed:s.seed});
  }
  return runs;
 }finally{playing=false;window.requestAnimationFrame=original}
}"""


def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        p=browser.new_page(viewport=dict(width=844,height=390),has_touch=True,service_workers='block')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        # Verify full motion strips at both display cadences. The capped
        # power-saving canvas has its own contact and timing tests.
        p.add_init_script("localStorage.setItem('nyamnyam.play.power.v1','normal')")
        p.goto(sys.argv[1],timeout=45000)
        p.wait_for_selector('#boot',state='detached')
        assert p.evaluate('motionBank.ready')==8
        assert p.evaluate("beginGame('solo');if(modal)close();playing=false;startSpeedTrial()")
        ids=['gTiger','gJelly','gDragon','gCloud','raw1','raw3']
        if p.evaluate('!!globalThis.PANTRY_DATA'):ids+=['raw22','raw30']
        p.wait_for_function('ids=>ids.every(id=>motionBank.get(id)?.body)',arg=ids)
        rows=[]
        for hz in (30,60):
            for rate in (1,2,3):
                rows.extend(p.evaluate(PROBE,[ids,hz,rate]))
        assert not errors,errors
        browser.close()
    print({k:sum(r[k] for r in rows) for k in ('attacks','late','staleHP','noPrep')},flush=True)
    if len(sys.argv)>2:Path(sys.argv[2]).write_text(json.dumps(rows,indent=2)+'\n')
    for id in ids:
        assert len({(r['damage'],r['coins'],r['seed'],r['attacks']) for r in rows if r['id']==id})==1,id
    assert not any(r['late'] or r['staleHP'] or r['noPrep'] for r in rows)
    print('PASS motion clock',len(rows),flush=True)


if __name__=='__main__':
    main()
