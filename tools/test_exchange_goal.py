"""Run python tools/test_exchange_goal.py http://127.0.0.1:3000/play/."""
import shutil
import sys

from playwright.sync_api import sync_playwright


def verify(page):
    page.wait_for_selector('#boot', state='detached')
    page.evaluate("""() => {
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      beginGame('solo');if(modal)close();
      const s=player;
      guardianGoal=null;
      s.hand=[0,1,5,7,14];s.coins=10;s.board[0]=makeUnit(dish('omelet'),2,0);
      const normal=bestExchangeRank(s);
      check(normal.slot===4&&normal.material===1&&normal.recipe==='오므라이스'&&!normal.goalLabel,'baseline recommendation changed');
      guardianGoal=guardians.find(g=>g.id==='gJelly');
      const before=JSON.stringify(s),goal=bestExchangeRank(s);
      check(goal.rankId===normal.rankId&&goal.recipe==='오므라이스','prefer matching G2');
      check(JSON.stringify(s)===before,'guide spent resources');
      s.board[0].mergeLocked=true;
      check(bestExchangeRank(s).goalLabel.includes('1/2'),'stale locked source');
      delete s.board[0].mergeLocked;
      check(bestExchangeRank(s).goalLabel.includes('2/2'),'stale unlocked source');
      check(goal.hand.includes(0)&&goal.hand.includes(1)&&goal.hand.includes(5),'lost source');
      s.hold=[goal.slot];check(bestExchangeRank(s)?.slot!==goal.slot,'held slot');
      s.hold=[];s.hand=[0,1,5,1,14];
      s.exchangeCoupon=3;s.joker='wild';
      for(const m of [null,0,3,-1])check(bestExchangeRank(s,m)?.rankId==='3,1,1','stronger G3 takes precedence over G2 goal');
      mode='ai';check(bestExchangeRank(s),'AI inherited solo goal');
      mode='solo';tutorialActive=true;check(!bestExchangeRank(s),'tutorial hint');
      tutorialActive=false;
      s.hand=[0,1,5,7,14];showHints=true;render();
      const stale=document.querySelector('.exchangeGuideLine');
      guardianGoal=null;stale.click();check(!modal,'stale suggestion');
      guardianGoal=guardians.find(g=>g.id==='gJelly');render();
    }""")
    for width, height in [(568, 320), (640, 360), (844, 390), (915, 412), (1280, 720)]:
        page.set_viewport_size(dict(width=width, height=height))
        line = page.locator('.exchangeGuideLine')
        text = line.inner_text()
        assert all(label in text for label in ('몽젤', '★2', '프리미엄 교환권', '조리 시 2/2')), text
        assert line.evaluate('(b)=>b.scrollWidth<=b.clientWidth+1 && b.scrollHeight<=b.clientHeight+1')
        assert page.evaluate('''()=>{
          if($('recipePicker')?.getClientRects().length)return false;
          const buttons=['reroll','exchange','wild','cook'].map($);
          const row=buttons.slice(0,2).map(b=>b.getBoundingClientRect());
          return row.every(r=>r.height>=48 && r.width>=48 && Math.abs(r.top-row[0].top)<1 && Math.abs(r.height-row[0].height)<1 && Math.abs(r.width-row[0].width)<1)
            && buttons.every(b=>{
              const r=b.getBoundingClientRect();
              return r.width>=40 && r.height>=30 && r.bottom<=innerHeight+1
                && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
            });
        }'''),(width,height)
        line.tap()
        assert page.evaluate("modal&&!player.exchanged&&player.coins===10&&player.exchangeCoupon===3&&player.joker==='wild'")
        assert page.locator('.exchangeGuideChoice').count() == 1
        page.locator('.exchangeNav button').filter(has_text='취소').tap()
    page.evaluate("chooseMaterial(false,0,false,null,0)")
    assert '목표 ★2 재료 잃음' in page.locator('#dialog').inner_text()
    page.evaluate("close()")
    page.locator('.exchangeGuideLine').tap()
    page.locator('.exchangeGuideChoice').tap()
    assert page.evaluate("""!modal&&player.exchanged&&player.coins===10&&!player.exchangeCoupon&&
        player.joker==='wild'&&activeRecipe==='omelet'&&cookGrade(dish(activeRecipe),player.hand)===2""")


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(viewport=dict(width=844, height=390), has_touch=True,
                                reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_default_timeout(5000)
        page.set_default_navigation_timeout(45000)
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3000/play/')
        verify(page)
        assert not errors, errors
        browser.close()
        print('PASS guardian exchange recommendations, cancellation and confirmed cost')
