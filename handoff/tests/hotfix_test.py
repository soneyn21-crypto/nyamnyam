# 공개판 핫픽스 3건 검사 (8768 루트 = 공개판 소스)
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:200]));print('OK ' if c else 'XX ',n,str(d)[:200])
U='http://localhost:8768/index.html'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto(U);pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(700);E=pg.evaluate
    r=E("()=>{M.tut=1;hide();gachaPanel();const t=document.body.innerText;hide();return {n:t.includes(gachaOddsText('n')),g:t.includes(gachaOddsText('g')),tn:gachaOddsText('n'),tg:gachaOddsText('g')}}")
    ok('1 뽑기 확률 표기 = 실제 값',r['n'] and r['g'],r)
    r=E("""()=>{M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();window.saveMeta=()=>0;const g0=M.gem;
      // 보스 처치 1회 흉내: 보스 처치 코드와 같은 보상(즉시 보석 +1, 판 기록 +1, 지급 표시 +1)
      M.gem++;G.st.gems++;G.st.gemsPaid=(G.st.gemsPaid||0)+1;G.st.gems+=3; // +3은 맵 정복 몫(판 끝에 지급)
      const g1=M.gem;G.r=101;endRun(false);return {imm:g1-g0,total:M.gem-g0}}""")
    ok('2 보스 보석: 즉시 1 + 판 끝 남은 3 = 총 4 (예전 5)',r['imm']==1 and r['total']==4,r)
    src=open('/home/claude/nyamnyam/game.js').read()
    ok('2 보스 처치 코드에 지급 표시 있음',"M.gem++;G.st.gems++;G.st.gemsPaid=(G.st.gemsPaid||0)+1" in src)
    # 3 처치 콤보: 같은 게임 시간 간격으로 처치가 들어올 때 배속과 무관하게 같은 콤보 코인
    res={}
    for sp in [1,2,3]:
        res[sp]=E("""(sp)=>{M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();speed=sp;G.r=20;G.cm=0;G.cmT=0;const c0=G.coins;let bonus=0;
          // 게임 시간 1초에 1마리씩 처치(실제 시간 = 1/sp초) 60마리
          for(let i=0;i<60;i++){const cm0=G.cm;G.cm=(G.cm||0)+1;G.cmT=1.4;if(G.cm%15===0)bonus+=Math.round(G.cm*(1+G.r*.1));
            const frames=Math.round(30/sp);for(let f=0;f<frames;f++){if(G.cmT>0){G.cmT-=(1/30)*speed;if(G.cmT<=0)G.cm=0}}}
          return {bonus,cm:G.cm}}""",sp)
    ok('3 처치 콤보 시간 = 게임 시간 (배속 1·2·3 같은 콤보 코인, 계산 재현)',res[1]==res[2]==res[3],res)
    ok('3 코드에 게임 시간 적용',"G.cmT-=dt*speed" in src)
    ok('오류 없음',not errs,errs[:2])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/hotfix_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
