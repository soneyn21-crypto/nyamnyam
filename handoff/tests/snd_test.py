# 사운드 리마스터 연결 검사(v105e, 실험판 주소)
from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:300]));print('OK ' if c else 'XX ',n,str(d)[:300])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':360,'height':780});errs=[];bad=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None);pg.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
    pg.goto('http://localhost:8768/beta/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(800);E=pg.evaluate
    E("()=>{try{AC&&AC.resume()}catch(e){};loadSnd&&loadSnd()}");pg.wait_for_timeout(4000)
    n=E("()=>RM_IDS.filter(x=>SND['rm_'+x]).length")
    ok('새 효과음 30개 실험판 경로로 불러옴',n==30,n)
    ok('기본은 꺼짐(기존 소리)',E("()=>{M.sndNew=false;M.sndOk=['fruit_merge'];return rm('fruit_merge')}") is False)
    ok('켜고 고른 것만 새 소리',E("()=>{M.sndNew=true;M.sndOk=['fruit_merge'];return [rm('fruit_merge'),rm('summon')]}")==[True,False])
    ok('고르지 않은 소리는 기존 소리로(SFX.sum 정상)',E("()=>{const r=SFX.sum(5);return r!==undefined}"))
    E("()=>{M.tut=1;sndPanel(()=>hide());document.getElementById('rm_pick').click()}");pg.wait_for_timeout(400)
    t=E("()=>document.body.innerText");pg.screenshot(path='/home/claude/diag/shots/snd_pick_360.png',full_page=True)
    ok('듣고 고르기 화면(360px 넘침 없음)','새 효과음 고르기' in t and E("()=>document.documentElement.scrollWidth")<=362)
    E("()=>{M.sndNew=false;M.sndOk=[];saveMeta();hide()}")
    ok('404·오류 없음',not errs and not [u for u in bad if 'snd_rm' in u or '/s/' in u],(errs[:2],bad[:2]))
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/snd_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
