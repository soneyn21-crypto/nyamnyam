# 크라켄 물속 강림 연출 적용 검사 (실험판 소스 8765)
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:250]));print('OK ' if c else 'XX ',n,str(d)[:250])
SETUP="""(o)=>{M.tut=1;M.lowfx=o.low;M.gfx=o.gfx||'hi';hide();seedGR(o.seed);__D.newRun(1);__D.play();const G=__G();G.r=40;G.cells.fill(null);
 for(let n=0;n<(o.n||1);n++)G.cells[n]={k:'u45',st:1,mana:0,lv:1};
 for(let j=0;j<14;j++)spawnOne&&spawnOne();G.mons.forEach((m,j)=>{m.p=40+j*25;m.hp=m.mh=1e6});
 if(o.noUfx){window.__UFX=window.UltimateFX;window.UltimateFX=null}else if(window.__UFX){window.UltimateFX=window.__UFX}
 let sum=0;const oh=window.hurt;window.hurt=function(m,d){sum+=Math.min(d,m.hp);return oh.apply(this,arguments)};for(let n=0;n<(o.n||1);n++)castSkill(n);const q=(G.uhq||[]).length;
 for(let f=0;f<30;f++)update(1/30);window.hurt=oh;return {dmg:Math.round(sum),killed:G.kills,q,stun:G.mons.filter(m=>m.stun>0).length,gs:_gs}}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(700)
    pg.evaluate("()=>{const i=IM['sk_kraken'];return !!i}");pg.wait_for_timeout(1500)
    a=pg.evaluate(SETUP,{'seed':5,'low':False})
    bb=pg.evaluate(SETUP,{'seed':5,'low':True})
    c=pg.evaluate(SETUP,{'seed':5,'low':False,'noUfx':True})
    ok('피해·처치·기절이 새 연출·저사양·기존 연출 모두 같음',a['dmg']==bb['dmg']==c['dmg'] and a['stun']==bb['stun']==c['stun'] and a['gs']==bb['gs']==c['gs'],(a,bb,c))
    ok('물속 강림 큐에 4타 등록',a['q']==4,a)
    ok('연출 모듈 없으면 기존 연출(큐 0)',c['q']==0,c)
    m=pg.evaluate(SETUP,{'seed':6,'low':False,'n':4})
    ok('연속 궁극기 4마리: 큐 상한 12, 넘친 타격은 기존 연출',m['q']==12,m)
    # 화면: 타격 직후 프레임들
    pg.evaluate(SETUP,{'seed':7,'low':False})
    shots=[]
    pg.evaluate("()=>{M.tut=1;hide();seedGR(9);__D.newRun(1);__D.play();const G=__G();G.r=40;G.cells.fill(null);G.cells[7]={k:'u45',st:1,mana:0,lv:1};for(let j=0;j<14;j++)spawnOne();for(let f=0;f<90;f++)update(1/30)}")
    pg.wait_for_timeout(300);pg.evaluate("()=>{castSkill(7)}")
    for k,ms in enumerate([60,180,330,520,760]):
        pg.wait_for_timeout(ms if k==0 else ms-[60,180,330,520,760][k-1]);fn=f'/tmp/kr_{k}.png';pg.screenshot(path=fn);shots.append(fn)
    # 저사양 같은 시점
    pg.evaluate("()=>{M.lowfx=true;castSkill(7)}");pg.wait_for_timeout(200);pg.screenshot(path='/tmp/kr_low.png')
    # 성능: 크라켄 4마리 연속 궁극기 중 프레임
    pf=pg.evaluate("""async()=>{M.lowfx=false;const G=__G();for(let n=0;n<4;n++)G.cells[n]={k:'u45',st:1,mana:0,lv:1};const ts=[];let last=performance.now();
      for(let r=0;r<3;r++){for(let n=0;n<4;n++)castSkill(n);for(let f=0;f<45;f++){await new Promise(r=>requestAnimationFrame(r));const t=performance.now();ts.push(t-last);last=t}}
      ts.sort((a,b)=>a-b);return {p50:+ts[Math.floor(ts.length/2)].toFixed(1),p95:+ts[Math.floor(ts.length*.95)].toFixed(1),n:ts.length}}""")
    ok('연속 궁극기 중 프레임(헤드리스 참고값)',True,pf)
    ok('오류 없음',not errs,errs[:2])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/kraken_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
