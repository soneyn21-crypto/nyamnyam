"""Check real strip rendering, contact, recovery and checksum fallback in the pantry lab."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

url=sys.argv[1].split('?')[0]+'?ingredientDeck=1'
out=Path(sys.argv[2]) if len(sys.argv)>2 else None
if out: out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    for damaged in (False,True):
        p=b.new_page(viewport={'width':844,'height':390},has_touch=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        if damaged:
            p.route('**/raw3-basic-body.webp*',lambda r:r.fulfill(body=b'bad strip',content_type='image/webp'))
        p.goto(url,timeout=45000)
        p.wait_for_selector('#boot',state='detached')
        p.evaluate("beginGame('solo');if(modal)close();playing=false")
        p.wait_for_function("bad=>[1,30,22,...(bad?[]:[3])].every(i=>motionBank.get('raw'+i))",arg=damaged)
        p.evaluate("""()=>{
          const s=player;
          s.hand=[3,1,30,22,7];s.nextSpawn=Infinity;
          [3,1,30,22].forEach((n,i)=>{
            const u=makeUnit(dish('raw'+n),1,0);
            u.cd=.8;s.board[i]=u;
          });
          render()
        }""")
        if damaged:
            p.wait_for_function("()=>grids[0].querySelector('.food .piece')&&!grids[0].querySelector('.rawActor')")
        for width,height in [(568,320),(844,390),(1280,720)]:
            p.set_viewport_size(dict(width=width,height=height))
            p.evaluate('render()')
            sizes=p.eval_on_selector_all('.cell .rawActor','els=>els.map(el=>[el.offsetWidth,el.offsetHeight])')
            print(width,'checksum fallback' if damaged else 'actors',sizes,flush=True)
            assert len(sizes)==4-int(damaged) and min(map(min,sizes))>0
            assert not p.locator('#slots .rawActor').count()
            if out and not damaged:p.screenshot(path=out/f'raw-{width}.png')
        assert not errors,errors
        p.close()
    b.close()
