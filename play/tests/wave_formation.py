"""Wave 4 preparation, DOM and canvas survival, 500 ms game-time snapshots."""
from pathlib import Path
from swarm import open_game, sync_playwright, shutil, sys

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for count in (20,90):
        page=open_game(browser,sys.argv[1])
        # Gameplay time is suspended during a new account's opening hand reveal.
        page.wait_for_function('!window.stdRankPaused?.()')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.evaluate("""count=>{
          playing=false;const s=player;
          Object.assign(s,{stageNo:5,levelNo:7,wave:3,time:107.95,cooks:6,nextSpawn:1000,chef:null});
          document.body.dataset.stage='5';paintStageEdges(5,7,'solo');
          s.board[0]=makeUnit(dish('eggRice'),1,0);
          stdTurn.start();
          for(let i=0;i<count;i++){spawn(s,'normal');s.enemies.at(-1).hp=1e7}
          scatterPack(s,0);render()
        }""",count)
        page.wait_for_function('n=>{syncEnemies(player.enemies);return (n===20?mobNodes.size:crowdSize)===n}',arg=count)
        page.wait_for_function("!window.stdRankPaused?.()")
        page.evaluate("""()=>{
          window.stdRankFxInTest=false;window.stdRankFx?.cancel(); // Isolate wave timing from opening hand animation.
          const s=player;step(s,.1,false);s.exchangeCoupon=1;s.exchanged=false;render();
          if(s.wave!==4||stdTurn.phase!=='prep')throw Error(JSON.stringify([s.time,s.wave,stdTurn.phase,s.status,window.stdRankPaused?.()]));
          const saved=JSON.stringify(s.enemies);
          step(s,.1,false);render();paintEnemyMotion(s,1);
          if(saved!==JSON.stringify(s.enemies)||mobNodes.size||crowdSize||
            document.querySelector('#enemies .enemy,#enemies canvas:not([hidden])'))throw Error('prep overlap')
        }""")
        page.wait_for_timeout(600)
        if count==90:
            assert page.evaluate('!crowdContext.getImageData(0,0,crowdLayer.width,crowdLayer.height).data.some(Boolean)')
        print('PASS prep',count,flush=True)
        assert page.locator('#exchange').evaluate("""b=>{
            const range=document.createRange();
            range.selectNodeContents(b.lastChild);
            return b.innerText.trim()==='교환 · 교환권 1'&&b.scrollWidth<=b.clientWidth+1&&range.getClientRects().length===1
        }""")
        page.evaluate("""n=>{
          stdTurn.start();render();if(player.enemies.length!==n||mobNodes.size+crowdSize!==n)throw Error('resume')
        }""",count)
        if count==20:
            page.evaluate("""()=>{
              const s=player;s.nextSpawn=s.time;s.enemies.length=0;s.incoming=[];
              s.offer=null;s.jokerQueue=[];if(modal)close();render();
            }""")
            # Wait for gameplay to resume after the transition, independent of animation speed.
            page.wait_for_function('''()=>{
              const t=player.time; step(player,.001,false); return player.time>t
            }''',timeout=5500)
            for i in range(6):
                report=page.evaluate("""()=>{
                  const s=player;
                  for(let k=0;k<5;k++)step(s,.1,false);
                  render();paintEnemyMotion(s,1);
                  return [s.time,s.enemies.length,new Set(s.enemies.map(e=>e.lane)).size,
                    s.enemies.every(e=>e.pace>=.8&&e.pace<=1.2)];
                }""")
                print(report,flush=True)
                assert report[2]>=3 and report[3]
                if len(sys.argv)>2:
                    path=Path(sys.argv[2])
                    path.mkdir(exist_ok=True,parents=True)
                    page.wait_for_timeout(200)
                    page.screenshot(path=path/f'wave-{i+1}.jpg',quality=92)
        assert not errors,errors
        page.close()
    browser.close()
