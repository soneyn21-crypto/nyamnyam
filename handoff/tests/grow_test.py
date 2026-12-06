# 통합 성장 작업실 연결 검사(v105e): 목적별 추천·보호 정리·프리셋·안내 카드
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
SET="""()=>{M.tut=1;M.pearl=1000;M.eqPre=[];M.eq={};M.inv=[
 {u:'h1',s:'helm',g:2,lv:0,sub:'crit'},{u:'h2',s:'helm',g:2,lv:0,sub:'boss'},{u:'h3',s:'helm',g:1,lv:0},
 {u:'s1',s:'shield',g:3,lv:2},{u:'s2',s:'shield',g:5,lv:0},{u:'s3',s:'shield',g:1,lv:0},{u:'s4',s:'shield',g:0,lv:0,lock:true},{u:'s5',s:'shield',g:5,lv:1},{u:'s6',s:'shield',g:4,lv:0},
 {u:'r1',s:'ring',g:4,lv:0,sub:'en'},{u:'r2',s:'ring',g:4,lv:0,sub:'atk'},{u:'r3',s:'ring',g:0,lv:0}];M.eq={helm:'h3',shield:'s3',ring:'r3'};eqDirty();return true}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':360,'height':780});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(500);E=pg.evaluate
    E(SET)
    a=E("()=>({atk:eqRecPlan('atk').next,boss:eqRecPlan('boss').next,sup:eqRecPlan('sup').next})")
    ok('목적별 추천이 다름(공격→치명 투구, 보스→보스 투구, 지원→기력 반지)',a['atk']['helm']=='h1' and a['boss']['helm']=='h2' and a['sup']['ring']=='r1' and a['atk']['ring']=='r2',a)
    n0=E("()=>M.inv.length");E("()=>{eqRecPanel('boss');document.getElementById('gapply').click()}");pg.wait_for_timeout(300)
    ok('추천 장착은 장착만(분해 없음)',E("()=>M.inv.length")==n0 and E("()=>M.eq.helm")=='h2')
    c=E("()=>{const C=eqCleanPlan();return {safe:C.safe.map(i=>i.u).sort(),rare:C.rare.map(i=>i.u).sort(),kept:C.kept,locked:C.locked}}")
    ok('정리 후보: 잠금·장착·칸별 예비 제외, 전설 이상은 따로',('s4' not in c['safe']+c['rare']) and ('h2' not in c['safe']) and c['rare']==['s6'] and 's2' not in c['safe'],c)
    E("()=>{heroPanel('eq');document.getElementById('eclean').click()}");pg.wait_for_timeout(400)
    pv=E("()=>document.body.innerText.includes('미리 보기')");pg.screenshot(path='/home/claude/diag/shots/grow_clean_360.png')
    E("()=>document.getElementById('gcs').click()");pg.wait_for_timeout(400)
    after=E("()=>({inv:M.inv.map(i=>i.u).sort(),pearl:M.pearl})")
    ok('전설 이상 섞이면 미리 보기 → 낮은 등급만 정리, 잠금·희귀 남음',pv and 's4' in after['inv'] and 's6' in after['inv'] and after['pearl']>1000,after)
    d=E("()=>{const C=eqCleanPlan();const r1=eqCleanRun(C.safe),r2=eqCleanRun(C.safe);return [r1.n,r2.n]}")
    ok('같은 정리 두 번 실행해도 중복 지급 없음',d[1]==0,d)
    pr=E("()=>{eqPreSave(0);const s=M.eq.helm;M.eq.helm='h1';M.inv=M.inv.filter(i=>i.u!=='s1');const r=eqPreLoad(0);return {r,helm:M.eq.helm,s}}")
    ok('프리셋 저장·불러오기(없는 장비는 빼고)',pr['helm']==pr['s'],pr)
    E("()=>{heroPanel('eq')}");pg.wait_for_timeout(400);pg.screenshot(path='/home/claude/diag/shots/grow_eq_360.png')
    ok('360px 넘침 없음',E("()=>document.documentElement.scrollWidth")<=362)
    E("()=>{eqRecPanel('atk')}");pg.wait_for_timeout(300);pg.screenshot(path='/home/claude/diag/shots/grow_rec_360.png')
    ok('안내 카드(추천 이유·손해·비용·예상 결과)',E("()=>{const t=document.body.innerText;return t.includes('추천 이유')&&t.includes('비용')&&t.includes('예상 결과')}"))
    E("()=>{hide();M.inv=[];M.eq={};M.eqPre=[];eqDirty();saveMeta()}")
    ok('오류 없음',not errs,errs[:3])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/grow_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
