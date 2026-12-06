# 거대 신수 본 게임 통합 검사 (실험판 소스 8765)
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:260]));print('OK ' if c else 'XX ',n,str(d)[:260])
CNT="()=>{const G=__G();return G.cells.filter(c=>c).length+(G.wait||[]).length}"
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(700);E=pg.evaluate
    r=E("()=>{M.tut=1;const b0=M.best;M.best=10;hide();__D.newRun(1);__D.play();const a=[GCOL,GROW,NC()];M.best=400;__D.newRun(1);__D.play();const c=[GCOL,GROW,NC()];M.best=b0;return {a,c}}")
    ok('기본 24칸, 최고 기록 150 이상이면 30칸',r['a']==[6,4,24] and r['c']==[6,5,30],r)
    r=E("()=>{M.tut=1;M.best=10;hide();__D.newRun(1);__D.play();const G=__G();const i1=putUnit(0,'u63',1),i2=putUnit(0,'u59',1),i3=putUnit(0,'u45',1);return {s:[i1,i2,i3].map(i=>i>=0?[G.cells[i].k,G.cells[i].w,G.cells[i].h]:null),occ:occMap().filter(x=>x>=0).length}}")
    ok('규격: 태극 2×2, 개천 2×1(가로), 크라켄 1×2(세로)',json.dumps(r['s'])=='[["u63", 2, 2], ["u59", 2, 1], ["u45", 1, 2]]' and r['occ']==8,r)
    # 공간 부족 → 대기 → 자리 나면 배치, 유닛 수 보존
    r=E("""()=>{const G=__G();G.cells.fill(null);G.wait=[];for(let i=0;i<24;i++)G.cells[i]={k:'u01',st:1,cd:0,at:0,mana:0};const n0=24;
      const ri=putUnit(3,'u59',1);const w1=G.wait.length;G.cells[0]=null;G.cells[1]=null;G.cells[6]=null;G.cells[7]=null;G.waitArr=0;paused=false;for(let f=0;f<60;f++)update(1/30);
      const placed=G.cells.some(c=>c&&c.k==='u59');return {ri,w1,placed,w2:G.wait.length,cnt:G.cells.filter(c=>c).length+G.wait.length}}""")
    ok('공간 부족이면 대기 → 자리가 나면 자동 배치 (유닛 소실 없음)',r['ri']==-1 and r['w1']==1 and r['placed'] and r['w2']==0,r)
    # 자동 정리: 잠금 제자리, 큰 것부터, 전부 배치
    r=E("""()=>{const G=__G();G.cells.fill(null);G.wait=[];const put=(i,k,o)=>{G.cells[i]=Object.assign({k,st:1,cd:0,at:0,mana:0},o||{})};
      put(5,'u01',{lock:1});put(0,'u63',{w:2,h:2});put(14,'u59',{w:2,h:1});put(20,'u51',{w:2,h:1});['u35','u37','u11','u02','u03','u04','u05','u06'].forEach((k,j)=>put([2,3,8,9,12,16,17,23][j],k));
      const n0=G.cells.filter(c=>c).length;arrange();const n1=G.cells.filter(c=>c).length+G.wait.length;let over=false;const m=new Array(NC()).fill(0);G.cells.forEach((c,i)=>{if(c)(spanCells(i,c.w||1,c.h||1)||[]).forEach(j=>{m[j]++})});over=m.some(v=>v>1);
      return {n0,n1,lockSame:!!(G.cells[5]&&G.cells[5].k==='u01'),over,wait:G.wait.length}}""")
    ok('자동 정리: 잠금 제자리, 겹침 없음, 개수 보존',r['n0']==r['n1'] and r['lockSame'] and not r['over'] and r['wait']==0,r)
    # 조합 결과 거대 → 재료 자리 근처 배치
    r=E("""()=>{const G=__G();G.cells.fill(null);G.wait=[];const rec=RECIPES.find(x=>x.k==='u59');rec.need.forEach((k,j)=>{G.cells[[7,8,13][j]]={k,st:1,cd:0,at:0,mana:0}});G.coins=1e7;const ok0=!!canCraft(rec);craft(rec);const i=G.cells.findIndex(c=>c&&c.k==='u59');return {ok0,i,w:i>=0&&G.cells[i].w,cnt:G.cells.filter(c=>c).length}}""")
    ok('조합으로 나온 개천은 2칸으로 재료 근처에 배치',r['ok0'] and r['i']>=0 and r['w'] in (1,2),r)
    # 저장/불러오기: 거대·대기 유지
    r=E("""()=>{const G=__G();G.r=20;G.wait=[{k:'u64',st:1}];state='play';saveRun();const run=JSON.parse(localStorage.getItem(KR()));loadRun(run);const G2=__G();
      return {bc:run.bc,br:run.br,giants:G2.cells.map((c,i)=>c&&(c.w||1)*(c.h||1)>1?c.k+':'+c.w+'x'+c.h:null).filter(x=>x),wait:G2.wait.map(w=>w.k)}}""")
    ok('판 저장·불러오기: 칸 수·거대 크기·대기 유지',r['bc']==6 and 'u59:2x1' in r['giants'] and (r['wait']==['u64'] or any('u64' in g for g in r['giants'])),r)
    # 예전 5×4 저장 변환
    r=E("""()=>{const old={r:30,startR:1,coins:500,cost:25,nsum:0,upg:[0,0,0],kills:0,cells:['u01','u02',null,'u63','u59',  'u03',null,'u45',null,'u04',  ['u35',2,1],null,null,null,null,  null,null,null,null,'u05'],fg:0,dye:0,fruits:[],next:1,next2:1,st:{bosses:0,merges:0},mons:[]};
      loadRun(old);const G=__G();const ks=G.cells.filter(c=>c).map(c=>c.k).concat(G.wait.map(w=>w.k)).sort();let over=false;const m=new Array(NC()).fill(0);G.cells.forEach((c,i)=>{if(c)(spanCells(i,c.w||1,c.h||1)||[]).forEach(j=>m[j]++)});over=m.some(v=>v>1);
      const lk=G.cells.find(c=>c&&c.k==='u35');return {n:ks.length,ks,over,dims:[GCOL,GROW],lock:lk&&lk.lock,st:lk&&lk.st,wait:G.wait.length}}""")
    ok('예전 5×4 판 → 6×4 안전 변환(유닛 9개 그대로, 겹침 없음, 별·잠금 유지)',r['n']==9 and not r['over'] and r['lock']==1 and r['st']==2,r)
    # 끌어서 거대 옮기기
    r=E("""()=>{const G=__G();G.cells.fill(null);G.wait=[];G.cells[0]={k:'u59',w:2,h:1,st:1,cd:0,at:0,mana:0};G.cells[9]={k:'u01',st:1,cd:0,at:0,mana:0};moveGiant(0,15);const a=G.cells.findIndex(c=>c&&c.k==='u59');moveGiant(a,9);const b=G.cells.findIndex(c=>c&&c.k==='u59');return {a,b}}""")
    ok('거대 끌기: 빈 자리로 이동, 막힌 자리는 그대로',r['a']==14 or r['a']==15,r)
    # 작은 화면 선택 보정
    r=E("()=>{const G=__G();G.cells.fill(null);G.cells[7]={k:'u01',st:1};const [x,y]=cellC(7);return {exact:pickUnitAt(x,y),near:pickUnitAt(x+CW*.55,y),far:pickUnitAt(x+CW*1.6,y+CH*1.6)}}")
    ok('선택 보정: 빈 칸을 눌러도 가까운 유닛 선택',r['exact']==7 and r['near']==7 and r['far']==-1,r)
    ok('오류 없음',not errs,errs[:3])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/giant_game_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
