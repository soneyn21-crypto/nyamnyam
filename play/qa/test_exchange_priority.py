"""Verify hint, exchange menu and actual hand against all legal single-card swaps."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width":915,"height":412}, has_touch=True)
    page.add_init_script("""window.stdTurnInTest=true;
        localStorage.setItem('nyamnyam.play.tutorial.v1','done');
        localStorage.setItem('nyamnyam.play.helper.v1','off');""")
    page.goto(sys.argv[1],wait_until="domcontentloaded")
    page.wait_for_selector('#guest',timeout=60000)
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("""()=>{
      beginGame('solo');if(modal)close();playing=false;
      document.querySelectorAll('dialog[open]').forEach(d=>d.close());
      $('homeScreen').hidden=true;player.cooks=1;player.stageNo=5;render();
      stdTurn.start();playing=false;stdTurn.prepare(player);playing=false;
    }""")
    print(page.evaluate("""()=>{
      const s=player;
      s.board.fill(null);s.board[0]=makeUnit(dish('eggRice'),2,0);
      s.coins=200;s.cooks=2;s.exchanged=false;
      const value=k=>handPower[k]*100+RANK_GRADE[k]*10+RANK[k][1];
      let swaps=0,better=0,seed=743;
      function next(){seed=seed*16807%2147483647;return seed%18}
      for(let n=0;n<96;n++){
        s.hand=Array.from({length:5},next);s.hold=[[],[0],[1,3],[0,1,2,3]][n%4];
        s.joker=n%7===0?'wild':null;s.exchangeCoupon=n%3===0?2:0;
        const start=value(rankKey(s.hand));
        let max=start;
        for(const t of exchangeCandidates(s,exchangeChoices(s))){
          max=Math.max(max,value(rankKey(t.hand)));swaps++;
        }
        const p=bestExchangeRank(s);
        if(max>start)better++;
        if((p?value(rankKey(p.hand)):start)!==max||p&&s.hold.includes(p.slot))
          throw Error(JSON.stringify([s.hand,max,p?.rankId]));
      }
      if(!better)throw Error('No upgrades exercised');
      s.hand=[0,1,3,10,7];s.hold=[];s.joker=null;s.exchangeCoupon=0;
      render();
      const p=bestExchangeRank(s);
      if(p?.rankId!=='pairStraight')throw Error(p?.rankId);
      // Replace the array while the strip is rolling. A stale strip hides
      // the exchange hint even though the new hand has a valid upgrade.
      revealHand();
      if(!document.querySelector('.rollWindow'))throw Error('missing reel');
      s.hand=s.hand.slice();
      paintPokerChaseActions(s);
      return {hands:96,swaps,better};
    }"""))
    page.tap('.exchangeGuideLine', timeout=5000)
    choice=page.locator('#dialog .exchangeChoice').first
    assert 'exchangeGuideChoice' in choice.get_attribute('class')
    assert '페어 스트레이트' in choice.inner_text()
    choice.tap(timeout=5000)
    assert page.evaluate('rankKey(player.hand)')=='pairStraight'
    print('PASS exchange ranking, first choice and result')
    browser.close()
