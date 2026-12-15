"""python3 play/qa/audit_text_1216.py [URL] [WxH] — 세로 검수: 화면별로 너무 작은 글씨(<12px)·잘린 글씨·화면 밖으로 나간 요소를 찾아 적는다."""
import sys, json, shutil, importlib.util, collections
from pathlib import Path
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('shots',str(Path(__file__).with_name('shots_1216.py')));m=importlib.util.module_from_spec(spec)
sys_argv=sys.argv;sys.argv=['x','/tmp/_aud'];spec.loader.exec_module(m);sys.argv=sys_argv
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/play/'
W,H=map(int,(sys.argv[2] if len(sys.argv)>2 else '390x844').split('x'))
m.URL=URL
JS="""()=>{const out={small:[],cut:[],off:[]};const W=innerWidth,H=innerHeight;
const vis=e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return null;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity<.2)return null;return r};
const top=document.querySelector('dialog[open]')||document.body;
for(const e of top.querySelectorAll('*')){if(e.closest('#liveBuildMarker,[hidden],svg'))continue;
 const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>0);if(!own)continue;const r=vis(e);if(!r)continue;
 const el=document.elementFromPoint(Math.min(W-1,Math.max(0,r.x+r.width/2)),Math.min(H-1,Math.max(0,r.y+r.height/2)));if(!el||!(el===e||e.contains(el)||el.contains(e)))continue;
 const t=e.textContent.trim().slice(0,24);const fs=parseFloat(getComputedStyle(e).fontSize);
 if(fs<12)out.small.push(t+' '+fs.toFixed(1));
 if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible')out.cut.push(t);
 if(r.right>W+1||r.left<-1)out.off.push(t);}
for(const k in out)out[k]=[...new Set(out[k])].slice(0,25);return out}"""
rep={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'))
    ctx=b.new_context(viewport=dict(width=W,height=H),has_touch=True);pg=ctx.new_page()
    pg.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
    pg.goto(URL);pg.wait_for_selector('#boot',state='detached',timeout=45000);pg.wait_for_timeout(500)
    for name,fn in m.SCREENS:
        if name=='title': rep[name]=pg.evaluate(JS);pg.tap('#guest');pg.wait_for_timeout(1200);continue
        try: fn(pg);rep[name]=pg.evaluate(JS)
        except Exception as e: rep[name]={'err':str(e)[:120]}
    b.close()
print(json.dumps(rep,ensure_ascii=False,indent=0))
