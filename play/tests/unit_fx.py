"""python tests/unit_fx.py BASE_URL PLAY_URL SCREEN_DIR"""
import sys,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

CASES=['gDragon','gTiger','gCloud','gJelly','ex46','tomatoSoup','steak','grilledFish','salmonGrill','onionRoast']
SETUP="""async()=>{
 beginGame('solo');if(modal)close();playing=false;
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 const s=player;s.enemies=[];s.stageNo=5;s.levelNo=7;s.nextSpawn=Infinity;s.board.fill(null);
 paused=modal=ended=false;
 spawn(s,'normal');const e=s.enemies[0];e.hp=e.max=100000;e.d=(unitCenter(2)[0]-8)/336;
 await motionBank.curvesReady;
 for(const id of ['gDragon','gTiger','gCloud','gJelly'])motionBank.get(id);
 if(window.unitFx){
  const ids=Array.from(dishIndex.keys());
  for(const id of ids)for(const grade of [1,4,7]){
   const fx=unitFx.profile(id,grade);
   if(!fx.art||!fx.edge||!fx.kind||!fx.family)throw Error(id);
   if(['sword','spear','twin'].includes(fx.kind)&&grade<3)throw Error('unarmed '+id);
  }
  if(unitFx.profile('gDragon',7).kind!=='breath'||unitFx.profile('gTiger',7).kind!=='claw')throw Error('guardian');
  return ids.length;
 }
}"""
STAGE="""async id=>{
 const s=player;playing=false;clearPoses();clearContacts();
 s.board.fill(null);s.board[2]=makeUnit(dish(id),7,0);
 s.cooks=1;stdTurn.start();render();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const e=s.enemies[0];paintEnemyMotion(s,1);
 if(!inUnitRange(2,s.board[2],e))throw Error(id+' range');
}"""
DRAW="""id=>{
 const s=player,i=2,u=s.board[i],e=s.enemies[0],fx=stdBattleFx;
 playing=true;fx.ready();
 fx.shoot(i,u,e,250);
 const tick=performance.now;
 performance.now=()=>tick.call(performance)+185;
 fx.paint();performance.now=tick;
 fx.impact(i,u,e,'area');
 const [x,y]=fx.origin(i),[tx,ty]=fx.point(e);
 if(dish(id).sources)summonCine.strike(grids[i].querySelector('.guardianActor'),tx-x,ty-y,id,7,280);
 else strikeActor(grids[i],tx-x,ty-y,'',id,7);
 for(const a of document.getAnimations())if(a.effect.getTiming().iterations===1){
  a.pause();a.currentTime=a.effect.getTiming().duration*.39;
 }
 const effect=document.querySelector('[data-impact="area"]');
 if(!effect)throw Error('missing impact '+id);
 if(window.unitFx&&effect.dataset.kind!==unitFx.profile(id,7).kind)throw Error(id+' effect');
 playing=false;
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    folder=Path(sys.argv[3]);folder.mkdir(parents=True,exist_ok=True)
    for name,url in zip(['before','after'],sys.argv[1:3]):
        p=b.new_page(viewport={'width':915,'height':412})
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("""window.stdTurnInTest=window.stdBattleFxInTest=true;
        const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
        localStorage.setItem('nyamnyam.play.tutorial.v1','done');""")
        p.goto(url)
        p.wait_for_selector('#boot',state='detached')
        print(name,p.evaluate(SETUP),flush=True)
        for id in CASES:
            p.evaluate(STAGE,id)
            p.wait_for_timeout(320)
            p.evaluate(DRAW,id)
            p.wait_for_timeout(80)
            p.screenshot(path=folder/f'{id}-{name}.jpg',quality=94)
            p.evaluate("""()=>{document.getAnimations().forEach(a=>{if(a.effect.getTiming().iterations===1)a.finish()})}""")
            print(id,flush=True)
        assert not errors,errors
        p.close()
    b.close()
