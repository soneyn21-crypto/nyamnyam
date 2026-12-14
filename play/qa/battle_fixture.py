"""Shared 844x390 low-power battle scene for FX tests."""
def install(p):
    p.add_init_script("""window.stdTurnInTest=window.stdBattleFxInTest=true;
    for(const [k,v] of Object.entries({tutorial:'done',helper:'off',autoMerge:'off',power:'low'}))
      localStorage.setItem('nyamnyam.play.'+k+'.v1',v);
    const raf=requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    """)

def setup(p,url):
    p.goto(url)
    p.wait_for_selector('#boot',state='detached')
    return p.evaluate("""async()=>{
      beginGame('solo');if(modal)close();paused=modal=ended=false;
      document.querySelectorAll('dialog[open]').forEach(d=>d.close());
      const s=player;s.board.fill(null);s.enemies=[];s.cooks=1;s.chef=null;
      s.stageNo=1;s.levelNo=1;s.nextSpawn=Infinity;playing=true;stdTurn.start();
      window.pack=n=>{
        s.enemies=[];s.shots=[];s.time+=1;
        for(let j=0;j<n;j++){
          spawn(s,'normal');const e=s.enemies.at(-1);e.d=(.1+j/n)%1;e.max=e.hp=1e6;
        }
        render();syncEnemies(s.enemies);paintEnemyMotion(s,1);
      };
      await motionBank.curvesReady;dish('gDragon');pack(12);
      if(!stdPower.low||!stdBattleFx.ready())throw Error('fixture');
      const fx=stdBattleFx;
      const types=window.types={};
      for(const r of dishIndex.values())for(let grade=1;grade<=9;grade++){
        const {kind,shot}=fx.describe({id:r.id,grade});
        const a=types[kind]??={id:r.id,grade,shot,count:0};
        a.count++;
      }
      window.equip=(id,grade,i=3)=>{
        fx.clear();clearContacts();s.board.fill(null);s.shots.length=0;
        const u=s.board[i]=makeUnit(dish(id),grade,0);
        s.time++;render();syncEnemies(s.enemies);paintEnemyMotion(s,1);
        const e=fx.pickTarget(s,i,u);
        if(!e)throw Error('no target '+id);
        document.querySelectorAll('.stdToast').forEach(n=>n.remove());
        window.aim={u,i,e};return aim;
      };
      return types;
    }""")
