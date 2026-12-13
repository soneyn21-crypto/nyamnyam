"""Use the live board to guard ready G2 pairs and test reversible individual locks.

Since card-fit the merge is automatic (updateAutoMerge); a locked unit must never merge,
and unlocking lets the same pair merge again (tools/automerge_js.py)."""
from playwright.sync_api import sync_playwright
from shutil import which
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from automerge_js import INSTALL

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')")
    p.set_default_timeout(8000)
    for lab in (0,1):
        p.goto(sys.argv[1]+('&' if '?' in sys.argv[1] else '?')+'recipeLab='+str(lab),timeout=30000)
        p.wait_for_selector('#boot',state='detached',timeout=30000)
        p.evaluate("beginGame('solo');if(modal)close();playing=false;window.requestAnimationFrame=()=>0")
        p.evaluate(INSTALL)
        p.evaluate("""()=>{
          for(const rule of ['safe','space'])for(const g of guardians)for(const id of g.sources){
            reset();playing=false;guardianGoal=null;
            const s=player;
            for(let i=0;i<(rule==='safe'?8:16);i++)s.board[i]=makeUnit(dish(i<2?id:i===2?'pasta':'raw0'),i<3?2:6,0);
            if(autoActionPlan(s,{merge:rule}))throw Error('unprotected '+id);
            if(preview(s,0,1)?.id!==g.id)throw Error('cannot summon '+id);
          }
        }""")
        p.evaluate("""()=>{
          reset();playing=false;
          const s=player;
          for(let i=0;i<8;i++)s.board[i]=makeUnit(dish(i<3?'pudding':i===3?'pasta':'raw0'),i<4?2:6,0);
          if(!RECIPE_LAB&&!autoActionPlan(s,{merge:'safe'}))throw Error('spare blocked');
          s.board[0].mergeLocked=true;
          if(autoActionPlan(s,{merge:'safe'}))throw Error('locked unit counted as spare');
          s.board.fill(null);
          const u=s.board[0]=makeUnit(dish('pudding'),2,0);
          u.mergeLocked=true;
          spawn(s,'normal');const enemy=s.enemies[0];enemy.d=.001;enemy.hp=10000;
          step(s,.1,false);
          if(enemy.hp>=10000||!s.shots.some(q=>q.attacker===u.uid))throw Error('lock stopped attack');
          reset();playing=false;
          if(player.board.some(u=>u?.mergeLocked))throw Error('leaked lock');
        }""")
        for w,h in ((568,320),(844,390),(390,844)):
            p.set_viewport_size(dict(width=w,height=h))
            p.evaluate("""()=>{
              reset();playing=false;guardianGoal=null;
              for(let i=0;i<2;i++)player.board[i]=makeUnit(dish('pudding'),2,0);
              render();window.stalePair=preview(player,0,1);
            }""")
            cells=p.locator('#grid .cell')
            cells.nth(0).tap()
            p.tap('#inspect')
            assert p.evaluate("""()=>{
              // 12/13 ui-std: 중복 '닫기'는 숨기고(stdDupClose) 제목 띠 ✕로 닫는다.
              // 12-14 요리몬 상세 카드: 아래 버튼 줄이 없고 제목 띠의 잠금·✕ 두 버튼만 쓴다. 둘 다 44px 이상 눌려야 한다.
              const hit=n=>{const r=n?.getBoundingClientRect();return !!r&&r.width>=44&&r.height>=44&&n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
              if(!hit(document.querySelector('#battleDialogTitle .stdX'))||!hit(document.querySelector('#battleDialogTitle .unitLock')))return false;
              const buttons=[...document.querySelectorAll('#dialog .options button:not(.stdDupClose)')].filter(n=>n.getClientRects().length);
              const rs=buttons.map(n=>n.getBoundingClientRect());
              return document.querySelector('#battleDialogTitle .stdX')&&
                rs.every(r=>r.height>=44&&Math.abs(r.y-rs[0].y)<1&&Math.abs(r.width-rs[0].width)<1&&Math.abs(r.height-rs[0].height)<1)&&
                buttons.every(n=>n.scrollWidth<=n.clientWidth+1);
            }""")
            if len(sys.argv)>2 and not lab:
                p.screenshot(path=Path(sys.argv[2])/f'detail-{w}.png')
            # 12-14 상세 카드: 잠금은 카드를 연 채 상태만 바꾼다(아이콘·aria-pressed). ✕로 닫는다.
            p.tap('.unitLock')
            assert p.evaluate("()=>player.board[0].mergeLocked&&modal&&document.querySelector('.unitLock').getAttribute('aria-pressed')==='true'")
            p.tap('#battleDialogTitle .stdX')
            assert p.evaluate("""()=>player.board[0].mergeLocked&&!modal&&!pairOptions(player).length&&
              !merge(player,0,1,stalePair)&&guardianReadiness(player,'pudding')==='1개 더 조리'""")
            # card-fit: merges are automatic (updateAutoMerge). A locked unit never merges.
            assert p.evaluate('autoTick(5)')==0
            assert p.evaluate('!modal&&!player.merges&&player.board[0].mergeLocked&&player.board[1]')
            # The lock is drawn on the unit and survives a re-render.
            assert p.evaluate("""()=>{render();return /합성 잠금/.test($('grid').querySelectorAll('.cell')[0].innerHTML)}""")
            if len(sys.argv)>2 and not lab:
                p.screenshot(path=Path(sys.argv[2])/f'lock-{w}.png')
            p.evaluate('selected=-1;render()')
            cells.nth(0).tap()
            p.tap('#inspect')
            assert '해제' in p.locator('.unitLock').get_attribute('aria-label')
            p.tap('.unitLock')
            assert p.evaluate('!player.board[0].mergeLocked&&pairOptions(player).length===1')
            p.tap('#battleDialogTitle .stdX')
            assert p.evaluate('autoTick(5)')==1
            assert p.evaluate("player.merges===1&&player.board[1].id==='gJelly'&&!player.board[0]&&!modal")
            print('PASS',lab,w,h,flush=True)
    assert not errors,errors
    b.close()
