"""Execute exchange and merge actions on an isolated Playwright page."""
import shutil
import sys
from playwright.sync_api import sync_playwright


def verify(page):
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      beginGame('solo');if(modal)close();
      const s=player;
      check(!$('autoMergeRule').disabled && !$('autoStrategySettings').disabled,'assist disabled');
      check($('autoMergeRule').value==='off','automation must be opt-in');
      s.coins=10;s.hand=[0,0,0,0,5];s.exchangeCoupon=3;s.joker='wild';
      const snapshot=JSON.stringify(s),normal=bestExchangeRank(s);
      check(normal.method===0&&normal.slot===4&&normal.material===0,'keep premium ticket');
      check(JSON.stringify(s)===snapshot,'guide consumed');
      s.hold=[4];check(bestExchangeRank(s)?.slot!==4,'held');
      s.hold=[];s.coins=0;
      check(bestExchangeRank(s).method===3,'free ticket when coins missing');
      s.hand=[16,16,16,16,2];s.exchangeCoupon=2;
      check(bestExchangeRank(s).method===-1,'wild beats high coupon');
      s.exchangeCoupon=3;
      check(bestExchangeRank(s).method===3,'premium eligible');
      s.hand=[17,17,17,17,1];
      check(bestExchangeRank(s).material===17,'second premium ingredient');
      s.exchanged=true;
      check(bestExchangeRank(s).method===-1,'wild after exchange');
      s.exchanged=false;showHints=true;render();
    }""")
    page.locator('.exchangeGuideLine').click()
    assert page.evaluate("modal&&player.exchangeCoupon===3&&!player.exchanged&&player.joker==='wild'")
    page.locator('.exchangeGuideChoice').first.click()
    assert page.evaluate("!player.exchangeCoupon&&player.exchanged&&player.coins===0&&player.hand[4]===17")
    page.evaluate("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      reset();const s=player;
      const policy={merge:'safe'};
      for(let i=0;i<8;i++)s.board[i]=makeUnit(i%2?R[0]:base(1),1,0);
      check(!autoActionPlan(s,{merge:'off'}),'off');
      const q=autoActionPlan(s,policy);
      check(q&&q.kind==='merge'&&q.gain>=0,'safe merge');
      check(!autoActionPlan(s,{merge:'space'}),'space threshold');
      const alt=autoActionPlan(s,policy,R[0].id);
      check(!alt||[alt.a,alt.b].every(i=>s.board[i].id!==R[0].id),'pinned recipe');
      s.mergeSpice=true;check(!autoActionPlan(s,policy),'spice');s.mergeSpice=false;
      s.hand=[1,1,1,1,2];check(!autoActionPlan(s,policy),'hand');s.hand=null;
      mode='ai';check(!autoActionPlan(s,policy),'AI');mode='solo';
      $('autoMergeRule').value='safe';$('autoMergeRule').dispatchEvent(new Event('change'));
      playing=true;autoInput.last=performance.now();runAutoAction(s);
      check(!s.merges,'recent manual input');
      autoInput.last=-Infinity;runAutoAction(s);
      check(s.merges===1&&!modal,'one automatic merge');
      runAutoAction(s);check(s.merges===1,'throttled');
      check(mergeNeedsPreview({skip:true,protectedPair:true}),'protect');
      check(!mergeNeedsPreview({skip:true,protectedPair:false}),'skip');
    }""")
    page.reload()
    assert page.evaluate("$('autoMergeRule').value==='safe'")


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(viewport=dict(width=915,height=412),reduced_motion='reduce')
        page.set_default_timeout(4000)
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(sys.argv[1])
        verify(page)
        assert not errors,errors
        print('PASS strategic exchange, opt-in merge, protected units')
        browser.close()
