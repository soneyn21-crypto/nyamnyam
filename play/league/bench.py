"""Local synthetic load sample. Runs only against a disposable in-process test server."""
import asyncio, os, secrets, statistics, tempfile, time
from pathlib import Path
from aiohttp.test_utils import TestClient, TestServer
from server import app_for

async def bench(path,n):
    os.environ['LEAGUE_PROXY']='1'
    async with TestClient(TestServer(app_for(path))) as c:
        clients=[dict(seq=1,key=secrets.token_hex(32),name='셰프'+str(i)) for i in range(n)]
        durations=[]
        async def send(i,op='',x=''):
            data=clients[i]
            t=time.monotonic()
            r=await c.post('/league-api',json=dict(data,op=op,x=x),headers={'X-Real-IP':str(i)})
            s=await r.json()
            assert not s['error'],s['error']
            data['seq']=s['me']['seq']+1
            if op!='queue':
                assert s['game']
                durations.append(1000*(time.monotonic()-t))
        await asyncio.gather(*(send(i,'queue','fair') for i in range(n)))
        start=time.monotonic()
        for tick in range(20):
            await asyncio.sleep(max(0,start+tick*.55-time.monotonic()))
            await asyncio.gather(*(send(i,'play','0') if tick in (1,11) else send(i) for i in range(n)))
        print(n,len(durations),'requests p95 ms',round(statistics.quantiles(durations,n=100)[94]))

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as d:
        for n in (20,100):
            asyncio.run(bench(Path(d)/str(n),n))
