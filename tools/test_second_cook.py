"""Touch an alternative recipe and check the real pair after cooking it.

Special pairs require explicit confirmation; the result must
match the cook-path label and role shown in the recipe picker."""
import sys
from shutil import which
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent))
from automerge_js import INSTALL, fill_locked


def check(p, lab, w, h, out):
    p.set_viewport_size(dict(width=w,height=h))
    expected=p.evaluate("""lab=>{
      if(modal)close();reset();playing=true;paused=false;guardianGoal=null;showHints=true;pinned=null;
      const s=player;s.chef=null;s.coins=50;s.claimed=['first','merge3','wave4'];
      s.hand=lab?[19,6,1,7,0]:[16,3,10,11,14];
      if(!cook(s,lab?'eggRice':'raw16'))throw Error('cook');
      s.hand=lab?[19,11,19,11,12]:[9,4,3,4,14];render();
      const u=s.board[0],normal=activeRecipe,hand=s.hand;
      s.board[0]=makeUnit(dish('omelet'),2,0);
      s.hand=[0,1,5,3,4];render();
      const path=recipeView.paths.get(activeRecipe);
      if(!path||!$('cook').hasAttribute('data-guide')||!$('contextGuide').innerText.includes(
        foodMonsterName(path.id,path.grade)+' G'+path.grade))throw Error('direct '+$('contextGuide').innerText);
      s.hand=hand;s.board[0]=u;
      u.mergeLocked=true;render();
      if(recipeView.paths.size||$('recipePicker').hasAttribute('data-guide'))throw Error('lock');
      u.mergeLocked=false;showHints=false;render();
      if($('recipePicker').hasAttribute('data-guide'))throw Error('hint setting');
      showHints=true;render();
      if(normal!==activeRecipe||recipeView.paths.has(normal))throw Error('primary');
      const guide=$('contextGuide');
      if(!$('recipePicker').hasAttribute('data-guide')||guide.scrollWidth>guide.clientWidth+1||
         guide.scrollHeight>guide.clientHeight+1)throw Error(guide.innerText);
      return [s.hand.join(','),s.coins,normal,recipeView.paths.size];
    }""",lab)
    if out:p.screenshot(path=out/f'path-guide-{lab}-{w}.png')
    p.tap('#recipePicker')
    assert p.locator('.cookPath').count()==expected[3]>0
    assert p.evaluate("""()=>[...document.querySelectorAll('.recipePickChoice,.cookPath')].every(
      n=>n.scrollHeight<=n.clientHeight+1&&n.scrollWidth<=n.clientWidth+1)""")
    assert p.evaluate('''()=>[...document.querySelectorAll('#dialog .options button')].every(
      n=>n.getBoundingClientRect().bottom<=innerHeight&&n.getBoundingClientRect().top>=0)''')
    if out:p.screenshot(path=out/f'path-picker-{lab}-{w}.png')
    if lab and w<=844:
        toggle=p.locator('.pickToggle')
        assert p.locator('.pickSummary').first.is_visible()
        toggle.tap()
        assert p.locator('.pickDetail').first.is_visible() and not p.locator('.pickSummary').first.is_visible()
        assert toggle.get_attribute('aria-expanded')=='true'
        toggle.tap()
        assert p.locator('.pickSummary').first.is_visible() and not p.locator('.pickDetail').first.is_visible()
    p.tap('#dialog .wide')
    assert p.evaluate('()=>[player.hand.join(","),player.coins,activeRecipe,recipeView.paths.size]')==expected
    p.tap('#recipePicker')
    choice=p.locator('.recipePickChoice').filter(has=p.locator('.cookPath')).first
    label=choice.locator('.cookPath').inner_text()
    role=choice.locator('.cookRole').text_content()
    choice.tap()
    actual=p.evaluate("""()=>{
      const s=player,q=preview(s,0,1);
      if(!q||q.hidden||s.hand||s.cooks!==2||s.merges||s.board.filter(Boolean).length!==2)
        throw Error('unexpected cook result');
      return '합성 시 '+foodMonsterName(q.id,q.grade)+' ★'+q.grade;
    }""")
    assert actual==label,(actual,label)
    assert role==p.evaluate('''()=>{
      const label=id=>roleName(dish(id).role).split(' · ')[0];
      const a=label(player.board[0].id),b=label(preview(player,0,1).id);
      return a===b?a+' 유지':a+' → '+b;
    }''')
    # Both manual and automatic paths must deliver the previewed dish and role.
    q=p.evaluate('()=>{const q=preview(player,0,1);return [q.id,q.grade]}')
    assert not p.evaluate('player.merges')
    if lab:
        assert p.evaluate("""()=>{
          const s=player,[a,b]=s.board;
          if(a.grade===b.grade||autoTick(4))return false;
          window.stdTurnInTest=true;
          try{
            stdTurn.prepare(s);combineReady(s);
            return !s.merges&&a===s.board[0]&&b===s.board[1];
          }finally{window.stdTurnInTest=false}
        }""")
        cells=p.locator('#grid .cell')
        for confirm in (False,True):
            cells.nth(0).drag_to(cells.nth(1))
            assert '특수 합성' in p.inner_text('#dialog')
            p.locator('#dialog .options button').nth(0 if confirm else 1).click()
            if not confirm:
                assert p.evaluate('!player.merges&&player.board[0]&&!!player.board[1]')
    else:
        assert p.evaluate('autoTick(4)')==0
        p.evaluate("combineReady(player)")
    p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(modal)close()")
    assert p.evaluate('q=>player.merges===1&&player.board.filter(u=>u&&!u.mergeLocked).length===1&&player.board.some(u=>u?.id===q[0]&&u.grade===q[1])',q)
    assert p.evaluate('()=>roleName(dish(player.board.find(u=>u&&!u.mergeLocked).id).role).split(" · ")[0]')==role.split(' → ')[-1].removesuffix(' 유지')
    print('PASS second cook',lab,w,label,flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        page=b.new_page(has_touch=True,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        for lab in (0,1):
            page.goto(sys.argv[1]+('&' if '?' in sys.argv[1] else '?')+'ingredientDeck='+str(lab),timeout=45000)
            page.wait_for_selector('#boot',state='detached')
            page.evaluate("beginGame('solo');if(modal)close();window.requestAnimationFrame=()=>0")
            page.evaluate(INSTALL)
            page.set_default_timeout(5500)
            for size in [(568,320),(844,390),(1280,720)]:
                check(page,lab,*size,Path(sys.argv[2]) if len(sys.argv)>2 else None)
        assert not errors,errors
        b.close()
