"""Check the six-reward solo result at mobile landscape sizes."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for status in ['won','lost']:
        p = browser.new_page(viewport=dict(width=780,height=360),has_touch=True)
        p.add_init_script("window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        p.goto(sys.argv[1])
        p.wait_for_selector('#boot',state='detached')
        p.click('#guest')
        p.wait_for_selector('#shopOpen')
        p.evaluate("""status=>{
          beginGame('solo',false,false,1);if(modal)close();
          Object.assign(player,{cooks:4,chef:makeChef('loki'),wave:8,kills:4224,peakEnemies:105,time:180,status});
          dispatchEvent(new CustomEvent('stdmatchend',{detail:{status,kills:4224,wave:8}}));finish();
        }""", status)
        p.wait_for_selector('.stdGainRow .f2OrderGain')
        if status=='won':
            p.wait_for_selector('#adDouble')
        # Fill any rewards missing on a fresh test account for the full grid.
        p.evaluate("""()=>{
          const row=document.querySelector('.stdGainRow');
          for(const [name,val] of [['뽑기권','+12장'],['영웅 EXP','+30']]){
            if(row.innerText.includes(name))continue;
            const cell=document.createElement('span');cell.dataset.reward=name;
            cell.innerHTML='<small>'+name+'</small><strong>'+val+'</strong>';row.append(cell);
          }
        }""")
        p.wait_for_timeout(1500)
        for w,h in [(568,320),(780,360),(915,412),(1280,720)]:
            p.set_viewport_size(dict(width=w,height=h))
            p.wait_for_timeout(250)
            assert p.eval_on_selector('#dialog',"""d=>{
              const items=[...d.querySelectorAll('.stdGainRow>span,.options button,#adDouble,.r16Gains,.stdStars')];
              const rects=items.map(e=>e.getBoundingClientRect());
              return d.scrollHeight<=d.clientHeight+1 && d.scrollWidth<=d.clientWidth+1 &&
                rects.every((r,i)=>r.width>0 && r.top>=0 && r.bottom<=innerHeight &&
                  rects.slice(i+1).every(q=>r.right<=q.left||q.right<=r.left||r.bottom<=q.top||q.bottom<=r.top));
            }"""), (status,w,h)
            print('PASS',status,w,h)
        if status=='lost':
            p.wait_for_selector('.growGuide[open]')
            p.tap('.growthBack')
        p.tap('.resultInfo')
        assert '보스 주문' in p.inner_text('.resultDetails')
        p.tap('.resultDetails button')
        p.close()
    browser.close()
