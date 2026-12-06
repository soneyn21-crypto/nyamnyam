# 설정 정리 검사(v105d)
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':360,'height':780});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(500);E=pg.evaluate
    E("()=>{M.tut=1;M.vib=true;sndPanel(()=>hide())}");pg.wait_for_timeout(300)
    pg.click('#vib_');pg.wait_for_timeout(200);v1=E("()=>M.vib")
    E("()=>{const e=document.getElementById('vb');e.value=30;e.dispatchEvent(new Event('input'))}");v2=E("()=>[M.vib,M.vb]")
    ok('진동 버튼이 진동만 바꿈(음악 슬라이더와 분리)',v1 is False and v2==[False,0.3],(v1,v2))
    E("()=>{const e=document.getElementById('vc_big');e.value=20;e.dispatchEvent(new Event('input'))}")
    ok('효과음 종류별 음량',E("()=>[sndCat('jackpot'),sndCat('coin'),sndCat('sword_hit')]")==[0.2,1,1])
    pg.click('#ps_lite');pg.wait_for_timeout(300)
    pl=E("()=>({p:M.preset,gfx:M.gfx,sh:M.noShake,fl:M.noFlash,fin:M.finLen})")
    pg.click('#shk_');pg.wait_for_timeout(300)
    ok('프리셋 적용·하나 바꾸면 내 설정',pl['p']=='lite' and pl['gfx']=='lo' and pl['sh'] and E("()=>M.preset")=='custom',pl)
    pg.click('#fl_long');pg.click('#or_6');pg.click('#rdy_');pg.wait_for_timeout(200)
    ok('축하 길이·확인 등급·조합 알림 설정',E("()=>[M.finLen,M.ocRare,M.rdyOff]")==['long',6,True])
    ok('360px 가로 넘침 없음',E("()=>document.documentElement.scrollWidth")<=362)
    pg.screenshot(path='/home/claude/diag/shots/settings_360.png',full_page=True)
    E("()=>{M.rdyOff=false;M.finLen=null;M.ocRare=5;M.noShake=false;M.noFlash=false;M.vcat={};applyGfx('auto');M.preset=null;saveMeta()}")
    ok('오류 없음',not errs,errs[:3])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/set_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
