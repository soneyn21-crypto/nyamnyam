"""Real collection dialog, independent contexts. No external account writes."""
from pathlib import Path
import sys
from shutil import which
from playwright.sync_api import sync_playwright


def check(b,url,width,height):
    p=b.new_page(has_touch=True,viewport=dict(width=width,height=height),service_workers='block')
    p.set_default_timeout(8000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')")
    p.goto(url,timeout=45000)
    p.wait_for_selector('#boot',state='detached')
    a,x,y=p.evaluate("""()=>{
      const c=collectionLab,s=c.state;
      const [a,x,y]=c.list.filter(r=>c.cardProgress(r.id).tier===0).map(r=>r.id);
      const rare=c.list.find(r=>c.cardProgress(r.id).tier===2).id;
      Object.assign(s,{cards:{[a]:6,[x]:3,[rare]:1},levels:{[a]:5},deck:[a],mileage:40});
      const snapshot=JSON.stringify(s);
      if(c.exchange(a)||c.tradeSpare(a,a,s.rev)||c.tradeSpare(a,rare,s.rev)||
         c.tradeSpare(a,y,s.rev)||c.tradeSpare(a,x,s.rev+1)||snapshot!==JSON.stringify(s))
           throw Error('illegal exchange');
      const core=collectionCore(c.list);
      for(let lvl=0;lvl<=5;lvl++){
        const max=1+Array.from({length:5-lvl},(_,i)=>3+(lvl+i)*2).reduce((u,v)=>u+v,0);
        core.state.levels[x]=lvl;core.state.cards[x]=max;core.state.mileage=20;
        if(core.exchange(x))throw Error('unneeded copy');
        if(lvl<5){core.state.cards[x]--;if(!core.exchange(x))throw Error('last required card');}
      }
      return [a,x,y]
    }""")
    p.locator('#guest').tap()
    p.evaluate("p16OpenOld('')");p.wait_for_selector('#collectionLab[open]')
    dialog=p.locator('#collectionLab')
    dialog.locator('.labNav button').nth(1).tap()
    panel=dialog.locator('.cardExchange')
    panel.locator('summary').tap()
    source,target=panel.locator('select').all()
    pay=panel.locator('button')
    target.locator('option').first.wait_for(state='attached')
    assert pay.is_disabled()
    source.select_option(a)
    assert pay.is_disabled() and target.locator('option').count()==2
    target.select_option(x)
    assert '강화 가능' in panel.inner_text()
    assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    pay.scroll_into_view_if_needed()
    if len(sys.argv)>2:p.screenshot(path=Path(sys.argv[2])/f'spare-{width}.png')
    pay.evaluate('e=>{window.oldPay=e}')
    pay.tap()
    p.evaluate('oldPay.click()')
    assert p.evaluate("""([a,x])=>{
      const c=collectionLab,s=c.state;
      return s.cards[a]===1&&s.levels[a]===5&&s.deck[0]===a&&s.cards[x]===4&&
          s.mileage===40&&!c.tradeSpare(a,x,s.rev)&&c.cardProgress(x).ready
    }""",[a,x])
    panel.locator('summary').tap()
    assert target.locator(f'option[value="{a}"]').count()==0
    target.select_option(y)
    pay.tap()
    p.evaluate('collectionLab.whenSaved()')
    p.reload(timeout=45000)
    p.wait_for_selector('#boot',state='detached')
    assert p.evaluate("""([a,x,y])=>{
      const s=collectionLab.state;
      return s.cards[a]===1&&s.levels[a]===5&&s.deck[0]===a&&s.cards[x]===4&&s.cards[y]===1&&s.mileage===20
    }""",[a,x,y])
    assert not errors,errors
    print('PASS spare exchange',width,height,flush=True)
    p.close()


with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    for size in [(568,320),(844,390),(1280,720)]:
        check(b,sys.argv[1],*size)
    b.close()
