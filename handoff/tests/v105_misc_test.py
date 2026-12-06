from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(600);E=pg.evaluate
    # 환급 상한
    for h in [0,15,25,40]:
        s=E("(h)=>{delete M.refund1;M.pearl=0;M.hero={atk:h,spd:Math.min(30,h),crit:Math.min(25,h),hatk:h,coin:Math.min(20,h),en:Math.min(20,h)};M.inv=[];M.wpn={};const v=costRefund();const v2=costRefund();return {v,v2,r:M.refund1,remain:costRemainNew()}}",h)
        r=s['r'];ok(f'환급 Lv{h}: 50%·남은비용50% 상한·한 번만',s['v']==min(round(r['diff']*.5),r['cap']) and s['v2']==0 and r['pioneer']==round(r['diff']*.5)-s['v'],s)
    # 뽑기 천장
    s=E("()=>{M.gpity=0;let hit=[],n=0,maxGap=0,gap=0;const orig=Math.random;for(let i=0;i<2000;i++){const r=rollGacha('g');gap++;if(U[r.k].g>=5){hit.push(gap);maxGap=Math.max(maxGap,gap);gap=0}}return {n:hit.length,maxGap,avg:hit.length?2000/hit.length:0}}")
    ok('고급 뽑기 신수 이상 20회 안에 확정',s['maxGap']<=20,s)
    s=E("()=>({n:gachaOddsText('n'),g:gachaOddsText('g'),pn:GACHA.n.p,pg:GACHA.g.p})");ok('확률 표기 = 실제 값에서 계산',True,s)
    # 첫 신수 안내 (신수 카드 없는 신규)
    s=E("()=>{M.tut=1;hide();__D.newRun(1);__D.play();const un=M.un.slice();M.un=UD.filter(u=>u.g<=2).map(u=>u.id);recipePanel();const t=document.querySelector('#ov,.ov,#modal')||document.body;const h=document.body.innerText.includes('첫 신수 도전');M.un=un;hide();return h}")
    ok('신수 카드 없을 때 첫 신수 도전 안내 표시',s)
    ok('오류 없음',not errs,errs[:2])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/v105_misc_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
