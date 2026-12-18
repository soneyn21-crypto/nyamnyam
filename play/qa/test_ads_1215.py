"""python3 play/qa/test_ads_1215.py http://127.0.0.1:8765/play/ [/tmp/ads]
가짜 광고(3초)·보상형 7곳·광고 제거/복원·전면 광고 규칙·방치 보상(8시간·시간 되돌리기 방지)"""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

INIT = """window.stdRankFxInTest=true;window.stdTurnInTest=true;
for(const [k,v] of Object.entries({'tutorial.v1':'done','story.v2':'[]','helper.v1':'off','tour.v1':'done','beta.limits':'on'}))
  localStorage.setItem('nyamnyam.play.'+k,v)"""


def watch_ad(p):
    """가짜 광고가 끝날 때까지 기다렸다가 '보상 받기'."""
    p.wait_for_selector('dialog.adFake[open]')
    p.wait_for_function("document.querySelector('dialog.adFake .adSkip')?.textContent==='보상 받기'")
    p.click('dialog.adFake .adSkip')
    p.wait_for_selector('dialog.adFake', state='detached')


def check(out):
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=which('chromium'))
        ctx = b.new_context(viewport=dict(width=915, height=412), has_touch=True)
        p = ctx.new_page()
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        # 방치 보상: 3시간 전 마지막 기록을 심어 둠
        p.add_init_script(INIT + """;if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');
          const t=Date.now()-3*36e5;localStorage.setItem('nyamnyam.play.ads.idle',JSON.stringify({last:t,max:t}));
          localStorage.setItem('nyamnyam.play.ads.first',String(Date.now()-3*864e5))}""")
        p.goto(sys.argv[1])
        p.wait_for_selector('#boot', state='detached')
        p.set_default_timeout(9000)
        ev = p.evaluate
        assert ev("nyamAds.cfg.adMs") == 3000 and ev("nyamAdProvider.name") == 'fake'
        p.tap('#guest')
        # 6) 방치 보상 팝업
        p.wait_for_selector('dialog.adIdle[open]')
        assert '방치 보상' in p.inner_text('dialog.adIdle')
        p.screenshot(path=str(out / 'idle.png'))
        r = ev("nyamAds.idleReward(20*36e5)")
        assert r['h'] == 8, r   # 최대 8시간
        g0 = ev("stdWallet.gold")
        ev("nyamAds.cfg.adMs=400")
        p.click('#adIdleDouble')
        watch_ad(p)
        p.wait_for_selector('dialog.adIdle', state='detached')
        assert ev("stdWallet.gold") >= g0 + 2 * 120 * 3 - 5
        # 시간 되돌리기: 기록된 최대 시각보다 1시간 이른 시계 → 보상 없음, 기준 다시 셈
        roll = ev("""()=>{const real=Date.now;const s=JSON.parse(localStorage.getItem('nyamnyam.play.ads.idle'));
            s.max=real()+36e5;s.last=real()-5*36e5;localStorage.setItem('nyamnyam.play.ads.idle',JSON.stringify(s));
            const st=nyamAds.idleState();return {rollback:!!st.rollback,last:st.last>=real()-1000}}""")
        assert roll['rollback'] and roll['last'], roll
        # 5) 상점 '무료 보상': 무료 뽑기 3회 · 특가 새로고침 · 광고 제거 · 구매 복원
        p.click('#shopOpen')
        p.click(".stdTabs [data-section=free]")
        p.wait_for_selector('#adShelf #adFreeDraw')
        p.screenshot(path=str(out / 'shop-free.png'))
        tok = ev("collectionLab.state.tokens")
        p.click('#adFreeDraw')
        watch_ad(p)
        assert ev("collectionLab.state.tokens") == tok + 5
        assert ev("nyamAds.left('freeDraw')") == 2
        p.click(".stdTabs [data-section=utility]")
        deals0 = ev("JSON.stringify(nyamAds.deals(false).n)")
        p.click('#adShopRefresh')
        watch_ad(p)
        assert ev("JSON.stringify(nyamAds.deals(false).n)") != deals0
        p.click(".stdTabs [data-section=free]")
        # 광고 중간에 그만 보면 보상 없음
        tok = ev("collectionLab.state.tokens")
        p.click('#adFreeDraw')
        p.wait_for_selector('dialog.adFake[open]')
        p.click('dialog.adFake .adSkip')
        p.wait_for_selector('dialog.adFake', state='detached')
        assert ev("collectionLab.state.tokens") == tok
        # 광고 제거 가짜 구매 → 바로 받기
        p.click(".stdTabs [data-section=money]")
        p.click('#adFreeBuy')
        p.wait_for_function("nyamAds.adFree()")
        p.click(".stdTabs [data-section=free]")
        p.wait_for_selector('#adFreeDraw')
        assert p.inner_text('#adFreeDraw').startswith('바로 받기')
        tok = ev("collectionLab.state.tokens")
        p.click('#adFreeDraw')
        p.wait_for_function(f"collectionLab.state.tokens==={tok + 5}")
        assert not p.locator('dialog.adFake').count()
        # 구매 복원
        ev("nyamAds.setAdFree(false)")
        ev("document.getElementById('adShelf')?.remove()")
        p.click(".stdTabs [data-section=featured]")
        p.click(".stdTabs [data-section=money]")
        p.wait_for_selector('#adRestore')
        p.click('#adRestore')
        p.wait_for_function("nyamAds.adFree()")
        ev("nyamAds.setAdFree(false)")
        p.keyboard.press('Escape')
        p.wait_for_timeout(300)
        # 전투: 3) 교환 +1, 2) 부활, 1) 보상 2배
        p.tap('#deploy')
        p.tap('#soloStart')
        p.wait_for_timeout(600)
        if p.locator('.filmSkip').count():
            p.tap('.filmSkip')
        p.wait_for_function("player&&player.status==='live'&&player.hand")
        ev("player.exchanged=true;render()")
        p.wait_for_selector('#adTrade:not([hidden])')
        p.screenshot(path=str(out / 'trade.png'))
        p.click('#adTrade')
        watch_ad(p)
        assert ev("player.exchanged===false&&player.freeRoll===true&&player.adTrade===true")
        # 부활: 무료 '한 번 더!' 뒤에 광고 부활을 물어봄
        fill = """()=>{const s=player;const lim=defeatLimit();s.enemies=Array.from({length:lim+2},(_,i)=>({hp:10,max:10,d:.5+i*.001,type:'normal',lane:0}));}"""
        ev(fill)
        assert ev("stdBeforeLose(player)")
        assert not ev("!!player.adHold")
        ev(fill)
        ev("window.stdInv && player && (player.stdPotUsed=1)")
        assert ev("stdBeforeLose(player)")
        assert ev("player.adHold===true&&player.status==='live'")
        p.wait_for_selector('dialog.adRevive[open]')
        p.screenshot(path=str(out / 'revive.png'))
        p.click('#adReviveYes')
        watch_ad(p)
        assert ev("!player.adHold&&player.status==='live'")
        # 판 끝 → 보상 2배 버튼
        ev("player.enemies=[];player.status='won';dispatchEvent(new CustomEvent('stdmatchend',{detail:{status:'won',kills:10,wave:3}}));finish()")
        p.wait_for_selector('#adDouble')
        p.screenshot(path=str(out / 'double.png'))
        g0 = ev("stdWallet.gold")
        p.click('#adDouble')
        watch_ad(p)
        assert ev("stdWallet.gold") > g0
        assert ev("player.adDoubled===true")
        # No result-exit ad or repeat grant.
        assert ev("nyamAds.cfg.interstitialEvery === undefined && $('adDouble').disabled")
        ev("close()")
        p.wait_for_timeout(700)
        assert not p.locator('dialog.adFake').count()
        # 4) 출석 2배: 출석 받은 날만
        assert ev("nyamAds.left('attend')") == 1
        assert not errors, errors
        b.close()
    print('ads OK')


if __name__ == '__main__':
    check(Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/ads_1215'))
