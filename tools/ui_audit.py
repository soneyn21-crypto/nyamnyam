"""Guest UI crawl. Usage: python tools/ui_audit.py http://localhost:8766/play/ [output-dir]"""
from collections import defaultdict
from pathlib import Path
from shutil import which
import json
import sys

from playwright.sync_api import sync_playwright

URL = sys.argv[1]
OUT = Path(sys.argv[2] if len(sys.argv)>2 else "/tmp/nyam-ui")
OUT.mkdir(parents=True, exist_ok=True)
issues = defaultdict(list)
SCAN = r"""root=>{
 const problems=new Set();
 const key=e=>(e.id||e.className||e.tagName)+' '+(e.innerText||'').trim().slice(0,24);
 const bad=/원장|결제 연동|에셋|소급 지급|개발용|서버 필요|권리 지급|TODO|undefined|NaN|신수|수호신|폭식\s*대작전|덱|따로 사|이득/i;
 const allowed=/^(?:R|SR|SSR|UR|LR|UP|BASIC|GRILL|HOME|EVENT|NEW|NYAMNYAM|Lv|XP|AI|BGM|HP|G)$/i;
 for(const e of [root,...root.querySelectorAll('*')]){
  if(!(e instanceof HTMLElement)||!e.checkVisibility()||!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')continue;
  if(e.closest('details:not([open])')&&!e.closest('summary')&&!e.matches('details'))continue;
  const txt=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data.trim()).join(' ');
  const label=e.getAttribute('aria-label')||e.title||'';
  if(bad.test(txt+' '+label))problems.add('copy '+key(e));
  for(const word of (txt+' '+label).match(/[A-Za-z]{2,}/g)||[])if(!allowed.test(word))problems.add('English '+word);
  if(e.matches('button,[role=button]')&&!(label||e.textContent.trim()||e.querySelector('img[alt]:not([alt=""])')))problems.add('empty '+key(e));
  const cs=getComputedStyle(e);
  if(e.matches('.stdArt .stdGuideArt')&&(!e.offsetWidth||!e.offsetHeight))problems.add('icon '+key(e.parentElement));
  if(e.matches('.stdCard')&&e.scrollHeight>e.clientHeight+4)problems.add('overlap '+key(e));
  // Screen-reader-only switch state has a 1px clip by design.
  if(e.clientWidth<=1&&e.clientHeight<=1&&cs.overflow==='hidden')continue;
  if(e.clientWidth&&e.scrollWidth>e.clientWidth+1&&!/auto|scroll/.test(cs.overflowX))problems.add('width '+key(e)+' +'+(e.scrollWidth-e.clientWidth));
  if(txt.trim()&&e.clientHeight&&e.scrollHeight>e.clientHeight+2&&/hidden|clip/.test(cs.overflowY))problems.add('height '+key(e));
 }
 for(const a of root.querySelectorAll('.stdCard'))if(!a.dataset.description||!a.querySelector('.stdArt[aria-label]')||!a.querySelector('.stdName')?.innerText.trim())problems.add('product '+key(a));
 for(const e of root.querySelectorAll('.recipeCard>u')){
  const a=e.getBoundingClientRect(),b=e.parentNode.querySelector('b').getBoundingClientRect();
  if(a.top<b.bottom&&b.top<a.bottom&&a.left<b.right&&b.left<a.right)problems.add('NEW overlap');
 }
 return [...problems];
}"""


def check(browser,w,h):
    p=browser.new_page(viewport=dict(width=w,height=h))
    p.set_default_timeout(9000)
    p.on("pageerror",lambda err:issues[str(w)].append(str(err)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(URL,timeout=45000)
    p.wait_for_selector('#boot',state='detached',timeout=45000)
    click=p.click
    click('#guest')

    def snap(name,selector='dialog[open]'):
        p.wait_for_timeout(200)
        root=p.locator(selector).last
        root.wait_for(state='visible')
        errors=root.evaluate(SCAN)
        if errors:
            issues[f'{w}-{name}']+=errors
            print(w,name,errors[:6],flush=True)
        p.screenshot(path=OUT/f'{w}-{name}.png',animations='allow' if name=='vip' else 'disabled')

    def close():
        p.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(modal)close()")

    snap('lobby','#homeScreen')
    for name,id in [('recipe','homeBook'),('ranks','homeRanks'),('settings','homeSettings'),
                    ('hero','heroOpen'),('mail','homePaid'),('attendance','dailyAtt'),('mission','dailyMission')]:
        click('#'+id)
        snap(name,'#overlay' if id in ('homeBook','homeRanks') else 'dialog[open]')
        if id=='dailyMission':
            for i,n in [(1,'weekly'),(2,'achievements')]:
                p.locator('.msTabs button').nth(i).click()
                snap(n)
        close()
    p.evaluate("stdCharacter.open()")
    snap('equipment')
    p.locator('[data-gear-slot] summary').first.click()
    snap('gear')
    close()
    click('#collectionOpen')
    snap('packs')
    p.locator('.packDetails').last.click()
    snap('guest')
    p.evaluate('collectionLab.list.slice(0,18).forEach((r,i)=>collectionLab.state.cards[r.id]=i%6+1)')
    for i,name in [(1,'forge'),(2,'album')]:
        p.locator('.labNav button').nth(i).click()
        snap(name)
    p.locator('.labNav button').first.click()
    p.locator('.bannerDraw.ten').first.click()
    click('.packOpening .skip')
    snap('result')
    close()
    click('#shopOpen')
    for tab in ('featured','skin','utility','money','bundle','free'):
        click('[data-section='+tab+']')
        snap(tab,'#store')
        if tab=='utility':
            p.locator('[data-id=i-goldx2-3]').evaluate("e=>e.scrollIntoView({block:'start'})")
            snap('discount','#store')
            click('[data-id=i-goldx2-3] .stdPrice')
            snap('price','#buySheet')
            click('#cancelBuy')
        if tab=='skin':
            click('[data-id=pan] .stdPrice')
            snap('equip-buy','#buySheet')
            click('#cancelBuy')
        if tab=='free':
            click('[data-id=guide-growth] .stdArt')
            snap('growth','#shopDetail[open],#store[open]:not(:has(~ #shopDetail[open]))')
            if not p.is_visible('#shopDetail'):
                click('.stdShowMore')
                snap('growth-detail','#shopDetail')
            p.evaluate("document.querySelector('#shopDetail').close()")
    click('[data-section=pass]')
    snap('pass','.passBook')
    p.locator('.passBook header button').nth(1).click()
    snap('monthly','.passBook')
    p.evaluate("document.querySelector('.passBook').close()")
    click('[data-section=bundle]')
    click('[data-id=b-items] .stdPrice')
    snap('confirm','#buySheet')
    click('#confirmBuy')
    p.wait_for_selector('.rewardShow')
    p.wait_for_timeout(960)
    snap('vip','.rewardShow')
    p.locator('.rewardShow').click()
    click('.openBag')
    snap('bag','.inventory')
    for key in ('equip','permanent','once',''):
        click(f'.inventory [data-filter="{key}"]')
        assert p.locator('.bagCell').evaluate_all(
            "(cells,k)=>cells.every(e=>!k||e.dataset.usage===k)", key)
    assert p.locator('.bagCell[data-usage=once] b').all_text_contents()==['×5','×3','×3']
    close()
    p.evaluate("""beginGame('solo');if(modal)close();document.querySelector('.filmSkip')?.click();
        setImpactOption('jokerReveal',false);playing=false;nextOffer=s=>s.offer;
        player.offer={event:{id:'wave4',label:'4웨이브 도달'},choices:JOKERS.slice(0,3)};maybeJoker()""")
    snap('joker','#overlay')
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for size in [(568,320),(844,390),(1280,590)]:
        check(browser,*size)
    browser.close()
(OUT/'report.json').write_text(json.dumps(issues,ensure_ascii=False,indent=2))
print('UI audit',sum(map(len,issues.values())),'issues',OUT)
sys.exit(bool(issues))
