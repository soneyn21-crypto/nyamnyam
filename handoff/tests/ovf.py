from playwright.sync_api import sync_playwright
import sys
W=int(sys.argv[1]) if len(sys.argv)>1 else 360
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':W,'height':780},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(4000);pg.get_by_text('주형').last.click();pg.wait_for_timeout(1500)
    pg.evaluate("()=>{const M=__D.M();M.tut=1;M.pearl=12345678;M.gem=9999;M.un=UD.map(u=>u.id);M.un.forEach(k=>M.lv[k]=37);M.hero={atk:33,spd:12,crit:9,hatk:44,coin:11,en:7};for(let i=0;i<20;i++)eqAdd(eqMake(8));PETS.forEach(p=>petGain(p));M.tk={n:123,g:45};M.tt=3;M.towerBest=57}")
    panels=["heroPanel('st')","heroPanel('eq')","heroPanel('pet')","heroPanel('mt')","heroPanel('wg')","heroPanel('job')","deckPanel()","gachaPanel()","towerPanel()","shopPanel()","codexPanel('u')","codexPanel('h')","codexPanel('r')","codexPanel('q')","codexPanel('m')","codexPanel('b')","codexPanel('s')","questPanel()","mailPanel()","powPanel()","pskPanel()","startPanel(true)","howPanel(0)","howPanel(1)","howPanel(2)","cardPanel('u42')","cardPanel('u01')","themePanel()","decoPanel()","miniPanel()","sndPanel(home)"]
    for fn in panels:
        try:
            pg.evaluate("()=>{"+fn+"}");pg.wait_for_timeout(250)
            r=pg.evaluate("""()=>{const pn=document.querySelector('#ov .pn');if(!pn)return 'nopanel';const pr=pn.getBoundingClientRect(),out=[];
             pn.querySelectorAll('*').forEach(e=>{if(!e.offsetParent&&e.tagName!=='CANVAS')return;const r=e.getBoundingClientRect();if(r.width<2)return;
              const cs=getComputedStyle(e);const txt=(e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
              if((r.right>pr.right-2||r.left<pr.left+2)&&cs.position!=='absolute')out.push('OUT:'+e.tagName+'.'+e.className+':'+(e.textContent||'').trim().slice(0,20));
              else if(txt&&e.scrollWidth>e.clientWidth+2&&cs.overflow!=='hidden'&&e.clientWidth>0)out.push('CLIP:'+e.tagName+'.'+e.className+':'+(e.textContent||'').trim().slice(0,20));
              else if(e.tagName==='BUTTON'&&txt&&r.height>70)out.push('TALL:'+e.className+':'+(e.textContent||'').trim().slice(0,20)+':'+Math.round(r.height))});
             return [...new Set(out)].slice(0,8)}""")
            if r: print(fn,r)
        except Exception as e: print(fn,'EXC',str(e)[:150])
    print('errs',errs);b.close()
