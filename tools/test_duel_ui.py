"""Exercise the loopback lab from two independent touch clients."""
import asyncio
from pathlib import Path
from shutil import which
import sys
from playwright.async_api import async_playwright
from duel_lab import serve


async def test():
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=which('chromium'))
        runner,base=await serve(browser)
        try:
            errors=[]
            async def client(w,h):
                p=await browser.new_page(viewport=dict(width=w,height=h),has_touch=True)
                p.set_default_timeout(8500)
                p.on('pageerror',lambda err:errors.append(str(err)))
                p.on('response',lambda r:errors.append((r.url,r.status)) if r.status>=400 else None)
                await p.goto(base)
                return p

            async def capture(p,name):
                await p.evaluate('document.fonts.ready')
                assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
                if len(sys.argv)>1:await p.screenshot(path=Path(sys.argv[1])/(name+'.png'))

            a,b=await asyncio.gather(client(844,390),client(390,844))
            await a.tap('#queue')
            await a.tap('#cancel')
            await a.tap('#invite')
            await a.wait_for_selector('#ticket:visible')
            code=(await a.inner_text('#ticket')).strip()
            await b.fill('#code',code)
            await b.tap('#join')
            await a.tap('#ready')
            await b.tap('#ready')
            await asyncio.gather(a.tap('#draw'),b.tap('#draw'))
            await a.tap('#hand button:first-child')
            await a.wait_for_selector('#hand button[aria-pressed=true]')
            held=await a.locator('#hand button').first.text_content()
            async with a.expect_response(lambda r:r.url.endswith('/duel') and r.request.post_data_json['op']=='reroll') as request:
                await a.tap('#reroll')
            result=await (await request.value).json()
            assert result['ingredientNames'][0]==held and result['hold']==[0]
            await b.locator('#recipes button').first.tap()
            await b.wait_for_selector('#draw:visible')
            await a.wait_for_timeout(700)
            await capture(a,'landscape')
            await capture(b,'portrait')
            await a.reload()
            await a.locator('#recipes button').first.tap()
            await a.wait_for_timeout(500)
            # Only the lab host drives this controlled fixture. Both clients use the normal UI.
            engine=next(page for context in browser.contexts for page in context.pages
                        if page.url.endswith('/play/index.html'))
            await engine.evaluate('''()=>{
                for(let j=1;j<=2;j++)player.board[j]=makeUnit(dish('raw0'),1,0)
            }''')
            await a.wait_for_selector('#meMobs .enemy')
            await b.wait_for_selector('#otherMobs .enemy')
            await a.wait_for_function("document.querySelectorAll('#me .cell span').length===3")
            await capture(a,'pairs')
            await a.locator('button.merge').filter(has_text='(2) +').first.tap()
            await a.wait_for_function("document.querySelectorAll('#me .cell span').length===2")
            await b.wait_for_function("document.querySelectorAll('#other .cell span').length===2")
            assert await a.locator('#me').inner_text()==await b.locator('#other').inner_text()
            assert not await b.locator('#other button').count()
            print('PASS visible enemies, touch merge and identical read-only peer view')
            await a.set_viewport_size(dict(width=568,height=320))
            await capture(a,'compact')
            await a.tap('#me button[data-index="0"]')
            await a.tap('#me button[data-index="19"]')
            await b.wait_for_selector('#other .cell:nth-child(20) span')
            await a.wait_for_selector('#me .cell:nth-child(20) span')
            assert not await b.locator('#other .cell:first-child span').count()
            await capture(a,'moved')
            # Choose the longest description, a ticket and support. No client sets offers.
            await engine.evaluate('''()=>{
                for(const s of [player,ai])s.offer={choices:['gold','exchangeHigh','coins'].map(id=>JOKERS.find(j=>j.id===id))}
            }''')
            for p,name in [(a,'joker-compact'),(b,'joker-portrait')]:
                await p.tap('#joker')
                await p.wait_for_selector('#jokerList button:visible')
                assert await p.evaluate('''()=>{
                    const cards=[...document.querySelectorAll('#jokerList button')];
                    const top=cards[0].getBoundingClientRect().top;
                    return cards.length===3&&cards.every(c=>{
                        const r=c.getBoundingClientRect();
                        return Math.abs(r.top-top)<2&&r.bottom<=innerHeight&&r.right<=innerWidth&&
                            c.scrollWidth<=c.clientWidth+1&&c.scrollHeight<=c.clientHeight+1
                    })
                }'''),name
                await capture(p,name)
            await a.tap('#jokerList button[data-id="exchangeHigh"]')
            await b.tap('#jokerList button[data-id="coins"]')
            await a.wait_for_selector('#jokerDialog',state='hidden')
            await b.wait_for_selector('#jokerDialog',state='hidden')
            await a.tap('#draw')
            await a.tap('#exchange')
            await a.tap('#slotList button[data-index="0"]')
            await a.tap('#methodList button[data-id="2"]')
            await a.locator('#itemList button:enabled').first.tap()
            assert await engine.evaluate('player.exchangeCoupon===2&&!player.exchanged')
            await capture(a,'exchange')
            # Drop one request before delivery, then one response after server commit.
            attempts=[]
            async def interrupt(route):
                if route.request.post_data_json['op']!='exchange':
                    await route.continue_()
                    return
                attempts.append(route.request.post_data_json)
                if len(attempts)==2:
                    response=await route.fetch()
                    assert response.status==200
                    await asyncio.sleep(.2)
                await route.abort('connectionreset')
            await a.route('**/duel',interrupt)
            await a.tap('#applyExchange')
            await a.wait_for_function("document.querySelector('#exchangeDialog .warn').textContent.length>0")
            await a.wait_for_function("!document.querySelector('#exchangeDialog .warn').textContent")
            assert await engine.evaluate('player.exchangeCoupon===2&&!player.exchanged')
            assert len(attempts)==1
            await a.tap('#applyExchange')
            await a.wait_for_selector('#exchangeDialog',state='hidden')
            assert await engine.evaluate('!player.exchangeCoupon&&player.exchanged')
            assert len(attempts)==2 and attempts[0]==attempts[1]
            assert await a.evaluate('state.seq')==attempts[1]['seq']
            await a.unroute('**/duel',interrupt)
            print('PASS dropped request, lost acknowledgement, one ticket spent, poll recovery')
            print('PASS move to cell 20, one-row joker choices, manual ticket payment')
            a.on('dialog',lambda dialog:asyncio.create_task(dialog.accept()))
            await a.tap('#leave')
            await a.tap('#forfeit')
            await asyncio.gather(a.wait_for_selector('#again:visible'),b.wait_for_selector('#again:visible'))
            assert await a.inner_text('#status')=='패배'
            assert await b.inner_text('#status')=='승리'
            for p in [a,b]:
                await p.wait_for_selector('#duelResult')
                assert await p.inner_text('#duelReason')
                assert await p.evaluate('''()=>['me','other'].every(side=>
                    Array.from(document.querySelectorAll('#duelStats tbody tr')).every(row=>
                    +row.querySelector('[data-side='+side+']').textContent===state[side][row.dataset.stat]))''')
            await capture(a,'result-compact')
            await capture(b,'result')
            await b.reload()
            await b.wait_for_selector('#duelResult')
            assert await b.inner_text('#status')=='승리'
            assert await b.locator('.duelImpact').count()==0
            print('PASS terminal comparison, reload after engine release, no stale hit replay')
            assert not errors,errors
            print('PASS independent touch clients, cancel, invite, ready, draw, hold, reroll, cook, reload, leave')
        finally:
            await runner.cleanup()
            await browser.close()


if __name__=='__main__':
    asyncio.run(test())
