"""Browser against disposable Postgres; replaces only auth and PostgREST transport."""
from test_season import c,player
from playwright.sync_api import sync_playwright
import shutil,sys,time,json
from pathlib import Path
url=sys.argv[1]
assert url.startswith('http://localhost:')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 errors=[]
 def start(n):
  p=b.new_page(viewport={'width':780,'height':360},has_touch=True,service_workers='block')
  p.set_default_timeout(16000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
  def local(route):
   res=route.fetch()
   route.fulfill(response=res,body=res.text().replace("location.hostname.endsWith('.github.io')","true"))
  for f in ['lobby.js','league/account.js','league/ui.js']:p.route('**/'+f+'*',local)
  def rest(route):
   q=route.request
   d=q.post_data_json
   if '/auth/v1/' in q.url:
    data=dict(user=dict(email=d['email']),access_token=str(n),refresh_token='local',expires_at=int(time.time())+3600)
   else:
    assert q.headers['authorization']=='Bearer '+str(n)
    player(n)
    if q.url.endswith('nyam_compete'):
     data=c.execute('select public.nyam_compete(%s,%s,%s)',(d['cmd'],d['mid'],d['choice'])).fetchone()[0]
    else:
     data=c.execute('select public.nyam_cloud(%s,%s)',(d['cmd'],json.dumps(d['data']))).fetchone()[0]
   route.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})
  p.route('https://*.supabase.co/**',rest)
  p.goto(url)
  p.tap('#chefAccount')
  p.fill('#chefAuth input[type=email]',f'qa{n}@example.invalid')
  p.fill('#chefAuth input[type=password]','disposable-qa')
  with p.expect_navigation():p.tap('#chefAuth [value=join]')
  p.tap('#guest')
  p.get_by_text('온라인 대전',exact=True).first.tap()
  p.tap('[data-op=boss]')
  p.locator('[data-op=deploy]:not(:disabled)').first.tap()
  p.wait_for_function("document.querySelector('[data-arena] > div').shadowRoot.querySelector('.life span').textContent!=='30,000 / 30,000'")
  p.tap('[data-op=cancel]')
  p.tap('[data-op=board]')
  p.once('dialog',lambda d:d.accept())
  p.locator('[data-op=clan]').first.tap();p.wait_for_selector('[data-op=clan]:disabled')
  return p
 a=start(4);z=start(5)
 for p in (a,z):p.tap('[data-op=rank]')
 for p in (a,z):p.wait_for_selector('[data-op=play]')
 a.tap('[data-op=play][data-x=send]')
 z.get_by_text('적 25',exact=False).first.wait_for()
 for p in (a,z):p.get_by_text('경기 종료',exact=True).first.wait_for(timeout=65000)
 assert not errors,errors
 print('PASS verified player flow (mock auth, local SQL)')
