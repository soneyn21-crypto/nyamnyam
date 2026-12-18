"""Run against a clean local play/ server. No external providers or payments."""
import shutil, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for w,h in [(568,320),(390,844)]:
        page = browser.new_page(viewport=dict(width=w,height=h),has_touch=True)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script("""window.NYAM_RELEASE=true;
            localStorage.setItem('nyamnyam.play.tutorial.v1','done');
            localStorage.setItem('nyamnyam.play.ads.adfree','true');
            localStorage.setItem('nyamnyam.play.fruit.fd2_meta_1','keep')""")
        page.goto(sys.argv[1])
        p=page.wait_for_selector('iframe').content_frame() if h>w else page
        p.wait_for_selector('#boot',state='detached')
        p.tap('#guest')
        p.tap('#shopOpen')
        p.tap('.stdTabs [data-section=free]')
        assert not p.locator('#adShelf .adDeal,#adFreeBuy,#adRestore,#adFreeDraw').count()
        p.tap('.stdTabs [data-section=utility]')
        p.wait_for_selector('#adShelf .adDeal')
        assert p.evaluate(r"""async()=>{
            if(nyamAds.adFree()||nyamAds.provider()||stdWallet.fruitBonus||
                document.querySelector('#adFreeBuy,#adRestore,#adFreeDraw,#fruitStart,#fruitSheet')||
                performance.getEntriesByType('resource').some(x=>/\/(fruit(-store)?|modes)\.(js|css)/.test(x.name)))return false;
            const tickets=nyamSys.state.tickets;
            if(nyamSys.fakeBuy("pass")||nyamSys.fakeBuy("tickets100")||
                nyamSys.state.pass.premium||nyamSys.state.tickets!==tickets)return false;
            let count=0;
            const take=()=>nyamAds.rewarded('freeDraw',()=>count++);
            if(await take())return false;
            window.nyamAdProvider={showRewarded:async()=>{throw Error('offline')}};
            if(await take())return false;
            window.nyamAdProvider.showRewarded=async()=>false;
            if(await take()||count||nyamAds.left('freeDraw')!==3)return false;
            window.nyamAdProvider.showRewarded=async()=>true;
            await Promise.all([take(),take()]);
            return count===1&&nyamAds.left('freeDraw')===2&&
                localStorage.getItem('nyamnyam.play.fruit.fd2_meta_1')==='keep'
        }""")
        assert not errors,errors
        print('PASS',w,h)
        page.close()
    browser.close()
