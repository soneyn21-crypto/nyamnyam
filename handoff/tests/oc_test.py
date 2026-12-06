# 원클릭 공통 검증(조합) 검사(v105d)
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
BASE="""(o)=>{M.tut=1;hide();seedGR(3);__D.newRun(1);__D.play();const G=__G();G.r=30;G.cells.fill(null);G.coins=o.coins||5000;M.goal=o.goal||null;
 (o.units||[]).forEach(([k,i,lk])=>{G.cells[i]={k,st:1,lv:1,lock:lk?1:0,mana:0}});['u23','u32','u51','u55'].forEach(k=>{if(!M.found.includes(k))M.found.push(k)});return true}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':360,'height':780});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(500);E=pg.evaluate
    E(BASE,{'units':[['u35',0,1],['u37',1],['u11',2]]})
    a=E("()=>({plan:ocCraftPlan(),lock:craftLockUse(RECIPES.find(r=>r.k==='u23'))})")
    ok('잠긴 유닛은 모두 만들기 재료에서 제외',not any(s['k']=='u23' for s in a['plan']['steps']) and a['lock']==['u35'],a)
    E(BASE,{'units':[['u35',0],['u37',1],['u11',2],['u39',3],['u48',4],['u28',5],['u49',6]],'goal':'u51'})
    b2=E("()=>{const p=ocCraftPlan();return p}")
    ok('목표(u51) 계열 조합 먼저·마지막에 목표 완성',[s['k'] for s in b2['steps']][-1]=='u51' and all(s['goal'] for s in b2['steps']),b2)
    E(BASE,{'units':[['u32',0],['u23',1],['u49',2]],'coins':5000})
    c=E("()=>ocCraftPlan()")
    ok('신수 이상 재료를 쓰면 미리 보기 확인',c['confirm'] and len(c['rare'])>=1,c)
    E(BASE,{'units':[['u35',0],['u37',1],['u11',2]],'coins':100})
    ok('코인 부족이면 계획 없음',E("()=>ocCraftPlan().steps.length")==0)
    E(BASE,{'units':[['u35',0],['u37',1],['u11',2]],'coins':5000})
    d=E("()=>{const p=ocCraftPlan();const G=__G();G.cells[1]=null;const r=ocCraftRun(p);return {r,coins:G.coins,cells:G.cells.filter(c=>c).map(c=>c.k)}}")
    ok('실행 직전 판이 바뀌면 멈춤(재화·유닛 손실 없음)',d['r']['done']==0 and d['r']['stop'] and d['coins']==5000 and sorted(d['cells'])==['u11','u35'],d)
    E(BASE,{'units':[['u35',0],['u37',1],['u11',2]],'coins':5000})
    e=E("()=>{const p=ocCraftPlan();const G=__G();G.ocBusy=1;const r1=ocCraftRun(p);G.ocBusy=0;const r2=ocCraftRun(p);const r3=ocCraftRun(p);return {r1,r2,r3,coins:G.coins,un:G.cells.filter(c=>c).map(c=>c.k)}}")
    ok('중복 실행 방지·같은 계획 두 번 실행해도 한 번만',e['r1']['done']==0 and e['r2']['done']==1 and e['r3']['done']==0 and e['coins']==4700,e)
    E(BASE,{'units':[['u32',0],['u23',1],['u49',2]],'coins':5000})
    E("()=>{paused=true;ocCraftAll()}");pg.wait_for_timeout(500)
    t=E("()=>document.body.innerText.includes('미리 보기')");pg.screenshot(path='/home/claude/diag/shots/oc_confirm_360.png')
    ow=E("()=>{const e=document.querySelector('.panel')||document.querySelector('#ov')||document.body;return document.documentElement.scrollWidth<=362}")
    ok('360px 미리 보기 표시·가로 넘침 없음',t and ow)
    ok('오류 없음',not errs,errs[:3])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/oc_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
