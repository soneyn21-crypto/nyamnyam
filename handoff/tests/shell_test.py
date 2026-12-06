# 조개 → 진주 통합 전환 검사(v105e)
from playwright.sync_api import sync_playwright
import json
URL='http://localhost:8765/index.html';K='fd2_meta_주형';R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
def openp(ctx):
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None);pg.goto(URL);pg.wait_for_timeout(2200)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(700);pg.errs=errs;return pg
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context();pg=openp(c)
    # 옛 저장 만들기: 조개 123, 진주 1000, 꾸미기 2개
    E=pg.evaluate
    base=E("()=>{const m=JSON.parse(JSON.stringify(M));delete m.shellMig;m.shell=123;m.pearl=1000;m.deco=['d1','d5'];return m}")
    bon0=E("()=>[decoV('coin'),decoV('dmg')]") if False else None
    E("(m)=>{saveMeta();localStorage.setItem(KM(),JSON.stringify(m));}",base) if False else None
    E("(m)=>{M=Object.assign(M,m);delete M.shellMig;saveMeta()}",base);pg.close()
    pg=openp(c);E=pg.evaluate
    a=E("()=>({pearl:M.pearl,shell:M.shell,deco:M.deco,mig:M.shellMig,bon:[decoV('coin'),decoV('dmg')]})")
    ok('조개 123 → 진주 +615(비율 5), 조개 0',a['pearl']==1615 and a['shell']==0 and a['mig']['shell']==123,a)
    ok('산 꾸미기·보너스 그대로',a['deco']==['d1','d5'] and abs(a['bon'][0]-.03)<1e-9 and abs(a['bon'][1]-.03)<1e-9,a)
    E("()=>saveMeta()");pg.close();pg=openp(c);E=pg.evaluate
    a2=E("()=>({pearl:M.pearl,shell:M.shell})")
    ok('다시 열어도 두 번 전환 안 됨',a2=={'pearl':1615,'shell':0},a2)
    ok('저장 검증 통과(손상 처리 안 됨)',E("()=>{const s=localStorage.getItem(KM());return !validMeta(JSON.parse(s))}"),E("()=>validMeta(JSON.parse(localStorage.getItem(KM())))"))
    sh=E("()=>{M.tut=1;M.pearl=300;decoPanel?decoPanel():0;return document.body.innerText}") if E("()=>typeof decoPanel==='function'") else ''
    pr=E("()=>DECO.map(d=>decoCost(d))")
    ok('꾸미기 가격 진주(×5)',pr[0]==200 and pr[-1]==2000,pr)
    buy=E("()=>{M.pearl=250;M.deco=['d1','d5'];const d=DECO[1];const c=decoCost(d);if(M.pearl>=c){M.pearl-=c;M.deco.push(d.id)}return [M.pearl,M.deco.length]}")
    q=E("()=>{questPanel();return document.body.innerText}")
    ok('퀘스트 조개 보상 → 진주 150 표시',('진주 150' in q) and ('조개 30' not in q),'')
    ok('오류 없음',not pg.errs,pg.errs[:3])
    # 원래 상태 복구(시험 프로필)
    E("()=>{hide();M.shell=0;M.pearl=1000;M.deco=[];saveMeta()}")
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/shell_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
