import os
from playwright.sync_api import sync_playwright
import secrets
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 name='chef'+secrets.token_hex(4)
 password=secrets.token_hex(10)
 def new(w,h):
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
  p.on('pageerror',lambda e:print('err',str(e)[:130]))
  p.set_default_timeout(12000)
  p.goto(os.environ['LEAGUE_TEST_URL'],wait_until='domcontentloaded')
  p.wait_for_selector('#boot',state='detached',timeout=30000)
  p.wait_for_timeout(1000)
  p.screenshot(path=f'/tmp/title{w}.png')
  return p
 def login(p,op):
  p.tap('#chefAccount')
  p.screenshot(path=f'/tmp/auth{op}.png')
  p.fill('#chefAuth input:first-of-type',name)
  p.fill('#chefAuth input[type=password]',password)
  with p.expect_navigation(wait_until='domcontentloaded'):p.tap('#chefAuth [value='+op+']')
  p.wait_for_selector('#boot',state='detached',timeout=30000)
  print(p.inner_text('#chefAccount'))
 a=new(568,320)
 login(a,'join')
 print(a.evaluate('nyamSys.state.form'))
 a.evaluate("nyamSys.state.metrics.test=899;nyamSys.save();chefCloud.save()")
 c=new(780,360)
 login(c,'login')
 print('restored',c.evaluate('nyamSys.state.metrics.test'))
 assert c.evaluate('nyamSys.state.metrics.test')==899
