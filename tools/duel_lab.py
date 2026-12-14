"""Loopback-only duel harness. One isolated Chromium game per match, no account or rewards.
Requires aiohttp, playwright and chromium. Not a public server.
"""
import asyncio
import secrets
import logging
from playwright.async_api import Error as EngineError
from pathlib import Path
from dataclasses import dataclass, field

# The server drives both boards. Neither browser-side AI nor reward settlement runs.
INIT = """seed=>{
    tutorialActive=false;mode='ai';economy='kill';playing=false;collectionSnapshot={};
    player=state(seed);ai=state(seed);assignStage(player,ai,mode);
    for(const s of [player,ai]){s.chef=null;s.recipeDeck=[]}
}"""
STEP = """()=>{
    step(player,.1,false);step(ai,.1,false);
    for(const s of [player,ai]){
        // Preserve short-lived visual events across polls, without retaining entity references.
        const recent=(s.duelHits||[]).filter(h=>s.time-h.at<.55);
        for(const hit of s.shots.splice(0)){
            const u=s.board[hit.i];
            if(!u||u.uid!==hit.attacker||!(hit.loss>0))continue;
            s.hitSerial=(s.hitSerial||0)+1;
            recent.push({id:s.hitSerial,at:s.time,cell:hit.i,x:hit.x,y:hit.y,
                         kind:dish(u.id).role,grade:hit.grade})
        }
        s.duelHits=recent.slice(-24);
        pendingPoses.delete(s)
    }
    if(player.status==='live'&&ai.status==='live'){
        // Draw on simulation ticks only. A reconnect or faster polling cannot reroll.
        for(const s of [player,ai])if(s.offer||s.jokerQueue.length)nextOffer(s);
        return null;
    }
    return battleOutcome()
}"""
VIEW = """i=>{
    const [me,other]=i?[ai,player]:[player,ai];
    const board=s=>({
        kills:s.kills,cooks:s.cooks,merges:s.merges,bossKills:s.bossKills,
        peakEnemies:Math.max(s.peakEnemies||0,s.enemies.length),
        hits:s.duelHits||[],enemies:s.enemies.length,
        mobs:s.enemies.map(e=>{
            const [x,y]=pos(e.d);
            return {x,y,d:e.d,type:e.type,hp:e.hp/e.max}
        }),
        units:s.board.map(u=>u&&[u.id,u.grade]),
        unitNames:s.board.map(u=>u&&foodMonsterName(u.id,u.grade)),
        status:s.status
    });
    const pairs=me.hand?[]:pairOptions(me).map(({a,b,p})=>({
        key:me.board[a].uid+'-'+me.board[b].uid,a,b,id:p.id,grade:p.grade,
        name:foodMonsterName(p.id,p.grade)
    }));
    const methods=[];
    if(me.hand){
        const add=(id,label,cap)=>methods.push({id,label,items:M.map(([name],id)=>({id,name}))
            .filter(item=>VALUE[item.id]<=cap)});
        if(!me.exchanged)for(const id of exchangeMethods(me))
            add(id,exchangeMethodText(me,id),exchangeCap(me,id));
        if(me.joker==='wild')add(-1,'만능 재료 1개 사용',Infinity)
    }
    const jokers=(me.offer?.choices||[]).map(j=>({
        slot:['steadyFire','forgeOverture','royalFeast'].includes(j.id)?11:(j.art??jokerArtSlots[j.id]),sigil:JOKER_SIGILS[j.id],
        id:j.id,name:j.title,desc:j.desc,tier:JOKER_TIER_LABEL[jokerTier(j)]
    }));
    const drawBlock=free(me)<0?'합성으로 빈칸을 만드세요':!canRoll(me)?
        (me.wave<5?'다음 웨이브에 재료가 더 와요':'마지막 재료를 모두 받았어요'):
        me.coins<rollCost(me)?'재료 받기까지 '+(rollCost(me)-me.coins)+'코인 부족':'';
    const rerollBlock=!canReroll(me)?'다시 돌리기 소진':
        me.coins<rerollCost(me)?'다시 돌리기 · '+(rerollCost(me)-me.coins)+'코인 부족':'';
    return {drawBlock,rerollBlock,canHold:canReroll(me),canDraw:!me.hand&&!drawBlock,
        methods,jokers,unitIds:me.board.map(u=>u?.uid??null),pairs,me:board(me),other:board(other),coins:me.coins,drawCost:rollCost(me),rerollCost:rerollCost(me),hand:me.hand,
        ingredientNames:(me.hand||[]).map(m=>M[m][0]),hold:me.hold,
        recipeNames:options(me).map(r=>foodMonsterName(r.id,cookGrade(r,me.hand))),
        recipes:options(me).map(r=>r.id),time:me.time}
}"""
ACTION = """([i,data])=>{
    const {op,id,index}=data;
    const s=i?ai:player;
    if(op==='move')return swapBoardUnits(s,data.from,data.to,data.uid,data.target);
    if(op==='joker')return applyJoker(s,id);
    if(op==='exchange'){
        const {method,material}=data;
        if(method!==-1)return exchange(s,index,material,method);
        if(s.joker!=='wild'||!s.hand||s.hold.includes(index)||
            material>=M.length||s.hand[index]===material)return false;
        s.hand[index]=material;
        s.joker=null;
        return true
    }
    if(op==='hold'&&s.hand){
        const k=s.hold.indexOf(index);
        if(k>=0)s.hold.splice(k,1);
        else if(s.hold.length<4&&canReroll(s))s.hold.push(index);
        else return false;
        return true
    }
    if(op==='merge'&&!s.hand){
        const pair=pairOptions(s).find(({a,b})=>s.board[a].uid+'-'+s.board[b].uid===id);
        return !!pair&&merge(s,pair.a,pair.b,pair.p)
    }
    if(op==='draw')return !!roll(s);
    if(op==='reroll')return !!reroll(s);
    if(op==='cook')return !!cook(s,id);
    return false
}"""


@dataclass
class Room:
    code: str
    seats: list
    private: bool
    seq: list = field(default_factory=lambda:[0,0])
    ready: list = field(default_factory=lambda:[False,False])
    deadline: float = 0
    finished: float = 0
    outcome: str | None = None
    reason: str | None = None
    initial: list = field(default_factory=list)
    final: list = field(default_factory=list)
    page: object = None
    task: object = None
    lock: asyncio.Lock = field(default_factory=asyncio.Lock)


class Lab:
    def __init__(self,browser,url,grace=15,wait=60,retention=30):
        self.browser,self.url,self.grace=browser,url,grace
        self.wait,self.retention=wait,retention
        self.rooms={}
        self.tokens={}
        self.seen={}
        self.lobby=asyncio.Lock()

    def expire(self,room,now):
        if room.outcome or not room.page:return
        absent=[now-self.seen[t]>=self.grace for t in room.seats]
        if not all(room.ready):
            if any(absent) or now>=room.deadline:room.outcome='cancelled'
        elif any(absent):
            room.outcome='draw' if all(absent) else ('loss' if absent[0] else 'win')
        if room.outcome:
            room.reason='cancelled' if room.outcome=='cancelled' else 'disconnect'
            room.finished=now

    def engine_error(self,room):
        # A server fault must not count as either player's loss.
        logging.warning("Duel engine unavailable, cancelling the match")
        room.outcome='cancelled'
        room.reason='engine'
        room.finished=asyncio.get_running_loop().time()
        room.final=room.initial

    async def freeze(self,room):
        if room.final:return
        try:
            # Save both perspectives atomically before releasing the per-match browser.
            room.final=await room.page.evaluate("()=>[0,1].map("+VIEW+")")
        except EngineError:
            self.engine_error(room)
        if not room.page.is_closed():
            await room.page.close()

    async def run(self,room):
        loop=asyncio.get_running_loop()
        target=loop.time()
        while not room.outcome:
            target+=.1
            await asyncio.sleep(max(0,target-loop.time()))
            async with room.lock:
                self.expire(room,loop.time())
                if room.outcome:
                    await self.freeze(room)
                    return
                if not all(room.ready):
                    target=loop.time()
                    continue
                try:
                    room.outcome=await room.page.evaluate(STEP)
                    if room.outcome:
                        room.finished=loop.time()
                        room.reason=await room.page.evaluate("""()=>{
                            if([player,ai].some(s=>s.status==='won'))return 'cleared';
                            return [player,ai].some(s=>overflow(s.enemies.length))?'overflow':'overtime'
                        }""")
                    if room.outcome:await self.freeze(room)
                except EngineError:
                    if not room.final:self.engine_error(room)
                    return


    def discard(self,room):
        self.rooms.pop(room.code,None)
        for token in room.seats:
            self.tokens.pop(token,None)
            self.seen.pop(token,None)

    async def reap(self):
        async with self.lobby:
            now=asyncio.get_running_loop().time()
            for room in list(self.rooms.values()):
                async with room.lock:
                    if not room.page and now>=room.deadline:
                        self.discard(room)
                    elif room.finished and now-room.finished>=self.retention:
                        self.discard(room)
                        await room.page.close()

    async def cleanup_loop(self):
        while True:
            await asyncio.sleep(1)
            await self.reap()

    async def start(self,app):
        self.cleaner=asyncio.create_task(self.cleanup_loop())

    async def join(self,op,code):
        from aiohttp import web
        async with self.lobby:
            now=asyncio.get_running_loop().time()
            room=None
            if op=='join':
                room=self.rooms.get(code)
                if not room or not room.private or now>=room.deadline or len(room.seats)!=1:raise web.HTTPConflict()
            elif op=='queue':
                room=next((r for r in self.rooms.values() if not r.private and now<r.deadline and len(r.seats)==1),None)
            token=secrets.token_urlsafe(24)
            if room is None:
                code=secrets.token_hex(4)
                while code in self.rooms:code=secrets.token_hex(4)
                room=Room(code,[],op=='invite')
                self.rooms[code]=room
            async with room.lock:
                if room.seats:
                    page=await self.browser.new_page()
                    try:
                        await page.goto(self.url)
                        await page.wait_for_selector('#boot',state='detached')
                        await page.evaluate(INIT,secrets.randbits(32))
                        room.initial=await page.evaluate("()=>[0,1].map("+VIEW+")")
                    except BaseException:
                        await page.close()
                        raise
                    room.page=page
                self.tokens[token]=room
                room.seats.append(token)
                now=asyncio.get_running_loop().time()
                room.deadline=now+self.wait
                for t in room.seats:self.seen[t]=now
                if room.page:room.task=asyncio.create_task(self.run(room))
                return web.json_response(dict(token=token,code=room.code,waiting=not room.page))

    async def handle(self,request):
        from aiohttp import web
        origin=request.headers.get('Origin')
        if request.content_type!='application/json' or (origin and
                origin!='http://127.0.0.1:'+str(request.transport.get_extra_info('sockname')[1])):
            raise web.HTTPForbidden()
        try:data=await request.json()
        except ValueError:raise web.HTTPBadRequest()
        if not isinstance(data,dict):raise web.HTTPBadRequest()
        op=data.get('op')
        fields={'invite':set(),'queue':set(),'join':{'code'},'cancel':set(),'ready':set(),'hold':{'index','seq'},'poll':set(),
                'move':{'seq','from','to','uid','target'},'joker':{'seq','id'},
                'exchange':{'seq','index','material','method'},
                'draw':{'seq'},'reroll':{'seq'},'cook':{'seq','id'},'merge':{'seq','id'},'leave':{'seq'}}
        if not isinstance(op,str) or op not in fields or set(data)!=(fields[op]|{'op'}):
            raise web.HTTPBadRequest()
        if any(not isinstance(data[k],str) for k in ('id','code') if k in data):
            raise web.HTTPBadRequest()
        if op in ('hold','exchange') and (type(data['index']) is not int or not 0<=data['index']<5):
            raise web.HTTPBadRequest()
        if op=='exchange':
            if type(data['method']) is not int or data['method'] not in (-1,0,1,2,3):
                raise web.HTTPBadRequest()
            if type(data['material']) is not int or not 0<=data['material']<2**31:
                raise web.HTTPBadRequest()
        if op=='move':
            for key in ('from','to','uid','target'):
                if key=='target' and data[key] is None:continue
                if type(data[key]) is not int or not 0<=data[key]<2**53:
                    raise web.HTTPBadRequest()
        token=request.headers.get('X-Session')
        if op in ('queue','invite','join'):
            if token:raise web.HTTPConflict()
            return await self.join(op,data.get('code'))
        room=self.tokens.get(token)
        if not room:raise web.HTTPUnauthorized()
        if op=='cancel':
            async with self.lobby:
                if room.page or token not in self.tokens:raise web.HTTPConflict()
                self.discard(room)
                return web.json_response(dict(cancelled=True))
        async with room.lock:
            if token not in self.tokens:raise web.HTTPUnauthorized()
            # The periodic cleaner releases resources. It must not extend a
            # waiting ticket or the result replay window by up to one second.
            now=asyncio.get_running_loop().time()
            if not room.page:
                if now>=room.deadline:raise web.HTTPUnauthorized()
                if op!='poll':raise web.HTTPConflict()
                return web.json_response(dict(waiting=True))
            if room.finished and now-room.finished>=self.retention:
                raise web.HTTPUnauthorized()
            i=room.seats.index(token)
            if not room.outcome and room.page.is_closed():
                self.engine_error(room)
            self.expire(room,now)
            if op=='ready':
                if room.outcome:raise web.HTTPConflict()
                if not room.ready[i]:
                    room.ready[i]=True
                    if all(room.ready):
                        for seat in room.seats:self.seen[seat]=now
            elif op!='poll':
                if not all(room.ready) and op!='leave':raise web.HTTPConflict()
                if room.outcome or type(data['seq']) is not int or data['seq']!=room.seq[i]+1:
                    raise web.HTTPConflict()
                if op=='leave':
                    room.outcome=('win' if i else 'loss') if all(room.ready) else 'cancelled'
                    room.finished=now
                    room.reason='leave' if all(room.ready) else 'cancelled'
                else:
                    try:
                        if not await room.page.evaluate(ACTION,[i,data]):
                            raise web.HTTPUnprocessableEntity()
                    except EngineError:
                        self.engine_error(room)
                if room.reason!='engine':room.seq[i]+=1
            self.seen[token]=now
            if room.outcome:await self.freeze(room)
            try:
                view=room.final[i] if room.final else await room.page.evaluate(VIEW,i)
            except EngineError:
                self.engine_error(room)
                view=room.final[i]
            outcome=room.outcome
            if i:outcome={'win':'loss','loss':'win'}.get(outcome,outcome)
            return web.json_response(dict(**view,outcome=outcome,reason=room.reason,tick=round(view['time']*10),seq=room.seq[i],
                ready=room.ready[i],opponentReady=room.ready[1-i],started=all(room.ready)))

    async def stop(self,app):
        self.cleaner.cancel()
        await asyncio.gather(self.cleaner,return_exceptions=True)
        for room in self.rooms.values():
            if room.task:
                room.task.cancel()
                await asyncio.gather(room.task,return_exceptions=True)
                await room.page.close()

    def app(self):
        from aiohttp import web
        app=web.Application(client_max_size=1024)
        app.router.add_post('/duel',self.handle)
        app.on_startup.append(self.start)
        app.on_cleanup.append(self.stop)
        return app


async def serve(browser):
    from aiohttp import web
    """Bind only to an ephemeral loopback port. The game engine gets a fresh context."""
    lab=Lab(browser,None)
    app=lab.app()
    root=Path(__file__).resolve().parent

    async def client(request):
        return web.FileResponse(root/'duel_client.html',headers={'Cache-Control':'no-store'})

    app.router.add_get('/',client)
    app.router.add_static('/play',root.parent/'play')
    runner=web.AppRunner(app)
    await runner.setup()
    try:
        await web.TCPSite(runner,'127.0.0.1',0).start()
        base=f'http://127.0.0.1:{runner.addresses[0][1]}/'
        lab.url=base+'play/index.html'
        return runner,base
    except BaseException:
        await runner.cleanup()
        raise


async def main():
    from playwright.async_api import async_playwright
    from shutil import which
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=which('chromium'))
        runner,base=await serve(browser)
        try:
            print('Local test only. Open two independent browser contexts at',base,flush=True)
            await asyncio.Event().wait()
        finally:
            await runner.cleanup()
            await browser.close()


if __name__=='__main__':
    asyncio.run(main())
