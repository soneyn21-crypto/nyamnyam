from playwright.sync_api import sync_playwright
import sys,json
W=int(sys.argv[1]) if len(sys.argv)>1 else 390;H=int(sys.argv[2]) if len(sys.argv)>2 else 844
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(3000);pg.get_by_text('주형').last.click();pg.wait_for_timeout(1200)
    pg.evaluate("()=>{__D.M().tut=1;hide();home()}");pg.wait_for_timeout(500)
    js="""()=>{const out=[];document.querySelectorAll('button,[id^=h_],.mb,.cchip').forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();if(r.width<1)return;if(Math.min(r.width,r.height)<36)out.push((e.id||e.className).slice(0,20)+':'+Math.round(r.width)+'x'+Math.round(r.height))});
     const sm=[];document.querySelectorAll('body *').forEach(e=>{if(!e.offsetParent)return;const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!t)return;const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<12)sm.push(e.tagName+'.'+e.className+':'+fs)});
     const de=document.documentElement;return {small:[...new Set(out)].slice(0,14),font:[...new Set(sm)].slice(0,8),hscroll:de.scrollWidth>de.clientWidth}}"""
    res={'home':pg.evaluate(js)}
    for fn in ["heroPanel('st')","heroPanel('eq')","heroPanel('job')","deckPanel()","gachaPanel()","shopPanel()","codexPanel('u')","questPanel()","sndPanel(home)"]:
        pg.evaluate("()=>{"+fn+"}");pg.wait_for_timeout(300);res[fn]=pg.evaluate(js)
    for k,v in res.items():
        if v['small'] or v['font'] or v['hscroll']:print(k,json.dumps(v,ensure_ascii=False))
    print('errs',errs);b.close()
