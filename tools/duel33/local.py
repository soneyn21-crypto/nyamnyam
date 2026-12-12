"""Start a private, disposable ranked duel with two independent browser windows."""
import asyncio
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.async_api import async_playwright
from server import Match


async def open_seat(browser,match,index,viewport,on_error):
    page=await browser.new_page(viewport=viewport,has_touch=True,is_mobile=True)
    page.on('pageerror',on_error)
    await page.goto(match.origin+'/#'+match.tokens[index])
    await page.wait_for_function("state?.seq===0")
    if page.url!=match.origin+'/':
        raise RuntimeError('Seat handoff did not clear the private fragment')
    return page


async def main():
    with TemporaryDirectory() as tmp:
        async with async_playwright() as pw:
            browser=await pw.chromium.launch(executable_path=which('chromium'),headless=False)
            match=Match(Path(tmp)/'local.db','local',['chef-a','chef-b'])
            await match.bind(browser)
            try:
                pages=[await open_seat(browser,match,i,dict(width=844,height=390),print)
                       for i in range(2)]
                print('두 창에서 준비 완료를 누르세요. 종료하면 로컬 기록이 삭제됩니다.')
                while any(not p.is_closed() for p in pages):
                    if match.task and match.task.done():
                        await match.task
                        print('로컬 대전 결과',match.ratings())
                        while any(not p.is_closed() for p in pages):
                            await asyncio.sleep(.5)
                        break
                    await asyncio.sleep(.5)
            finally:
                await match.close()
                await browser.close()


if __name__=='__main__':
    asyncio.run(main())
