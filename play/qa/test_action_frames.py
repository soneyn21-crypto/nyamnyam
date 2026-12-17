from playwright.sync_api import sync_playwright
import shutil,sys
from pathlib import Path
out = Path(sys.argv[2] if len(sys.argv)>2 else "/tmp/ny-frames")
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"))
 for w,h in [(568,320),(915,412),(1280,720),(1280,591)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
  p.set_default_timeout(30000)
  p.add_init_script("""for(const k of ['tutorial.v1','tour.v1'])localStorage.setItem('nyamnyam.play.'+k,'done');const t=Date.now()-3*36e5;localStorage.setItem('nyamnyam.play.ads.idle',JSON.stringify({last:t,max:t}));localStorage.setItem('nyamnyam.play.ads.first',String(Date.now()-3*864e5))""")
  p.goto(sys.argv[1]);p.wait_for_selector("#boot",state="detached")
  def snap(k,sel):
   p.wait_for_selector(sel);p.wait_for_timeout(460)
   p.screenshot(path=out/f'{k}{h}.png')

   checks=p.evaluate('''()=>[...document.querySelectorAll('#adIdleTake,#adIdleDouble,#soloStart,#deploy,#guest,#chefAccount,.passStep:nth-child(3) button,.passUnlock,.passAll')].flatMap(b=>{
     const r=b.getBoundingClientRect(),t=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim())
     if(!r.width||!t)return []
     const range=document.createRange()
     range.selectNodeContents(t)
     const a=range.getBoundingClientRect()
     return [[b.id||b.className,Math.round((a.left+a.right-r.left-r.right)/2),Math.round(a.left-r.left),Math.round(r.right-a.right)]]
   })''')
   print(k,h,checks,flush=True)
   assert all(abs(x)<=2 and min(l,r)>0 for _,x,l,r in checks),checks

  snap("title","#guest")
  p.tap("#guest")
  snap('idle','.adIdle')
  p.tap('#adIdleTake')
  snap("home","#deploy")
  p.tap('#deploy')
  snap('start','#startSheet[open]')
  p.evaluate('document.getElementById("startSheet").close();stdCharacter.open()')
  snap('char','#heroPanel[open]')
  p.evaluate('document.querySelector("#heroPanel").close();collectionLab.state.passClaims[`season-${new Date().toISOString().slice(0,7)}`]={xp:550,taken:[1]};openPass()')
  snap('pass','.passBook')
  p.evaluate("document.querySelector('.passBook').close();openPass(true)")
  snap("month",".passBook")
  p.close()
