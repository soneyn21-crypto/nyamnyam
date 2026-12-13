"""Replay the R36 loss hand, touch a real candidate and check consumption."""
from pathlib import Path
import sys, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("beginGame('solo');if(modal)close();playing=false")
    assert page.evaluate('''()=>{
      const raw=new Map(),egg=new Map([['friedEgg','달걀프라이']]);
      const hand=[9,1,1,7,8];
      const delta=(a,b)=>exchangeRecipeDelta(a,b);
      const role=roleName(dish('friedEgg').role).split(' · ')[0];
      const shared=R.find(r=>r.id!=='friedEgg'&&r.role===dish('friedEgg').role);
      if(!shared)throw Error('fixture needs a shared role');
      const other=new Map([[shared.id,shared.name]]);
      return delta(egg,raw).includes('('+role+')')&&delta(raw,egg).includes('('+role+')')
        &&!delta(egg,other).includes('tradeRole')&&delta(egg,egg)===''
        &&tradeBonus({},hand)==='+12%'&&tradeBonus({joker:'gold'},hand)==='+24%';
    }''')
    for w,h in [(568,320),(844,390),(915,412),(1280,720),(390,844)]:
        page.set_viewport_size(dict(width=w,height=h))
        for method in (0,1,2,3,-1):
            page.evaluate("""m=>{
              Object.assign(player,{hand:[9,0,1,7,8],hold:[],exchanged:false,
                coins:11,exchangeCoupon:m>0?m:3,joker:'wild'});
              window.beforeTrade=JSON.stringify(player);
              chooseMaterial(m===-1,1,false,1,m<0?null:m)
            }""",method)
            button=page.locator('.exchangeGuideChoice')
            assert button.count()==1
            assert page.evaluate("""()=>{
              const b=document.querySelector('.exchangeGuideChoice');
              const has=(c,id)=>b.querySelector(c)?.textContent.includes(dish(id).name);
              return b.textContent.includes('공격 +12%')&&has('.added','friedEgg')&&has('.removed','eggRice')&&has('.removed','sushi')
                &&!has('.removed','fish')&&JSON.stringify(player)===beforeTrade;
            }""")
            if w==390:
                # card-fit + D7(세로 기본): 세로 화면도 그대로 플레이하므로 회전 안내(#rotateNotice)는 숨겨져 있어야 한다.
                assert not page.locator('#rotateNotice').is_visible() and button.is_visible()
                page.set_viewport_size(dict(width=h,height=w))
                button.wait_for(state='visible')
            page.wait_for_function("document.fonts.status==='loaded'")
            assert page.evaluate("""()=>{
              const list=document.querySelector('#dialog .options');
              return list.clientHeight>44 && list.scrollWidth<=list.clientWidth+1 &&
                [...list.children].every(b=>b.scrollWidth<=b.clientWidth+2&&b.scrollHeight<=b.clientHeight+2);
            }"""),(w,h,method)
            if method==0 and len(sys.argv)>2:
                page.screenshot(path=str(Path(sys.argv[2])/f'exchange-{w}.png'))
            page.locator('.exchangeNav button').filter(has_text='취소').tap(timeout=3000)
            assert page.evaluate("JSON.stringify(player)===beforeTrade")
            page.evaluate("m=>chooseMaterial(m===-1,1,false,1,m<0?null:m)",method)
            button.tap(timeout=3000)
            assert page.evaluate("""m=>!modal&&player.hand.join()==='9,1,1,7,8'
              && player.coins===(m===0?8:11) && player.exchangeCoupon===(m>0?false:3)
              && player.joker===(m===-1?null:'wild') && player.exchanged===(m!==-1)""",method)
            if w==390:page.set_viewport_size(dict(width=w,height=h))
        print('PASS',w,h,'rotation' if w==390 else 'landscape','cancel, five payment paths')
    assert not errors,errors
    browser.close()
