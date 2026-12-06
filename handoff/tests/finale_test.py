# 최종 간식 피날레 검사(v105d, Codex 상태 머신 연결본)
from playwright.sync_api import sync_playwright
import json,sys
URL=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/index.html'
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
SET="""(o)=>{M.tut=1;M.lowfx=!!o.low;hide();seedGR(o.seed);__D.newRun(1);__D.play();const G=__G();G.r=40;speed=o.sp||1;if(o.fresh)LIFE().finDone=0;else LIFE().finDone=5;
 for(let j=0;j<12;j++)spawnOne();G.mons.forEach((m,j)=>{m.p=30+j*30});spawnOne();const bs=G.mons[G.mons.length-1];bs.boss={n:'시험 보스'};bs.mh=1e6;bs.hp=o.bossHp||1e6;G.boss=bs;
 G.mons.slice(0,3).forEach(m=>{m.shield=999;m.shMax=999});const T0=G.mons.filter(m=>m.hp>0&&!m.boss),pos0=T0.map(m=>m.p);
 const kills0=G.kills,coins0=G.coins;let killCalls=0;const ok0=window.kill;window.kill=function(m){killCalls++;return ok0.apply(this,arguments)};
 G.fruits=[{t:10,x:200,y:500,vx:0,vy:0,r:FD[10].r,age:1,ov:0,sq:0}];blender('시험',true);const b=G.blend,dur=b.d;let pausedMove=0,maxPause=0;
 for(let f=0;f<Math.ceil((dur+.4)*30);f++){if(G.finPause){maxPause++;}update(1/30);if(G.finPause&&b.t<b.ph.burst.from)T0.forEach((m,j)=>{if(m.hp>0&&Math.abs(m.p-pos0[j])>.01)pausedMove++})}
 window.kill=ok0;
 return {dur:+dur.toFixed(2),killed:G.kills-kills0,killCalls,coinGain:Math.round(G.coins-coins0),bossAlive:bs.hp>0,bossLoss:+((o.bossHp||1e6)-Math.max(0,bs.hp)).toFixed(0),blendDone:G.blend===null,pauseAfter:!!G.finPause,pausedMove,fin:G.st.fin,finKill:G.st.finKill,left:T0.filter(m=>m.hp>0).length,rc:(G.st.finRc||[]).length,gs:_gs}}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    pg.goto(URL);pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(600);E=pg.evaluate
    a=E(SET,{'seed':5,'sp':1})
    ok('발동 순간 일반 몬스터 전원 처치(보호막·달팽이 포함)',a['left']==0 and a['killed']>=12,a)
    ok('처치는 몬스터당 1회(중복 보상 없음)',a['killCalls']==a['killed'],a)
    ok('보스: 흡입·즉사 없이 최대 체력 14% 피해',a['bossAlive'] and a['bossLoss']==140000,a)
    ok('연출 중 전투 정지(몬스터 이동 0) → 종료 후 정상 복귀',a['pausedMove']==0 and not a['pauseAfter'] and a['blendDone'],a)
    k=E(SET,{'seed':5,'sp':1,'bossHp':100000})
    ok('보스 체력이 14% 이하면 정상 처치(최소 1 유지 없음)',not k['bossAlive'] and k['killCalls']==k['killed'],k)
    c=E(SET,{'seed':5,'sp':1});d=E(SET,{'seed':5,'sp':3});l=E(SET,{'seed':5,'sp':1,'low':True})
    key=lambda x:(x['killed'],x['coinGain'],x['bossLoss'],x['gs'])
    ok('배속 1·3배, 저사양에서 결과·난수 동일',key(c)==key(d)==key(l),(key(c),key(d),key(l)))
    f=E(SET,{'seed':5,'sp':1,'fresh':True})
    ok('첫 완성은 길게, 반복은 짧게',f['dur']>a['dur'],(f['dur'],a['dur']))
    # 재접속: 소탕 직후 저장 → 불러오기 → 바구니가 남아 있어도 처치·보상 반복 없음
    rr=E("""async()=>{M.tut=1;hide();seedGR(8);__D.newRun(1);__D.play();const G=__G();G.r=40;LIFE().finDone=5;for(let j=0;j<8;j++)spawnOne();
      G.fruits=[{t:10,x:200,y:500,vx:0,vy:0,r:FD[10].r,age:1,ov:0,sq:0}];blender('시험',true);const b=G.blend;for(let q=0;q<400&&!b.crushed;q++)update(1/30);
      const k1=G.kills,c1=G.coins,st=JSON.parse(JSON.stringify(G.st));const snap={r:G.r,startR:G.startR,coins:G.coins,cost:G.cost,nsum:G.nsum,upg:G.upg,kills:G.kills,bc:GCOL,br:GROW,wait:[],cells:G.cells.map(c=>c&&c.k),fruits:G.fruits.map(f=>[f.t,Math.round(f.x),Math.round(f.y)]),next:G.next,next2:G.next2,st,mons:[],boss:null};
      loadRun(snap);const G2=__G();for(let j=0;j<4;j++)spawnOne();await new Promise(r=>setTimeout(r,2200));for(let f=0;f<200;f++)update(1/30);
      return {k1,k2:G2.kills,again:G2.st.fin,rc:G2.st.finRc,coinsSame:Math.abs(G2.coins-c1)}}""")
    ok('재접속 후 같은 피날레 중복 처치·보상 없음(영수증)',rr['again']==1,rr)
    pg.wait_for_timeout(200)
    ok('오류 없음',not errs,errs[:3])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/finale_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
