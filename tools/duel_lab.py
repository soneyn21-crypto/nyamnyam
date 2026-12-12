"""Loopback-only duel harness. One isolated Chromium game per match, no account or rewards.
Requires aiohttp, playwright and chromium. Not a public server.
"""
import asyncio
import secrets
from aiohttp import web
from dataclasses import dataclass, field

# The server drives both boards. Neither browser-side AI nor reward settlement runs.
INIT = """seed=>{
    tutorialActive=false;mode='ai';economy='kill';playing=false;collectionSnapshot={};
    player=state(seed);ai=state(seed);assignStage(player,ai,mode);
    for(const s of [player,ai]){s.chef=null;s.recipeDeck=[]}
}"""
STEP = """()=>{
    step(player,.1,false);step(ai,.1,false);
    player.shots.length=ai.shots.length=0;
    if(player.status==='live'&&ai.status==='live')return null;
    return battleOutcome()
}"""
VIEW = """i=>{
    const [me,other]=i?[ai,player]:[player,ai];
    const board=s=>({enemies:s.enemies.length,units:s.board.map(u=>u&&[u.id,u.grade]),status:s.status});
    return {me:board(me),other:board(other),coins:me.coins,hand:me.hand,
        recipes:options(me).map(r=>r.id),time:me.time}
}"""
ACTION = """([i,op,id])=>{
    const s=i?ai:player;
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
    outcome: str | None = None
    page: object = None
    task: object = None
    lock: asyncio.Lock = field(default_factory=asyncio.Lock)


class Lab:
    def __init__(self,browser,url,grace=15):
        self.browser,self.url,self.grace=browser,url,grace
        self.rooms={}
        self.tokens={}
        self.seen={}
        self.lobby=asyncio.Lock()

    async def run(self,room):
        loop=asyncio.get_running_loop()
        while not room.outcome:
            await asyncio.sleep(.1)
            async with room.lock:
                if room.outcome:return
                absent=[loop.time()-self.seen[t]>self.grace for t in room.seats]
                if any(absent):
                    room.outcome='draw' if all(absent) else ('loss' if absent[0] else 'win')
                else:
                    room.outcome=await room.page.evaluate(STEP)

    async def join(self,op,code):
        async with self.lobby:
            room=None
            if op=='join':
                room=self.rooms.get(code)
                if not room or not room.private or len(room.seats)!=1:raise web.HTTPConflict()
            elif op=='queue':
                room=next((r for r in self.rooms.values() if not r.private and len(r.seats)==1),None)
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
                    except BaseException:
                        await page.close()
                        raise
                    room.page=page
                self.tokens[token]=room
                room.seats.append(token)
                for t in room.seats:self.seen[t]=asyncio.get_running_loop().time()
                if room.page:room.task=asyncio.create_task(self.run(room))
                return web.json_response(dict(token=token,code=room.code,waiting=not room.page))

    async def handle(self,request):
        if request.headers.get('Origin') or request.content_type!='application/json':
            raise web.HTTPForbidden()
        try:data=await request.json()
        except ValueError:raise web.HTTPBadRequest()
        if not isinstance(data,dict):raise web.HTTPBadRequest()
        op=data.get('op')
        fields={'invite':set(),'queue':set(),'join':{'code'},'cancel':set(),'poll':set(),
                'draw':{'seq'},'reroll':{'seq'},'cook':{'seq','id'},'leave':{'seq'}}
        if not isinstance(op,str) or op not in fields or set(data)!=(fields[op]|{'op'}):
            raise web.HTTPBadRequest()
        if any(not isinstance(data[k],str) for k in ('id','code') if k in data):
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
                del self.rooms[room.code],self.tokens[token],self.seen[token]
                return web.json_response(dict(cancelled=True))
        async with room.lock:
            if not room.page:
                if op!='poll':raise web.HTTPConflict()
                return web.json_response(dict(waiting=True))
            i=room.seats.index(token)
            self.seen[token]=asyncio.get_running_loop().time()
            if op!='poll':
                if room.outcome or type(data['seq']) is not int or data['seq']!=room.seq[i]+1:
                    raise web.HTTPConflict()
                if op=='leave':room.outcome='win' if i else 'loss'
                elif not await room.page.evaluate(ACTION,[i,op,data.get('id')]):
                    raise web.HTTPUnprocessableEntity()
                room.seq[i]+=1
            view=await room.page.evaluate(VIEW,i)
            outcome=room.outcome
            if i:outcome={'win':'loss','loss':'win'}.get(outcome,outcome)
            return web.json_response(dict(**view,outcome=outcome,seq=room.seq[i]))

    async def stop(self,app):
        for room in self.rooms.values():
            if room.task:
                room.task.cancel()
                await asyncio.gather(room.task,return_exceptions=True)
                await room.page.close()

    def app(self):
        app=web.Application(client_max_size=1024)
        app.router.add_post('/duel',self.handle)
        app.on_cleanup.append(self.stop)
        return app
