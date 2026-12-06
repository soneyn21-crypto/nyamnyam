# 영웅 7종 최적화 시트 검증(실험판): 로딩 · 프레임 순서 · 출력 크기 · 화면 차이 · 메모리
from playwright.sync_api import sync_playwright
import json,re
U='http://localhost:8768/beta/index.html'
OUT={}
JS_CMP=r"""async()=>{
 const ld=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
 const res=[];const sizes=[[70,79],[54,60],[150,169],[230,259],[40,45]];
 for(const p of Object.keys(AOVR)){const o=await ld('../'+p),n=await ld(AOVR[p]);if(!o||!n){res.push({p,err:'load'});continue}
  const fr=(im,f,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');const cw=im.width/4,ch=im.height/2;g.drawImage(im,(f%4)*cw,Math.floor(f/4)*ch,cw,ch,0,0,w,h);return g.getImageData(0,0,w,h).data};
  const mae=(a,b)=>{let r=0,al=0;for(let i=0;i<a.length;i+=4){r+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);al+=Math.abs(a[i+3]-b[i+3])}const n=a.length/4;return [r/n/3,al/n]};
  const order=[];for(let f=0;f<8;f++){let best=-1,bv=1e9;const nf=fr(n,f,70,79);for(let g=0;g<8;g++){const v=mae(nf,fr(o,g,70,79))[0];if(v<bv){bv=v;best=g}}order.push(best)}
  const per={};for(const [w,h] of sizes){let mr=0,ma=0;for(let f=0;f<8;f++){const [r,a]=mae(fr(n,f,w,h),fr(o,f,w,h));mr=Math.max(mr,r);ma=Math.max(ma,a)}per[w+'x'+h]={rgb:+mr.toFixed(2),alpha:+ma.toFixed(2)}}
  // 비율 그대로 그렸을 때(옛 코드 방식)의 높이 차이
  res.push({p,old:[o.width,o.height],nw:[n.width,n.height],order,per,oldAR:+((o.height/2)/(o.width/4)).toFixed(3),newAR:+((n.height/2)/(n.width/4)).toFixed(3),FAR:HERO_FAR})}
 return res}"""
def boot(pg):
    pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(800)
with sync_playwright() as p:
    b=p.chromium.launch()
    # 1) 비교
    pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    reqs=[];pg.on('response',lambda r:reqs.append((r.url,r.status)) if 'hero_' in r.url else None)
    pg.goto(U);boot(pg);OUT['cmp']=pg.evaluate(JS_CMP)
    # 2) 실제 게임 로딩: 직업·성별 바꿔가며 heroSheet 크기와 요청 경로
    load=[]
    for sex in ['m','f']:
        for job in ['pat','boba','cotton','jelly']:
            r=pg.evaluate("async([s,j])=>{M.tut=1;M.heroSex=s;M.heroJob=j;hide();__D.newRun(1);__D.play();await new Promise(r=>setTimeout(r,1200));const h=heroSheet();const k='hero_'+s+'_'+j;return {k,w:h&&h.width,h:h&&h.height,src:IMRAW[k]&&IMRAW[k].src.replace(location.origin,'')}}",[sex,job])
            load.append(r)
    OUT['load']=load;OUT['req']=[(u.replace('http://localhost:8768',''),s) for u,s in reqs];OUT['errs']=errs
    # 3) 메모리: 영웅 7장 모두 불러온 상태 imgMB (교체판 vs 원본)
    def mem(strip):
        pg2=b.new_page(viewport={'width':390,'height':844})
        if strip:pg2.route('**/beta/index.html',lambda rt:rt.fulfill(body=re.sub(r'<script>window.AOVR=.*?</script>','',rt.fetch().text()),content_type='text/html'))
        pg2.goto(U);boot(pg2)
        v=pg2.evaluate("async()=>{for(const s of ['m','f'])for(const j of ['pat','boba','cotton','jelly']){const k='hero_'+s+'_'+j;if(!IMRAW[k]||!IMRAW[k].naturalWidth){const i=new Image();i.src=av('a/'+k+'.webp');await i.decode().catch(()=>0);IMRAW[k]=i}}let s=0;for(const k in IMRAW)if(/^hero_[mf]_/.test(k)&&IMRAW[k].naturalWidth)s+=IMRAW[k].naturalWidth*IMRAW[k].naturalHeight*4;return {heroMB:+(s/1048576).toFixed(2),total:imgMB()}}")
        pg2.close();return v
    OUT['mem_new']=mem(False);OUT['mem_old']=mem(True)
    # 4) 전투 화면: 대기/공격/스킬/궁극기/승리 프레임 — 교체판과 원본
    def shots(strip,tag):
        pg3=b.new_page(viewport={'width':390,'height':844},device_scale_factor=3)
        if strip:pg3.route('**/beta/index.html',lambda rt:rt.fulfill(body=re.sub(r'<script>window.AOVR=.*?</script>','',rt.fetch().text()),content_type='text/html'))
        pg3.goto(U);boot(pg3)
        pg3.evaluate("async()=>{M.tut=1;M.heroSex='f';M.heroJob='boba';hide();__D.newRun(1);__D.play();await new Promise(r=>setTimeout(r,1500));paused=true}")
        names=[]
        for nm,st in [('대기',''),('공격','G.hat=.2'),('스킬','G.hskT=.5'),('궁극기','G.hult=.5'),('승리','G.hwin=.5')]:
            pg3.evaluate("(st)=>{const G=__G();G.hat=0;G.hskT=0;G.hult=0;G.hwin=0;"+st+";paused=false;__D.step(1,1/60);paused=true}",st) if st else pg3.evaluate("()=>{const G=__G();G.hat=0;G.hskT=0;G.hult=0;G.hwin=0;paused=false;__D.step(1,1/60);paused=true}")
            pg3.wait_for_timeout(150);fn=f'/tmp/hv_{tag}_{nm}.png';pg3.screenshot(path=fn,clip={'x':0,'y':330,'width':130,'height':130});names.append(fn)
        pg3.close();return names
    OUT['shots_new']=shots(False,'new');OUT['shots_old']=shots(True,'old')
    b.close()
json.dump(OUT,open('/home/claude/diag/hero_verify_result.json','w'),ensure_ascii=False,indent=1)
for x in OUT['cmp']:print(x['p'],x['old'],'->',x['nw'],'순서',x['order'],'비율',x['oldAR'],x['newAR'],x['per'])
print('load',OUT['load']);print('req',OUT['req'][:20]);print('errs',OUT['errs']);print('mem new',OUT['mem_new'],'old',OUT['mem_old'])
