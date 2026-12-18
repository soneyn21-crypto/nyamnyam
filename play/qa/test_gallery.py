from playwright.sync_api import sync_playwright
import sys
from pathlib import Path
out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/gallery-qa')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 for w,h in [(568,320),(915,412),(1280,720)]:
  p=b.new_page(viewport={'width':w,'height':h})
  p.set_default_timeout(25000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
  p.goto(sys.argv[1],timeout=60000,wait_until='domcontentloaded');p.wait_for_selector('#boot',state='detached',timeout=60000)
  p.click('#guest');p.wait_for_timeout(850)
  def snap(k):
   p.wait_for_timeout(300);p.screenshot(path=out/f'{w}{k}.png')
  def dismiss():
   p.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
  p.click('#heroOpen');snap('info');p.click('.heroChoose');snap('pick')
  assert p.locator('.heroPickerCard img').count()==5
  for i in range(5):
   p.locator('.heroPickerCard').nth(i).click()
   p.wait_for_function("document.querySelector('.heroRoleCard img')?.naturalWidth>0")
   p.locator('#heroPanel button',has_text='영웅 이야기 보기').first.click()
   p.wait_for_function("document.querySelector('.filmScreen .chefPortrait')?.naturalWidth>0")
   if not i:snap('hero-story')
   p.locator('.filmScreen .filmSkip').click()
   p.click('.heroChoose')
  dismiss()
  p.click('#shopOpen')
  for k in ['featured','draw','skin','draw','bundle','utility','money','free','skin']:
   p.click('.stdTabs [data-section='+k+']')
   assert p.locator('.stdTabs').bounding_box()['width']<w*.25
   snap(k)
  for k,n,cls in [('맵',10,'arenaPrint'),('데미지',6,'impactPrint')]:
   p.locator('.stdChips button',has_text=k).first.click();snap(k)
   print(w,k,p.locator('.stdCard .'+cls).count())
   p.wait_for_function("([c,n])=>{let a=[...document.querySelectorAll('.stdCard .'+c)];return a.length===n&&a.every(i=>i.naturalWidth>0)}",arg=[cls,n])
  dismiss();p.evaluate("document.getElementById('cinemaOpen').click()");snap('film')
  p.wait_for_selector('#cinemaList button')
  assert p.locator('#cinemaList button:disabled').count()==39
  p.locator('#cinemaList button').nth(1).click()
  p.wait_for_selector('.chapterFilm .filmLine')
  p.click('.chapterFilm .filmSkip')
  for i in range(6):
   p.evaluate("i=>showTheaterFilm('프롤로그',i)",i)
   p.wait_for_function("document.querySelector('.filmScreen video')?.currentTime>0")
   if not i:snap('cinema')
   p.locator('.filmScreen .filmSkip').click()
  print(w,'films ok')
  assert p.locator("#cinemaTheater").is_visible()
  p.click('#openLibrary')
  assert p.locator('#supperBook option').count()==1
  p.click('#supperBook nav button')
  p.evaluate('nyamSys.state.camp.prog[0]=400')
  p.click('#openLibrary');snap('book')
  for j in range(40):
   p.select_option('#supperBook select',str(j))
   assert p.locator('#supperBook h2').inner_text().startswith(str(j+1).zfill(2))
   assert p.locator('#supperBook article').evaluate('e=>e.scrollWidth<=e.clientWidth')
  p.locator('#supperBook article').evaluate('e=>e.scrollTop=157')
  p.wait_for_timeout(270);p.click('#supperBook nav button');p.click('#openLibrary')
  assert p.locator('#supperBook article').evaluate('e=>e.scrollTop')>140
  print(w,'reader ok')
  assert not errors,errors
  p.close()
