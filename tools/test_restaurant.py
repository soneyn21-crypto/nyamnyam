"""Disposable mobile touch session. No live checkout, account or store transactions."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.beta.limits','on')")
    def shot(name):
        if len(sys.argv)>2:
            p.screenshot(path=Path(sys.argv[2])/f'{name}.png')
    def load():
        p.goto(sys.argv[1],timeout=45000)
        p.wait_for_selector('#boot',state='detached',timeout=30000)
        assert p.inner_text('#liveBuildMarker')==p.text_content('.top .tag')
        if p.locator('#guest').is_visible():p.tap('#guest')
        p.wait_for_selector('#shopOpen',timeout=8000)
    p.set_default_timeout(6000)
    load()
    shot('lobby')
    p.tap('#shopOpen')
    shot('store')
    for w,h in [(844,390),(568,320),(915,412)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.tap('#themeOpen')
        assert p.locator('#themeList button').count()==11
        for i in range(11):
            choice=p.locator('#themeList button').nth(i)
            choice.tap()
            assert choice.get_attribute('aria-pressed')=='true'
        assert p.evaluate("document.body.dataset.restUi==='house'&&document.querySelector('#terrace').dataset.restUi==='street'")
        assert p.evaluate("""()=>['#terrace','#themeList','#themeWear','#themeCancel'].every(sel=>{
          const el=document.querySelector(sel),r=el.getBoundingClientRect();
          return el.scrollWidth<=el.clientWidth+1&&r.right<=innerWidth+1&&r.left>=0
        })"""),w
        shot('palette-'+str(w))
        p.tap('#themeCancel')
        assert p.evaluate("document.body.dataset.restMap==='house'")
    p.set_viewport_size(dict(width=375,height=812))
    p.tap('#themeOpen')
    p.tap('[data-theme=paris]')
    shot('portrait-palette')
    p.tap('#themeCancel')
    p.tap('#store form button')
    # 12-14 세로 지원(D7): 세로에서도 로비가 보이면 회전 안내 대신 로비 상점 버튼으로 연다.
    p.tap('#portraitStore' if p.is_visible('#portraitStore') else '#shopOpen')
    p.tap('.stdFind')
    p.fill('#shopSearch','황금 재료')
    p.tap('.stdArt')
    p.tap('#shopDetail > button:last-child')
    shot('portrait-shop')
    p.tap('#store form button')
    p.set_viewport_size(dict(width=915,height=412))
    p.tap('#shopOpen')
    p.evaluate("restTheme.own('tuscany');restTheme.own('monte')")  # 맵 스킨은 상점 구매 후 적용
    p.tap('#themeOpen')
    p.select_option('#themeScope','map')
    p.tap('[data-theme=tuscany]')
    p.select_option('#themeScope','ui')
    p.tap('[data-theme=monte]')
    p.tap('#themeWear')
    assert p.evaluate("document.body.dataset.restMap==='tuscany'&&document.body.dataset.restUi==='monte'")
    p.tap('.stdFind')
    p.fill('#shopSearch','황금 재료')
    p.tap('.stdArt')
    if p.is_visible('.stdShowMore'): p.tap('.stdShowMore')  # 12/13 쇼룸: 그림을 누르면 미리보기, 상세는 '상세 보기'
    p.tap('#shopDetail .shopWish')
    assert '실제 결제' in p.inner_text('#shopDetail')
    p.tap('#shopDetail > button:last-child')
    p.tap('button[aria-label="황금 재료 카드 200 다이아"]')
    p.tap('#cancelBuy')
    assert p.evaluate("document.querySelector('.stdCoin[data-currency=cash]').textContent.startsWith('300')")
    p.tap('button[aria-label="황금 재료 카드 200 다이아"]')
    p.tap('#confirmEquip')
    assert p.evaluate("document.body.dataset.cardsSkin==='honey'&&document.querySelector('.stdCoin[data-currency=cash]').textContent.startsWith('100')")
    p.fill('#shopSearch','꿀단지')
    p.tap('.stdArt')
    if p.is_visible('.stdShowMore'): p.tap('.stdShowMore')  # 12/13 쇼룸: 그림을 누르면 미리보기, 상세는 '상세 보기'
    p.tap('#shopDetail .shopWish')
    p.tap('#shopDetail > button:last-child')
    p.fill('#shopSearch','')
    for cat in ['theme','featured','owned','hero','skill','accessory','utility','bundle','money','free','gift']:
        p.select_option('#shopCategory',cat)
        assert p.locator('#shelf article').count(),cat
    load()
    assert p.evaluate("document.body.dataset.restMap==='tuscany'&&document.body.dataset.restUi==='monte'&&document.body.dataset.cardsSkin==='honey'")  # 12/13: 산 외형·장착은 이제 저장됨
    p.tap('#shopOpen')
    p.tap('.stdFind')
    p.tap('#shopWishes')
    assert p.locator('#shelf article').count()==2
    shot('wishlist')
    p.tap('#store form button')
    p.evaluate("beginGame('solo');if(modal)close();playing=false;render()")
    def state():
        return p.evaluate("""()=>[player.seed,player.coins,player.time,...[...document.querySelectorAll('#field,#grid .cell')].map(n=>{
          const r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height]
        })]""")
    before=state()
    assert len(before)==3+1+7*3  # player values, field and all board cells
    shot('equipped')
    p.evaluate("$('shopOpen').click()")
    p.tap('#themeOpen')
    p.tap('#themeReset')
    p.tap('#themeWear')
    p.tap('#store form button')
    assert state()==before
    assert p.evaluate("document.body.dataset.restMap==='house'&&document.body.dataset.restUi==='house'")
    shot('restored')
    p.evaluate("localStorage.setItem('nyamnyam.play.restaurant.v1',JSON.stringify({ui:'unknown',map:'legacy'}))")
    load()
    assert p.evaluate("document.body.dataset.restMap==='house'&&document.body.dataset.restUi==='house'")
    assert not errors,errors
    print('PASS theme preview, map and UI, restore, wishlist, trial, 21 cells unchanged')
    b.close()
