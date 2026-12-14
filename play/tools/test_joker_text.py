"""Live Joker text, durations and geometry. Pass a local play/ URL."""
from shutil import which
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("""window.stdTurnInTest=true;
        localStorage.setItem('nyamnyam.play.tutorial.v1','done');
        localStorage.setItem('nyamnyam.play.story.v2','["opening:1"]')""")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot', state='detached')
    page.click('#guest')
    page.evaluate("""()=>{
        beginGame('solo', false, false, 1);
        if(modal) close();
        playing=false;
        nextOffer=s=>s.offer;
    }""")
    for width, height in [(568,320), (844,390), (1280,590), (390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        issues = page.evaluate("""async()=>{
            const issues=[];
            const frame=()=>new Promise(requestAnimationFrame);
            for(const n of [3,4]){
                player.chef=makeChef(n===4?'loki':'none');
                for(let a=0;a<JOKERS.length;a+=n){
                    if(modal)close();
                    const choices=JOKERS.slice(a,a+n);
                    player.offer={event:{id:'wave4',label:'4웨이브 도달'},choices};
                    maybeJoker();
                    await frame();await frame();await frame();
                    const cards=[...document.querySelectorAll('#dialog [data-joker-id]')];
                    if(cards.length!==choices.length)throw Error('Missing cards');
                    for(const card of cards){
                        const k=card.querySelector('.jokerKeyword'), r=k.getBoundingClientRect();
                        if(!r.width||!r.height||/재료 받기|무료 구매|코인/.test(card.innerText+card.title))
                            issues.push([n,card.dataset.jokerId,card.innerText]);
                        for(const row of k.children){
                            const b=row.getBoundingClientRect();
                            if(b.top<r.top-1||b.bottom>r.bottom+1||b.width>r.width+1||
                               b.height>parseFloat(getComputedStyle(row).fontSize)*1.25)
                                issues.push([n,card.dataset.jokerId,row.innerText,b.width,b.height,r.width,r.height]);
                        }
                    }
                }
            }
            return issues;
        }""")
        print(width, height, len(issues), issues[:8], flush=True)
        assert not issues, issues
    assert not errors, errors
    browser.close()
