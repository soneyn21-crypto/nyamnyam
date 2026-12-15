"""python3 play/qa/audit_ui_1216.py [URL] [WxH,...] — 전 화면 검수: 작은 글씨(<11.5px)·글씨 넘침(틀 밖)·늘어난 그림(비율 6%↑ 왜곡)."""
import sys, json, shutil, importlib.util
from pathlib import Path
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('shots',str(Path(__file__).with_name('shots_1216.py')));m=importlib.util.module_from_spec(spec)
_a=sys.argv;sys.argv=['x','/tmp/_aud'];spec.loader.exec_module(m);sys.argv=_a
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/play/'
SIZES=[tuple(map(int,x.split('x'))) for x in (sys.argv[2] if len(sys.argv)>2 else '390x844').split(',')]
m.URL=URL
JS=r"""async()=>{const out={small:[],over:[],stretch:[]};const W=innerWidth,H=innerHeight;
const root=document.querySelector('dialog[open]')||document.body;
const shown=e=>{const r=e.getBoundingClientRect();if(r.width<3||r.height<3||r.bottom<0||r.top>H||r.right<0||r.left>W)return null;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity<.2)return null;return r};
const top=(e,r)=>{const el=document.elementFromPoint(Math.min(W-1,Math.max(0,r.x+r.width/2)),Math.min(H-1,Math.max(0,r.y+r.height/2)));return el&&(el===e||e.contains(el)||el.contains(e))};
const name=e=>(e.id?'#'+e.id:'')+(e.classList.length?'.'+[...e.classList].slice(0,2).join('.'):'')+'<'+(e.parentElement?.className||e.parentElement?.id||'').toString().split(' ')[0];
for(const e of root.querySelectorAll('*')){if(e.closest('#liveBuildMarker,svg,[hidden]'))continue;
 const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());const r=shown(e);if(!r)continue;
 if(own&&top(e,r)){const t=e.textContent.trim().slice(0,18);const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<11.5&&fs>=6)out.small.push(t+' '+fs.toFixed(1)+' '+name(e));
  const rg=document.createRange();rg.selectNodeContents(e);const tr=rg.getBoundingClientRect();
  let box=e;while(box&&box!==document.body){const c=getComputedStyle(box);if(parseFloat(c.borderLeftWidth)>0||c.backgroundImage!=='none'||c.backgroundColor!=='rgba(0, 0, 0, 0)')break;box=box.parentElement}
  if(box&&box!==document.body){const br=box.getBoundingClientRect();if(tr.left<br.left-1||tr.right>br.right+1||tr.top<br.top-2||tr.bottom>br.bottom+2)out.over.push(t+' '+name(e))}}
 if(e.tagName==='IMG'&&e.naturalWidth>40){const c=getComputedStyle(e);if(c.objectFit==='fill'||c.objectFit===''){const a=e.naturalWidth/e.naturalHeight,b=r.width/r.height;if(Math.abs(a/b-1)>.06)out.stretch.push((e.src.split('/').pop()||'').slice(0,28)+' '+(a/b).toFixed(2))}}
 const bg=getComputedStyle(e).backgroundImage,bs=getComputedStyle(e).backgroundSize;
 if(bg.startsWith('url(')&&!bg.includes(',')&&/^\d+(\.\d+)?% \d+(\.\d+)?%$/.test(bs)){const [px,py]=bs.split(' ').map(parseFloat);const u=bg.slice(5,-2);const im=new Image();im.src=u;try{await im.decode()}catch{continue}
  if(im.naturalWidth>40&&px===100&&py===100){const a=im.naturalWidth/im.naturalHeight,b=r.width/r.height;if(Math.abs(a/b-1)>.08)out.stretch.push('bg '+u.split('/').pop().slice(0,28)+' '+(a/b).toFixed(2)+' '+name(e))}}}
for(const k in out)out[k]=[...new Set(out[k])].slice(0,30);return out}"""
rep={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'))
    for W,H in SIZES:
        ctx=b.new_context(viewport=dict(width=W,height=H),has_touch=True);pg=ctx.new_page()
        pg.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
        pg.goto(URL);pg.wait_for_selector('#boot',state='detached',timeout=45000);pg.wait_for_timeout(500)
        for name,fn in m.SCREENS:
            key=f'{W}x{H} {name}'
            try:
                if name=='title': rep[key]=pg.evaluate(JS);pg.tap('#guest');pg.wait_for_timeout(1200);continue
                fn(pg);rep[key]=pg.evaluate(JS)
            except Exception as e: rep[key]={'err':str(e)[:100]}
        ctx.close()
    b.close()
print(json.dumps({k:v for k,v in rep.items() if any(v.values())},ensure_ascii=False,indent=0))
