"""Verify all live card summaries at the actual button sizes, including Loki."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(viewport=dict(width=568,height=320),has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    run=p.evaluate
    run("beginGame('solo');if(modal)close();setImpactOption('jokerReveal',false)")
    p.reload()
    p.wait_for_selector('#boot',state='detached')
    run("beginGame('solo');if(modal)close();player.coins=997;player.wave=4;player.time=108;playing=false")
    assert not run('impactPrefs.jokerReveal')
    for w,h in [(568,320),(667,375),(844,390),(915,412),(1280,720)]:
        p.set_viewport_size(dict(width=w,height=h))
        issues=run("""()=>{
          const issues=[],original=nextOffer;nextOffer=s=>s.offer;
          for(const n of [3,4]){
            player.chef=makeChef(n===4?'loki':'none');
            for(let a=0;a<JOKERS.length;a+=n){
              if(modal)close();
              const choices=JOKERS.slice(a,a+n);
              player.offer={event:{id:'wave4',label:'4웨이브 도달'},choices};
              maybeJoker();
              const cards=[...document.querySelectorAll('#dialog [data-joker-id]')];
              const box=$('dialog').getBoundingClientRect();
              if(cards.length!==n)throw Error('count');
              cards.forEach((card,i)=>{
                const r=card.getBoundingClientRect(),k=card.querySelector('.jokerKeyword'),t=k.getBoundingClientRect();
                if(card.disabled||card.dataset.jokerId!==choices[i].id||Math.abs(cards[0].getBoundingClientRect().top-r.top)>1||
                   t.bottom>r.bottom+1||r.bottom>box.bottom+1||r.top<0||r.right>innerWidth+1||
                   k.scrollWidth>k.clientWidth+1||card.scrollHeight>card.clientHeight+2||
                   !card.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
                  issues.push([n,choices[i].id,card.scrollHeight-card.clientHeight,Math.round(t.bottom-r.bottom),card.dataset.jokerId,k.scrollWidth-k.clientWidth,r.top,r.bottom-box.bottom]);
              });
            }
          }
          nextOffer=original;return issues;
        }""")
        print(w,h,issues,flush=True)
        if len(sys.argv)>2:p.screenshot(path=Path(sys.argv[2])/f'tarot-{w}.png')
        assert not issues
    assert '+200코인' in p.inner_text('[data-joker-id=royalFeast] .jokerKeyword')
    p.tap('[data-joker-id=royalFeast]')
    assert run("!modal&&player.coins===999&&player.freezeTime===8&&player.boostUntil===124&&!player.freeRoll&&!player.joker")
    assert not run("eligible(player).some(j=>j.id==='riskCoin')")
    assert not errors,errors
    print('PASS 36 IDs x 3/4, skip stored, one selection, wallet and risk cap')
    browser.close()
