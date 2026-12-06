# 공개판(v103) 저장 → 실험판(v105) 첫 실행 호환 검사: 원래 저장 불변, 실험판 복사본 정상, 새 기능 오류 없음
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:200]));print('OK ' if c else 'XX ',n,str(d)[:200])
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844});pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    pg.goto('http://localhost:8768/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(800)
    pg.evaluate("()=>{const M=__D.M();M.tut=1;M.pearl=123456;M.best=77;M.hero={atk:10,spd:5,crit:3,hatk:7,coin:2,en:1};M.wpn={pat:2};saveMeta()}")
    pg.wait_for_timeout(500)
    pg.close()
    nn=c.new_page();nn.goto('http://localhost:8768/av.js');orig=nn.evaluate("()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^fd2_/.test(k))o[k]=localStorage.getItem(k)}return o}");nn.close()
    q=c.new_page();q.on('pageerror',lambda e:errs.append(str(e)[:160]));q.goto('http://localhost:8768/beta/index.html');q.wait_for_timeout(2500)
    try:q.get_by_text('주형').last.click(timeout=2500)
    except:pass
    q.wait_for_timeout(6000)
    m=q.evaluate("()=>{const M=__D.M();return {pearl:M.pearl,best:M.best,hero:M.hero,wpn:M.wpn,refund:M.refund1||null}}")
    ok('실험판이 공개 저장을 복사해 시작(진주·최고·능력치 유지, 환급분 추가)',m['best']==77 and m['hero']['atk']==10 and m['pearl']>=123456,m)
    r=q.evaluate("()=>{const a=totalPower();const d=powDelta(()=>{M.hero.atk++});const b=totalPower();statsPanel();const s=profileStats();hide();heroPanel('st');const h=document.body.innerText.includes('전투력 +');hide();cardPanel('u23','codex');const cr=document.body.innerText.includes('얻는 길')||document.body.innerText.includes('얻는 방법');hide();return {a,b,d,schema:s.schema,uid:!!s.uid,h,cr,spd2:spdOK(2),spd3:spdOK(3)}}")
    ok('전투력 계산·되돌림(미리보기 뒤 값 그대로)',r['a']==r['b'] and r['d']['d']>0,r)
    ok('내 기록·온라인 준비 데이터',r['schema']==1 and r['uid'],r)
    ok('성장 화면 전투력 변화 표시',r['h'])
    ok('카드 상세 얻는 길',r['cr'])
    ok('주형 계정(전체 해금) 배속 2·3 허용',r['spd2'] and r['spd3'])
    t=q.evaluate("()=>{SPEED_CFG.masterAll=false;const o={b2:spdOK(2),b3:spdOK(3)};M.best=120;o.a2=spdOK(2);grantProduct('x3');o.a3=spdOK(3);SPEED_CFG.masterAll=true;delete M.ent;M.best=77;return o}")
    ok('일반 계정 배속 규칙(2배속=100R, 3배속=상품)',t=={'b2':False,'b3':False,'a2':True,'a3':True},t)
    q.wait_for_timeout(500)
    after=q.evaluate("()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^fd2_/.test(k))o[k]=localStorage.getItem(k)}return o}")
    diff=[k for k in set(orig)|set(after) if orig.get(k)!=after.get(k)];print('diff keys',diff,[ (orig.get(k) or '')[:80] for k in diff],[(after.get(k) or '')[:80] for k in diff]);ok('원래(공개) 저장 키 전부 그대로(잠금 표시 제외)',all('lock' in k for k in diff),diff)
    ok('페이지 오류 없음',not errs,errs[:2])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/compat_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
