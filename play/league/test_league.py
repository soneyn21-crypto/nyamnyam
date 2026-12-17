from server import League, DAY
from tempfile import TemporaryDirectory
from pathlib import Path

def check(path):
    l=League(path)
    t=20500*DAY
    l.advance(t)
    a,b,c=[l.enter(str(n)*64,'셰프'+str(n)) for n in range(3)]
    for i in (a,b,c):
        l.online[i]=t
    op=l.action
    u=l.users
    def reject(*args):
        try: op(*args)
        except ValueError:return
        raise AssertionError(args)
    op(a,'add',b)
    op(b,'add',a)
    op(a,'invite',b)
    op(b,'accept',a)
    assert l.view(a)['game']['mode']=='duel'
    op(a,'leave','')
    assert not u[b]['score']
    op(a,'create','서울')
    op(c,'join','서울')
    op(b,'create','부산')
    op(a,'check','')
    reject(a,'check','')
    op(a,'gift',b)
    reject(a,'gift',b)
    op(a,'queue','war')
    op(c,'queue','war')
    assert len(l.queue)==2
    op(b,'queue','war')
    op(c,'cancel','')
    op(a,'play','send')
    reject(a,'play','send')
    assert l.view(b)['game']['players'][b]['foes']==25
    for n in range(1,16):
        l.advance(t+n)
        if n%5==0:op(a,'play','0')
    op(b,'leave','')
    assert u[a]['score']==25 and l.guilds['서울']['wins']==1 and u[b]['news']
    op(a,'donate','')
    l.online[a]=l.online[b]=t+15
    op(a,'pair',b)
    op(b,'accept',a)
    op(a,'play','send')
    assert l.view(b)['game']['players'][b]['shield']==20
    op(b,'leave','')
    op(a,'queue','boss')
    l.advance(t+80)
    assert l.s['hp']<100000 and u[a]['damage']>0
    reject(a,'queue','boss')
    for mode in ('rank','fair','coop'):
        l.online[a]=l.online[b]=l.now
        op(a,'queue',mode)
        op(b,'queue',mode)
        for n in range(60):
            l.online[a]=l.online[b]=l.now
            l.advance(l.now+1)
            if not u[a]['game']:break
            if n%5==0:
                for i in (a,b):op(i,'play','0')
        assert not u[a]['game']
    l.online[a]=l.online[b]=l.now
    op(a,'queue','fair')
    op(b,'queue','fair')
    l.online[a]=l.now+18
    l.advance(l.now+19)
    assert not u[a]['game'] and '이탈' in u[b]['result']
    l.advance(t+DAY)
    op(a,'check','')
    op(a,'buy','은빛 포크')
    h=u[a]['honor']
    op(a,'buy','은빛 포크')
    assert h==u[a]['honor']
    l.advance(t+28*DAY)
    assert u[a]['honor']>h
    l.save()
    reloaded=League(path)
    assert reloaded.enter('0'*64,'셰프')==a
    assert reloaded.users==u
    print('6 modes, friends, guilds, gifts, season, persistence OK')

if __name__=='__main__':
    with TemporaryDirectory() as d:check(Path(d)/'test.sqlite')
