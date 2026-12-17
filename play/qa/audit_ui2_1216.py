"""python3 play/qa/audit_ui2_1216.py [URL] [WxH,...] — 디테일 검수 2: 겹침(아이콘·버튼끼리 가림), 같은 줄 버튼 크기 들쭉날쭉, 버튼 글씨 쏠림(가운데에서 벗어남), 글씨 넘침."""
import sys, json, shutil, importlib.util
from pathlib import Path
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('shots',str(Path(__file__).with_name('shots_1216.py')));m=importlib.util.module_from_spec(spec)
_a=sys.argv;sys.argv=['x','/tmp/_aud'];spec.loader.exec_module(m);sys.argv=_a
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/play/'
SIZES=[tuple(map(int,x.split('x'))) for x in (sys.argv[2] if len(sys.argv)>2 else '390x844').split(',')]
m.URL=URL
JS=r"""()=>{const W=innerWidth,H=innerHeight,out={overlap:[],size:[],offc:[],over:[]};
const root=document.querySelector('dialog[open]:not(.coachIntro)')||document.body;
const vis=e=>{if(e.closest('[hidden],#liveBuildMarker,svg'))return null;const r=e.getBoundingClientRect();if(r.width<8||r.height<8||r.bottom<2||r.top>H-2||r.right<2||r.left>W-2)return null;const c=getComputedStyle(e);if(c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>.3)return r;return null};
const nm=e=>(e.id?'#'+e.id:e.tagName.toLowerCase())+(e.classList.length?'.'+[...e.classList].slice(0,2).join('.'):'')+(e.textContent.trim()?'「'+e.textContent.trim().slice(0,10)+'」':'');
const onTop=(e,r)=>{const x=document.elementFromPoint(Math.min(W-1,Math.max(0,r.x+r.width/2)),Math.min(H-1,Math.max(0,r.y+r.height/2)));return x&&(x===e||e.contains(x)||x.contains(e))};
const btns=[...root.querySelectorAll('button,[role=button],a.btn')].filter(b=>vis(b)&&onTop(b,b.getBoundingClientRect()));
// 1 겹침: 버튼·그림끼리
const items=[...btns,...[...root.querySelectorAll('img')].filter(i=>vis(i)&&i.getBoundingClientRect().width>14)];
for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i],b=items[j];if(a.contains(b)||b.contains(a))continue;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();
 const ix=Math.min(p.right,q.right)-Math.max(p.left,q.left),iy=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(ix<=3||iy<=3)continue;const ar=ix*iy/Math.min(p.width*p.height,q.width*q.height);if(ar>.18&&!(a.closest('.dealStage,.sysShowFan,.sysShopHero,.attPack,.packFan')))out.overlap.push(nm(a)+' × '+nm(b)+' '+Math.round(ar*100)+'%')}
// 2 같은 부모·같은 클래스 버튼 크기 차이
const groups=new Map();for(const b of btns){const k=b.parentElement;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(b)}
for(const [p,arr] of groups){if(arr.length<3)continue;const pc=getComputedStyle(p);if(!/flex|grid/.test(pc.display))continue;
 const hs=arr.map(b=>b.getBoundingClientRect().height);const mh=Math.max(...hs),lh=Math.min(...hs);if(mh-lh>5)out.size.push(nm(p)+' 높이 '+Math.round(lh)+'~'+Math.round(mh));
 const rows=new Map();for(const b of arr){const y=Math.round(b.getBoundingClientRect().top/6);(rows.get(y)||rows.set(y,[]).get(y)).push(b)}
 for(const r of rows.values()){if(r.length<3)continue;const ws=r.map(b=>b.getBoundingClientRect().width);if(Math.max(...ws)-Math.min(...ws)>8&&/grid/.test(pc.display))out.size.push(nm(p)+' 폭 '+Math.round(Math.min(...ws))+'~'+Math.round(Math.max(...ws)))}}
// 3 버튼 글씨 쏠림·넘침
for(const b of btns){const r=b.getBoundingClientRect();if(!b.textContent.trim())continue;const rg=document.createRange();rg.selectNodeContents(b);const rs=[...rg.getClientRects()].filter(x=>x.width>1);if(!rs.length)continue;
 const L=Math.min(...rs.map(x=>x.left)),R=Math.max(...rs.map(x=>x.right)),T=Math.min(...rs.map(x=>x.top)),B=Math.max(...rs.map(x=>x.bottom));
 if(L<r.left-1||R>r.right+1||T<r.top-2||B>r.bottom+2){out.over.push(nm(b));continue}
 const c=getComputedStyle(b);if(c.textAlign==='left'||c.textAlign==='start'||c.justifyContent==='flex-start'||c.justifyContent==='space-between')continue;
 const dx=((L+R)/2)-(r.left+r.right)/2,dy=((T+B)/2)-(r.top+r.bottom)/2;if(Math.abs(dx)>Math.max(5,r.width*.06)||Math.abs(dy)>Math.max(4,r.height*.12))out.offc.push(nm(b)+' dx'+Math.round(dx)+' dy'+Math.round(dy))}
for(const k in out)out[k]=[...new Set(out[k])].slice(0,14);return out}"""
rep={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'))
    for W,H in SIZES:
        ctx=b.new_context(viewport=dict(width=W,height=H),has_touch=True);pg=ctx.new_page();pg.set_default_timeout(3500)
        pg.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
        pg.goto(URL);pg.wait_for_selector('#boot',state='detached',timeout=45000);pg.wait_for_timeout(500)
        if H>W:
            pg=pg.wait_for_selector('iframe').content_frame()
            pg.wait_for_selector('#guest',timeout=20000)
        for name,fn in m.SCREENS:
            key=f'{W}x{H} {name}'
            try:
                if name=='title': rep[key]=pg.evaluate(JS);pg.tap('#guest');pg.wait_for_timeout(1200);continue
                fn(pg);pg.wait_for_timeout(300);rep[key]=pg.evaluate(JS)
            except Exception as e: rep[key]={'err':[str(e)[:100]]}
        ctx.close()
    b.close()
print(json.dumps({k:{t:v for t,v in d.items() if v} for k,d in rep.items() if any(d.values())},ensure_ascii=False,indent=0))
