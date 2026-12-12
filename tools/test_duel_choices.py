"""Check duel decisions against the real game engine on loopback, with host-only fixtures."""
import asyncio
from pathlib import Path
from shutil import which
from aiohttp import ClientSession, web
from aiohttp.test_utils import TestServer
from playwright.async_api import async_playwright
from duel_lab import Lab, STEP


async def check():
    files=web.Application()
    files.router.add_static('/play',Path(__file__).resolve().parents[1]/'play')
    async with TestServer(files) as game, async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=which('chromium'))
        lab=Lab(browser,str(game.make_url('/play/index.html')))
        async with TestServer(lab.app()) as server, ClientSession() as a, ClientSession() as b:
            async def send(c,op,status=200,**data):
                async with c.post(server.make_url('/duel'),json=dict(op=op,**data)) as r:
                    assert r.status==status,(op,r.status,data,await r.text())
                    if status!=200:return
                    view=await r.json()
                    if 'token' in view:c.headers['X-Session']=view['token']
                    return view

            room=lab.rooms[(await send(a,'queue'))['code']]
            await send(b,'queue')
            await asyncio.gather(send(a,'ready'),send(b,'ready'))
            # Stop wall time, advance both seats using exactly the authoritative step.
            room.task.cancel()
            await asyncio.gather(room.task,return_exceptions=True)
            page=room.page
            await page.evaluate("""()=>{
                for(const s of [player,ai]){
                    s.time=35.95;s.nextSpawn=100;s.coins=50;
                    for(let i=0;i<3;i++)spawn(s,'normal')
                }
            }""")
            await page.evaluate(STEP)
            one,two=await asyncio.gather(send(a,'poll'),send(b,'poll'))
            assert one['jokers']==two['jokers'] and len(one['jokers'])==3
            assert len({j['id'] for j in one['jokers']})==3
            seed=await page.evaluate('player.offerSeed')
            for _ in range(5):assert (await send(a,'poll'))['jokers']==one['jokers']
            assert await page.evaluate('player.offerSeed')==seed
            await send(a,'joker',422,seq=1,id='unoffered')
            chosen=one['jokers'][0]['id']
            assert not (await send(a,'joker',seq=1,id=chosen))['jokers']
            await send(a,'joker',409,seq=1,id=chosen)
            await send(a,'joker',422,seq=2,id=chosen)
            print('PASS wave 2, 3 unique offers, read-only polling, one claim per offer')

            await page.evaluate("""()=>{
                player.hand=[0,1,2,3,4];player.hold=[0];player.exchangeCoupon=3;
                player.joker='wild';player.exchanged=false;
                ai.offer={choices:JOKERS.filter(j=>j.id==='exchangeHigh')};
                ai.hand=[0,1,2,3,4];ai.hold=[]
            }""")
            first=await send(a,'poll')
            assert [x['id'] for x in first['methods']]==[0,3,-1]
            for method in (0,3,-1):
                await send(a,'exchange',422,seq=2,index=0,material=1,method=method)
            await send(a,'exchange',400,seq=2,index=1,material=True,method=0)
            await send(a,'exchange',422,seq=2,index=1,material=999,method=-1)
            await send(a,'exchange',422,seq=2,index=1,material=0,method=2)
            premium=next(t['id'] for t in first['methods'][1]['items']
                         if t not in first['methods'][0]['items'])
            await send(a,'exchange',422,seq=2,index=1,material=premium,method=0)
            paid=await send(a,'exchange',seq=2,index=1,material=0,method=0)
            assert paid['coins']==first['coins']-3 and await page.evaluate('player.exchangeCoupon===3')
            assert [m['id'] for m in paid['methods']]==[-1]
            wild=await send(a,'exchange',seq=3,index=1,material=premium,method=-1)
            assert wild['coins']==paid['coins'] and wild['hand'][1]==premium and not wild['methods']
            await send(a,'exchange',422,seq=4,index=1,material=0,method=-1)
            ticket=await send(b,'joker',seq=1,id='exchangeHigh')
            assert [m['id'] for m in ticket['methods']]==[0,2]
            used=await send(b,'exchange',seq=2,index=1,material=0,method=2)
            assert used['coins']==ticket['coins'] and not await page.evaluate('ai.exchangeCoupon')
            await send(b,'exchange',409,seq=2,index=1,material=2,method=2)
            print('PASS explicit payment, ticket preserved and consumed once, hold, caps, wild')

            await page.evaluate("""()=>{
                for(const s of [player,ai]){
                    s.board[0]=makeUnit(dish('raw0'),1,0);
                    s.board[1]=makeUnit(dish('raw1'),1,0)
                }
            }""")
            original=await send(a,'poll')
            x,y=original['unitIds'][:2]
            assert 'unitIds' not in original['other']
            move={'from':0,'to':1,'uid':x,'target':y}
            await send(b,'move',422,seq=3,**move)
            await send(a,'move',422,seq=4,**{**move,'target':None})
            await send(a,'move',400,seq=4,**{**move,'to':False})
            swap=await send(a,'move',seq=4,**move)
            assert swap['unitIds'][:2]==[y,x]
            await send(a,'move',422,seq=5,**move)
            last=await send(a,'move',seq=5,**{'from':1,'to':19,'uid':x,'target':None})
            assert last['unitIds'][19]==x and last['unitIds'][1] is None
            assert last['me']==(await send(b,'poll'))['other']
            print('PASS swap, move to cell 20, stale and foreign units rejected')
            # Fixed, fully supplied wave 4 to exercise every permitted card in kill economy.
            report=await page.evaluate('''()=>{
                function prepare(){
                    player=state(91);ai=state(91);
                    for(const s of [player,ai]){
                        s.stageNo=s.levelNo=1;s.time=115;s.wave=4;s.coins=30;
                        s.board[0]=makeUnit(dish('raw0'),1,0);s.board[0].cd=1;
                        s.hand=[0,1,2,3,4];spawn(s,'normal');spawn(s,'fast')
                    }
                }
                prepare();
                const allowed=eligible(player),excluded=JOKERS.filter(j=>!allowed.includes(j));
                const expected=[0,0,0,0,0],actual=[0,0,0,0,0],seen=new Set();
                const perTier=expected.map((_,i)=>allowed.filter(j=>jokerTier(j)===i).length);
                for(let n=0;n<100000;n++){
                    const pool=allowed.slice();
                    const batch=new Set();
                    for(let i=0;i<3;i++){
                        const j=takeTierJoker(player,pool);
                        if(!allowed.includes(j)||batch.has(j.id))throw Error('invalid choice');
                        if(!i)actual[jokerTier(j)]++;
                        batch.add(j.id);seen.add(j.id)
                    }
                }
                const total=JOKER_TIER_WEIGHT.reduce((a,w,i)=>a+(perTier[i]?w:0),0);
                for(let i=0;i<5;i++){
                    const p=perTier[i]?JOKER_TIER_WEIGHT[i]/total:0;
                    expected[i]=Math.round(100000*p);
                    if(Math.abs(actual[i]-expected[i])>6*Math.sqrt(100000*p*(1-p)))throw Error('tier deviation')
                }
                for(const j of JOKERS){
                    prepare();
                    player.offer={choices:[j]};
                    const snapshot=()=>JSON.stringify([player,ai],(key,val)=>key==='offer'?undefined:val);
                    const before=snapshot();
                    const applied=applyJoker(player,j.id);
                    if(applied!==allowed.includes(j)||applied!==(before!==snapshot()))throw Error(j.id);
                    if(applied&&applyJoker(player,j.id))throw Error('repeated '+j.id)
                }
                return {registered:JOKERS.length,eligible:allowed.length,seen:seen.size,
                    excluded:excluded.map(j=>j.id),expected,actual}
            }''')
            print(report)
            assert report['registered']==36 and report['seen']==report['eligible']
            print('PASS 100000 three-card draws, tier distribution, state changes and duplicate prevention')
        await browser.close()


if __name__=='__main__':asyncio.run(check())
