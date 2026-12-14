"""Run against a repo server (/play/ URL) with an optional PNG directory."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright


def check(browser, url, out):
    p = browser.new_page(viewport=dict(width=390, height=844), has_touch=True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(15000)
    p.add_init_script("""if(top===self){
      window.NYAM_RELEASE=true;
      window.NYAM_BILLING_READY=true;
      window.stdTurnInTest=true;
      localStorage.setItem('nyamnyam.play.tutorial.v1','done');
      localStorage.setItem('nyamnyam.play.wallet.v1','{"gold":999999,"cash":999999}');
      localStorage.setItem('nyamnyam.play.firstBig','1');
      localStorage.setItem('nyamnyam.play.story.v2','["opening:1"]');
      localStorage.setItem('fd_prof','untouched');
    }""")
    ev = p.evaluate

    def shot(name):
        if out:
            out.mkdir(exist_ok=True,parents=True)
            p.wait_for_timeout(300)
            p.screenshot(path=out/(name+'.png'))

    p.goto(url)
    p.wait_for_selector('#boot',state='detached')
    p.tap('#guest')
    assert ev("!BETA_UNLIMITED && stdWallet.gold===1500 && !buySpeed3() && !speedOwned()")
    assert ev("document.querySelector('meta[name=theme-color]').content==='#fff3d6'")
    shot('release')
    p.tap('#fruitStart')
    f=p.frame_locator('#fruitSheet iframe')
    f.locator('#load').wait_for(state='detached')
    f.locator('#ov #nx').wait_for()
    shot('fruit')
    for _ in range(3):
        f.locator('#ov h2').tap()
    f.locator('#ov #nx').wait_for(state='hidden')
    shot('fruit-home')
    frame=p.frames[-1]
    frame.evaluate('newRun(1);play()')
    shot('fruit-board')
    frame.evaluate('endRun(true)')
    assert ev('stdWallet.gold===1530 && !stdWallet.fruitBonus()')
    p.tap('#fruitSheet button')
    assert ev("""localStorage.fd_prof==='untouched'&&
        Object.keys(localStorage).some(k=>k.startsWith('nyamnyam.play.fruit.fd2_meta_'))&&
        !Object.keys(localStorage).some(k=>k.startsWith('fd2_'))""")
    p.set_viewport_size(dict(width=844,height=390))
    p.tap('#shopOpen')
    p.tap('.stdTabs [data-section=skin]')
    for text,name in [('맵','maps'),('데미지','damage')]:
        p.get_by_role('button',name=text,exact=True).first.tap()
        shot(name)
    ev("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    ev('openRecipeBook()')
    p.tap('[data-category="히든"]')
    assert ev("""[...document.querySelectorAll('#recipeResults>div')].every(x=>
       x.textContent==='히든 요리 · 미발견발견하면 조합이 열려요.'&&!x.querySelector('button'))""")
    ev("close();beginGame('solo');if(modal)close()")
    p.wait_for_function("document.querySelector('meta[name=theme-color]').content==='#17242b'")
    print(ev("""()=>{
      const s=Object.assign(state(345),{wave:2,recipeCombo:true,stageNo:10,levelNo:30});
      const list=[...RECIPE_POOL,...PANTRY];
      for(const r of list){
        s.board.fill(null);s.recipeCombo=true;
        s.hand=r.hand?.slice()||r.need.flatMap(i=>Array(requiredCopies(r,i)).fill(i));
        while(s.hand.length<5)s.hand.push(s.hand[0]);
        if(s.hand.length!==5||s.hand.some(i=>!(marketOdds(s,2).weights[i]>0))||
          !options(s).some(x=>x.id===r.id)||(!r.hidden&&
          !recipeBrowserRows([r],s.hand,'','',true).length))throw Error(r.id);
        if(cook(s,r.id)?.u.id!==r.id)throw Error('cook '+r.id);
      }
      let pairs=0;
      for(const [i,a] of list.entries())for(const b of list.slice(i+1)){
        const c=fusionRecipe(a,b);
        if(!c)continue;
        if(!c.need.every(id=>a.need.includes(id)||b.need.includes(id))||
           !c.need.some(id=>!a.need.includes(id))||!c.need.some(id=>!b.need.includes(id))||
           c!==fusionRecipe(b,a))throw Error([a.id,b.id,c.id]);
        pairs++;
      }
      if(!pairs)throw Error('no fusion recipes');
      for(const [wave,weights] of [[1,[40,30,19,8,3]],[4,[35,30,20,10,5]],[6,[25,30,25,12,8]]]){
        const sim={wave,offerSeed:7},n=[0,0,0,0,0];
        for(let i=0;i<20000;i++)n[jokerTier(takeTierJoker(sim,JOKERS.slice()))]++;
        if(n.some((x,i)=>Math.abs(x/200-weights[i])>1))throw Error(n);
      }
      return [list.length,'recipes',pairs,'fusion pairs, 60000 joker draws']
    }"""))
    assert ev("""()=>{
      const b=player.board;
      b[0]=makeUnit(dish('tteok'),2,0);b[1]=makeUnit(dish('raw1'),1,0);
      b[1].mergeLocked=true;
      if(combineReady(player))return false;
      b[1].mergeLocked=false;
      return combineReady(player)?.id==='hiddenTteok' && recipeJournal.has('hiddenTteok')
    }""")
    ev("""()=>{
      player.board[5]=makeUnit(R[0],2,0);player.cooks=1;player.kills=8;player.wave=3;
      player.status='lost';
      dispatchEvent(new CustomEvent('stdmatchend',{detail:{status:'lost',kills:8,wave:3}}));
      finish()
    }""")
    p.wait_for_timeout(800)
    assert ev('stdWallet.gold===1600')
    shot('retry')
    ev("selectMode()")
    p.tap('#deploy')
    p.tap('#recordOpen')
    guest='#recordSheet input:not([readonly])'
    p.fill(guest,'NY1-abc')
    p.tap('#compareRun')
    assert '확인' in p.inner_text('#recordSheet output')
    code=p.input_value('#recordSheet input[readonly]')
    assert code.startswith('NY1-')
    p.fill(guest,code)
    p.tap('#compareRun')
    assert '무승부' in p.inner_text('#recordSheet output')
    assert p.locator('.recordGrid span').count()==56
    shot('compare')
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        check(browser,sys.argv[1],Path(sys.argv[2]) if len(sys.argv)>2 else None)
        browser.close()
