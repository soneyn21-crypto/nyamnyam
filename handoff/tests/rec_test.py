# 간식 합성 기록·영구 성장 검사(v105d)
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
FIN="""(o)=>{const G=__G();for(let j=0;j<(o.n||5);j++)spawnOne();G.fruits=[{t:10,x:200,y:500,vx:0,vy:0,r:FD[10].r,age:1,ov:0,sq:0}];G.basketN=(G.basketN||0)+1;blender('시험',true);const b=G.blend;for(let q=0;q<400&&G.blend;q++)update(1/30);return b.id}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':360,'height':780});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(600);E=pg.evaluate
    E("()=>{M.tut=1;delete M.rec;delete M.wld;LIFE().finDone=3;hide();seedGR(2);__D.newRun(1);__D.play();__G().r=30}")
    d0=E("()=>{const G=__G();G.cells.fill(null);G.cells[0]={k:'u12',st:1,lv:1};return unitDmg(0)}")
    id1=E(FIN,{});id2=E(FIN,{})
    r=E("()=>({rec:M.rec,wld:M.wld,p:recPeriod()})")
    ok('완성 2회 기록(누적·오늘·주·월)',r['p']=={'today':2,'week':2,'month':2,'total':2},r['p'])
    E("(id)=>recFinal({id,kc:3})",id2)
    ok('같은 피날레 id 재기록 무시(중복 방지)',E("()=>M.rec.tot")==2)
    d1=E("()=>unitDmg(0)")
    ok('영구 성장: 2회 → 공격력 증가가 실제 피해에 반영',abs(d1/d0-(1+E("()=>growBonus('pve')")))<1e-6 and d1>d0,(d0,d1,E("()=>growBonus('pve')")))
    cur=E("()=>{const s=GROW_CFG.steps;const out=[];for(const n of [0,1,3,5,10,15,40,100,250,1000]){M.wld.pve.fin=n;out.push([n,+(growBonus('pve')*100).toFixed(2)])}M.wld.pve.fin=2;return out}")
    ok('성장 곡선: 초반 빠르고 후반 완만, 상한 5%',cur[-1][1]==5 and cur[-2][1]==5 and cur[2][1]<cur[3][1],cur)
    ok('일일 도전(평준화)에서는 성장 0',E("()=>{const G=__G(),m=G.mode;G.mode='daily';const v=growBonus();G.mode=m;return v}")==0)
    roll=E("""()=>{const r=M.rec,k=recKeys(Date.now());const o=Date.now;Date.now=()=>o()+864e5*40;const p=recPeriod();Date.now=o;return {p,tot:r.tot}}""")
    ok('기간 바뀌면 오늘·주·월 0부터(누적 유지)',roll['p']['today']==0 and roll['p']['month']==0 and roll['p']['total']==2,roll)
    th=E("()=>M.rec.th")
    ok('테마별 기록(횟수·최고)',list(th.values())[0]['n']==2,th)
    E("()=>{saveMeta()}");pg.reload();pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(500)
    ok('저장 후 새로고침해도 기록·성장 유지',E("()=>[M.rec&&M.rec.tot,M.wld&&M.wld.pve.fin]")==[2,2])
    E("()=>{M.tut=1;statsPanel()}");pg.wait_for_timeout(600)
    html=E("()=>document.querySelector('.rec')?document.querySelector('.rec').innerText:''")
    pg.screenshot(path='/home/claude/diag/shots/rec_panel_360.png',full_page=False)
    ow=E("()=>{const e=document.querySelector('.rec');return e?e.scrollWidth<=e.clientWidth+1:false}")
    ok('기록실 표시(360px, 가로 넘침 없음, 가상 순위 없음)','간식 기록실' in html and ow and '서버 준비 후' in html,html[:200])
    tt=E("()=>{const r=M.rec;const t0=r.tot;r.tot=249;M.wld.pve.fin=300;const b=growBonus('pve');const x=[recTitle(9),recTitle(10),recTitle(260)];r.tot=t0;M.wld.pve.fin=2;return {b,x}}")
    ok('상한(5%) 뒤에도 기록 계속·칭호(능력치 없음)',tt['b']==0.05 and tt['x'][0] is None and tt['x'][1][1]=='간식 견습생' and tt['x'][2][1]=='간식 명인',tt)
    ok('오류 없음',not errs,errs[:3])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/rec_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
