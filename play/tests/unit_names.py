"""Check the live registry, summon label and combat drag. Pass play URL and optional screenshot directory."""
import json, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

table=json.loads(Path(__file__).parents[1].joinpath('unit-names.json').read_text())
assert len(table)==212 and len({name.replace(' ','') for row in table.values() for name in row['names']})==636
for row in table.values():
    if row['source']=='vote':
        assert row['votes'].count(row['winner'])>=2

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(viewport={'width':915,'height':412},has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("""window.stdTurnInTest=true;
      const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      for(const [k,v] of Object.entries({'power.v1':'low','tutorial.v1':'done','story.v2':'["opening:1"]','autoMerge.v1':'off','helper.v1':'off'}))
        localStorage.setItem('nyamnyam.play.'+k,v);""")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    ev=p.evaluate
    def shot(name):
        if len(sys.argv)>2:
            p.wait_for_timeout(220)
            p.screenshot(path=Path(sys.argv[2])/(name+'.png'))
    print(ev("""table=>{
      beginGame('solo');if(modal)close();paused=playing=ended=modal=false;
      document.querySelectorAll('dialog[open]').forEach(d=>d.close());
      dish('roastCarrot');
      for(const [id,r] of dishIndex){
        if(id.startsWith('raw')){if(foodMonsterName(id)!==r.name)throw Error(id); continue}
        const row=table[id];
        if(!row||r.name!==row.recipe)throw Error(id+' '+r.name);
        for(let g=1;g<=9;g++){
          if(foodMonsterName(id,g)!==row.names[g>=6?2:g>=3?1:0])throw Error(id+g);
        }
      }
      const s=player;s.board.fill(null);s.stageNo=5;s.levelNo=7;s.cooks=3;
      s.hand=[3,3,3,2,5];render();
      return [dishIndex.size,options(s).map(r=>r.id),$('cook').textContent];
    }""",table),flush=True)
    p.wait_for_timeout(500)
    assert ev("document.getElementById('cook').textContent.includes('캐롯레인저') && !document.getElementById('cook').textContent.includes('당근구이')")
    assert ev("Array.from(dishIndex.values()).filter(r=>r.highGrade).length===16")
    assert ev("cardPresentation.faceFor(dish('roastCarrot'),'SSR',false,false,4).textContent.includes('캐롯레인저')")
    shot('summon')
    coords=ev("""()=>{
       const s=player;s.board[0]=makeUnit(dish('kimbap'),4,0);s.board[20]=makeUnit(dish('roastCarrot'),4,0);
       s.board[20].cd=1;s.nextSpawn=Infinity;
       stdTurn.start();playing=true;render();
       window.balanceQA=s.coins;
       return grids.map(el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
    }""")
    print(ev("[stdTurn.phase,battleClockActive(),grids[20].title,inUnitRange(0,player.board[0],{d:.04})]"),errors,flush=True)
    p.mouse.move(*coords[0]);p.mouse.down()
    p.mouse.move(coords[0][0]+5,coords[0][1])
    assert not p.locator('.unitDragGhost').count()
    p.mouse.move(*coords[20],steps=4)
    shot('fight-range')
    assert ev("dragRange?.index===20 && $('rangeArea').getBBox().width>0 && !!document.querySelector('.unitDragGhost')")
    p.mouse.up()
    shot('fight-swap')
    assert ev("""player.board[20]?.id==='kimbap' && player.board[20].cd===.3 &&
      !inUnitRange(20,player.board[20],{d:.04}) && player.board[0]?.cd===1 && !dragRange && selected===-1""")
    p.mouse.move(*coords[0]);p.mouse.down();p.mouse.move(*coords[3]);p.mouse.up()
    assert ev("!player.board[0] && player.board[3]?.id==='roastCarrot' && player.coins===balanceQA && !modal")
    ev("selected=3;render();$('inspect').onclick()")
    shot('inspect')
    assert '캐롯레인저' in p.locator('#overlay').inner_text()
    ev("close();stdGachaFx([{id:'roastCarrot',form:4}],['SSR'])")
    assert p.locator('.gfxFace strong').text_content()=='캐롯레인저'
    p.locator('.gfxOk').wait_for(state='visible',timeout=10000)
    shot('gacha')
    assert not errors,errors
    browser.close()
