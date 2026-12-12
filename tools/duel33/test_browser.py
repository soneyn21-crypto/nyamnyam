"""Two independent mobile browser contexts against one ranked loopback match."""
import asyncio
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which

from playwright.async_api import async_playwright
from server import Match
from local import open_seat


async def duel(browser,db,out):
    match=Match(db,'local',['chef-a','chef-b'],2)
    await match.bind(browser)
    clients=[]
    errors=[]
    try:
        for i,(w,h) in enumerate([(844,390),(390,844)]):
            page=await open_seat(browser,match,i,dict(width=w,height=h),lambda e:errors.append(str(e)))
            clients.append(page)
            page.set_default_timeout(5500)
            await page.tap('#ready')
        a,b=clients
        for p in clients:
            await p.wait_for_function('state.started && !busy')
            await p.tap('#draw')
            await p.wait_for_function('state.seq===1 && !busy')
        assert await a.evaluate('state.hand')==await b.evaluate('state.hand')
        print('PASS two browser seats, same seeded opening hand')
        statuses=await a.evaluate("""async()=>{
          const statuses=[];
          for(const [op,args] of [['draw',{seq:1}],['draw',{seq:3}],['poll',{speed:3}],
            ['poll',{outcome:'win'}],['poll',{playerId:'chef-b'}]]){
            try{await call(op,args)}catch(e){statuses.push(e)}
          }
          return statuses;
        }""")
        assert statuses==[409,409,400,400,400] and match.seq==[1,1]
        print('PASS duplicate, missing sequence, speed, outcome and seat overrides denied')
        await a.locator('#hand button').first.tap()
        await a.wait_for_function('state.hold.includes(0) && !busy')
        await a.tap('#reroll')
        await a.wait_for_function('state.seq===3 && !busy')
        assert await a.evaluate('state.hand[0]')==await b.evaluate('state.hand[0]')
        for p in clients:
            await p.locator('#recipes .primary').first.tap()
            await p.wait_for_function('state.me.cooks===1 && !busy')
        tick=await b.evaluate('state.tick')
        await b.context.set_offline(True)
        await b.wait_for_function("document.getElementById('message').textContent.includes('연결을 확인')")
        await b.context.set_offline(False)
        await b.reload()
        await b.wait_for_function('state?.me.cooks===1 && state.seq===2')
        assert await b.evaluate('state.tick')>tick
        print('PASS hold, reroll, cook, offline warning and recovery on reload')
        for p,name in zip(clients,['landscape','portrait']):
            await p.screenshot(path=out/(name+'.png'))
        await a.tap('#leave')
        await a.tap('#forfeit')
        for p,result in zip(clients,['loss','win']):
            await p.wait_for_function("r=>state?.outcome===r",arg=result)
        x,y=[await p.evaluate('state') for p in clients]
        assert x['me']==y['other'] and y['me']==x['other'] and x['tick']==y['tick']
        assert x['reason']==y['reason']=='leave'
        assert match.ratings()==[(976,1),(1024,1)]
        assert not errors,errors
        (out/'browser.json').write_text(json.dumps(match.result,indent=2)+'\n')
        print('PASS mirrored forfeit result tick',x['tick'],match.ratings())
    finally:
        for p in clients:await p.close()
        await match.close()


async def main():
    out=Path(sys.argv[1])
    out.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory() as tmp:
        async with async_playwright() as pw:
            browser=await pw.chromium.launch(executable_path=which('chromium'))
            try:await duel(browser,Path(tmp)/'duel.db',out)
            finally:await browser.close()


if __name__=='__main__':asyncio.run(main())
