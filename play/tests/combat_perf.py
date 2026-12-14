"""Check live quality switching, dense shot reuse, and prep cleanup."""
from swarm import open_game, sync_playwright, shutil, sys

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    p = open_game(browser, sys.argv[1])
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.evaluate("""async()=>{
      playing=false;const s=player,fx=stdBattleFx;
      s.board.fill(null);s.enemies=[];s.cooks=1;
      const u=s.board[2]=makeUnit(dish('gDragon'),7,0);
      spawn(s,'normal');const e=s.enemies[0];e.d=(unitCenter(2)[0]-8)/336;
      stdTurn.start();render();
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      paintEnemyMotion(s,1);fx.ready();
      const low=stdCombatPerf.low;
      stdCombatPerf.setLow(true);
      const check=(ok,label)=>{if(!ok)throw Error(label)};
      check(stdCombatPerf.low,'switch on');
      const current=()=>document.querySelector('.bfLayer i:not([style*="visibility: hidden"])');
      fx.shoot(2,u,e,500);
      const shot=current();
      check(shot?.dataset.projectile,'projectile');
      fx.clear();
      check(!fx.live()&&shot.isConnected,'pool');
      fx.impact(2,u,e,'area');
      check(current()===shot&&shot.dataset.impact==='area'&&!shot.dataset.projectile,'reuse');
      fx.clear();
      check(!shot.children.length&&!shot.getAnimations({subtree:true}).length,'stale strip');
      stdCombatPerf.setLow(false);
      check(!stdCombatPerf.low,'switch off');
      speed=3;
      while(s.enemies.length<60)spawn(s,'normal');
      for(let i=0;i<5;i++)fx.impact(2,u,{...e,uid:800+i,d:e.d+i*.003},'area');
      check(fx.live()>0&&fx.live()<=2,'dense limit');
      fx.clear();check(!fx.live()&&fx.count()<=2,'release');
      stdCombatPerf.setLow(null);check(stdCombatPerf.low===low,'auto');
    }""")
    assert not errors, errors
    print('PASS quality switch, dense cap and shot reuse')
    browser.close()
