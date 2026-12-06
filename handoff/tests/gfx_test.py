# 그래픽 1차 적용 검사 (실험판 8768/beta)
from playwright.sync_api import sync_playwright
import json
R=[];O='/home/claude/diag/shots/'
import os;os.makedirs(O,exist_ok=True)
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    bad=[];pg.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    pg.goto('http://localhost:8768/beta/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(700);E=pg.evaluate
    ok('AOVR에 그래픽 33개 등록',E("()=>Object.keys(AOVR).filter(k=>/rank_badge|fx_circle|vfx_mon|ic_(currency|equip|status)/.test(k)).length")==33)
    E("""()=>{M.tut=1;M.lowfx=false;hide();seedGR(4);__D.newRun(1);__D.play();const G=__G();G.r=30;G.cells.fill(null);
      const put=(k,i)=>{const n=putUnit(i,k,1);return n};['u45','u63','u23','u59'].forEach((k,j)=>put(k,[0,2,12,14][j]));for(let j=0;j<12;j++)spawnOne();G.mons.forEach((m,j)=>{m.p=60+j*30});
      ['fx_circle_water','fx_circle_fire','fx_circle_holy','vfx_mon_hit','vfx_mon_defeat','vfx_mon_boss_gate','vfx_mon_shield_break'].forEach(n=>gxIm(n))}""")
    pg.wait_for_timeout(1200)
    st=E("""()=>{const G=__G();return G.cells.map((c,i)=>c?{k:c.k,w:c.w||1,h:c.h||1,el:uElem(c.k),img:!!(uElem(c.k)&&gxIm('fx_circle_'+uElem(c.k)))}:null).filter(x=>x)}""")
    ok('거대 신수 바닥에 속성 마법진 표시',all(s['img'] for s in st if s['w']*s['h']>=2) and any(s['w']*s['h']>=2 for s in st),st)
    pg.screenshot(path=O+'gfx_giant_floor.png')
    r=E("""async()=>{const G=__G();const m=G.mons.find(x=>!(MT[x.k]&&MT[x.k].shell))||G.mons[0];m.shield=50;m.shMax=50;hurt(m,80,null,null,true);G.mons.slice(1,6).forEach(m=>hurt(m,m.hp+1,null,null,true));
      for(let j=0;j<3;j++)spawnBossNow&&spawnBossNow();const types=new Set((G.mvfx||[]).map(e=>e.t));return {n:(G.mvfx||[]).length,types:[...types]}}""") if E("()=>typeof spawnBossNow!=='undefined'") else E("""()=>{const G=__G();const m=G.mons.find(x=>!(MT[x.k]&&MT[x.k].shell))||G.mons[0];m.shield=50;m.shMax=50;hurt(m,80,null,null,true);G.mons.slice(1,6).forEach(m=>hurt(m,m.hp+1,null,null,true));G.boss=G.mons.filter(m=>m.hp>0).pop();if(G.boss&&!G.boss.boss)G.boss.boss={n:'시험 보스'};const types=new Set((G.mvfx||[]).map(e=>e.t));return {n:(G.mvfx||[]).length,types:[...types]}}""")
    pg.wait_for_timeout(120);pg.screenshot(path=O+'gfx_mon_vfx.png')
    t2=E("()=>[...new Set((__G().mvfx||[]).map(e=>e.t))]")
    ok('몬스터 효과: 피격·보호막 파열·보스 등장 재생(처치 시트는 비교 후 보류)',{'hit','shield_break'}<=set(r['types']) and 'defeat' not in set(r['types']) and 'boss_gate' in t2,(r,t2))
    lim=E("""()=>{const G=__G();G.mvfx=[];for(let j=0;j<40;j++)monVfx('shield_break',100,100,40);const a=G.mvfx.length;M.lowfx=true;G.mvfx=[];for(let j=0;j<40;j++){monVfx('shield_break',100,100,40);monVfx('hit',100,100,40)}const b=G.mvfx.length,hb=G.mvfx.filter(e=>e.t==='hit').length;M.lowfx=false;return {normal:a,low:b,lowHit:hb}}""")
    ok('효과 상한: 보통 10 / 저사양 4, 저사양 피격 생략',lim=={'normal':10,'low':4,'lowHit':0},lim)
    same=E("""()=>{const run=on=>{MVFX_CFG.on=on;seedGR(9);__D.newRun(1);__D.play();const G=__G();G.r=25;G.cells.fill(null);putUnit(0,'u23',1);putUnit(2,'u12',1);for(let j=0;j<10;j++)spawnOne();for(let f=0;f<600;f++)update(1/30);return [G.kills,Math.round(G.coins),_gs]};const a=run(true),b=run(false);MVFX_CFG.on=true;return {a,b,same:JSON.stringify(a)===JSON.stringify(b)}}""")
    ok('몬스터 효과 켜고 꺼도 전투 결과·난수 동일',same['same'],same)
    E("()=>{__D.home&&__D.home()}");pg.wait_for_timeout(300)
    cb=E("""()=>{hide&&hide();const k='u63';try{showUnit?showUnit(k):openUnit(k)}catch(e){};const html=document.body.innerHTML;return {badge:html.includes('rank_badge_'),pearl:document.body.innerHTML.includes('ic_currency_pearl')}}""")
    pg.screenshot(path=O+'gfx_badge.png')
    ok('등급 문양(상세 칩) 또는 진주 아이콘 화면 반영',cb['badge'] or cb['pearl'],cb)
    fr=E("""async()=>{seedGR(2);__D.newRun(1);__D.play();const G=__G();G.r=40;G.cells.fill(null);['u45','u63','u23','u59','u12','u08'].forEach((k,j)=>putUnit([0,2,12,14,4,10][j],k,1));for(let j=0;j<20;j++)spawnOne();
      const ts=[];let last=performance.now();for(let f=0;f<120;f++){await new Promise(r=>requestAnimationFrame(r));const t=performance.now();ts.push(t-last);last=t}ts.sort((a,b)=>a-b);return {p50:+ts[60].toFixed(1),p95:+ts[114].toFixed(1)}}""")
    ok('전투 프레임(헤드리스 참고값)',True,fr)
    ok('404·오류 없음',not errs and not [u for u in bad if 'gfx' in u or 'a/' in u],(errs[:3],bad[:3]))
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/gfx_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
