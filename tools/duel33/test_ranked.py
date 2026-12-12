"""Run the local ranked match and replay it against a fresh engine."""
import asyncio
import json
from pathlib import Path
from shutil import which
import sys
from tempfile import TemporaryDirectory
from aiohttp import ClientSession
from playwright.async_api import async_playwright
from server import Match,INIT,STEP,VIEW,ACTION
from rating_lab import Ladder


async def request(client,url,op,status=200,**args):
    async with client.post(url,json=dict(op=op,**args)) as response:
        assert response.status==status,(op,response.status,await response.text())
        if status==200:return await response.json()


async def replay(match,terminal):
    await match.page.reload()
    await match.page.wait_for_selector('#boot',state='detached')
    await match.page.evaluate(INIT,match.seed)
    actual=await match.page.evaluate("""async ({history,players,ticks})=>{
        const apply="""+ACTION+""",stepOnce="""+STEP+""",view="""+VIEW+""";
        let i=0;
        for(let tick=0;tick<ticks;tick++){
            while(i<history.length&&history[i].tick===tick){
                const cmd=history[i++];
                if(!apply([players.indexOf(cmd.playerId),cmd]))throw Error('bad replay input');
            }
            if(stepOnce() && tick!==ticks-1)throw Error('early finish');
        }
        if(i!==history.length)throw Error('remaining commands');
        return [view(0).me,view(1).me];
    }""",dict(history=match.commands,players=match.players,ticks=match.tick))
    assert actual==[x['me'] for x in terminal]
    print('PASS replay with identical seeded boards and ordered commands',flush=True)


async def play(db,browser,scale):
    match=Match(db,'s1',['guest-a','guest-b'],scale)
    url=await match.bind(browser)
    clients=[ClientSession(headers={'X-Session':token}) for token in match.tokens]

    async def client(i):
        v=await request(clients[i],url,'ready')
        back=False
        while not v['outcome']:
            if i and v['tick']>=120 and not back:
                token=clients[i].headers['X-Session']
                await clients[i].close()
                await asyncio.sleep(.3)
                clients[i]=ClientSession(headers={'X-Session':token})
                old=v
                v=await request(clients[i],url,'poll')
                assert v['seq']==old['seq'] and v['tick']>old['tick']
                back=True
                print('PASS reconnect',old['tick'],v['tick'],flush=True)
            await asyncio.sleep((.62 if i else .48)/scale)
            op,args='poll',{}
            if v['started']:
                if v['jokers']:op,args='joker',{'id':v['jokers'][i]['id']}
                elif v['recipes']:op,args='cook',{'id':v['recipes'][-1 if i else 0]}
                elif v['pairs'] and (not v['canDraw'] or sum(bool(u) for u in v['me']['units'])>=8):
                    op,args='merge',{'id':v['pairs'][0]['key']}
                elif v['canDraw']:op='draw'
            if op!='poll':args['seq']=v['seq']+1
            try:v=await request(clients[i],url,op,**args)
            except AssertionError as e:
                if e.args[0][1] not in (409,422):raise
                v=await request(clients[i],url,'poll')
        return v

    try:
        await request(clients[0],url,'draw',409,seq=1)
        await request(clients[0],url,'ready',400,speed=3)
        await request(clients[0],url,'poll',400,outcome='win')
        await request(clients[0],url,'ready')
        await request(clients[1],url,'ready')
        await request(clients[0],url,'draw',409,seq=2)
        await request(clients[0],url,'draw',seq=1)
        await request(clients[0],url,'draw',409,seq=1)
        print('PASS invalid speed, supplied result, command before start, gap and duplicate rejected',flush=True)
        a,b=await asyncio.wait_for(asyncio.gather(client(0),client(1)),260)
        assert a['tick']==b['tick'] and a['other']==b['me'] and a['me']==b['other']
        assert {'win':'loss','loss':'win','draw':'draw'}[a['outcome']]==b['outcome']
        assert a['me']['cooks'] and b['me']['cooks']
        for seat,v in enumerate((a,b)):
            assert v==await request(clients[seat],url,'poll')
            assert v['seq']==sum(c['playerId']==v['playerId'] for c in match.commands)
        assert match.result['reason'] in ('overtime','cleared','overflow')
        assert match.ratings()==match.result['after']
        assert sum(x for x,_ in match.ratings())==2000
        print('PASS two HTTP clients',a['tick'],a['outcome'],b['outcome'],match.ratings(),flush=True)
        await replay(match,[a,b])
        return match.result
    finally:
        for c in clients:await c.close()
        await match.close()


async def main():
    with TemporaryDirectory() as temp:
        db=Path(temp)/'rank.db'
        async with async_playwright() as pw:
            browser=await pw.chromium.launch(executable_path=which('chromium'))
            result=await play(db,browser,float(sys.argv[1]) if len(sys.argv)>1 else 8)
            await browser.close()
        ledger=Ladder(db,48,5)
        row=(result['matchId'],result['season'],*result['players'],result['outcome'],result['reason'])
        assert not ledger.settle(*row)
        assert ledger.db.execute('SELECT count(*) FROM results').fetchone()==(1,)
        assert ledger.db.execute('SELECT count(*) FROM audit').fetchone()==(1,)
        archived=json.loads(ledger.db.execute('SELECT body FROM audit').fetchone()[0])
        assert archived['commands']==result['commands'] and archived['seed']==result['seed']
        assert archived['versions']==result['versions']
        assert ledger.db.execute('SELECT sum(games) FROM ratings').fetchone()==(2,)
        ledger.db.close()
        print('PASS SQLite restart retained exactly one result and one audit')
        if len(sys.argv)>2:Path(sys.argv[2]).write_text(json.dumps(result,indent=2)+'\n')


if __name__=='__main__':asyncio.run(main())
