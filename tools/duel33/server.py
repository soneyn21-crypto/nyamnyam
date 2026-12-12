"""Local ranked duel fixture. Never mount this on an external listener."""
import asyncio
import hashlib
import json
import math
import secrets
import sys
from pathlib import Path
from aiohttp import web

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'tools'))
from duel_lab import INIT, VIEW, ACTION, STEP
from rating_lab import Ladder


def digest(names):
    sha=hashlib.sha256()
    for name in names:
        sha.update((ROOT/'play'/name).read_bytes())
    return sha.hexdigest()


class Match:
    """One server-issued pair. There is no unauthenticated seat selection."""
    def __init__(self,db_path,season,players,scale=1):
        if len(players)!=2 or players[0]==players[1]:raise ValueError('distinct seats required')
        if not math.isfinite(scale) or not 0<scale<=16:raise ValueError('invalid host test speed')
        self.season=season
        self.ladder=Ladder(db_path,48,5)
        self.players=tuple(players)
        self.id=secrets.token_hex(16)
        self.seed=secrets.randbits(32)
        self.versions={'game':digest(['index.html']),'balance':digest(['index.html','stages.js','suggest.js'])}
        self.tokens=[secrets.token_urlsafe(24) for _ in players]
        self.last=[0.,0.]
        self.seq=[0,0]
        self.grace=45
        self.tick=0
        self.scale=scale
        self.lock=asyncio.Lock()
        self.commands=[]
        self.result=None
        self.task=None
        self.page=None
        self.clock=asyncio.get_running_loop().time
        ratings=self.ratings()
        if abs(ratings[0][0]-ratings[1][0])>100:
            self.ladder.db.close()
            raise ValueError('outside initial MMR window')
        self.ladder.k=48 if min(row[1] for row in ratings)<self.ladder.placements else 28
        with self.ladder.db:
            db=self.ladder.db
            db.execute("CREATE TABLE IF NOT EXISTS audit(match TEXT PRIMARY KEY, body TEXT NOT NULL)")
            # Store the authoritative seed, accepted inputs and outcome in the
            # same transaction as the R27 results row and both rating updates.
            db.create_function("duel_payload",1,lambda mid:
                self.payload if mid==self.id else None)
            db.execute("""CREATE TEMP TRIGGER record_inputs AFTER INSERT ON results
                BEGIN INSERT INTO audit VALUES(NEW.match,duel_payload(NEW.match)); END""")

    def ratings(self):
        with self.ladder.db as db:
            for p in self.players:
                db.execute('INSERT OR IGNORE INTO ratings VALUES(?,?,1000,0)',(self.season,p))
            return [db.execute('SELECT mmr,games FROM ratings WHERE season=? AND player=?',
                               (self.season,p)).fetchone() for p in self.players]

    def settle(self,outcome,reason):
        if self.result:return
        before=self.ratings()
        row=(self.id,self.season,*self.players,outcome,reason)
        payload=dict(matchId=self.id,season=self.season,players=self.players,seed=self.seed,
                     versions=self.versions,commands=self.commands,tick=self.tick,
                     outcome=outcome,reason=reason,k=self.ladder.k,before=before,
                     testClockScale=self.scale)
        self.payload=json.dumps(payload)
        if not self.ladder.settle(*row):raise ValueError('match already recorded')
        self.result=dict(payload,after=self.ratings())

    async def run(self):
        deadline=self.clock()
        while not self.result:
            deadline+=.1/self.scale
            await asyncio.sleep(max(0,deadline-self.clock()))
            async with self.lock:
                self.expire()
                if self.result:return
                try:
                    outcome=await self.page.evaluate(STEP)
                    self.tick+=1
                    if outcome:
                        reason=await self.page.evaluate("""()=>[player,ai].some(s=>s.status==='won')?
                            'cleared':[player,ai].some(s=>overflow(s.enemies.length))?'overflow':'overtime'""")
                        self.settle(outcome,reason)
                except Exception:
                    self.settle('cancelled','engine')
                    raise

    def expire(self):
        if self.result or not self.task:return
        absent=[self.clock()-last>=self.grace for last in self.last]
        if any(absent):self.settle('draw' if all(absent) else 'loss' if absent[0] else 'win','disconnect')

    async def handle(self,request):
        if request.content_type!='application/json' or request.headers.get('Origin',self.origin)!=self.origin:
            raise web.HTTPForbidden()
        token=request.headers.get('X-Session')
        if token not in self.tokens:raise web.HTTPUnauthorized()
        seat=self.tokens.index(token)
        try:data=await request.json()
        except ValueError:raise web.HTTPBadRequest()
        if not isinstance(data,dict):raise web.HTTPBadRequest()
        op=data.get('op')
        schema={'ready':{},'poll':{},'draw':{},'hold':{'index':int},'reroll':{},'cook':{'id':str},
                'merge':{'id':str},'joker':{'id':str},'leave':{},
                'exchange':{'index':int,'material':int,'method':int},
                'move':{'from':int,'to':int,'uid':int,'target':(int,type(None))}}
        if not isinstance(op,str) or op not in schema:raise web.HTTPBadRequest()
        action=op not in ('ready','poll')
        fields={**schema[op],**({'seq':int} if action else {})}
        if set(data)!=set(fields)|{'op'}:raise web.HTTPBadRequest()
        for key,kind in fields.items():
            if type(data[key]) not in (kind if isinstance(kind,tuple) else (kind,)):raise web.HTTPBadRequest()
        for field,lo,hi in [('index',0,5),('method',-1,4),('material',0,2**31),('from',0,20),('to',0,20)]:
            if field in data and not lo<=data[field]<hi:raise web.HTTPBadRequest()
        async with self.lock:
            self.expire()
            if op=='ready' and not self.result:
                self.last[seat]=self.clock()
                if all(self.last) and not self.task:
                    if self.clock()-min(self.last)>=self.grace:self.settle('cancelled','cancelled')
                    else:self.task=asyncio.create_task(self.run())
            if action:
                if self.result or not self.task or data['seq']!=self.seq[seat]+1:raise web.HTTPConflict()
                if op!='leave' and not await self.page.evaluate(ACTION,[seat,data]):
                    raise web.HTTPUnprocessableEntity()
                self.seq[seat]+=1
                self.commands.append(dict(order=len(self.commands)+1,tick=self.tick,
                                          playerId=self.players[seat],**data))
                if op=='leave':self.settle('win' if seat else 'loss','leave')
            if self.last[seat]:self.last[seat]=self.clock()
            view=await self.page.evaluate(VIEW,seat)
            outcome=self.result['outcome'] if self.result else None
            if seat:outcome={'win':'loss','loss':'win'}.get(outcome,outcome)
            return web.json_response(dict(**view,matchId=self.id,playerId=self.players[seat],
                                     tick=self.tick,seq=self.seq[seat],started=self.task is not None,
                                     outcome=outcome,versions=self.versions,
                                     reason=self.result['reason'] if self.result else None,
                                     ready=bool(self.last[seat]),opponentReady=bool(self.last[1-seat])))

    async def bind(self,browser):
        app=web.Application(client_max_size=1024)
        async def client(request):
            # Reuse the battle UI without exposing the private seat in server logs.
            html=(ROOT/'tools'/'duel_client.html').read_text()
            bootstrap="""<script>
            const ticket=location.hash.slice(1);
            if(/^[A-Za-z0-9_-]{32}$/.test(ticket)){
                history.replaceState(null,'',location.pathname);
                sessionStorage.setItem('nyam.duel.lab',JSON.stringify({
                    token:ticket,code:'00000000',invited:false
                }));
            }
            </script><style>#again,#entry{display:none!important}</style>"""
            return web.Response(text=html.replace('</head>',bootstrap+'</head>').replace('친선','로컬 순위'),
                                content_type='text/html',headers={'Cache-Control':'no-store'})
        app.router.add_get('/',client)
        app.router.add_post('/duel',self.handle)
        app.router.add_static('/play',ROOT/'play')
        self.runner=web.AppRunner(app)
        await self.runner.setup()
        site=web.TCPSite(self.runner,'127.0.0.1',0)
        await site.start()
        base='http://127.0.0.1:'+str(self.runner.addresses[0][1])
        self.origin=base
        self.page=await browser.new_page()
        await self.page.goto(base+'/play/index.html')
        await self.page.wait_for_selector('#boot',state='detached')
        await self.page.evaluate(INIT,self.seed)
        return base+'/duel'

    async def close(self):
        if self.task:
            self.task.cancel()
            await asyncio.gather(self.task,return_exceptions=True)
        if self.page:await self.page.close()
        await self.runner.cleanup()
        self.ladder.db.close()
