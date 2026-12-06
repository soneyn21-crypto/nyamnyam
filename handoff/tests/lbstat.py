# 글자 캐시 측정: 같은 조건(DPR 3.5, 412x892, 60R, 신수 16, 몬스터 40, 2초마다 궁극기 2회)으로 N초
from playwright.sync_api import sync_playwright
import json,sys
sec=int(sys.argv[1]) if len(sys.argv)>1 else 40
old=sys.argv[2]=='old' if len(sys.argv)>2 else False
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':412,'height':892},device_scale_factor=3.5);pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=3000)
    except:pass
    pg.wait_for_timeout(1500)
    pg.evaluate("(o)=>{__D.M().tut=1;applyGfx('hi');fit();LB_OLD=o;window.__cc=0;const oc=document.createElement.bind(document);document.createElement=function(t){if(t==='canvas')__cc++;return oc(t)};hide();home()}",old);pg.wait_for_timeout(500)
    pg.evaluate("()=>{window.__r=null;benchRun(r=>{window.__r=r},%d)}"%sec)
    mx=0;vals=[]
    for i in range(sec+3):
        pg.wait_for_timeout(1000);v=pg.evaluate("()=>{const m=imgMB();return m.label}");mx=max(mx,v);vals.append(v) if 2<=i<sec else None
    # bench restores state; measure label cache right after (bench end leaves _lb as is)
    st=pg.evaluate("""()=>{let tot=0,dig=0,nd=0,nn=0;const scs={};_lb.forEach((e,k)=>{const by=e.cv.width*e.cv.height*4;tot+=by;const s=k.split('|')[0];const sc=k.split('|').pop();scs[sc]=(scs[sc]||0)+1;if(/^[0-9.,+\\-KMBT%×x!a-d ]+$/.test(s)&&/[0-9]/.test(s)){dig+=by;nd++}else nn++});
      const extra=(typeof _lbStat==='function')?_lbStat():null;return {entries:_lb.size,MB:+(tot/1e6).toFixed(1),digitMB:+(dig/1e6).toFixed(1),digitN:nd,otherN:nn,scaleKinds:Object.keys(scs).length,topScales:Object.entries(scs).sort((a,b)=>b[1]-a[1]).slice(0,6),extra}}""")
    r=pg.evaluate("()=>window.__r");st['bench']=r and r['st'];st['img']=r and r['mb'];st['errs']=errs[:2];st['mode']='예전' if old else '아틀라스';st['canvasNewPerSec']=round(pg.evaluate('()=>__cc')/(sec+1.5),1);st['labelTotalMB']=r and r['mb']['label'];st['labelPeakMB']=mx;st['labelAvgMB']=round(sum(vals)/len(vals),1);st['labelMedMB']=sorted(vals)[len(vals)//2]
    print(json.dumps(st,ensure_ascii=False));b.close()
