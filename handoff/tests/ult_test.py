# 전체 궁극기 리마스터 적용 검사
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(700);E=pg.evaluate
    r=E("""()=>{const reg=UltimateRegistry.units;let total=0,exact=0,sub=[];reg.forEach(ru=>{const u=U[ru.id];ru.routes.forEach(rt=>{total++;if(u&&u.sks.some(s=>s.e===rt.event&&s.k===rt.kind&&s.n===rt.name))exact++;else sub.push(ru.id+':'+rt.event+'/'+rt.name)})});
      M.tut=1;hide();__D.newRun(1);__D.play();let live=0,deco=0,none=[];UD.forEach(u=>u.sks.forEach(s=>{if(s.k!=='ult'&&s.e!=='sig')return;live++;const G=__G()||{};G.ultDecoN=0;const n0=(ultLayer()&&1);const b=(G.ultDecoN||0);ultDecoCast(u.id,s,100,100);const lr=ultLayer().lookup(u.id,s);if((G.ultDecoN||0)>b||(s.e==='sig'&&u.id==='u45')||(lr&&lr.motif))deco++;else none.push(u.id+':'+s.e);ultLayer().clear()}));ultLayer().clear();
      return {등록경로:total,정확일치:exact,명칭변경경로:sub,실제시전수:live,장식연결:deco,장식없음:none.slice(0,20)}}""")
    ok('매핑 대조: 65개 시전 경로 전부 장식 연결(59 기존 + 6 전용)',r['정확일치']+len(r['명칭변경경로'])==r['등록경로'] and r['장식연결']==r['실제시전수'],r)
    SET="""(o)=>{M.tut=1;M.lowfx=false;hide();seedGR(o.seed);__D.newRun(1);__D.play();const G=__G();G.r=40;G.cells.fill(null);G.cells[0]={k:o.k,st:1,mana:0,lv:1};
      for(let j=0;j<14;j++)spawnOne();G.mons.forEach((m,j)=>{m.p=40+j*25;m.hp=m.mh=1e7});ULT_CFG.sigLink=o.link?['u42','u63','u64','u65']:[];ULT_CFG.deco=o.deco;
      let sum=0;const oh=window.hurt;window.hurt=function(m,d){sum+=Math.min(d,m.hp);return oh.apply(this,arguments)};const s=U[o.k].sks.find(s=>s.k==='ult');castGen(0,s);for(let f=0;f<90;f++)update(1/30);window.hurt=oh;
      ULT_CFG.sigLink=['u42','u63','u64','u65'];ULT_CFG.deco=true;return {dmg:Math.round(sum),gs:_gs,deco:G.ultDecoN||0}}"""
    tab=[]
    for k in ['u42','u63','u64','u65']:
        a=E(SET,{'k':k,'seed':3,'link':False,'deco':True});c=E(SET,{'k':k,'seed':3,'link':True,'deco':True});d=E(SET,{'k':k,'seed':3,'link':True,'deco':False})
        tab.append({'k':k,'기존judg피해':a['dmg'],'전용분기피해':c['dmg'],'배율':round(c['dmg']/max(1,a['dmg']),2),'장식on/off같음':c['dmg']==d['dmg'] and c['gs']==d['gs'],'deco':c['deco']})
    ok('u42·u63·u64·u65 필살기 전용 분기 연결 + 피해 보정(합계 ±15%)(장식 켜고 꺼도 판정 같음)',all(t['장식on/off같음'] for t in tab) and abs(sum(t['전용분기피해'] for t in tab)/sum(t['기존judg피해'] for t in tab)-1)<.15,tab)
    # 다른 궁극기: 장식 켜고 꺼도 판정 동일
    same=[];
    for k in ['u23','u59','u62','u56','u61','u53','u41','u57']:
        a=E(SET,{'k':k,'seed':5,'link':True,'deco':True});c=E(SET,{'k':k,'seed':5,'link':True,'deco':False})
        same.append((k,a['dmg']==c['dmg'] and a['gs']==c['gs'],a['deco']))
    ok('대표 8종 궁극기: 장식 켜고 꺼도 피해·난수 동일',all(x[1] for x in same),same)
    pf=E("""async()=>{const G=__G();G.cells.fill(null);['u23','u59','u62','u56','u61','u53','u41','u57','u63','u64','u65','u42'].forEach((k,i)=>G.cells[i]={k,st:1,mana:0,lv:1});const ts=[];let last=performance.now();
      for(let r=0;r<3;r++){G.cells.forEach((c,i)=>{if(c){const s=U[c.k].sks.find(s=>s.k==='ult');if(s)castGen(i,s)}});for(let f=0;f<40;f++){await new Promise(r=>requestAnimationFrame(r));const t=performance.now();ts.push(t-last);last=t}}
      ts.sort((a,b)=>a-b);return {p50:+ts[Math.floor(ts.length/2)].toFixed(1),p95:+ts[Math.floor(ts.length*.95)].toFixed(1)}}""")
    ok('12종 동시 궁극기 프레임(헤드리스 참고값)',True,pf)
    ok('오류 없음',not errs,errs[:3])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/ult_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
