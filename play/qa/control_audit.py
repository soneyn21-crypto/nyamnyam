"""Run in an isolated Chromium profile: OUT_DIR URL (optional SIZES=568x320,844x390)."""
import json, os, shutil
from playwright.sync_api import sync_playwright
import shots_1216 as s

audit="""() => {
 const result={buttons:0, missing:[], overflow:[],broken:[],overlap:[]};
 const roots=[document];
 for(const el of document.querySelectorAll('*'))if(el.shadowRoot)roots.push(el.shadowRoot)
 for(const root of roots){
 const buttons=[];
 for(const b of root.querySelectorAll('button,[role=button],[role=switch],a[href]')){
  if(!b.checkVisibility({checkVisibilityCSS:true,checkOpacity:true}))continue
  const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
  if(!b.contains(root.elementFromPoint(x,y)))continue
  result.buttons++
  const key=(b.id||b.className||'')+' '+(b.innerText||b.ariaLabel||'').trim().slice(0,15)
  const nodes=[b,...b.querySelectorAll('*')]
  if(!b.querySelector('img,svg,canvas')&&!nodes.some(n=>['','::before','::after'].some(p=>getComputedStyle(n,p).backgroundImage.includes('url('))))result.missing.push(key)
  if(b.scrollWidth>b.clientWidth+3||b.scrollHeight>b.clientHeight+4)result.overflow.push(key+' +'+(b.scrollWidth-b.clientWidth)+'/'+(b.scrollHeight-b.clientHeight))
  for(const [a,k,q] of buttons){
    if(b.contains(a)||a.contains(b))continue
    if(Math.min(q.right,r.right)-Math.max(q.left,r.left)>3&&Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)>3)result.overlap.push(key+' / '+k)
  }
  buttons.push([b,key,r])
 }
 for(const img of root.querySelectorAll('img'))if(img.complete&&!img.naturalWidth&&img.offsetWidth)result.broken.push(img.src.slice(-60))
 }
 for(const k in result)if(Array.isArray(result[k]))result[k]=[...new Set(result[k])]
 return result
}"""
def run():
 s.OUT.mkdir(exist_ok=True,parents=True)
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
  for w,h in s.SIZES:
   pg=browser.new_page(viewport=dict(width=w,height=h),has_touch=True,ignore_https_errors=os.environ.get("QA_IGNORE_TLS")=="1")
   pg.on('pageerror',lambda e:print('ERROR',str(e)[:150],flush=True))
   pg.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
   pg.set_default_timeout(4500)
   pg.set_default_navigation_timeout(90000)
   pg.goto(s.URL,wait_until='domcontentloaded')
   pg.wait_for_selector('#boot',state='detached',timeout=60000)
   def check(name):
    pg.wait_for_timeout(310)
    data=pg.evaluate(audit)
    print(w,name,json.dumps({k:v for k,v in data.items() if v},ensure_ascii=False),flush=True)
    pg.screenshot(path=s.OUT/f'{w}-{name}.png',timeout=12000)
   for name,fn in s.SCREENS:
    try:
     fn(pg);check(name)
     if name=='title':pg.tap('#guest');pg.wait_for_timeout(1300)
     selector=dict(shop='#store .stdTabs button',settings='.setNav button',hero='#heroPanel nav button',collection='#collectionLab .labNav button').get(name)
     if selector:
      for i in range(pg.locator(selector).count()):
       button=pg.locator(selector).nth(i)
       if button.is_visible() and button.is_enabled():
        button.tap();check(name+str(i))
     if name=='lobby':
      for i in range(2):
       pg.locator('.passAward').nth(i).tap();check('pass'+str(i));s.lobby(pg)
     if name=='hub_pass':
      for t in ['event','rank','mail','notice']:
       s.hub(t)(pg);check(t+'Tab')
    except Exception as e:print('ERROR',name,str(e)[:180],flush=True)
   pg.close()
  browser.close()
if __name__=='__main__':run()
