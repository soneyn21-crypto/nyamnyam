"""Loopback only. Storage unavailable and dropped response after an accepted action."""
import asyncio
from shutil import which
from playwright.async_api import async_playwright
from duel_lab import serve


async def test():
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=which('chromium'))
        runner,base=await serve(browser)
        errors=[]
        try:
            async def client(init):
                page=await browser.new_page(viewport=dict(width=844,height=390),has_touch=True)
                page.set_default_timeout(6500)
                page.on('pageerror',lambda e:errors.append(str(e)))
                await page.add_init_script(init)
                await page.goto(base)
                return page

            a=await client("Object.defineProperty(window,'sessionStorage',{get(){throw Error('blocked')}})")
            b=await client("""if(!sessionStorage.getItem('seeded')){
                sessionStorage.setItem('seeded','yes');
                sessionStorage.setItem('nyam.duel.lab','{bad');
                sessionStorage.setItem('other','preserve')
            }""")
            assert not errors,errors
            assert await a.is_visible('#storageNote')
            assert await b.evaluate("sessionStorage.getItem('other')==='preserve'")
            await a.tap('#queue')
            await a.tap('#cancel')
            await a.tap('#invite')
            await a.wait_for_selector('#ticket:visible')
            await b.fill('#code',await a.inner_text('#ticket'))
            await b.tap('#join')
            await a.tap('#ready')
            await b.tap('#ready')
            await a.tap('#draw')
            await a.wait_for_selector('#hand button')
            print('PASS blocked storage and malformed draft, cancel, rejoin and draw')
            attempts=[]
            async def intercept(route):
                if route.request.post_data_json['op']=='hold':
                    attempts.append(True)
                    response=await route.fetch()
                    assert response.ok
                    await asyncio.sleep(.35)
                    await route.abort()
                else:
                    await route.continue_()
            await a.route('**/duel',intercept)
            await a.locator('#hand button').first.tap()
            await a.wait_for_function('state.seq===2 && state.hold.length===1 && !busy')
            assert await a.evaluate("state.hold[0]===0 && !document.querySelector('#message').textContent")
            await b.reload()
            await b.wait_for_selector('#draw:visible')
            assert await b.evaluate("sessionStorage.getItem('other')==='preserve' && state.started")
            assert len(attempts)==1 and not errors,errors
            print('PASS lost reply after hold, one accepted action, other seat reloaded')
            await a.tap('#leave')
            await a.tap('#forfeit')
            await b.wait_for_function("state.outcome==='win'")
            await a.tap('#again')
            assert await a.is_visible('#entry')
            assert not errors,errors
            print('PASS leave and return without session storage')
        finally:
            await runner.cleanup()
            await browser.close()


if __name__=='__main__':
    asyncio.run(test())
