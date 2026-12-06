from playwright.sync_api import sync_playwright
import json,sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/giant/index.html'
R=[]
def ok(n,c,d=''):R.append((n,bool(c),str(d)[:250]));print('OK ' if c else 'XX ',n,str(d)[:250])
with sync_playwright() as p:
    b=p.chromium.launch()
    for W,H in [(390,844),(360,640)]:
        pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]));fails=[]
        pg.on('response',lambda r:fails.append(r.url) if r.status>=400 else None)
        pg.goto(url);pg.wait_for_timeout(5000)
        r=pg.evaluate("()=>({n:GX_TEST.units.length,cells:GX_TEST.units.reduce((a,u)=>a+u.w*u.h,0),kills:GX_TEST.kills,big:GX_TEST.units.filter(u=>u.w*u.h>1).map(u=>u.g+':'+u.w+'x'+u.h),lock:GX_TEST.units.filter(u=>u.lock).length})")
        ok(f'{W} 예시 배치·전투 동작(5초 안 처치)',r['n']>=8 and r['kills']>0,r)
        pg.screenshot(path=f'/tmp/giant_{W}.png')
        r2=pg.evaluate("""()=>{const T=GX_TEST;const lk=T.units.find(u=>u.lock);const pos=[lk.x,lk.y];T.units.filter(u=>!u.lock).forEach(u=>{u.x=-9});
          // 뒤섞기: 잠금 외 유닛을 무작위로 지운 뒤 다시 정리
          T.autoArrange();const ok1=T.units.every(u=>u.x>=0);const lk2=T.units.find(u=>u.lock);return {ok1,lockSame:lk2.x===pos[0]&&lk2.y===pos[1],n:T.units.length}}""")
        ok(f'{W} 자동 정리: 잠금 유닛 자리 유지, 전부 배치',r2['ok1'] and r2['lockSame'],r2)
        r3=pg.evaluate("()=>{document.getElementById('b30').click();const T=GX_TEST;return {rows:T.ROWS,n:T.units.length,cw:T.cw(),ch:T.ch()}}")
        ok(f'{W} 30칸 전환(유닛 유지)',r3['rows']==5 and r3['n']>=8,r3)
        pg.wait_for_timeout(800);pg.screenshot(path=f'/tmp/giant30_{W}.png')
        r4=pg.evaluate("()=>{document.getElementById('bvis').click();return GX_TEST.units.every(u=>u.w*u.h===1)}")
        ok(f'{W} 점유/그림 크기 분리 모드',r4)
        r5=pg.evaluate("()=>{const c=document.getElementById('cv').getBoundingClientRect();return {w:c.width,h:c.height,vw:innerWidth,vh:innerHeight,doc:document.documentElement.scrollHeight}}")
        ok(f'{W} 화면 안에 들어감(잘림 없음)',r5['w']<=r5['vw'] and r5['doc']<=r5['vh']+2,r5)
        ok(f'{W} 오류·404 없음',not errs and not fails,(errs[:2],fails[:3]))
        pg.close()
    b.close()
json.dump([{'항목':n,'통과':c,'값':d} for n,c,d in R],open('/home/claude/diag/giant_page_result.json','w'),ensure_ascii=False,indent=1)
print(sum(c for _,c,_ in R),'/',len(R))
