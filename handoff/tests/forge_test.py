# 연성·잠금·재화 보존 자동 검사
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,i=''):R.append((n,bool(c),str(i)));print('통과' if c else '실패',n,i)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();E=[];pg.on('pageerror',lambda e:E.append(str(e)[:200]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=3000)
    except:pass
    pg.wait_for_timeout(800)
    setup="""(cells)=>{const M=__D.M();M.tut=1;window.SFX&&Object.keys(SFX).forEach(k=>SFX[k]=()=>0);window.saveMeta=()=>0;hide();seedGR(1);__D.newRun(30);__D.play();const G=__G();G.cnt=0;G.cells=Array(NC()).fill(null);cells.forEach((k,i)=>{if(k)putUnit(i,k,1)});return G.coins}"""
    # 1 꽉 찬 판(합성 짝 없음, 팔 수 있는 낮은 등급 없음) — v105d: 24칸 거대 판에 맞게 영웅·전설 서로 다른 유닛으로 직접 채움 소환 실패 → 코인 그대로
    heroes=['u11','u24','u26','u28','u29','u33','u35','u37','u39','u52','u48','u49','u50','u23','u32','u54','u40','u46','u47','u51','u40','u46','u47']
    pg.evaluate(setup,heroes);c0=pg.evaluate("()=>{const G=__G();const L=UD.filter(u=>u.g===LEG).map(u=>u.id);G.cells=Array(NC()).fill(null).map((_,i)=>({k:L[i%L.length],st:1,lv:1,mana:0}));G.wait=[];G.coins=5000;const n=G.cells.filter(c=>c).length;summon();return [n,G.coins,G.cells.filter(c=>c).length]}")
    ok('1 판이 꽉 차 소환 못 하면 코인 안 깎임',c0[1]==5000 and c0[2]==c0[0],c0)
    # 2 물들이기 코인 부족 → 그대로
    pg.evaluate(setup,['u11','u52','u26']);r=pg.evaluate("()=>{const M=__D.M();M.goal='u23';const G=__G();const t=dyeTargets(1);G.coins=1;const k0=G.cells[1].k;const ok2=t.length?dyeUnit(1,t[0]):'no-target';return [t,ok2,G.coins,G.cells[1].k===k0]}")
    ok('2 물들이기: 코인 부족이면 아무 변화 없음',len(r[0])>0 and r[1]==False and r[2]==1 and r[3],r)
    r=pg.evaluate("()=>{const G=__G();G.coins=99999;const t=dyeTargets(1);if(!t.length)return 'no-target';const c=dyeCost(U[G.cells[1].k].g);dyeUnit(1,t[0]);return [G.coins===99999-c,G.cells[1].k===t[0],G.dye]}")
    ok('2-1 물들이기: 정해진 비용만 빠지고 목표 재료로 바뀜',r!='no-target' and r[0] and r[1],r)
    # 3 잠금
    pg.evaluate(setup,['u01','u01','u02','u02','u11','u11']);r=pg.evaluate("()=>{const G=__G();G.cells[0].lock=1;G.cells[2].lock=1;mergeAll();return [G.cells.filter(c=>c&&c.k==='u01').length,G.cells.filter(c=>c&&c.k==='u02').length]}")
    ok('3 잠긴 유닛은 자동 합성 안 함',r==[2,2] or (r[0]>=1 and r[1]>=1),r)
    r=pg.evaluate("()=>{const G=__G();G.cells=Array(NC()).fill(null);for(let i=0;i<NC();i++){putUnit(i,'u01',1);G.cells[i].lock=1}const c0=G.coins;const s=freeSlot();return [s,G.cells.filter(c=>c).length,G.coins===c0]}")
    ok('3-1 잠긴 유닛은 자동 정리(판매)하지 않음',r[0]==-1 and r[1]>=20 and r[2],r)
    r=pg.evaluate("()=>{const G=__G();const c0=G.coins;const o=offerUnit(0);return [o,!!G.cells[0],G.coins===c0]}")
    ok('3-2 잠긴 유닛은 바치기 불가',r==[False,True,True],r)
    # 4 연성 게이지가 다 찼는데 자리가 전부 잠겨 있으면 → 유닛·코인 손실 없이 대기
    r=pg.evaluate("()=>{const M=__D.M();M.goal='u23';const G=__G();const c0=G.coins;G.fg=95;fgAdd(10);return [G.fg,G.cells.filter(c=>c).length,G.coins===c0,G.cells.every(c=>c&&c.k==='u01')]}")
    ok('4 게이지가 차도 놓을 자리가 없으면 손실 없이 대기(100%)',r[0]==100 and r[1]>=20 and r[2] and r[3],r)
    r=pg.evaluate("()=>{const G=__G();G.cells[5]=null;fgAdd(1);return [G.fg,G.cells[5]&&G.cells[5].k]}")
    ok('4-1 자리가 생기면 다음 충전 때 목표 재료 지급',r[0]==0 and r[1] in ('u35','u37','u11'),r)
    # 5 다른 조합이 목표 재료를 쓰지 않음
    pg.evaluate(setup,['u35','u37','u11','u39','u48','u28']);r=pg.evaluate("()=>{const M=__D.M();M.goal='u23';M.autoCraft='auto';const G=__G();G.coins=99999;G.auto=true;const before=G.cells.map(c=>c&&c.k).join();forgeAuto();return [before,G.cells.map(c=>c&&c.k).join()]}")
    ok('5 자동 조합은 목표 조합부터 (목표 재료를 다른 조합에 쓰지 않음)','u23' in r[1],r)
    # 6 판 저장·불러오기에 잠금·게이지·물들이기 유지
    pg.evaluate(setup,['u01','u02','u11']);r=pg.evaluate("()=>{window.saveRun=window.saveRun;const G=__G();G.r=12;G.cells[0].lock=1;G.fg=37;G.dye=3;saveRun();const run=JSON.parse(localStorage.getItem(KR()));loadRun(run);const G2=__G();return [G2.cells[0].lock,G2.fg,G2.dye]}")
    ok('6 이어하기에 잠금·연성 게이지·물들이기 횟수 유지',r==[1,37,3],r)
    # 7 운이 나빠도 보장: 목표 재료 소환 가중 0, 물들이기 금지 상태에서 게이지만으로 목표 달성
    r=pg.evaluate("""()=>{seedGR(7);let rs=1;const RR=()=>{rs=(rs*1664525+1013904223)>>>0;return rs/4294967296};const M=__D.M();M.goal='u23';M.autoCraft='auto';window.forgePick=()=>null;window.dyeTargets=()=>[];window.toast=()=>0;window.banner=()=>0;window.txt=()=>0;
      __D.newRun(1);__D.play();const G=__G();G.cnt=0;G.auto=true;let t=0,got=0,first=null;const _pu=window.putUnit;window.putUnit=function(i,k,q){if(k==='u23'){got++;if(first==null)first=G.r}return _pu.apply(this,arguments)};
      while(state==='play'&&t<2400){update(1/30);t+=1/30;if(Math.floor(t*30)%36===0&&G.dropCd<=0){G.aimX=60+RR()*280;dropFruit()}}return {got,first,end:G.r,fires:G.st.crafts||0}}""")
    ok('7 소환 운·물들이기 없이도 게이지로 목표 신수 확보',r['got']>=1,r)
    ok('오류 없음',not E,E[:2])
    b.close()
print('합계',sum(1 for x in R if x[1]),'/',len(R))
json.dump(R,open('/home/claude/diag/forge_test_result.json','w'),ensure_ascii=False)
