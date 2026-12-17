"""Two isolated guest profiles, Supabase invitation rooms. No account or ranked writes."""
import os,sys,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
url=sys.argv[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 errors=[]
 def start(w,h):
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True,ignore_https_errors=os.getenv('QA_IGNORE_TLS')=='1')
  p.set_default_timeout(18000)
  p.on('pageerror',lambda e:(print(str(e)[:140]),errors.append(str(e))))
  p.on('request',lambda r:errors.append('Unexpected API call') if r.url.endswith(('/league-api','/account-api')) else None)
  p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
  if url.startswith('http://localhost:'):
   def local(route):
    file=Path(__file__).resolve().parents[1]/route.request.url.split('?',1)[0].split('/',3)[3]
    route.fulfill(content_type='text/javascript',body=file.read_text().replace("location.hostname.endsWith('.github.io')","true"))
   for path in ['lobby.js','league/account.js','league/ui.js']:p.route('**/'+path+'*',local)
  p.goto(url,wait_until='domcontentloaded',timeout=90000)
  p.wait_for_selector('#boot',state='detached',timeout=60000)
  p.tap('#guest');p.wait_for_timeout(1200)
  p.get_by_text('온라인 대전',exact=True).first.tap()
  p.wait_for_selector('[data-op=host]')
  return p
 a=start(568,320);c=start(844,390)
 def act(p,op,x=''):
  p.locator(f'[data-op="{op}"][data-x="{x}"]').first.tap()
 def check(p,needle):
  p.get_by_text(needle,exact=False).first.wait_for(timeout=14000)
 if os.getenv('PUBLIC_DUEL'):
  act(a,'find')
  check(a,'상대를 찾는 중')
  a.wait_for_timeout(2500)
  assert not a.locator('[data-op=play]').count()
  act(c,'find')
  for p in (a,c):p.wait_for_selector('[data-op=play]',timeout=16000)
  act(a,'play','send')
  check(c,'적 25')
  act(c,'play','0')
  check(a,'초당 공격 5')
  for p in (a,c):p.get_by_text('경기 종료',exact=True).first.wait_for(timeout=70000)
  assert not errors,errors
  print('public PASS')
  sys.exit()
 for mode in ['duel','coop']:
  a.screenshot(path='/tmp/rooms-lobby.png')
  act(a,'host',mode)
  code=a.get_by_label('초대 코드').input_value()
  c.get_by_label('방 코드').fill(code)
  act(c,'join')
  for p in (a,c):p.wait_for_selector('[data-op=play]')
  print(mode,'connected',flush=True)
  act(a,'play','send')
  check(c,'방어 20' if mode=='coop' else '적 25')
  act(c,'play','0')
  check(a,'초당 공격 5')
  for p in [a,c]:
   p.screenshot(path=f'/tmp/rooms-{mode}-{p.viewport_size["width"]}.png')
   assert p.locator('[data-op=play]').count()==4
  print(mode,'moves OK',flush=True)
  if mode=='duel':
   a.once('dialog',lambda d:d.accept())
   act(a,'leave')
   check(c,'상대가 나갔습니다')
   act(c,'cancel')
   a.get_by_text('온라인 대전',exact=True).first.tap()
  else:
   for p in (a,c):p.get_by_text('경기 종료',exact=True).first.wait_for(timeout=75000)
   print('natural finish OK',flush=True)
 assert not errors,errors
 print('PASS',flush=True)
