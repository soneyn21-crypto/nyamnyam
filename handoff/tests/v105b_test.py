from playwright.sync_api import sync_playwright
import json
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:250]));print('OK ' if c else 'XX ',n,str(d)[:250])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(700);E=pg.evaluate
    # P-5
    r=E("""async()=>{M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();['u63','u64','u65','u59','u41','u45'].forEach((k,i)=>{G.cells[i]={k,st:1,mana:0}});await new Promise(r=>setTimeout(r,2500));
      const n0=Object.keys(GLOW).length;let mb=0;for(const k in GLOW){const c=GLOW[k];if(c&&c.width)mb+=c.width*c.height*4}state='home';hide();home();await new Promise(r=>setTimeout(r,300));return {n0,mb0:+(mb/1048576).toFixed(2),n1:Object.keys(GLOW).length}}""")
    ok('P-5 홈으로 가면 광채 캐시 비움',r['n0']>0 and r['n1']==0,r)
    # P-4
    r=E("""()=>{UA_USE.clear();const fake=(w,h)=>({naturalWidth:w,naturalHeight:h,width:w,height:h});M.gfx='mid';M.lowfx=false;
      __D.newRun(1);const G=__G();G.cells.fill(null);G.cells[0]={k:'u23'};
      // 판 밖 유닛 3개를 이미 불러온 상태(각 2048x1280 = 10MB)
      ['u01','u02','u03'].forEach((k,i)=>{IMRAW['ua_'+k]=fake(2048,1280);UA_USE.set(k,i)});const before=+uaMB().toFixed(1);
      const notOn=uaAllow('u40');IMRAW['ua_u23']=fake(2048,1280);const on=uaAllow('u23');UA_USE.set('u23',99);const after=+uaMB().toFixed(1);
      // 예산 넘기기
      ['u05','u06','u07'].forEach((k,i)=>{G.cells[i+1]={k};IMRAW['ua_'+k]=fake(2048,1280);uaAllow(k);UA_USE.set(k,100+i)});const after2=+uaMB().toFixed(1);
      return {before,notOn,on,after,after2,cap:UA_BUDGET.mid,left:[...UA_USE.keys()]}}""")
    ok('P-4 판에 없는 유닛은 동작 그림 안 불러옴',r['notOn']==False,r)
    ok('P-4 예산 넘으면 판 밖·오래된 것부터 해제',r['after']<=r['before'] and r['after2']<=r['cap']+10.1 and not any(k in r['left'] for k in ['u01','u02','u03']),r)
    # U-3
    r=E("""()=>{M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();G.cells[5]={k:'u01',st:1,mana:0};const n0=G.fruits.length;const cvr=cv.getBoundingClientRect();
      const ev=(t,id,lx,ly)=>{const sx=cvr.width/400,sy=cvr.height/(cv.height/(cv.height/cvr.height*1))*1;const e=new PointerEvent(t,{pointerId:id,clientX:cvr.left+lx*cvr.width/W0(),clientY:cvr.top+ly*cvr.height/H0(),bubbles:true});cv.dispatchEvent(e)};
      return {n0}}""") if False else None
    r=E("""()=>{M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();G.dropCd=0;const n0=G.fruits.length+G.st.merges;
      // toL 우회: 좌표 변환 함수를 그대로 두고 화면 좌표를 역산
      const R=cv.getBoundingClientRect();const inv=(lx,ly)=>{for(let a=0;a<2;a++){}return [lx,ly]};
      const fire=(t,id,cx0,cy0)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:cx0,clientY:cy0,bubbles:true,isPrimary:id===1}));
      // 조준 영역(간식 통 위쪽) 화면 좌표 찾기
      let sx=null,sy=null;for(let yy=R.top;yy<R.bottom;yy+=4){const[lx,ly]=toL({clientX:R.left+R.width/2,clientY:yy});if(ly>PT+5&&ly<JB-5){sx=R.left+R.width/2;sy=yy;break}}
      fire('pointerdown',1,sx,sy);const a1=aiming;fire('pointerdown',2,sx+40,sy+10);fire('pointermove',2,sx+80,sy+10);const aimAfter2=G.aimX;fire('pointerup',2,sx+80,sy+10);const stillAim=aiming;
      fire('pointerup',1,sx,sy);return {a1,stillAim,aimed:aimAfter2,dropped:!aiming,pid:PID}}""")
    ok('U-3 두 번째 손가락이 조준을 가로채지 않음',r['a1'] and r['stillAim'] and r['dropped'] and r['pid'] is None,r)
    # SD-2
    r=E("""()=>{const log=[];navigator.vibrate=p=>{log.push(p);return true};M.vib=true;M.watch=false;vib(30);M.vib=false;vib(30);M.vib=true;M.watch=true;vib(30);vib([40,60]);M.watch=false;return log}""")
    ok('SD-2 진동: 켜짐만 울림, 감상 모드에서는 큰 것만',json.dumps(r)=='[30, [40, 60]]',r)
    r=E("()=>{hide();sndPanel&&sndPanel();const t=document.body.innerText.includes('진동');hide();return t}")
    ok('SD-2 설정 화면에 진동 항목',r)
    r=E("()=>({f:[0,2,9].map(fvis),th:M.theme||'fruit'})")
    ok('과일 그림 크기 보정표 적용',r['f'][1]!=1,r)
    ok('오류 없음',not errs,errs[:3])
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/v105b_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
