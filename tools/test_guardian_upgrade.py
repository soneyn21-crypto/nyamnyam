"""Guardian upgrades under automatic merge: the right unit is consumed, the guardian
gains one grade, a free cell protects the cost unit, a lock stops the upgrade, and the
receipt names the upgrade.

card-fit removed the confirmation dialog (isSummonChoice/chooseCell tap-to-merge); the
upgrade now happens in updateAutoMerge (tools/automerge_js.py)."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent))
from automerge_js import INSTALL, fill_locked

setup="""([id,cost,g,reverse])=>{
 const prepMerge=()=>{const n=player.merges||0;combineReady(player);return (player.merges||0)-n};
 if(modal)close();reset();playing=false;guardianGoal=null;
 const s=player;s.cooks=2;
 const ids=[id,cost];if(reverse)ids.reverse();
 ids.forEach((name,i)=>s.board[i]=makeUnit(dish(name),g,0));
 s.summoned=new Set([id]);render();
 const q=preview(s,0,1);
 if(!q||q.grade!==g+1||!guardianUpgrade(q))throw Error('wrong class '+JSON.stringify(q&&[q.id,q.grade]));
 const expected=ids[0]===q.id?ids[1]:ids[0];
 // Real-time timer: a different same-grade pair is kept, nothing is consumed (12-14: same species only).
 const before=JSON.stringify(s.board);
 if(id!==cost&&(autoTick(4)||before!==JSON.stringify(s.board)))throw Error('unprotected with free cell');
 // A lock on either unit stops the upgrade even on a full board, for the timer and the prep merge.
 FILL;
 s.board[0].mergeLocked=true;render();
 if(autoTick(4)||prepMerge()||s.board[0]?.id!==ids[0])throw Error('lock ignored');
 s.board[0].mergeLocked=false;render();
 return [q.id,foodMonsterName(expected,g),expected];
}""".replace('FILL', fill_locked(2))
cases=[('gJelly','flatbread',3),('gCloud','sushi',3),('gTiger','gDragon',4),('gDragon','gDragon',8)]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1],timeout=45000)
    p.wait_for_selector('#boot',state='detached')
    p.evaluate("beginGame('solo');if(modal)close();window.requestAnimationFrame=()=>0")
    p.evaluate(INSTALL)
    p.set_default_timeout(5000)
    for w,h in [(568,320),(844,390),(1280,720)]:
        p.set_viewport_size(dict(width=w,height=h))
        for i,case in enumerate(cases):
            for rev in (False,True):
                result,cost,cost_id=p.evaluate(setup,[*case,rev])
                # Same species: the real-time timer merges. Different dishes: the default turn-based game
                # merges them in the preparation phase (combineReady, prep-immediate auto-merge).
                merged=p.evaluate('autoTick(4)') if case[0]==case[1] else p.evaluate('()=>{const n=player.merges||0;combineReady(player,true);return (player.merges||0)-n}')
                assert merged==1,(w,case,rev)
                assert p.evaluate("""([id,g,cost])=>player.merges===1&&!player.board[0]&&player.board[1].id===id&&
                  player.board[1].grade===g&&player.summoned.size===1&&!modal&&
                  /★[1-9] 상위 요리몬 탄생/.test($('cookreceipt').textContent)&&
                  (cost===id||!player.board.some(u=>u?.id===cost&&!u.mergeLocked))""",[result,case[2]+1,cost_id]),(w,case,rev)
                if i==0 and not rev:
                    assert p.locator('.summonScene.jade .scTitle small').last.text_content(timeout=2000)=='★4'
                if len(sys.argv)>2 and not rev:p.screenshot(path=Path(sys.argv[2])/f'upgrade-{w}-{i}.png')
        print('PASS guardian upgrade',w,flush=True)
    assert not errors,errors
    b.close()
