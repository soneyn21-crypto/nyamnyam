"""Disposable local PostgreSQL. Never use a production DB for this suite."""
import pgserver,psycopg,tempfile
from pathlib import Path
s=pgserver.get_server(tempfile.mkdtemp())
c=psycopg.connect(s.get_uri(),autocommit=True)
c.execute("""create role anon;create role authenticated;create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select current_setting('session.uid')::uuid$$""")
for name in ['arena','season']:
 c.execute(Path(__file__).with_name(name+'.sql').read_text())
def player(n):
 c.execute(f"reset role;set session.uid='00000000-0000-0000-0000-00000000000{n}';insert into auth.users values(auth.uid()) on conflict do nothing;set role authenticated")
def rpc(op,mid=None,n=None):
 return c.execute('select public.nyam_compete(%s,%s,%s)',(op,mid,n)).fetchone()[0]
for n in (1,2,3):
 player(n)
 assert c.execute("""select public.nyam_cloud('login','{"snapshot":{}}')""").fetchone()[0]['rev']==1
 assert rpc('clan',None,n)['clan']==n
player(1)
a=rpc('find')['id']
assert rpc('find')['waiting']
player(2)
assert rpc('find')['id']==a
player(3)
assert rpc('poll',a)['expired']
c.execute("reset role; update arena.ranked set started=now()-interval '3 seconds';set role authenticated")
player(1)
for _ in range(2):assert rpc('send',a)['game']['players']['2']['foes']==25
c.execute("reset role; update arena.ranked set started=now()-interval '61 seconds';set role authenticated")
for n in (2,1,2):
 player(n)
 assert rpc('poll',a)['game']['end']=='one'
 assert rpc('board')['points']==(1020 if n==1 else 980)
print('PASS',rpc('board'))

weak=rpc('boss')['weak']
damage=rpc('hit',None,weak)['mine']
assert damage in (100,300) and rpc('hit',None,weak)['mine']==damage
player(3)
assert rpc('boss')['total']==damage
