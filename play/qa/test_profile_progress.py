"""Account round trip with local assets and an intercepted, offline auth service."""
import shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 p=b.new_page()
 p.set_default_timeout(30000)
 p.route('**/index.html',lambda r:r.fulfill(content_type='text/html',body='<meta charset="utf-8"><button id="guest">enter</button><script src="league/account.js"></script>'))
 p.route('**/league/cloud.js*',lambda r:r.fulfill(content_type='text/javascript',path=ROOT/'league/cloud.js'))
 src=(ROOT/'league/account.js').read_text().replace("location.hostname.endsWith('.github.io')","true")
 p.route('**/league/account.js*',lambda r:r.fulfill(content_type='text/javascript',body=src))
 grade='nyamnyam.play.herograde.v1'
 keys=[grade,'nyamnyam.play.stars.v1','nyamnyam.play.fragments.v2','nyamnyam.play.story.v2','nyamnyam.play.library.v1','nyamnyam.play.reel.v1']
 profile={k:'account' for k in keys}
 seen=[]
 def handle(r):
  u=r.request.url
  if '/signup?' in u:
   seen.append('join');r.fulfill(json={'identities':[{}]})
  elif '/token?' in u and 'join' in seen and 'unconfirmed' not in seen:
   seen.append('unconfirmed')
   r.fulfill(status=400,json={'error_code':'email_not_confirmed'})
  elif '/token?' in u:r.fulfill(json=dict(access_token='fake',refresh_token='fake',user=dict(email=r.request.post_data_json['email']),expires_at=8000000000))
  elif '/rpc/' in u:
   body=r.request.post_data_json
   cmd=body['cmd']
   seen.append(cmd)
   if cmd=='login' and not profile:profile.update(body['data']['snapshot'])
   if cmd=='save':profile.update(body['data']['snapshot'])
   r.fulfill(json=dict(snapshot=profile,rev=2))
  else:r.fulfill(json={})
 p.route('https://*.supabase.co/**',handle)
 p.goto('https://test.invalid/index.html')
 p.evaluate("keys=>keys.forEach(k=>localStorage.setItem(k,'guest'))",keys)
 def login():
  p.click('#chefAccount');p.fill('input[type=email]','test@example.invalid');p.fill('input[type=password]','local-qa-fake')
  with p.expect_navigation():p.click('[value=login]')
 def logout():
  p.click('#chefAccount')
  with p.expect_navigation():p.click('[value=logout]')
 def values():
  return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',keys)
 login()
 assert values()==['account']*len(keys)
 p.evaluate("k=>localStorage.setItem(k,'advanced')",grade);p.evaluate('chefCloud.save()')
 assert profile[grade]=='advanced'
 logout();assert values()==['guest']*len(keys)
 login();assert values()[0]=='advanced'
 logout()
 profile.clear();profile['nyamnyam.play.sys.v1']='{}'
 login();assert values()==[None]*len(keys)
 logout();assert values()==['guest']*len(keys)
 profile.clear()
 p.click('#chefAccount');p.fill('input[type=email]','new@example.invalid')
 p.fill('input[type=password]','unique-qa-password')
 p.click('[value=join]')
 p.wait_for_selector('#chefAuth[data-view=pending]')
 assert 'join' in seen
 # An early return and a second focus event inside the cooldown.
 p.evaluate("window.dispatchEvent(new Event('focus'))")
 p.wait_for_function("document.getElementById('cloudNote').textContent.includes('아직 인증 전')")
 assert 'unconfirmed' in seen
 with p.expect_navigation():
  p.evaluate("new BroadcastChannel('nyam-mail-v1').postMessage('done')")
 assert values()==['guest']*len(keys) and profile[grade]=='guest'
 assert p.evaluate("localStorage.getItem('fdp-user')")=='new@example.invalid'
 print('PASS pending / callback / login / save / logout / legacy profile',seen)
