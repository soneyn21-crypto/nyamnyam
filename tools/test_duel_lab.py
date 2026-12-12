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

            for kind in ('invite','queue'):
                ticket=await send(a,kind)
                assert (await send(a,'poll'))['waiting']
                room=lab.rooms[ticket['code']]
                room.deadline=asyncio.get_running_loop().time()
                await send(a,'poll',401)
                if kind=='invite':await send(b,'join',409,code=ticket['code'])
                a.headers.clear()
            print('PASS expired queue and private invite before cleanup')
            ticket=await send(a,'invite')
            assert ticket['waiting']
            await send(a,'cancel')
            await send(b,'join',409,code=ticket['code'])
            await send(a,'poll',401)
            a.headers.clear()
            ticket=await send(a,'invite')
            assert not (await send(b,'join',code=ticket['code']))['waiting']
            await send(a,'cancel',409)
            await send(a,'draw',409,seq=1)
            assert not (await send(a,'ready'))['started']
            await asyncio.sleep(.25)
            assert (await send(a,'ready'))['time']==0
            assert (await send(b,'ready'))['started']
            await send(b,'draw',400,seq=1,coins=500)
            await send(a,'draw',409,seq=2)
            first,second=await asyncio.gather(send(a,'draw',seq=1),send(b,'draw',seq=1))
            assert first['hand']==second['hand'] and len(first['hand'])==5
            assert first['coins']==second['coins'] and 'hand' not in first['other']
            # Ignore the first response, retry its sequence and recover from a fresh poll.
            await send(a,'draw',409,seq=1)
            recovered=await send(a,'poll')
            assert recovered['coins']==first['coins'] and recovered['hand']==first['hand']
            await send(a,'cook',422,seq=2,id='bad')
            cooked=await send(a,'cook',seq=2,id=first['recipes'][0])
            await send(b,'hold',400,index=True,seq=2)
            await send(b,'hold',400,index=-1,seq=2)
            for j in range(4):
                await send(b,'hold',index=j,seq=j+2)
            await send(b,'hold',422,index=4,seq=6)
            await send(b,'hold',409,index=0,seq=2)
            assert (await send(b,'poll'))['hold']==list(range(4))
            assert (await send(b,'reroll',seq=6))['hand'][:4]==second['hand'][:4]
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
                settled=await send(b,'poll')
                assert settled['outcome']=='win' and settled['reason']=='leave'
                assert lab.rooms[ticket['code']].page.is_closed()
                assert await send(b,'poll')==settled
            print('PASS invite, cancel, simultaneous draw, replay, illegal input, cook, reroll, resume, leave')
            async with ClientSession() as x,ClientSession() as y:
                assert (await send(x,'queue'))['waiting']
                assert not (await send(y,'queue'))['waiting']
                await asyncio.gather(send(x,'ready'),send(y,'ready'))
                for _ in range(6):
                    await asyncio.sleep(.45)
                    final=await send(x,'poll')
                assert final['outcome']=='win' and (await send(y,'poll'))['outcome']=='loss'
                assert final['reason']=='disconnect'
                print('PASS queue and single timeout')
            async with ClientSession() as x,ClientSession() as y:
                await send(x,'queue')
                await send(y,'queue')
                await asyncio.gather(send(x,'ready'),send(y,'ready'))
                await asyncio.sleep(2.7)
                for side in (x,y):assert (await send(side,'poll'))['outcome']=='draw'
                print('PASS double timeout')
            async with ClientSession() as x,ClientSession() as y:
                match=await send(x,'queue')
                await send(y,'queue')
                await asyncio.gather(send(x,'ready'),send(y,'ready'))
                room=lab.rooms[match['code']]
                async with room.lock:
                    await room.page.close()
                for client in (x,y):
                    view=await send(client,'poll')
                    assert view['outcome']=='cancelled' and view['reason']=='engine'
                    assert await send(client,'poll')==view
                print('PASS engine loss cancels both seats, no unilateral defeat')
            for reason,left,right,winner in [
                ('overflow',51,50,'loss'),('overtime',2,1,'draw'),
                ('cleared',0,1,'win'),('cleared',0,0,'draw')
            ]:
                async with ClientSession() as x,ClientSession() as y:
                    match=await send(x,'queue')
                    await send(y,'queue')
                    room=lab.rooms[match['code']]
                    async with room.lock:
                        await room.page.evaluate("""([left,right,reason])=>{
                            for(const [s,n] of [[player,left],[ai,right]]){
                                s.time=reason==='overtime'?209.95:179.95;
                                s.bossSpawn=true;s.bossKills=1;s.nextSpawn=300;
                                for(let j=0;j<n;j++)spawn(s,'normal')
                            }
                        }""",[left,right,reason])
                    await asyncio.gather(send(x,'ready'),send(y,'ready'))
                    await asyncio.wait_for(asyncio.shield(room.task),4)
                    assert room.page.is_closed()
                    a1,b1=await asyncio.gather(send(x,'poll'),send(y,'poll'))
                    assert a1['outcome']==winner and a1['reason']==b1['reason']==reason
                    assert a1['tick']==b1['tick'] and a1['me']==b1['other']
                    assert a1['other']==b1['me'] and a1==await send(x,'poll')
                    print('PASS final tick',reason,left,right,winner,a1['tick'])
            # Accelerate only in the test driver. Clients have no clock or outcome command.
            async with ClientSession() as x,ClientSession() as y:
                match=await send(x,'queue')
                await send(y,'queue')
                await asyncio.gather(send(x,'ready'),send(y,'ready'))
                room=lab.rooms[match['code']]
                async with room.lock:
                    room.outcome=await room.page.evaluate("""()=>{
                        const advance="""+STEP+""";
                        for(let i=0;i<2200;i++){
                            const result=advance();
                            if(result)return result;
                        }
                    }""")
                    room.finished=asyncio.get_running_loop().time()
                for side in (x,y):
                    result=await send(side,'poll')
                    assert result['outcome']=='draw' and result['me']==result['other']
                    assert result['me']['status']=='lost'
                    await send(side,'draw',409,seq=1)
                print('PASS two idle clients simultaneous elimination, terminal input rejected')
            async with ClientSession() as x,ClientSession() as y:
                # Controlled fixture for a pair. Neither client can set grade or result.
                ticket=await send(x,'invite')
                await send(y,'join',code=ticket['code'])
                await asyncio.gather(send(x,'ready'),send(y,'ready'))
                room=lab.rooms[ticket['code']]
                async with room.lock:
                    await room.page.evaluate('''()=>{
                        for(let j=0;j<2;j++)player.board[j]=makeUnit(dish('raw0'),1,0)
                    }''')
                view=await send(x,'poll')
                pair=view['pairs'][0]
                assert not (await send(y,'poll'))['pairs']
                await send(y,'merge',422,seq=1,id=pair['key'])
                await send(x,'merge',400,seq=1,id=pair['key'],grade=9)
                merged=await send(x,'merge',seq=1,id=pair['key'])
                assert merged['me']['units'][:2]==[None,[pair['id'],2]]
                await send(x,'merge',409,seq=1,id=pair['key'])
                await send(x,'merge',422,seq=2,id=pair['key'])
                await send(y,'leave',seq=1)
                print('PASS merge preview, grade, ownership, stale pair and replay')
            async with ClientSession() as x,ClientSession() as y:
                # Exactly one contender may win. A stale cancel cannot remove a started room.
                ticket=await send(x,'invite')
                async def race(client,op,**kwargs):
                    async with client.post(server.make_url('/duel'),json=dict(op=op,**kwargs)) as res:
                        return res.status
                pair=await asyncio.gather(race(y,'join',code=ticket['code']),race(x,'cancel'))
                assert sorted(pair)==[200,409],pair
                if pair[0]==200:
                    assert (await send(x,'leave',seq=1))['outcome']=='cancelled'
                print('PASS simultaneous join and cancel')
            async with ClientSession() as x,ClientSession() as y:
                ticket=await send(x,'invite')
                await send(y,'join',code=ticket['code'])
                await send(x,'ready')
                lab.rooms[ticket['code']].deadline=0
                assert (await send(y,'poll'))['outcome']=='cancelled'
                await send(x,'ready',409)
                assert (await send(x,'poll'))['outcome']=='cancelled'
                lab.retention=0
                await send(x,'poll',401)
                await send(y,'poll',401)
                await lab.reap()
                await send(x,'poll',401)
                assert not lab.rooms and not lab.tokens and not lab.seen
                x.headers.clear()
                ticket=await send(x,'queue')
                lab.rooms[ticket['code']].deadline=0
                await lab.reap()
                await send(x,'poll',401)
                print('PASS ready gating, hold limits, expired lobby, no contest, room cleanup')
        await browser.close()


if __name__=='__main__':asyncio.run(test())
