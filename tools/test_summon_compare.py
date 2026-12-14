"""Automatic merge keeps combat roles and still finds the guardian summon.

Before card-fit this drove the manual comparison window (comparisonChoices, role-loss
labels, '두 마리 유지'). The merge is now automatic (updateAutoMerge), so this checks
what that window protected:
 - a guardian's two source units are summoned even when other pairs exist;
 - two different same-grade units (e.g. armor-ignore onion roast + steak) are kept while
   the board has room, so a role is never lost just to merge;
 - on a full board the same-species pair goes first and the unique role unit survives;
 - locked units are never merged (stale lock)."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent))
from automerge_js import INSTALL, fill_locked

CLEAR="document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(modal)close();"


def check_roles(p,width,height):
    p.set_viewport_size(dict(width=width,height=height))
    result=p.evaluate("""()=>{
      CLEARJS
      reset();playing=false;guardianGoal=null;
      const s=player;s.cooks=2;
      s.board[0]=makeUnit(dish('onionRoast'),2,0);s.board[1]=makeUnit(dish('steak'),2,0);render();
      const q=preview(s,0,1);
      if(!q)throw Error('no pair');
      if(autoTick(6))throw Error('role lost with free cells');
      if(s.board[0]?.id!=='onionRoast'||s.board[1]?.id!=='steak')throw Error('moved');
      FILL;render();
      // 12-14: the real-time timer only joins the same species, so the roles survive even a full board.
      if(autoTick(6))throw Error('role lost on a full board');
      const dps=u=>attackPower(u)/unitInterval(dish(u.id),s,u);
      const before=s.board.map(u=>u.uid);
      if(dps(q)>=dps(s.board[0])+dps(s.board[1]))throw Error('expected loss fixture');
      combineReady(s);
      return !s.merges&&s.board.every((u,i)=>u?.uid===before[i]);
    }""".replace('FILL',fill_locked(2)).replace('CLEARJS',CLEAR))
    assert result
    print('PASS merge role kept',width,flush=True)
    # Full board: same-species pair first, the unique armor-ignore unit stays.
    assert p.evaluate("""()=>{
      CLEARJS
      reset();playing=false;guardianGoal=null;
      const s=player;s.cooks=3;
      ['onionRoast','steak','steak'].forEach((id,i)=>s.board[i]=makeUnit(dish(id),1,0));
      FILL;render();
      if(autoTick(6)||s.merges)return 'loss merged';
      window.stdTurnInTest=true;
      try{
        stdTurn.prepare(s);
        if(!bestAutoPair(s))return 'no positive pair';
        combineReady(s);
      }finally{window.stdTurnInTest=false}
      return s.board[0]?.id==='onionRoast'&&s.board[0].grade===1&&!s.board[1]&&s.board[2]?.id==='steak'&&s.board[2].grade===2||
        JSON.stringify(s.board.slice(0,3).map(u=>u&&[u.id,u.grade]));
    }""".replace('FILL',fill_locked(3)).replace('CLEARJS',CLEAR))==True
    print('PASS role tradeoff',width,flush=True)


def check(p,width,height):
    p.set_viewport_size({'width':width,'height':height})
    for i in range(4):
        assert p.evaluate("""i=>{
          CLEARJS
          reset();playing=false;guardianGoal=null;
          const g=guardians[i],s=player;
          // Guardian sources at the end, two other ready pairs first.
          ['raw0','raw0','raw3','raw3','raw4',g.sources[0],g.sources[0]].forEach((id,k)=>{
            s.board[k]=makeUnit(dish(id),2,0);
          });
          s.cooks=7;render();
          if(pairOptions(s).length<3)return 'pairs';
          for(let k=0;k<4&&s.board.filter(Boolean).length>4;k++){document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(modal)close();autoTick(4)}
          return s.board.some(u=>u?.id===g.id&&u.grade===3)&&s.merges===3&&s.board[4]?.id==='raw4'||
            JSON.stringify([s.merges,s.board.slice(0,7).map(u=>u&&u.id)]);
        }""".replace('CLEARJS',CLEAR),i)==True,(width,i)
    print('PASS',width,height,flush=True)


def check_full(p):
    # Ordinary seed runs never filled the board during waves 3-4.
    p.set_viewport_size(dict(width=568,height=320))
    for lab in (0,1):
        p.goto(sys.argv[1].split('?')[0]+'?ingredientDeck='+str(lab),timeout=45000)
        p.wait_for_selector('#boot',state='detached',timeout=45000)
        p.evaluate("beginGame('solo');if(modal)close();playing=false;window.requestAnimationFrame=()=>0")
        p.evaluate(INSTALL)
        assert p.evaluate("""()=>{
          reset();playing=false;guardianGoal=null;
          const s=player;s.wave=4;s.time=120;s.cooks=N;
          for(let i=0;i<N;i++){
            s.board[i]=makeUnit(dish(i===0?'onionRoast':'steak'),1,0);
            s.board[i].mergeLocked=true;
          }
          render();
          if(free(s)>=0||pairOptions(s).length||autoTick(4))return 'all locked';
          for(const i of [0,18,19])s.board[i].mergeLocked=false;
          s.board[18].mergeLocked=true;render();
          // Stale lock: only onion roast + steak 19 is open; a full board allows it, so lock it too.
          s.board[19].mergeLocked=true;render();
          if(autoTick(4))return 'stale lock merged';
          s.board[18].mergeLocked=false;s.board[19].mergeLocked=false;render();
          if(pairOptions(s).length!==3)return 'pairs '+pairOptions(s).length;
          if(autoTick(4)||s.merges)return 'loss merged';
          window.stdTurnInTest=true;
          try{
            stdTurn.prepare(s);
            if(!bestAutoPair(s))return 'no positive pair';
            combineReady(s);
          }finally{window.stdTurnInTest=false}
          return s.merges===1&&free(s)===18&&s.board[19].grade===2&&
            s.board[0].id==='onionRoast'&&s.board.slice(1,18).every(u=>u.mergeLocked&&u.grade===1)||'result';
        }""")==True
        print('PASS full board and stale lock',lab,flush=True)


if __name__=='__main__':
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
        for size in ((568,320),(844,390),(390,844),(1280,720)):
            check(p,*size)
            check_roles(p,*size)
        check_full(p)
        assert not errors,errors
        b.close()
