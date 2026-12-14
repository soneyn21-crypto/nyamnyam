"""Capture preview-only battle comparisons against a local repository server."""
import base64
import io
import sys
from pathlib import Path
from shutil import which

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

from battle_fixture import install, setup

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs/pixel_test_1214'
sys.path.insert(0, str(ROOT / 'tools'))
from pixelize import pixelize

UNITS = ['friedEgg', 'roastCarrot', 'steak', 'grilledFish', 'pasta', 'sushi']


def reference():
    source = Image.open(ROOT / 'evo-food-r02.webp')
    result = Image.new('RGB', (4*120, 3*120), '#c2cf87')
    for i in range(4):
        column = source.crop((160*i, 0, 160*(i+1), 480))
        strip = pixelize(column, size=24, colors=24, scale=5)
        result.paste(strip, (i*120, 0), strip)
    result.save(OUT / 'reference.png')


def capture(page, url, name):
    page.clock.install()
    install(page)
    setup(page, url)
    page.add_style_tag(content='.stdToast{display:none!important}')
    page.evaluate("""units=>{
      const s=player;
      localStorage.setItem('nyamnyam.play.elite.intro.v1','1');
      s.board.fill(null);s.enemies=[];s.cooks=6;
      for(let j=0;j<18;j++){
        const row=Math.floor(j/6);
        s.board[row*7+j%6]=makeUnit(dish(units[j%6]),[1,3,6][row],0);
      }
      for(const [j,type] of ['normal','normal','normal','boss','normal'].entries()){
        spawn(s,type);s.enemies.at(-1).d=[.93,.32,.78,.395,.69][j];
        if(j===3)s.enemies.at(-1).lane=-.072;
        if(j===4)Object.assign(s.enemies.at(-1),{elite:'iron',lane:-.034});
      }
      render();syncEnemies(s.enemies);paintEnemyMotion(s,1);
    }""", UNITS)
    page.get_by_text('건너뛰기').filter(visible=True).first.click()
    page.wait_for_timeout(2700)
    page.clock.pause_at(page.evaluate('Date.now()+500')/1000)
    actors = page.evaluate("""()=>{
      document.querySelectorAll('.stdToast').forEach(n=>n.remove());
      document.getAnimations().forEach(a=>a.pause());
      window.previewActors=[...grids.flatMap(g=>[...g.querySelectorAll('.food .evoActor')]),
          ...player.enemies.map(e=>mobNodes.get(e).sprite)];
      return previewActors.map(n=>[getComputedStyle(n).backgroundImage.split('/').pop().split('"')[0],
          Number(n.dataset.evoForm||0),n.offsetWidth]);
    }""")
    assert len(actors) == 23
    print(actors[18:])
    for j, (file, row, _) in enumerate(actors[:18]):
        assert file == f'evo-hq-r08-{UNITS[j%6]}.webp' and row == j//6
    images = []
    cache = {}
    for file, row, width in actors:
        src = ROOT / file
        frames = 3
        if file.startswith('48-mob-'):
            src = ROOT / 'art/mob' / file[7:]
            frames = 1
        elif file.startswith('boss-'):
            src = ROOT / 'art' / file
            frames = 1
        size = width // 2
        if (file, size) not in cache:
            sheet = pixelize(Image.open(src), size, 24, 2, frames)
            assert len(sheet.getcolors()) <= 25 and {c for _, c in sheet.getchannel('A').getcolors()} == {0, 255}
            cache[file, size] = sheet
        side = size * 2
        frame = cache[file, size].crop((0, row*side, side, (row+1)*side))
        buf = io.BytesIO()
        frame.save(buf, 'PNG')
        images.append('data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode())
    page.screenshot(path=OUT / f'{name}_art.png')
    page.evaluate("""async images=>{
      await Promise.all(images.map(async(src,i)=>{
        const im=new Image();im.src=src;await im.decode();
        const actor=previewActors[i],style=actor.style;
        const shadow=document.createElement('span');
        shadow.style.cssText='position:absolute;pointer-events:none;border-radius:50%;background:#32162958;'+
          'width:'+Math.round(im.width*.56)+'px;height:'+Math.ceil(im.width*.11)+'px;'+
          'left:'+(actor.offsetLeft+actor.offsetWidth*.5)+'px;top:'+
          (actor.offsetTop+actor.offsetHeight*.89)+'px;transform:translate(-50%,-50%)';
        actor.before(shadow);
        for(const [k,v] of Object.entries({backgroundImage:'url('+src+')',
            backgroundPosition:'center',backgroundSize:im.width+'px '+im.height+'px',
            backgroundRepeat:'no-repeat',imageRendering:'pixelated'}))
          style.setProperty(k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),v,'important');
      }));
    }""", images)
    page.evaluate('''()=>{
      for(const n of previewActors)if(!getComputedStyle(n).backgroundImage.includes('data:image/png'))throw Error('missing pixel');
      for(const n of previewActors.slice(12,18)){
        const id=n.dataset.evoSpecies;
        if(highKitchen.portrait(id)||!summonCine.fallbackArt(id,6).includes('data-evo-form="2"'))throw Error('portrait '+id);
        if(!summonCine.eligible({id,grade:6})||summonCine.hasPose(id,6))throw Error('check pose '+id);
        const anim=summonCine.strike(n,10,5,id,6);
        anim.pause();anim.currentTime=80;
        if(!getComputedStyle(n).backgroundImage.includes('data:image/png'))throw Error('strike '+id);
        anim.cancel();
      }
    }''')
    page.screenshot(path=OUT / f'{name}_pixel.png')
    page.evaluate('''()=>{
      const layer=document.createElement('div');
      layer.id='pixelMapFilter';
      layer.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:-1;filter:blur(1px) saturate(.9)!important';
      const field=document.querySelector('#field');
      layer.style.background=getComputedStyle(field).background;
      field.prepend(layer);
    }''')
    page.screenshot(path=OUT / f'{name}_soft.png')
    page.evaluate("document.querySelector('#pixelMapFilter').remove()")
    if name == 'landscape':
        page.evaluate("""()=>{
          for(const e of player.enemies.slice(1,3)){
            const i=player.board.findIndex((u,i)=>u&&inUnitRange(i,u,e));
            if(i>=0)stdBattleFx.impact(i,player.board[i],e,'chain');
          }
          stdBattleFx.paint();
          for(const a of document.getAnimations())if(a.playState==='running'){
            a.pause();a.currentTime=85;
          }
        }""")
        page.screenshot(path=OUT / 'landscape_mix.png')
    for a,b in [('art','pixel'),('pixel','soft')] + ([('pixel','mix')] if name=='landscape' else []):
        diff = ImageChops.difference(*[Image.open(OUT / f'{name}_{k}.png') for k in (a,b)])
        print(name, a, b, diff.getbbox())
        assert diff.getbbox()


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True, parents=True)
    reference()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        for label, w, h in [('landscape',844,390), ('portrait',390,844)]:
            page = browser.new_page(viewport={'width': w, 'height': h})
            capture(page, sys.argv[1], label)
            page.close()
        browser.close()
