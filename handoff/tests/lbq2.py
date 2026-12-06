# 실제 label() 호출로 같은 위치에 그려 비교 (예전 방식 vs 새 방식)
from playwright.sync_api import sync_playwright
import json,base64,io
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':412,'height':892},device_scale_factor=3.5)
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(3500)
    r=pg.evaluate("""async()=>{await document.fonts.ready;const cases=[['12.3K',16,'#fff',undefined,'center'],['987',20,'#ffd23f',undefined,'center'],['+15',14,'#ffd23f',undefined,'left'],['1.25M',24,'#fff36b',undefined,'center'],['4,321',18,'#ff6b8a','#300','right'],['77',13,'#7a5aa0',0,'center'],['5.0B',22,'hsl(200,90%,60%)',undefined,'center'],['전투력',11,'#b66a4a',undefined,'center'],['뽑기 · 합성',17,'#fff',undefined,'center'],['라운드 12',16,'#ff7214','left',0]];
      const out=[];const m=cx.getTransform();
      for(const [s,sz,col,st,al] of cases){const shot=old=>{LB_OLD=old;_lbClear();cx.setTransform(m);cx.fillStyle='#6b8';cx.fillRect(0,0,200,60);label(s,100,30,sz,col,al,st);const sc=m.a;return cx.getImageData(0,0,Math.round(200*sc),Math.round(60*sc))};
        const A=shot(true),C=shot(false);LB_OLD=false;let diff=0,n=0,big=0;for(let i=0;i<A.data.length;i+=4){const d=(Math.abs(A.data[i]-C.data[i])+Math.abs(A.data[i+1]-C.data[i+1])+Math.abs(A.data[i+2]-C.data[i+2]))/3;if(d>2){n++;diff+=d;if(d>48)big++}}
        const tot=A.data.length/4;const c2=document.createElement('canvas');c2.width=A.width*2+20;c2.height=A.height;const q=c2.getContext('2d');q.putImageData(A,0,0);q.putImageData(C,A.width+20,0);
        out.push({s,sz,changedPx:+(n/tot*100).toFixed(2),bigChangePx:+(big/tot*100).toFixed(3),meanDiffChanged:n?+(diff/n).toFixed(1):0,img:c2.toDataURL()})}return out}""")
    ims=[Image.open(io.BytesIO(base64.b64decode(x['img'].split(',')[1]))) for x in r]
    W=max(i.width for i in ims);H=sum(i.height+4 for i in ims);S=Image.new('RGB',(W,H),'white');y=0
    for i in ims:S.paste(i,(0,y));y+=i.height+4
    S.save('/tmp/lbq_full.png');S.thumbnail((900,2000));S.save('/tmp/lbq.png')
    for x in r:x.pop('img');print(json.dumps(x,ensure_ascii=False))
    b.close()
