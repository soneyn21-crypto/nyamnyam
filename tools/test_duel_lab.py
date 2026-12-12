"""Run python tools/test_duel_lab.py. All three HTTP endpoints are loopback only."""
import asyncio
from pathlib import Path
from shutil import which
from aiohttp import ClientSession,web
from aiohttp.test_utils import TestServer
from playwright.async_api import async_playwright
from duel_lab import Lab, STEP


async def test():
    files=web.Application()
    files.router.add_static('/play',Path(__file__).resolve().parents[1]/'play')
    async with TestServer(files) as game,async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=which('chromium'))
        lab=Lab(browser,str(game.make_url('/play/index.html')),grace=2)
        async with TestServer(lab.app()) as server,ClientSession() as a,ClientSession() as b:
            async def send(client,op,status=200,**kw):
                async with client.post(server.make_url('/duel'),json=dict(op=op,**kw)) as res:
                    assert res.status==status,(op,res.status,await res.text())
                    if status!=200:return
                    data=await res.json()
                    if 'token' in data:client.headers['X-Session']=data['token']
                    return data

            ticket=await send(a,'invite')
            assert ticket['waiting']
            await send(a,'cancel')
            await send(b,'join',409,code=ticket['code'])
            await send(a,'poll',401)
            a.headers.clear()
            ticket=await send(a,'invite')
            assert not (await send(b,'join',code=ticket['code']))['waiting']
            await send(a,'cancel',409)
            await send(b,'draw',400,seq=1,coins=500)
            await send(a,'draw',409,seq=2)
            first,second=await asyncio.gather(send(a,'draw',seq=1),send(b,'draw',seq=1))
            assert first['hand']==second['hand'] and len(first['hand'])==5
            assert first['coins']==second['coins'] and 'hand' not in first['other']
            await send(a,'draw',409,seq=1)
            await send(a,'cook',422,seq=2,id='bad')
            cooked=await send(a,'cook',seq=2,id=first['recipes'][0])
            await send(b,'reroll',seq=2)
            await asyncio.sleep(.35)
            peer=await send(b,'poll')
            assert peer['other']['units']==cooked['me']['units'] and peer['time']>cooked['time']
            token=a.headers['X-Session']
            await a.close()
            async with ClientSession(headers={'X-Session':token}) as back:
                restored=await send(back,'poll')
                assert restored['seq']==2 and restored['me']['units']==peer['other']['units']
                assert (await send(back,'leave',seq=3))['outcome']=='loss'
                await send(back,'leave',409,seq=3)
                assert (await send(b,'poll'))['outcome']=='win'
            print('PASS invite, cancel, simultaneous draw, replay, illegal input, cook, reroll, resume, leave')
            async with ClientSession() as x,ClientSession() as y:
                assert (await send(x,'queue'))['waiting']
                assert not (await send(y,'queue'))['waiting']
                for _ in range(6):
                    await asyncio.sleep(.45)
                    final=await send(x,'poll')
                assert final['outcome']=='win' and (await send(y,'poll'))['outcome']=='loss'
                print('PASS queue and single timeout')
            async with ClientSession() as x,ClientSession() as y:
                await send(x,'queue')
                await send(y,'queue')
                await asyncio.sleep(2.7)
                for side in (x,y):assert (await send(side,'poll'))['outcome']=='draw'
                print('PASS double timeout')
            # Accelerate only in the test driver. Clients have no clock or outcome command.
            async with ClientSession() as x,ClientSession() as y:
                match=await send(x,'queue')
                await send(y,'queue')
                room=lab.rooms[match['code']]
                async with room.lock:
                    room.outcome=await room.page.evaluate("""()=>{
                        const advance="""+STEP+""";
                        for(let i=0;i<2200;i++){
                            const result=advance();
                            if(result)return result;
                        }
                    }""")
                for side in (x,y):
                    result=await send(side,'poll')
                    assert result['outcome']=='draw' and result['me']==result['other']
                    assert result['me']['status']=='lost'
                    await send(side,'draw',409,seq=1)
                print('PASS two idle clients simultaneous elimination, terminal input rejected')
        await browser.close()


if __name__=='__main__':asyncio.run(test())
