"""Full real-time loopback duel, two scripted HTTP players. No fixture commands or rewards."""
import asyncio
import json
from shutil import which
from aiohttp import ClientSession
from playwright.async_api import async_playwright
from duel_lab import serve


async def test():
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=which('chromium'))
        runner,base=await serve(browser)
        sessions=[ClientSession(),ClientSession()]
        async def post(i,op,**args):
            async with sessions[i].post(base+'duel',json=dict(op=op,**args)) as response:
                if response.status in (409,422) and op!='poll':
                    return await post(i,'poll')
                assert response.status==200,(op,response.status,await response.text())
                view=await response.json()
                if 'token' in view:sessions[i].headers['X-Session']=view['token']
                return view

        async def play(i):
            v=await post(i,'ready')
            last=0
            seen=set()
            rejoined=False
            chosen=0
            while not v['outcome']:
                assert v['tick']>=last
                last=v['tick']
                hits=v['me']['hits']
                assert len(hits)<=24 and all(h['at']<=v['time'] and 0<=h['cell']<20 for h in hits)
                seen.update(h['id'] for h in hits)
                if i and last>=120 and not rejoined:
                    token=sessions[i].headers['X-Session']
                    await sessions[i].close()
                    await asyncio.sleep(2)
                    sessions[i]=ClientSession(headers={'X-Session':token})
                    back=await post(i,'poll')
                    assert back['seq']==v['seq'] and back['tick']>last
                    print('reconnected',last,back['tick'],back['seq'],flush=True)
                    v=back
                    rejoined=True
                    continue
                await asyncio.sleep(.42 if i else .36)
                op,args='poll',{}
                if v['started']:
                    if v['jokers']:
                        op,args='joker',{'id':v['jokers'][i]['id']}
                    elif v['recipes']:
                        op,args='cook',{'id':v['recipes'][0 if not i else -1]}
                    elif v['pairs'] and (not v['canDraw'] or sum(bool(u) for u in v['me']['units'])>=8):
                        op,args='merge',{'id':v['pairs'][0]['key']}
                    elif v['canDraw']:
                        op='draw'
                if op!='poll':args['seq']=v['seq']+1
                prev=v
                v=await post(i,op,**args)
                if op=='joker' and v['seq']>prev['seq']:chosen+=1
                if not i and v['tick']//300>last//300:
                    print('tick',v['tick'],'kills',v['me']['kills'],v['other']['kills'],flush=True)
            assert len(seen)>0 and v['me']['cooks']>0 and (not i or rejoined)
            assert v['reason'] in ('overflow','cleared','overtime')
            assert v==await post(i,'poll')
            print(json.dumps(dict(seat=i,result=v['outcome'],reason=v['reason'],tick=v['tick'],
                hitsSeen=len(seen),jokers=chosen,**{k:v['me'][k] for k in
                ('cooks','merges','kills','peakEnemies','bossKills')})),flush=True)
            return v

        try:
            ticket=await post(0,'invite')
            await post(1,'join',code=ticket['code'])
            start=asyncio.get_running_loop().time()
            a,b=await asyncio.wait_for(asyncio.gather(play(0),play(1)),240)
            elapsed=asyncio.get_running_loop().time()-start
            assert a['tick']==b['tick'] and a['reason']==b['reason']
            assert a['other']==b['me'] and b['other']==a['me']
            assert {'win':'loss','loss':'win','draw':'draw'}[a['outcome']]==b['outcome']
            assert abs(elapsed-a['time'])<3
            print('PASS full duel, mirrored terminal states, seconds',round(elapsed,2))
        finally:
            for session in sessions:await session.close()
            await runner.cleanup()
            await browser.close()


if __name__=='__main__':asyncio.run(test())
