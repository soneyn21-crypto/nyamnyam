"""Recovery UI in isolated tabs, no mail or account writes."""
import sys, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=b.new_page(viewport=dict(width=568,height=320))
    root=sys.argv[1].split('?')[0]
    if root.startswith('http://localhost'):
        src=(Path(__file__).resolve().parents[1]/'league/account.js').read_text()
        page.route('**/league/account.js*',lambda r:r.fulfill(content_type='text/javascript',body=src.replace("location.hostname.endsWith('.github.io')","true")))
    calls=[]
    def mock(r):
        calls.append((r.request.method,r.request.url.split('?')[0].split('/')[-1],r.request.post_data_json))
        r.fulfill(json={})
    page.route('https://*.supabase.co/**',mock)
    page.goto(sys.argv[1],timeout=90000)
    page.wait_for_selector('#boot',state='detached')
    page.evaluate('chefCloud.open()')
    page.fill('#chefAuth input[type=email]','demo@example.invalid')
    page.click('#chefAuth .recover')
    page.wait_for_function("document.querySelector('#cloudNote').textContent.includes('재설정 메일')")
    assert calls==[('POST','recover',{'email':'demo@example.invalid'})],calls
    for w,h in [(568,320),(915,412),(1280,720)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(250)
        assert page.evaluate("""()=>[...document.querySelectorAll('#chefAuth button')].every(e=>{
          const r=e.getBoundingClientRect();return r.bottom<=innerHeight&&r.top>0&&e.scrollWidth<=e.clientWidth+1
        })"""),w
    page.goto(root+'verified.html#type=recovery&access_token=test-only')
    assert not page.evaluate('location.hash')
    page.locator('input').first.fill('Sample-only-123')
    page.locator('input').last.fill('bad')
    page.click('button')
    assert len(calls)==1
    page.locator('input').last.fill('Sample-only-123')
    page.click('button')
    page.wait_for_function("document.querySelector('p').textContent.includes('변경 완료')")
    assert calls[-1]==('PUT','user',{'password':'Sample-only-123'}) and len(calls)==2
    assert not page.evaluate("localStorage.getItem('fdp-cloud-session')")
    print('PASS mock recovery, mismatch, token cleanup, no account changes')
    b.close()

# Exercise the mail tab with dummy credentials only, including on the live route.
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(has_touch=True,ignore_https_errors=True,service_workers="block")
    codes=[429,503,422,401]
    def reject(route):
        assert route.request.method=='PUT'
        route.fulfill(status=codes.pop(0),json={})
    page.route('https://*.supabase.co/**',reject)
    for w,h in [(568,320),(915,412),(1280,720),(320,568),(390,844),(1920,1080)]:
        page.set_viewport_size(dict(width=w,height=h))
        for n,fragment in enumerate(['type=signup&access_token=qa','error=expired','type=recovery&access_token=qa']):
            page.goto(root+'verified.html?check='+str(w)+'-'+str(n)+'#'+fragment)
            page.evaluate("document.fonts.ready")
            assert not page.evaluate('location.hash||location.search')
            assert page.locator('form').count()==int(n==2)
            assert page.evaluate("""()=>{
              const r=document.documentElement,heading=document.querySelector('h1')
              if(r.scrollHeight>innerHeight+1||r.scrollWidth>innerWidth+1||heading.scrollWidth>heading.clientWidth+1)return false
              return [...document.querySelectorAll('input,button[type=submit],h1')].every(el=>{
                const box=el.getBoundingClientRect()
                return Math.abs(box.left+box.width/2-innerWidth*(innerWidth/innerHeight>1.25?0.95:0.5))<innerWidth/3 &&
                 Math.abs(box.left+box.width/2-heading.getBoundingClientRect().left-heading.getBoundingClientRect().width/2)<2
              })
            }"""),(w,h,fragment)
    page.fill('input:first-child','local-qa-password')
    page.tap('.reveal')
    assert page.locator('input[type=text]').count()==2
    page.tap('.reveal')
    assert page.locator('input[type=password]').count()==2
    page.fill('input:nth-child(2)','local-qa-password')
    for msg in ['잠시 후','변경하지 못했어요','더 안전한','새 메일을 요청']:
        page.tap('button[type=submit]')
        page.wait_for_function("msg=>document.querySelector('p').textContent.includes(msg)",arg=msg)
    assert not codes and not page.locator('form').count()
    print('PASS reset states, labels, keyboard controls, retry and expiration')
    browser.close()
