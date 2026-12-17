"""First-party accounts. Only hashed sessions and scrypt verifiers persist."""
import asyncio, hashlib, hmac, json, re, secrets, time
from aiohttp import web

def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()

def verify(password, salt):
    return hashlib.scrypt(password.encode(),salt=salt,n=32768,r=8,p=3,maxmem=67108864)

class Accounts:
    def __init__(self,db):
        self.db=db
        self.guard=asyncio.Lock()
        db.executescript("""
        CREATE TABLE IF NOT EXISTS accounts(
          name TEXT PRIMARY KEY, salt BLOB, verifier BLOB, player TEXT UNIQUE, snapshot TEXT, rev INTEGER);
        CREATE TABLE IF NOT EXISTS sessions(
          hash TEXT PRIMARY KEY, name TEXT, until INTEGER);
        """)
        self.attempts={}

    def current(self,req):
        return self.db.execute("""SELECT accounts.name,player,rev FROM accounts JOIN sessions
          ON accounts.name=sessions.name WHERE hash=? AND until>?""",
          (digest(req.cookies.get('nyam_sid','')),int(time.time()))).fetchone()

    async def handle(self,req):
        if req.content_type!='application/json' or req.headers.get('Sec-Fetch-Site','same-origin') not in ('same-origin','none'):
            raise web.HTTPForbidden()
        data=await req.json()
        if not isinstance(data,dict):raise web.HTTPBadRequest()
        op=data.get('op')
        row=self.current(req)
        db=self.db
        def send(**values):
            return web.json_response(values,headers={'Cache-Control':'no-store'})
        if op=='status':
            return send(name=row[0] if row else '',rev=row[2] if row else 0)
        if op=='logout':
            with db: db.execute('DELETE FROM sessions WHERE hash=?',(digest(req.cookies.get('nyam_sid','')),))
            r=send(ok=True)
            r.del_cookie('nyam_sid',path='/')
            return r
        snapshot=data.get('snapshot',{})
        if not isinstance(snapshot,dict) or not all(isinstance(k,str) and isinstance(v,str) for k,v in snapshot.items()):
            raise web.HTTPBadRequest()
        raw=json.dumps(snapshot,ensure_ascii=False)
        if len(raw.encode())>750000:return send(error='저장 용량 초과')
        name=str(data.get('name','')).lower()
        if op=='save':
            if not row or row[0]!=name:return send(error='계정 재로그인이 필요합니다')
            if row[2]!=data.get('rev'):return send(error='다른 기기에서 저장했어요. 다시 로그인하세요')
            with db: db.execute('UPDATE accounts SET snapshot=?,rev=rev+1 WHERE name=?',(raw,name))
            return send(rev=row[2]+1)
        if op not in ('join','login'):raise web.HTTPBadRequest()
        password=str(data.get('password',''))
        if not re.fullmatch('[a-z0-9_]{4,24}',name) or not 10<=len(password)<=128:
            return send(error='아이디는 영문·숫자·밑줄 4~24자, 비밀번호는 10~128자')
        ip=req.remote
        now=int(time.time())
        hits=self.attempts[ip]=[t for t in self.attempts.get(ip,[]) if t>now-60]
        if len(hits)>=15:return send(error='1분 후 다시 시도해주세요')
        hits.append(now)
        async with self.guard:
            found=db.execute('SELECT salt,verifier,snapshot,rev FROM accounts WHERE name=?',(name,)).fetchone()
            salt=found[0] if found else secrets.token_bytes(16)
            value=await asyncio.to_thread(verify,password,salt)
            with db:
                if op=='join':
                    if found or row:return send(error='이미 사용 중인 아이디 또는 로그인 상태입니다')
                    key=str(data.get('key',''))
                    player=req.app['league'].keys.get(digest(key)) if re.fullmatch('[a-f0-9]{64}',key) else None
                    if player:
                        p=req.app['league'].users[player]
                        if p['game'] or player in req.app['league'].queue:return send(error='경기 종료 후 가입하세요')
                        del req.app['league'].keys[p['key']]
                        p['key']=secrets.token_hex(32)
                        req.app['league'].dirty=True
                    else:
                        player=req.app['league'].enter(secrets.token_hex(32),name[:12])
                    db.execute('INSERT INTO accounts VALUES(?,?,?,?,?,1)',(name,salt,value,player,raw))
                    req.app['league'].save()
                    rev=1
                else:
                    if not found or not hmac.compare_digest(value,found[1]):return send(error='아이디와 비밀번호를 확인해주세요')
                    snapshot,rev=json.loads(found[2]),found[3]
                token=secrets.token_urlsafe(32)
                db.execute('DELETE FROM sessions WHERE until<=? OR hash=?',(now,digest(req.cookies.get('nyam_sid',''))))
                db.execute('INSERT INTO sessions VALUES(?,?,?)',(digest(token),name,now+604800))
            r=send(name=name,rev=rev,snapshot=snapshot)
            r.set_cookie('nyam_sid',token,httponly=True,samesite='Strict',secure=req.host.split(':')[0] not in ('localhost','127.0.0.1'),max_age=604800,path='/')
            return r
