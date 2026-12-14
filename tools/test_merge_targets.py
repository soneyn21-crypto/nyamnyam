"""Automatic merge picks the right pair: a guardian's two source units become that
guardian, unrelated same-grade units are kept while the board has room, the
switch in battle settings turns merging off, and nothing else on the board changes.

Before card-fit this checked the manual comparison window (comparisonChoices /
mergeTargetDelta). That window is gone; merges run in updateAutoMerge."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent))
from automerge_js import INSTALL

SETUP="""i=>{
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(modal)close();reset();playing=false;guardianGoal=null;
 const s=player,g=guardians[i];
 const ids=[g.sources[0],g.sources[0],'raw0','raw1','raw3','raw4','raw5'];
 ids.forEach((id,k)=>{s.board[k]=makeUnit(dish(id),2,0)});
 s.cooks=7;s.chef=null;spawn(s,'armor');spawn(s,'boss');
 render();
 const q=pairOptions(s).find(q=>q.a===0&&q.b===1);
 if(!q||q.p.id!==g.id||q.p.grade!==3)throw Error('missing guardian');
 // Off switch: no merge, no change.
 setAutoMerge(false);
 const snap=JSON.stringify(s.board);
 if(autoTick(5)||snap!==JSON.stringify(s.board))throw Error('merged while off');
 setAutoMerge(true);
 const tail=JSON.stringify(s.board.slice(2));
 const made=autoTick(6);
 if(made!==1)throw Error('merges '+made+' '+JSON.stringify([!!modal,ended,!!waitingArrival,[...document.querySelectorAll('dialog[open]')].map(d=>d.id||d.className),$('homeScreen').hidden,autoMergeEnabled]));
 if(s.board[0]||s.board[1]?.id!==g.id||s.board[1].grade!==3)throw Error('wrong target '+s.board[1]?.id);
 if(JSON.stringify(s.board.slice(2))!==tail)throw Error('touched other units');
 if(autoTick(6))throw Error('kept merging different units with free cells');
 return g.id;
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    p.evaluate("beginGame('solo');if(modal)close();window.requestAnimationFrame=()=>0")
    p.evaluate(INSTALL)
    p.set_default_timeout(5000)
    for w,h in [(568,320),(844,390),(390,844),(1280,720)]:
        p.set_viewport_size(dict(width=w,height=h))
        for i in range(4):
            guardian=p.evaluate(SETUP,i)
            print(w,guardian,flush=True)
            if len(sys.argv)>2 and i==2:p.screenshot(path=Path(sys.argv[2])/f'targets-{w}.png')
            # A reward/joker window may follow a first summon; the receipt still names the summon.
            assert p.evaluate('/★[1-9] 상위 요리몬 탄생/.test($("cookreceipt").textContent)'),p.evaluate('[$("cookreceipt").textContent,modal&&$("battleDialogTitle").innerText]')
            p.evaluate('if(modal)close()')
    p.evaluate('setAutoMerge(true)')
    assert not errors,errors
    b.close()
    print('PASS target comparison')
