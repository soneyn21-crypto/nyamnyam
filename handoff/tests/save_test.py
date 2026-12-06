# 저장 안전망 자동 검증
from playwright.sync_api import sync_playwright
import json,time
URL='http://localhost:8765/index.html';K='fd2_meta_주형';R=[]
def ok(name,cond,info=''):R.append((name,bool(cond),info));print(('통과' if cond else '실패'),name,info)
def openp(ctx,click=True):
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None);pg.goto(URL);pg.wait_for_timeout(2200)
    if click:
        try:pg.get_by_text('주형').last.click(timeout=2500)
        except:pass
        pg.wait_for_timeout(700)
    pg.errs=errs;return pg
def neutral(ctx,js,arg=None):
    q=ctx.new_page();q.goto('http://localhost:8765/av.js');r=q.evaluate(js,arg);q.close();return r
def ls(pg,k):return pg.evaluate("k=>localStorage.getItem(k)",k)
def bar(pg):return pg.evaluate("()=>{const b=document.getElementById('savebar');return b?b.innerText:''}")
with sync_playwright() as p:
    b=p.chromium.launch()
    # 1 정상 저장
    c=b.new_context();pg=openp(c)
    pg.evaluate("()=>{const M=__D.M();M.tut=1;M.pearl=111111;M.best=222;saveMeta()}")
    h=json.loads(ls(pg,K+'__h') or 'null');bk=json.loads(ls(pg,K+'__bk1') or 'null')
    ok('1 정상 저장: 확인값·최근 백업 생성',h and bk,f"h={bool(h)} bk1={bool(bk)}")
    pg.close();pg=openp(c);ok('1 다시 켜면 시작 시점 백업 생성',ls(pg,K+'__boot') is not None)
    ok('1 최근 백업 = 마지막 저장 내용',pg.evaluate("k=>readBk(k+'__bk1').m.pearl",K)==111111)
    ok('1 정상 저장: 저장 버전 기록',json.loads(ls(pg,K)).get('sv')==1)
    # 2 저장 손상 → 백업 자동 복구
    pg.close();neutral(c,"k=>{const s=localStorage.getItem(k);localStorage.setItem(k,s.slice(0,Math.floor(s.length*.7)))}",K)
    pg2=openp(c)
    v=pg2.evaluate("()=>[__D.M().pearl,__D.M().best]")
    ok('2 손상 → 백업으로 자동 복구',v==[111111,222],str(v))
    ok('2 손상본 따로 보관',ls(pg2,K+'__broken') is not None)
    ok('2 복구 안내 표시','복구' in bar(pg2),bar(pg2)[:60])
    pg2.wait_for_timeout(1500);ok('2 복구 후 정상 저장 다시 기록',json.loads(ls(pg2,K)).get('pearl')==111111)
    ok('2 페이지 오류 없음',not pg2.errs,str(pg2.errs[:1]));pg2.close();c.close()
    # 3 손상 + 백업 없음 → 자동 저장 멈춤
    c=b.new_context();pg=openp(c);pg.evaluate("()=>{const M=__D.M();M.tut=1;M.pearl=55555;saveMeta()}")
    pg.close();neutral(c,"k=>{const s=localStorage.getItem(k);localStorage.setItem(k,s.slice(0,40));['__bk1','__bk2','__boot','__pre'].forEach(x=>localStorage.removeItem(k+x))}",K)
    broken=neutral(c,"k=>localStorage.getItem(k)",K);pg2=openp(c,click=False)
    ok('3 복구 실패 → 저장 잠금',pg2.evaluate("()=>SAVE.locked"))
    ok('3 잠금 안내와 버튼','멈췄' in bar(pg2) and '저장 코드로 복구' in bar(pg2),bar(pg2)[:50])
    try:pg2.get_by_text('주형').last.click(timeout=2000)
    except:pass
    pg2.evaluate("()=>{try{__D.M().pearl=1;saveMeta();saveRun&&saveRun()}catch(e){}}");pg2.wait_for_timeout(6500)
    ok('3 잠금 중 손상 원본을 덮어쓰지 않음',ls(pg2,K)==broken)
    # 3-1 잠금 상태에서 저장 코드로 복구
    code=pg2.evaluate("()=>makeCode('주형',Object.assign(defMeta(),{pearl:777,best:9}),null)")
    pg2.evaluate("()=>{savePanel(()=>0,'import')}");pg2.fill('#sv_ta',code);pg2.click('#sv_go');pg2.click('#sv_ok')
    pg2.wait_for_timeout(2500);pg2.close();pg3=openp(c);v=pg3.evaluate("()=>[__D.M().pearl,__D.M().best,SAVE.locked]")
    ok('3-1 잠금 상태에서 코드로 복구',v==[777,9,False],str(v));c.close()
    # 4 저장 공간 부족
    c=b.new_context();pg=openp(c);pg.evaluate("()=>{__D.M().tut=1;saveMeta()}")
    pg.evaluate("()=>{let i=0;const big='x'.repeat(500000);try{for(;i<40;i++)localStorage.setItem('zz_fill_'+i,big)}catch(e){}let s='x'.repeat(50000);try{for(let j=0;j<200;j++)localStorage.setItem('zz_f2_'+j,s)}catch(e){}let t='x'.repeat(2000);try{for(let j=0;j<5000;j++)localStorage.setItem('zz_f3_'+j,t)}catch(e){}}")
    r=pg.evaluate("()=>{const M=__D.M();M.pearl=999;M.inv=Array.from({length:60},(_,i)=>({u:'big'+i,s:'helm',g:3,lv:1,pad:'y'.repeat(300)}));return saveMeta()}")
    ok('4 공간 부족 시 저장 실패 감지',pg.evaluate("()=>SAVE.fails")>0)
    ok('4 공간 부족 안내','저장 공간' in bar(pg),bar(pg)[:50])
    ok('4 실패해도 기존 정상 저장 유지',json.loads(ls(pg,K)) is not None)
    pg.evaluate("()=>{Object.keys(localStorage).filter(k=>k.startsWith('zz_')).forEach(k=>localStorage.removeItem(k));delete __D.M().inv;saveMeta()}")
    ok('4 공간 확보 후 자동 회복',pg.evaluate("()=>SAVE.fails")==0 and '정상' in bar(pg),bar(pg)[:40]);c.close()
    # 5 이전 버전 저장(v101 형식) 호환
    c=b.new_context();pg=openp(c,click=False)
    old={"pearl":43210,"gem":77,"shell":3,"un":["u01","u02","u63"],"lv":{"u01":5},"deck":[["u01"],["u11"],["A39"],["u21"],["u32"]],"tk":{"n":3,"g":1},"sh":{},"best":150,"maps":1,"found":[],"deco":[],"q":"hi","ach":[],"mini":{"day":"","n":0},"runs":20,"seenMon":{},"mute":False,"bonus1":1,"themes":["fruit"]}
    pg.evaluate("([k,o])=>{localStorage.clear();localStorage.setItem('fd_prof',JSON.stringify('주형'));localStorage.setItem(k,JSON.stringify(o))}",[K,old])
    pg2=openp(c);pg.close();v=pg2.evaluate("()=>{const M=__D.M();return [M.pearl,M.gem,M.best,typeof M.q,M.gq,M.un.includes('u63')]}")
    ok('5 v101 저장 그대로 읽힘(재화·기록·카드, 조개 3 → 진주 +15 통합)',v[0]==43210+3*5 and v[1]==77 and v[2]==150 and v[5],str(v))
    ok('5 예전 화질값 → 퀘스트 칸 정리',v[3]=='object')
    pg2.wait_for_timeout(500);pg2.evaluate("()=>saveMeta()");ok('5 새 형식(버전·확인값)으로 올라감',json.loads(ls(pg2,K)).get('sv')==1 and ls(pg2,K+'__h') is not None)
    ok('5 되돌려도 읽히는 형식 유지(일반 JSON)',isinstance(json.loads(ls(pg2,K)),dict) and 'pearl' in json.loads(ls(pg2,K)));c.close()
    # 6 잘못된 가져오기
    c=b.new_context();pg=openp(c);pg.evaluate("()=>{const M=__D.M();M.tut=1;M.pearl=4242;saveMeta()}");before=ls(pg,K)
    good=pg.evaluate("()=>makeCode('주형',Object.assign(defMeta(),{pearl:1}),null)")
    bad={'아무 글자':'hello world','잘린 코드':good[:len(good)//2],'한 글자 바뀐 코드':good[:-5]+('A' if good[-5]!='A' else 'B')+good[-4:],
         '미래 버전':pg.evaluate("()=>{const b=JSON.stringify({sv:99,p:'주형',ts:1,m:defMeta()});return 'NYAM1.'+_fnv(b)+'.'+_b64e(b)}"),
         '이상한 값':pg.evaluate("()=>makeCode('주형',Object.assign(defMeta(),{pearl:-5}),null)"),
         '카드 목록 손상':pg.evaluate("()=>makeCode('주형',Object.assign(defMeta(),{un:'u01'}),null)")}
    for n,cd in bad.items():
        r=pg.evaluate("c=>readCode(c)",cd);ok('6 잘못된 가져오기 거부: '+n,r.get('err'),r.get('err',''))
    pg.evaluate("()=>{savePanel(()=>0,'import')}");pg.fill('#sv_ta',bad['한 글자 바뀐 코드']);pg.click('#sv_go');pg.wait_for_timeout(300)
    ok('6 화면에서도 오류 안내, 바꾸기 버튼 없음',pg.locator('#sv_ok').count()==0)
    ok('6 거부 후 기존 저장 그대로',ls(pg,K)==before)
    # 7 정상 가져오기 + 직전 저장 보관
    code=pg.evaluate("()=>makeCode('주형',Object.assign(defMeta(),{pearl:31337,best:77,tut:1}),{r:5,startR:1,coins:10,cost:30,nsum:1,upg:[0,0,0],kills:0,cells:Array(20).fill(null),fruits:[],next:0,next2:0,st:{}})")
    pg.evaluate("()=>{savePanel(()=>0,'import')}");pg.fill('#sv_ta',code);pg.click('#sv_go');pg.wait_for_timeout(200)
    ok('7 가져오기 전 비교 화면(지금 저장과 나란히)',pg.locator('#sv_ok').count()==1 and '지금 저장' in pg.inner_text('#sv_box'))
    pg.click('#sv_ok');pg.wait_for_timeout(2500);pg.close();pg2=openp(c)
    v=pg2.evaluate("()=>[__D.M().pearl,__D.M().best]");pre=pg2.evaluate("k=>{const b=readBk(k+'__pre');return b&&b.m.pearl}",K)
    ok('7 가져오기 적용',v==[31337,77],str(v));ok('7 직전 저장(4242) 별도 보관',pre==4242,str(pre))
    ok('7 하던 판도 함께 옮겨짐',json.loads(ls(pg2,'fd2_run_주형') or 'null') and json.loads(ls(pg2,'fd2_run_주형'))['r']==5)
    # 7-1 백업에서 되돌리기
    pg2.evaluate("()=>{savePanel(()=>0)}");pg2.click('#rb__pre');pg2.click('#sv_ok');pg2.wait_for_timeout(2500);pg2.close();pg3=openp(c)
    ok('7-1 백업에서 되돌리기',pg3.evaluate("()=>__D.M().pearl")==4242);c.close()
    # 8 파일 내보내기·가져오기
    c=b.new_context(accept_downloads=True);pg=openp(c);pg.evaluate("()=>{const M=__D.M();M.tut=1;M.pearl=8888;saveMeta()}")
    pg.evaluate("()=>savePanel(()=>0)")
    with pg.expect_download() as dl:pg.click('#sv_ex')
    path=dl.value.path();name=dl.value.suggested_filename;txt=open(path,encoding='utf-8').read()
    ok('8 파일 내보내기',name.endswith('.json') and 'NYAM1.' in txt,name)
    pg.evaluate("()=>{const M=__D.M();M.pearl=1;saveMeta()}")
    pg.evaluate("()=>savePanel(()=>0)");pg.set_input_files('#sv_file',path);pg.wait_for_timeout(500);pg.click('#sv_ok');pg.wait_for_timeout(2500);pg.close()
    pg2=openp(c);ok('8 파일에서 가져오기',pg2.evaluate("()=>__D.M().pearl")==8888);c.close()
    # 9 두 탭
    c=b.new_context();t1=openp(c);t1.evaluate("()=>{const M=__D.M();M.tut=1;M.pearl=100;saveMeta()}")
    t2=openp(c);t2.wait_for_timeout(8500)
    ok('9 두 번째 창은 저장 안 함 상태',t2.evaluate("()=>SAVE.ro") and not t1.evaluate("()=>SAVE.ro"))
    ok('9 두 번째 창 안내','다른 창' in bar(t2),bar(t2)[:40])
    t2.evaluate("()=>{__D.M().pearl=999999;saveMeta()}");ok('9 두 번째 창 저장이 첫 창 저장을 덮지 않음',json.loads(ls(t1,K))['pearl']==100)
    t2.get_by_text('여기서 하기').click();t2.wait_for_timeout(2500)
    t2b=c.pages[-1];t1.wait_for_timeout(2500)
    ok('9 "여기서 하기" → 첫 창은 저장 중지',t1.evaluate("()=>SAVE.ro"))
    t1.evaluate("()=>{__D.M().pearl=5;saveMeta()}");ok('9 넘겨준 뒤 첫 창 저장 무시',json.loads(ls(t1,K))['pearl']!=5);c.close()
    # 9-1 강제 종료된 창의 잠금(소식 끊김) → 새 창이 조용히 넘겨받음
    c=b.new_context();neutral(c,"()=>localStorage.setItem('fd2_lock_주형',JSON.stringify({id:'dead',t:Date.now()}))")
    t=openp(c);t.wait_for_timeout(8000);ok('9-1 끊긴 잠금은 안내 없이 넘겨받음',not t.evaluate("()=>SAVE.ro") and '다른 창' not in bar(t))
    t.evaluate("()=>{const M=__D.M();M.tut=1;M.pearl=4321;saveMeta()}");ok('9-1 넘겨받은 뒤 정상 저장',json.loads(ls(t,K))['pearl']==4321);c.close()
    # 10 강제 종료 · 기록 도중 종료
    c=b.new_context();pg=openp(c);pg.evaluate("()=>{const M=__D.M();M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();G.r=7;G.coins=4321;saveRun();M.pearl=6060;saveMeta()}")
    pg.close(run_before_unload=False);pg=openp(c,click=False)  # 다시 켜기
    run=json.loads(ls(pg,'fd2_run_주형') or 'null');ok('10 강제 종료 후 하던 판 보존',run and run['r']==7 and run['coins']==4321)
    ok('10 강제 종료 후 메타 보존',json.loads(ls(pg,K))['pearl']==6060)
    pg.close();neutral(c,"k=>{const m=JSON.parse(localStorage.getItem(k));m.pearl=7070;m.sts=Date.now()+5000;localStorage.setItem(k,JSON.stringify(m))}",K)  # 본문만 쓰고 확인값 못 쓴 채 종료
    pg2=openp(c,click=False);ok('10 기록 도중 종료(확인값 미기록)는 손상으로 오판하지 않음',pg2.evaluate("()=>[__D.M().pearl,!!SAVE.recovered]")==[7070,False])
    pg2.evaluate("()=>saveMeta()");pg2.close();neutral(c,"k=>{const s=localStorage.getItem(k);localStorage.setItem(k,s.replace('\"pearl\":7070','\"pearl\":123'))}",K) # 같은 기록인데 내용만 바뀜(비트 손상)
    pg3=openp(c,click=False);ok('10 내용만 바뀐 저장은 손상으로 감지·복구',pg3.evaluate("()=>[__D.M().pearl!==123,!!SAVE.recovered]")==[True,True],str(pg3.evaluate("()=>[__D.M().pearl,SAVE.recovered]")));c.close()
    # 11 성능 측정이 저장·진행에 영향 없음
    c=b.new_context();pg=openp(c);pg.evaluate("()=>{const M=__D.M();M.tut=1;M.pearl=2468;hide();home();saveMeta()}");before=ls(pg,K)
    pg.evaluate("()=>{window.__br=null;benchRun(r=>{window.__br=r;home()},4)}");pg.wait_for_timeout(8000)
    br=pg.evaluate("()=>window.__br");ok('11 표준 측정 완료',br and not br['cancel'] and br['st']['fps']>0,json.dumps(br['st'] if br else None))
    A=json.loads(before);B=json.loads(ls(pg,K));ok('11 측정 후 메타 그대로(사냥터 시각·저장시각 제외)',pg.evaluate("()=>__D.M().pearl")==2468 and all(A.get(k)==B.get(k) for k in set(A)|set(B) if k not in('idle','sts')))
    ok('11 측정 중 오류 없음',not pg.errs,str(pg.errs[:1]))
    pg.evaluate("()=>perfPanel(()=>0,window.__br)");pg.wait_for_timeout(300);ok('11 결과 화면·복사 버튼',pg.locator('#pf_cp').count()==1)
    pg.screenshot(path='/tmp/perfpanel.png');pg.evaluate("()=>savePanel(()=>0)");pg.wait_for_timeout(300);pg.screenshot(path='/tmp/savepanel.png');c.close()
    b.close()
print('\n합계',sum(1 for r in R if r[1]),'/',len(R))
json.dump(R,open('/home/claude/diag/save_test_result.json','w'),ensure_ascii=False)
