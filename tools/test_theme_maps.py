"""Compare all lighting presets to an unmodified layout, including trial garden."""
len_themes=11
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import sys

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport=dict(width=844,height=390),has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("beginGame('solo');if(modal)close();playing=false;render()")
    for size in ((568,320),(844,390),(1280,720)):
        page.set_viewport_size(dict(width=size[0],height=size[1]))
        result=page.evaluate("""()=>{
          const s=player,field=$('field'),expected=new Map(),paints=new Set();
          const sample=world=>{
            s.stageNo=world||2;
            document.body.dataset.stage=s.stageNo;
            if(world)delete document.body.dataset.fieldSkin;
            else document.body.dataset.fieldSkin='garden';
            paintStageEdges(s.stageNo,3,'solo');render();
            const art=getComputedStyle(field).backgroundImage;
            return JSON.stringify([s.time,s.seed,s.coins,s.board,s.kills,art,
              Array.from({length:41},(_,i)=>pos(i/40)),grids.map(n=>{
                const r=n.getBoundingClientRect();
                if(!n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))throw Error('blocked');
                return [r.x,r.y,r.width,r.height];
              })]);
          };
          for(let i=0;i<=10;i++)expected.set(i,sample(i));
          for(const t of restTheme.list())restTheme.own(t.id);
          for(const option of $('themeList').children){
            $('shopOpen').click();$('themeOpen').click();option.click();
            if($('themeWear').disabled)$('themeCancel').click();else $('themeWear').click();
            $('store').close();
            const layer=getComputedStyle(field,'::after');
            if(layer.pointerEvents!=='none')throw Error('interactive overlay');
            paints.add(layer.backgroundImage);
            for(let i=0;i<=10;i++)if(expected.get(i)!==sample(i))throw Error('changed '+option.dataset.theme+' '+i);
          }
          return paints.size;
        }""")
        assert result==len_themes,(size,result)
        print(size,'7 palettes x 11 maps unchanged',flush=True)
    page.route('**/themes.js*',lambda req:req.abort())
    page.route('**/restaurant.css*',lambda req:req.abort())
    page.reload()
    page.wait_for_selector('#boot',state='detached')
    assert not page.locator('#themeOpen').count()
    page.evaluate("beginGame('solo');if(modal)close();playing=false;render()")
    page.tap('#quickDraw')
    assert page.evaluate('player.hand.length===5')
    assert not errors,errors
    print('PASS optional theme load failure')
    browser.close()
