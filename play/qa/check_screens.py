"""Run layout and runtime checks against an isolated test server."""
from pathlib import Path
import sys,json,shutil,ast
from playwright.sync_api import sync_playwright
import shots_1216 as scenes

def script(file):
    source=Path(__file__).with_name(file).read_text()
    return next(ast.literal_eval(n.value) for n in ast.parse(source).body if isinstance(n,ast.Assign) and getattr(n.targets[0],'id','')=='JS')

url,size,out=sys.argv[1:4]
w,h=map(int,size.split('x'))
folder=Path(out)/size
folder.mkdir(parents=True,exist_ok=True)
scenes.URL=url
checks=[script('audit_ui2_1216.py'),script('audit_text_1216.py')]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(viewport=dict(width=w,height=h),has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
    p.add_init_script("window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
    p.goto(url,wait_until='domcontentloaded')
    page=p
    if h>w:
        p=page.wait_for_selector('iframe').content_frame()
        scenes.URL=url.rstrip('/')+'/index.html'
    p.wait_for_selector('#boot',state='detached',timeout=45000)
    for name,fn in scenes.SCREENS:
        if len(sys.argv)>4 and name not in (["title"]+sys.argv[4:]):
            continue
        data={}
        try:
            if name!='title':
                fn(p)
            p.wait_for_timeout(350)
            for check in checks:
                data.update(p.evaluate(check))
            data['buttons']=p.evaluate("""[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetWidth).map(b=>[b.id||b.className,b.innerText.slice(0,32),b.dataset.glyph||'',b.disabled])""")
            page.screenshot(path=str(folder/(name+'.png')))
            if name=='title':
                p.tap('#guest')
                p.wait_for_timeout(1200)
        except Exception as exc:
            errors.append(str(exc))
        data['errors']=errors[:]
        errors.clear()
        (folder/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False))
    browser.close()
