"""Verify live spawned HP, tutorial/AI isolation, and the quiet wave-2 tip."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

base=sys.argv[1].split('?')[0]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for query in ['','?ingredientDeck=1','?recipeLab=1']:
        p=browser.new_page(has_touch=True,reduced_motion='reduce')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        p.goto(base+query,timeout=45000)
        p.wait_for_selector('#boot',state='detached')
        p.evaluate("beginGame('solo');if(modal)close();playing=false;window.requestAnimationFrame=()=>0")
        count=p.evaluate("""lab=>{
          if(RECIPE_LAB!==lab)throw Error('wrong build');
          let count=0;
          for(const rule of ['solo','ai','tutorial']){
            mode=rule==='ai'?'ai':'solo';tutorialActive=rule==='tutorial';
            for(const economy of ['kill','fixed'])for(const levelNo of [1,2,3,4]){
              const s=state(123);Object.assign(s,{stageNo:1,levelNo,economy});
              for(let wave=1;wave<=5;wave++)for(const type of Object.keys(E)){
                s.wave=wave;spawn(s,type);
                const hp=s.enemies.pop().hp;
                const boss=type==='boss',solo=rule==='solo';
                const opening=levelNo===1&&!boss?[.64,.73,.82,.91,1][wave-1]:1;
                const challenge=solo?(boss?1.65:1.25+(wave-1)*.12):1;
                const base=E[type].hp*(4+(economy==='kill'?6:1.6)*(wave-1));
                const progression=(levelNo-1)/18;
                const factor=solo?progression*(economy==='fixed'?(lab?.70:.10):(lab?.25:-.10)):0;
                const pressure=boss?1+factor*(.5+.5*progression):1+factor*(.10+.50*progression)*Math.max(0,(wave-2)/3);
                const previous=base*opening*challenge*(levelNo===1?1:
                  (boss||economy==='fixed'?1:.91)*(1+.005*(levelNo-1))*pressure);
                const standardLate=solo&&!lab&&economy==='kill'&&wave>=3&&!boss;
                const ratio=standardLate?[1,.65,.90,.90,1][levelNo]:1;
                // s46 (389d965) applies a second, armor-only adjustment at spawn, after stageHealth.
                const armor=standardLate&&levelNo===1&&type==='armor'?.60:1;
                if(Math.abs(base*stageHealth(s,type)/previous-ratio)>1e-9)
                  throw Error('unexpected stage health before armor relief');
                if(!Number.isFinite(hp)||Math.abs(hp/previous-ratio*armor)>1e-9)
                  throw Error(JSON.stringify({hp,previous,ratio,armor,levelNo,wave,rule,type,economy}));
                count++;
              }
            }
          }
          mode='solo';tutorialActive=false;return count
        }""",bool(query))
        print('PASS orchard spawns',query or 'standard',count,flush=True)
        if not query:
            for width,height in [(568,320),(844,390),(1280,720)]:
                p.set_viewport_size(dict(width=width,height=height))
                p.evaluate("""()=>{
                  reset();playing=true;paused=false;guardianGoal=null;pinned=null;showHints=true;
                  const s=player;Object.assign(s,{time:65,wave:2,cooks:1,coins:0,chef:null,merges:1});
                  s.board[0]=makeUnit(dish('omelet'),2,0);render();
                }""")
                cue=p.locator('#contextGuide')
                assert '방어형 등장' in cue.inner_text(),cue.inner_text()
                assert cue.evaluate('e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1')
                if len(sys.argv)>2:p.screenshot(path=Path(sys.argv[2])/f'orchard-{width}.png')
                assert p.evaluate("""()=>{
                  const s=player;
                  const text=()=>{render();return $('contextGuide').innerText};
                  for(const level of [2,3,4]){
                    s.levelNo=level;
                    if(text().includes('방어형 등장')!==(level<=3))return false;
                  }
                  s.levelNo=3;
                  s.board[0]=makeUnit(dish('curry'),2,0);
                  if(!text().includes('출전 중'))return false;
                  s.coins=50;if(text().includes('출전 중'))return false;
                  s.coins=0;s.time=63;if(text().includes('출전 중'))return false;
                  s.time=65;showHints=false;text();if(!$('contextGuide').hidden)return false;
                  showHints=true;s.wave=3;s.time=72;return !text().includes('출전 중')
                }""")
                print('PASS quiet cue',width,flush=True)
        assert not errors,errors
        p.close()
    browser.close()
