# 숫자 글자 품질 비교: 예전 방식(글자 직접 그리기) vs 아틀라스 조립
from playwright.sync_api import sync_playwright
import json,base64
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':412,'height':892},device_scale_factor=3.5)
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(3500)
    r=pg.evaluate("""async()=>{await document.fonts.ready;const cases=[['12.3K',16,'#fff',undefined],['987',20,'#ffd23f',undefined],['+15',14,'#ffd23f',undefined],['1.25M',24,'#fff36b',undefined],['4,321',18,'#ff6b8a','#300'],['77',13,'#7a5aa0',0],['5.0B',22,'hsl(200,90%,60%)',undefined]];
      const out=[];for(const [s,sz,col,st] of cases){const sc=3.5;LB_OLD=true;const a=_lbText(s,sz,col,st,sc);LB_OLD=false;const c=_daCompose(s,sz,col,st,sc);
        const w=Math.max(a.cv.width,c.cv.width),h=Math.max(a.cv.height,c.cv.height);const A=a.cv.getContext('2d').getImageData(0,0,w,h).data,C=c.cv.getContext('2d').getImageData(0,0,w,h).data;
        let diff=0,n=0,big=0;for(let i=0;i<A.length;i+=4){const d=(Math.abs(A[i]-C[i])+Math.abs(A[i+1]-C[i+1])+Math.abs(A[i+2]-C[i+2])+Math.abs(A[i+3]-C[i+3]))/4;if(A[i+3]>0||C[i+3]>0){n++;diff+=d;if(d>64)big++}}
        const sh=document.createElement('canvas');sh.width=w*2+20;sh.height=h;const q=sh.getContext('2d');q.fillStyle='#6b8';q.fillRect(0,0,sh.width,h);q.drawImage(a.cv,0,0);q.drawImage(c.cv,w+20,0);
        out.push({s,sz,size:[a.cv.width,a.cv.height,c.cv.width,c.cv.height],meanDiff:+(diff/n).toFixed(1),bigPct:+(big/n*100).toFixed(1),img:sh.toDataURL()})}return out}""")
    from PIL import Image;import io
    ims=[Image.open(io.BytesIO(base64.b64decode(x['img'].split(',')[1]))) for x in r]
    W=max(i.width for i in ims);H=sum(i.height+6 for i in ims);S=Image.new('RGB',(W,H),'white');y=0
    for i in ims:S.paste(i,(0,y));y+=i.height+6
    S.save('/tmp/lbq.png')
    for x in r:x.pop('img');print(json.dumps(x,ensure_ascii=False))
    b.close()
