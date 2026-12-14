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


METRICS=r"""root=>{
 const out=[],errors=[],bounds=[],rect=e=>e.getBoundingClientRect(),css=e=>getComputedStyle(e);
 const name=e=>e.id||e.classList[0]||e.localName;
 const visible=e=>e instanceof HTMLElement&&e.checkVisibility()&&rect(e).width>1&&rect(e).height>1&&css(e).visibility!=='hidden'&&(!e.closest('details:not([open])')||e.matches('summary,details'));
 const num=x=>parseFloat(x)||0;
 const range=a=>a.length?Math.max(...a)-Math.min(...a):0;
 const controls='button,[role=button],article,.recipeCard,.passStep,.passTile,.bagCell,.msRow,.rewardCell,.packSlot,.chip,.cwPill,.stdCard,.goodsPart,summary';
 // Classify by purpose, not by current size or active state. Full-width
 // actions, day 7 and the individual parts of a product have different roles.
 function role(e,parent){
  if(e.matches('.weekPrize'))return 'weekPrize';
  if(e.textContent.trim()==='닫기')return 'close';
  if(e.matches('#confirmEquip,.stdPrice,.stdArt,.forgeAction,.foilUp'))return e.id||name(e);
  if(e.matches('[aria-label*="닫기"],.stdX')||parent.matches('.passBook header,.inventory header')&&e===parent.lastElementChild)return 'close';
  if(parent.matches('.forge aside')&&!e.hasAttribute('aria-pressed'))return 'help';
  if(parent.matches('.lobMain'))return e.id||name(e);
  if(e.matches('.cwPill:nth-child(3)'))return 'pity';
  if(e.matches('.bagCell,.rewardCell,.stdCard,.passStep,.msRow'))return name(e);
  return e.matches('button,[role=button]')?'buttons':name(e);
 }
 const parents=new Set([...root.querySelectorAll(controls)].map(e=>e.parentElement));
 const panels='[role=group],.panel,.dialogBody,.heroDetails,.setGroup,.collectionHead,.stdDetailActions,.inventory,.forgeDetail,.cardLibrary,.labNav,.lobWallet,.aisleItems,.collectionActions,dialog,[role=dialog],#dialog,aside,section,nav,header,footer,fieldset,.sheetHead,.stdBody,.settingsGrid,.heroLayout,.collectionBody,.collectionHeader,.collectionFooter,.passBody,.msList,.stdTabs,.stdRoom,.stdChips,.cardTiles,.labNav,.heroEquipGrid,.lobNav,.lobTop,.lobSide,.stdWallet,.inventory,.stdCard';
 // Exclude non-flow ornaments and the legend drawn on the fieldset border.
 const layout=e=>!e.matches('legend')&&(!['absolute','fixed'].includes(css(e).position)||e.matches('button,[role=button]'));
 for(const parent of new Set([root,...parents,...root.querySelectorAll(panels)])){
  if(!visible(parent))continue;
  const cs=css(parent),r=rect(parent),kids=[...parent.children].filter(e=>visible(e)&&layout(e));
  const id=name(parent.parentElement)+'/'+name(parent);
  if(!kids.length)continue;
  const x=r.left+parent.clientLeft+num(cs.paddingLeft),y=r.top+parent.clientTop+num(cs.paddingTop);
  const right=x+parent.clientWidth-num(cs.paddingLeft)-num(cs.paddingRight);
  const bottom=y+parent.clientHeight-num(cs.paddingTop)-num(cs.paddingBottom);
  const sx=/auto|scroll/.test(cs.overflowX),sy=/auto|scroll/.test(cs.overflowY);
  const edges=kids.map(e=>rect(e));
  if(parent.matches(panels)||parent===root){
   const leftGap=Math.min(...edges.map(b=>b.left))-x,rightGap=right-Math.max(...edges.map(b=>b.right));
   const overX=sx?0:Math.max(-leftGap,-rightGap);
   const overY=sy?0:Math.max(y-Math.min(...edges.map(b=>b.top)),Math.max(...edges.map(b=>b.bottom))-bottom);
   // Floating close buttons are bounded above, but do not shift the title's center.
   const flow=kids.filter(e=>!['absolute','fixed'].includes(css(e).position)).map(rect);
   const content=flow.length?flow:edges;
   const balance=sx?0:Math.abs(Math.min(...content.map(b=>b.left))-x+num(cs.paddingLeft)
      -(right-Math.max(...content.map(b=>b.right))+num(cs.paddingRight)));
   const row=[id,'box',Math.max(0,overX),Math.max(0,overY),balance].map(v=>typeof v==='number'?+v.toFixed(2):v);
   bounds.push(row);
   if(overX>1||overY>1||balance>2)errors.push(row);
  }
  const groups=new Map();
  for(const e of kids.filter(e=>e.matches(controls))){
   const key=role(e,parent);
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(e);
  }
  if(parent.matches('.aisleItems,#shelf')){
   for(const sel of ['.stdPrice','.stdArt'])groups.set(sel,[...parent.querySelectorAll(':scope > .stdCard '+sel)].filter(visible));
  }
  for(const [key,items] of groups){
   if(items.length<2)continue;
   const boxes=items.map(rect),pads=items.map(e=>css(e));
   const gaps=[[],[]];
   for(const a of boxes)for(const axis of [0,1]){
    const d=boxes.filter(b=>axis?Math.abs(a.x-b.x)<1&&b.y>a.y:Math.abs(a.y-b.y)<1&&b.x>a.x).map(b=>axis?b.top-a.bottom:b.left-a.right);
    if(d.length)gaps[axis].push(Math.min(...d));
   }
   const diffs=[range(boxes.map(b=>b.width)),range(boxes.map(b=>b.height)),Math.max(...['Top','Right','Bottom','Left'].map(side=>range(pads.map(c=>num(c['padding'+side]))))),...gaps.map(range)];
   const row=[id,key,items.length,...diffs.map(v=>+v.toFixed(2))];
   out.push(row);if(diffs.some(v=>v>1))errors.push(row);
  }
 }
 // Check individual action rows too: a flush title cannot mask a shifted button.
 const rows=[
  ['#buySheet',['#confirmEquip','#cancelBuy,#confirmBuy']],
  ['.sheetHead',['.openBag,[data-section=pass],.stdFind,#themeOpen,form button']],
  ['.stdTabs',['button']],['.stdRoom',['.srBuy,.stdShowMore']]
 ];
 for(const [selector,sets] of rows){
  for(const box of [root,...root.querySelectorAll(selector)].filter(e=>e.matches(selector)&&visible(e))){
   for(const sel of sets){
    const items=[...box.querySelectorAll(sel)].filter(visible);if(!items.length)continue;
    const boxes=items.map(rect),r=rect(box);
    const special=box.matches('.sheetHead');
    if(!special){
     const left=Math.min(...boxes.map(b=>b.left))-r.left;
     const right=r.right-Math.max(...boxes.map(b=>b.right));
     const row=[sel,'insets',+left.toFixed(2),+right.toFixed(2)];
     bounds.push(row);
     if(Math.min(left,right)<-1||Math.abs(left-right)>2)errors.push(row);
    }
    if(special||box.matches('.stdTabs')){
     const ordered=boxes.slice().sort((a,b)=>a.left-b.left);
     if(special&&ordered.some((b,i)=>i&&Math.abs(b.left-ordered[i-1].right-8)>1))errors.push([sel,'header gap']);
     if(!special&&[css(box).columnGap,css(box).rowGap].some(g=>num(g)!==8))errors.push([sel,'tab gap']);
     const d=[range(boxes.map(b=>b.width)),range(boxes.map(b=>b.height)),special?range(boxes.map(b=>b.top)):0];
     if(d.some(v=>v>1))errors.push([sel,'alignment',...d]);
    }
   }
  }
 }
 for(const card of root.querySelectorAll('.stdCard')){
  if(card.querySelectorAll('.stdBadge,.saleLabel').length>1)errors.push([card.dataset.id,'multiple stickers']);
 }
 if(root.matches('#buySheet')){
  const cancel=rect(root.querySelector('#cancelBuy')),buy=rect(root.querySelector('#confirmBuy'));
  const equip=root.querySelector('#confirmEquip');
  if(Math.abs(buy.left-cancel.right-8)>1||Math.abs(buy.top-cancel.top)>1)errors.push(['buy','button gap']);
  if(visible(equip)&&Math.abs(cancel.top-rect(equip).bottom-8)>1)errors.push(['buy','row gap']);
 }
 return {out,bounds,errors};
}
"""
sizes={}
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
        data=root.evaluate(METRICS)
        sizes[f'{w}-{name}']=data
        errors+=list(dict.fromkeys(map(str,data['errors'])))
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
    click('#shopOpen')
    assert p.locator('.stdTabs button').all_inner_texts()==['추천','뽑기','패키지','소비','장비','재화','무료']
    click('.stdTabs [data-section=draw]')
    snap('packs','#store')
    assert p.locator('#store[open] .packSlot').count()==4
    assert p.locator('#store .packSlot').evaluate_all('''els=>new Set(els.map(e=>e.offsetTop)).size===1
        && els.every(e=>e.querySelector('.booster').offsetHeight>75 && e.getBoundingClientRect().bottom<=innerHeight)''')
    click('.stdTabs [data-section=utility]')
    assert not p.locator('#collectionLab[open]').count()
    click('#store form button')
    click('.lobCoin[data-key=tokens]')
    assert p.is_visible('#store[open] [data-section=draw][aria-pressed=true]')
    click('.collectionClose')
    click('#collectionOpen')
    assert p.is_visible('#collectionLab[data-screen=cards] .forge')
    p.locator('.labNav button').first.click()
    p.locator('.packDetails').last.click()
    snap('guest','#collectionLab')
    p.evaluate('collectionLab.list.slice(0,18).forEach((r,i)=>collectionLab.state.cards[r.id]=i%6+1)')
    for i,name in [(1,'forge'),(2,'album')]:
        p.locator('.labNav button').nth(i).click()
        snap(name)
    p.locator('.labNav button').first.click()
    p.locator('.bannerDraw.ten').first.click()
    click('.packOpening .skip')
    snap('result','#collectionLab')
    close()
    click('#shopOpen')
    for tab in ('featured','skin','utility','money','bundle','free'):
        click('[data-section='+tab+']')
        snap(tab,'#store')
        if tab=='featured':
            order=p.locator('.aisleItems').evaluate_all('els=>els.map(e=>e.dataset.aisle)')
            assert order==[k for k in ['bundle','cards','gear','use','growth','decor','wallet'] if k in order] and len(order)>=4,order
        if tab=='utility':
            click('[data-id=i-startcoin] .stdPrice')
            snap('basket-buy','#buySheet')
            click('#cancelBuy')
            click('[data-id=i-charm] .stdPrice')
            snap('charm-buy','#buySheet')
            click('#cancelBuy')
            p.locator('[data-id=i-goldx2-3]').evaluate("e=>e.scrollIntoView({block:'start'})")
            snap('discount','#store')
            click('[data-id=i-goldx2-3] .stdPrice')
            snap('price','#buySheet')
            click('#cancelBuy')
        if tab=='skin':
            for card_id in ('honey','ruby'):
                click(f'[data-id={card_id}] .stdPrice')
                snap(card_id+'-buy','#buySheet')
                click('#cancelBuy')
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


def verify_detector(browser):
    """Ensure real violations cannot silently turn into a green report."""
    page=browser.new_page()
    page.set_content("""<style>
        button {box-sizing:border-box; width:40px;height:30px;padding:2px}
        section {display:flex;width:200px;min-height:36px}
        </style><main>
        <section id="uneven"><button></button><button style="width:44px;padding:6px;height:35px"></button>
        <button style="margin-left:5px"></button></section>
        <section id="spill"><div style="flex:none;width:208px"></div></section>
        <section id="offset"><div style="width:196px"></div></section>
        </main>""")
    errors=page.locator('main').evaluate(METRICS)['errors']
    assert any(r[1]=='buttons' and min(r[3:7])>1 for r in errors),errors
    assert any(r[:2]==['main/spill','box'] and r[2]>1 for r in errors),errors
    assert any(r[:2]==['main/offset','box'] and r[4]>2 for r in errors),errors
    page.close()


with sync_playwright() as pw:

    browser=pw.chromium.launch(executable_path=which('chromium'))
    verify_detector(browser)
    for size in [(568,320),(844,390),(1280,590)]:
        check(browser,*size)
    browser.close()
(OUT/'report.json').write_text(json.dumps(issues,ensure_ascii=False,indent=2))
(OUT/'sizes.json').write_text(json.dumps(sizes,ensure_ascii=False,indent=1))
print('UI audit',sum(map(len,issues.values())),'issues',OUT)
sys.exit(bool(issues))
