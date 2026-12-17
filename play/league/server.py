"""Single process league server. Never store the database in the web root."""
import hashlib, json, os, random, re, secrets, sqlite3, time
from pathlib import Path
from aiohttp import web
from accounts import Accounts
from collections import defaultdict

ROOT = Path(__file__).resolve().parents[1]
DAY = 86400
BALANCE=json.JSONDecoder().raw_decode((ROOT/'data/sys-balance.js').read_text().split('window.NYAM_SYS_DATA=')[1])[0]
UNITS={u['id']:u for u in BALANCE['units']}
SLOTS=[s for s in BALANCE['slots'] for _ in range(s['size'])]

def roster(slots):
    require(isinstance(slots,list) and len(slots)==len(SLOTS),'편성을 확인하세요')
    chosen=[]
    for slot,k in zip(SLOTS,slots):
        if k is None:continue
        require(isinstance(k,str) and k in UNITS and k not in chosen,'요리몬 중복 또는 오류')
        require(slot['lo']<=UNITS[k]['star']<=slot['hi'],'편성 위치 오류')
        chosen.append(k)
    require(sum(UNITS[k]['cost'] for k in chosen)<=BALANCE['costCap'],'편성 비용 초과')
    return chosen

MODES = ('rank','fair','coop','war','duel','boss')
def require(ok, msg='지금은 할 수 없어요'):
    if not ok:
        raise ValueError(msg)

def power(p):
    deck=p.get('deck',[])
    base=sum(UNITS[k]['base']*BALANCE['starCoef'][str(UNITS[k]['star'])] for k in deck)
    return (round(base)*100 if deck else 43200) + p['xp'] * 120

def prize(p):
    return 30 + min(6,p['score']//100)*20

class League:
    def __init__(self,path):
        self.db=sqlite3.connect(path)
        self.db.execute('CREATE TABLE IF NOT EXISTS state(id INTEGER PRIMARY KEY, data TEXT)')
        row=self.db.execute('SELECT data FROM state WHERE id=1').fetchone()
        self.s=json.loads(row[0]) if row else dict(users={},guilds={},games={},season=0)
        self.users=self.s['users']
        self.games=self.s['games']
        self.guilds=self.s['guilds']
        self.keys={p['key']:i for i,p in self.users.items()}
        self.online={i:p.get("seen",0) for i,p in self.users.items()}
        self.queue={}
        self.dirty=False

    def save(self):
        if self.dirty:
            with self.db:
                self.db.execute('REPLACE INTO state VALUES(1,?)',(json.dumps(self.s),))
            self.dirty=False

    def news(self,p,msg):
        p['news']=[msg]+p['news'][:7]

    def enter(self,key,name):
        require(re.fullmatch('[0-9a-f]{64}',key),'로그인 키 오류')
        digest=hashlib.sha256(key.encode()).hexdigest()
        if digest in self.keys:
            return self.keys[digest]
        require(re.fullmatch('[가-힣A-Za-z0-9_ ]{1,12}',name) and name.strip(),'이름은 한글·영문·숫자 1~12자')
        i=str(1001+len(self.users))
        self.users[i]=dict(id=i,key=digest,name=name,score=0,honor=0,xp=0,streak=0,
            wave=0,best=0,damage=0,guild='',friends=[],requests=[],news=[],items=[],badge='',
            days={},game='',result='',seq=0,invite={},seasonStar=False)
        self.keys[digest]=i
        self.dirty=True
        return i

    def once(self,p,k):
        require(p['days'].get(k)!=self.day,'오늘은 이미 받았어요')
        p['days'][k]=self.day

    def advance(self,now):
        self.now=now
        self.day=(now+32400)//DAY
        season=self.day//28
        if season!=self.s['season']:
            for g in list(self.games.values()):
                self.end(g,'')
            for n,p in enumerate(sorted(self.users.values(),key=lambda p:-p['score'])):
                if p['xp']:
                    p['honor']+=prize(p)
                    self.news(p,f"시즌 종료 · 명예 +{prize(p)}")
                p.update(score=p['score']//2,damage=0,streak=0,wave=0,best=0,
                         seasonStar=n<3 and p['score']>0)
            for guild in self.guilds.values():
                guild['wins']=0
            self.s.update(season=season,hp=100000)
            self.dirty=True
        for i in list(self.queue):
            if now-self.online.get(i,0)>10:
                del self.queue[i]
        for g in list(self.games.values()):
            while g['id'] in self.games and g['tick']<now:
                self.tick(g)
                self.dirty=True

    def start(self,mode,ids):
        gid=secrets.token_hex(8)
        g=dict(id=gid,mode=mode,start=self.now,tick=self.now,players={})
        for i in ids:
            p=self.users[i]
            p.update(game=gid,result='',invite={})
            self.queue.pop(i,None)
            g['players'][i]=dict(deck=p.get('deck',[]),incoming=0,aid=0,hp=100,foes=0,gold=30,atk=4+(0 if mode in ('fair','duel') else min(3,max(0,power(p)-43200)//65000)+min(6,p['xp']//30)+min(2,self.guilds.get(p['guild'],{}).get('points',0)//100)),
                damage=0,moves=0,ready=self.now,shield=0)
        self.games[gid]=g

    def tick(self,g):
        g['tick']+=1
        t=g['tick']-g['start']
        team=g['players']
        mode=g['mode']
        # Keep a short reconnect grace period without pausing the opponent.
        missing=[i for i in team if g['tick']-self.online.get(i,0)>18]
        if missing and mode!='boss':
            winner=next((i for i in team if i not in missing),'') if mode!='coop' else ''
            self.end(g,winner,missing[0] if len(missing)==1 else None)
            return
        for i,a in team.items():
            a['gold']+=3
            a['foes']+=4+t//5
            hit=min(a['foes'],a['atk'])
            a['foes']-=hit
            if a['foes']>12:
                loss=min(12,a['foes']//5)
                a['hp']-=max(0,loss-a['shield'])
                a['shield']=max(0,a['shield']-loss)
            if mode=='boss':
                dmg=min(self.s['hp'],a['atk']*3)
                self.s['hp']-=dmg
                self.users[i]['damage']+=dmg
                a['damage']+=dmg
        if mode=='boss' and not self.s['hp']:
            self.end(g,next(iter(team)))
        elif mode=='coop':
            if min(a['hp'] for a in team.values())<=0 or t>=60:
                self.end(g,'all' if min(a['hp'] for a in team.values())>0 else '')
        elif t>=60 or min(a['hp'] for a in team.values())<=0:
            scores={i:(a['hp'],-a['foes'],a['atk']) for i,a in team.items()}
            winner=max(scores,key=scores.get)
            self.end(g,winner if team[winner]['hp']>0 and len(set(scores.values()))==len(team) else '')

    def end(self,g,winner,quit_id=None):
        del self.games[g['id']]
        mode=g['mode']
        elapsed=g['tick']-g['start']
        for i,a in g['players'].items():
            p=self.users[i]
            win=winner in ('all',i)
            label='이탈' if i==quit_id else '승리' if win else '패배' if winner or mode in ('coop','boss') else '무승부'
            if mode=='boss':
                label=f"기여 피해 {a['damage']}"
            reward=0
            if mode!='duel' and elapsed>=15 and a['moves']>=3 and i!=quit_id:
                reward=12 if win else 3
                p['honor']+=reward
                p['xp']+=reward
                p['wave']=max(p['wave'],min(12,1+elapsed//5))
                if win and not quit_id and mode in ('rank','fair','war','coop'):
                    p['best']=min(p['best'] or 60,elapsed)
                if mode in ('rank','fair','war'):
                    self.rating(p,win,bool(winner))
                    if mode=='war' and win:
                        self.guilds[p['guild']]['wins']+=1
            elif i==quit_id and mode in ('rank','fair','war'):
                self.rating(p,False,True)
            p.update(game='',result=f'{label} · {elapsed}초 · 명예 +{reward}')

    def rating(self,p,win,decided):
        old=p['score']
        p['streak']=p['streak']+1 if win else 0
        p['score']=max(0,old+(25 if win else -12 if decided else 0))
        for j in p['friends']:
            f=self.users[j]
            if old<=f['score']<p['score']:
                self.news(f,p['name']+' 셰프가 리그 점수를 추월했어요')

    def action(self,i,op,x):
        p=self.users[i]
        g=self.games.get(p['game'])
        self.dirty=True
        if op=='cancel':
            self.queue.pop(i,None)
            return
        if g:
            team=g['players']
            a=team[i]
            if op=='leave':
                self.end(g,'' if g['mode']=='coop' else next((j for j in team if j!=i),''),i)
                return
            require(op=='play' and x in ('0','1','2','send') and a['ready']<=self.now)
            if x=='send':
                require(a['gold']>=18 and len(team)==2)
                b=next(v for j,v in team.items() if j!=i)
                if g['mode']=='coop':
                    b['aid']+=1
                    b['shield']+=20
                    b['foes']=max(0,b['foes']-30)
                else:
                    b['incoming']+=1
                    b['foes']+=25
                a['gold']-=18
            else:
                k=int(x)
                cost=[14,9,12][k]
                require(a['gold']>=cost)
                a['gold']-=cost
                if k==0:
                    a['atk']+=1
                if k==1:
                    a['foes']=max(0,a['foes']-40)
                if k==2:
                    a['hp']=min(100,a['hp']+14)
                    a['shield']+=5
            a['moves']+=1
            a['ready']=self.now+1
            return
        require(i not in self.queue,'먼저 매칭을 취소하세요')
        f=self.users.get(x)
        guild=self.guilds.get(p['guild'])
        if op=='queue':
            require(x in MODES and x!='duel')
            if x=='boss':
                require(self.s['hp']>0,'이번 시즌 보스를 처치했어요')
                self.once(p,'boss')
                self.start(x,[i])
                return
            require(x!='war' or guild)
            pool=[j for j,m in self.queue.items() if m==x and (x!='war' or self.users[j]['guild']!=p['guild'])]
            if pool:
                j=min(pool,key=lambda j:abs(self.users[j]['score']-p['score']))
                self.start(x,[i,j])
            else:
                self.queue[i]=x
        elif op=='add':
            require(f and i!=x and x not in p['friends'],'친구 번호를 확인하세요')
            if x in p['requests']:
                p['requests'].remove(x)
                p['friends'].append(x)
                f['friends'].append(i)
            elif i not in f['requests']:
                f['requests'].append(i)
        elif op in ('gift','invite','accept','pair'):
            require(x in p['friends'])
            if op=='gift':
                self.once(p,'gift'+x)
                require(p['honor']>=5,'명예가 부족해요')
                p['honor']-=5
                f['honor']+=5
                self.news(f,p['name']+' 님이 명예 5점을 보냈어요')
            elif op=='accept':
                inv=p['invite']
                require(inv.get('id')==x and inv['until']>=self.now and not f['game'] and x not in self.queue and self.now-self.online.get(x,0)<10,'초대가 만료됐어요')
                self.start(inv['mode'],[x,i])
            else:
                require(not f['game'] and x not in self.queue)
                f['invite']=dict(id=i,until=self.now+60,mode='coop' if op=='pair' else 'duel')
        elif op=='create':
            require(not guild and re.fullmatch('[가-힣A-Za-z0-9]{2,10}',x) and x not in self.guilds,'중복 없는 길드명 2~10자')
            self.guilds[x]=dict(points=0,wins=0)
            p['guild']=x
        elif op=='join':
            require(not guild and x in self.guilds)
            p['guild']=x
        elif op=='exit':
            p['guild']=''
        elif op=='check' and guild:
            self.once(p,'check')
            guild['points']+=5
            p['honor']+=5
        elif op=='donate' and guild:
            require(p['honor']>=10,'명예가 부족해요')
            p['honor']-=10
            guild['points']+=10
        elif op=='buy':
            prices={'은빛 포크':25,'황금 셰프':60,'불꽃 왕관':120}
            require(x in prices)
            if x not in p['items']:
                require(p['honor']>=prices[x],'명예가 부족해요')
                p['honor']-=prices[x]
                p['items'].append(x)
            p['badge']=x
        else:
            raise ValueError('지원하지 않는 요청')

    def view(self,i):
        p=self.users[i]
        def public(u):
            return dict({k:u[k] for k in ('name','id','score','wave','damage','guild','badge','streak','best','seasonStar')},power=power(u))
        g=self.games.get(p['game'])
        ids=set([i,*p['friends'],*p['requests']])
        if g:
            ids.update(g['players'])
        else:
            for k in ('score','wave','power','damage','best'):
                def order(u):
                    return (u['best'] or 999) if k=='best' else -power(u) if k=='power' else -u[k]
                ranked=sorted(self.users.values(),key=order)
                n=ranked.index(p)
                ids.update(u['id'] for u in ranked[:20]+ranked[max(0,n-1):n+1])
        board={j:public(self.users[j]) for j in sorted(ids)}
        rank=1+sum(u['score']>p['score'] for u in self.users.values())
        return dict(me={k:v for k,v in p.items() if k!='key'},players=board,game=g,queue=self.queue.get(i),
            guilds=self.guilds,hp=self.s['hp'],now=self.now,rank=rank,prize=prize(p),
            season=self.s['season'],left=(self.s['season']+1)*28*DAY-self.now-32400)

def app_for(path):
    league=League(path)
    limits=defaultdict(list)
    registrations=defaultdict(list)
    app=web.Application(client_max_size=1000000)
    accounts=Accounts(league.db)
    app['league']=league
    app.router.add_post('/account-api',accounts.handle)
    async def api(req):
        if req.content_type!='application/json' or req.headers.get('Sec-Fetch-Site')=='cross-site':
            raise web.HTTPForbidden()
        now=int(time.time())
        ip=req.headers.get('X-Real-IP',req.remote) if os.getenv('LEAGUE_PROXY')=='1' else req.remote
        hits=limits[ip]=[t for t in limits[ip] if t>now-10]
        if len(hits)>200:
            raise web.HTTPTooManyRequests()
        hits.append(now)
        try:
            data=await req.json()
            require(isinstance(data,dict))
            league.advance(now)
            key=str(data.get('key',''))
            account=accounts.current(req)
            if not account and hashlib.sha256(key.encode()).hexdigest() not in league.keys:
                recent=registrations[ip]=[t for t in registrations[ip] if t>now-3600]
                require(len(recent)<30,'잠시 후 다시 시도하세요')
                recent.append(now)
            i=account[1] if account else league.enter(key,str(data.get('name','')))
            league.online[i]=now
            p=league.users[i]
            p['seen']=now
            err=''
            if data.get('op') and data.get('seq')==p['seq']+1:
                p['seq']+=1
                try:
                    if data['op'] in ('queue','accept') and 'slots' in data:
                        p['deck']=roster(data['slots'])
                    league.action(i,data['op'],str(data.get('x','')))
                except ValueError as exc:
                    err=str(exc)
            league.save()
            return web.json_response(dict(league.view(i),error=err),headers={'Cache-Control':'no-store'})
        except ValueError as exc:
            return web.json_response({'error':str(exc)},status=400)
    app.router.add_post('/league-api',api)
    # Development only. In production reverse proxy /league-api and serve assets separately.
    if os.getenv('LEAGUE_DEV')=='1':
        app.router.add_get('/',lambda r:web.FileResponse(ROOT/'index.html'))
        app.router.add_static('/',ROOT)
    return app

if __name__=='__main__':
    path=Path(os.getenv('LEAGUE_DB',Path.home()/'nyam-league.sqlite')).resolve()
    if path.is_relative_to(ROOT):
        raise SystemExit('Keep DB outside play/')
    web.run_app(app_for(path),host=os.getenv('LEAGUE_HOST','127.0.0.1'),port=int(os.getenv('PORT','8091')))
