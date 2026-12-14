"""Check the actual shelf, preview, purchase and settled inventory in a disposable session."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright


def check(browser, w, h):
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=True)
    p.set_default_timeout(12000)
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1], timeout=45000)
    p.wait_for_selector('#boot', state='detached', timeout=45000)
    p.tap('#guest')
    p.tap('#shopOpen')

    def tab(name):
        p.tap(f'.stdTabs [data-section="{name}"]')

    def confirm(product, name, amount, preview=False):
        card = p.locator(f'.stdCard[data-id="{product}"]')
        if preview:
            card.locator('.stdArt').tap()
            if p.is_visible('#shopDetail'):
                p.tap('#shopDetail .stdPrimary')
            else:
                p.tap('.srBuy')
        else:
            card.locator('.stdPrice').tap()
        p.wait_for_selector('#buySheet[open]')
        assert p.locator('.stdCard.picked').get_attribute('data-id') == product
        assert p.locator('.stdRoom').get_attribute('data-id') == product
        assert p.text_content('.srName') == p.text_content('#confirmName') == name
        assert p.get_attribute('#buySheet','data-id') == product
        assert p.inner_text('#confirmCost').startswith(amount+' 사용')

    before = p.evaluate('[stdWallet.gold,stdWallet.cash]')
    tab('utility')
    confirm('i-startcoin','든든한 장바구니','150 골드',True)
    p.tap('#cancelBuy')
    if p.is_visible('#shopDetail'):
        p.tap('#shopDetail > button:last-child')
    confirm('i-charm','행운 부적','250 골드')
    p.tap('#confirmBuy')
    assert '행운 부적' in p.inner_text('.rewardShow')
    p.tap('.rewardShow')
    assert p.evaluate('[stdInv.get("startcoin"),stdInv.get("charm")]') == [0,1]
    tab('skin')
    confirm('honey','황금 재료 카드','200 다이아')
    p.tap('#cancelBuy')
    tab('utility')
    tab('skin')
    if p.is_visible('.stdRoom'):
        p.tap('[data-id=honey] .stdArt')
    confirm('ruby','루비 재료 카드','300 다이아')
    p.tap('#confirmEquip')
    assert '루비 재료 카드' in p.inner_text('.rewardShow')
    assert p.evaluate('document.body.dataset.cardsSkin') == 'ruby'
    assert p.evaluate('[stdWallet.gold,stdWallet.cash]') == [before[0]-250,before[1]-300]
    p.close()
    print('PASS selection', w, flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for size in [(844,390),(568,320),(1280,590)]:
        check(browser,*size)
    browser.close()
