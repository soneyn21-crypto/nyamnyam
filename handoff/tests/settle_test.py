# v105 중간 정산 검사: 중복 지급 방지 · 저장/불러오기 후 유지 · 판 끝 정산과 합계 일치 · 보석 이중 지급 없음
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),d));print('OK ' if c else 'XX ',n,d)
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844});pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(600)
    E=pg.evaluate
    E("()=>{M.tut=1;hide();__D.newRun(1);__D.play()}");pg.wait_for_timeout(300)
    s=E("()=>{const G=__G();G.r=20;G.startR=1;return {can:canSettle(),cl:settleCl()}}");ok('24라운드 이하에서는 정산 불가',not s['can'],str(s))
    s=E("()=>{const G=__G();G.r=31;G.st.gems=7;const p0=M.pearl,g0=M.gem;const a=settleNow();const p1=M.pearl,g1=M.gem;const b=settleNow();return {a,b,dp:p1-p0,dg:g1-g0,dp2:M.pearl-p1,exp:pearlFor(30),paid:G.paid,paidCl:G.paidCl}}")
    ok('30라운드 정산 = pearlFor(30)',s['dp']==s['exp']and s['a']['v']==s['exp'],str(s))
    ok('보석 7 지급',s['dg']==7,str(s['dg']))
    ok('바로 다시 정산 → 0, 진주 그대로',s['b']==0 and s['dp2']==0,str(s['b']))
    s=E("()=>{const G=__G();G.r=40;return {can:canSettle()}}");ok('다음 25라운드 전에는 정산 불가',not s['can'])
    # 저장 → 새로고침 → 이어하기
    E("()=>{state='play';saveRun()}")
    pearl0=E("()=>M.pearl");E("()=>saveMeta&&saveMeta()")
    pg.reload();pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(600)
    s=E("()=>{const r=JSON.parse(localStorage.getItem(KR()));return {paid:r&&r.paid,paidCl:r&&r.paidCl,gp:r&&r.st&&r.st.gemsPaid,pearl:M.pearl}}")
    ok('저장된 판에 paid/paidCl/gemsPaid 유지',s['paid']==E("()=>pearlFor(30)") and s['paidCl']==30 and s['gp']==7,str(s))
    ok('새로고침 뒤 진주 유지',s['pearl']==pearl0,f"{s['pearl']} vs {pearl0}")
    s=E("()=>{hide();loadRun(JSON.parse(localStorage.getItem(KR())));state='play';paused=false;const G=__G();return {paid:G.paid,paidCl:G.paidCl,r:G.r,can:canSettle()}}")
    ok('이어하기 뒤 정산 기록 유지 · 재정산 불가',s['paidCl']==30 and not s['can'],str(s))
    s=E("()=>{const G=__G();G.r=56;G.st.gems=10;const p0=M.pearl;const a=settleNow();return {v:a.v,gm:a.gm,exp:pearlFor(55)-pearlFor(30),dp:M.pearl-p0}}")
    ok('두 번째 정산 = 차액만',s['v']==s['exp']==s['dp'] if False else (s['v']==s['exp'] and s['dp']==s['exp'] and s['gm']==3),str(s))
    s=E("()=>{const G=__G();G.r=70;G.boss=null;G.st.gems=12;const p0=M.pearl,g0=M.gem;const cl=Math.max(0,G.r-G.startR+1);endRun(false);return {dp:M.pearl-p0,dg:M.gem-g0,exp:pearlFor(cl)-pearlFor(55),tot:pearlFor(cl)}}")
    ok('판 끝: 이미 받은 몫 빼고 지급',s['dp']==s['exp'],str(s))
    ok('판 끝 보석: 남은 2개만',s['dg']==2,str(s['dg']))
    s=E("()=>{const r=localStorage.getItem(KR());return r}");ok('판 끝난 뒤 이어하기 기록 삭제(재정산 경로 없음)',s is None)
    # 정산 안 한 판과 총액 비교
    s=E("()=>{M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();G.r=70;G.startR=1;G.boss=null;G.st.gems=12;const p0=M.pearl,g0=M.gem;endRun(false);return {dp:M.pearl-p0,dg:M.gem-g0}}")
    ok('정산 안 한 판과 총 진주·보석 같음',s['dp']==E("()=>pearlFor(70)") and s['dg']==12,str(s))
    s=E("()=>{M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();G.mode='tower';G.r=60;return canSettle()}");ok('보스 탑에서는 정산 불가',not s)
    ok('페이지 오류 없음',not errs,str(errs[:2]))
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/settle_test_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
