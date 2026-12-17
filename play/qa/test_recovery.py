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
