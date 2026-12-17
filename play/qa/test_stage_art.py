"""Compare stage art with the adventure map selection in both rendering modes."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page()
    page.goto(sys.argv[1])
    page.wait_for_selector("#boot", state="detached")
    page.evaluate("beginGame('solo')")
    for width,height in [(568,320),(915,412),(1280,720)]:
        page.set_viewport_size(dict(width=width,height=height))
        errors = page.evaluate("""async()=>{
          const errors=[], terrain=document.querySelector('#myArena .stageTerrain');
          for(const low of [false,true]){
            document.documentElement.classList.toggle('lowPower',low);
            for(let w=1;w<=40;w++){
              const {world,mapFile}=nyamSys.battleStage(w,1);
              if(mapFile!=='map2-'+w+'.webp') errors.push(['reused world',w,mapFile]);
              if(innerWidth===568){
                const img=new Image();
                img.src=(low?'compact/':'')+mapFile;
                try{await img.decode()}catch{errors.push(['missing',img.src])}
              }
              document.body.dataset.stage=world;
              if(w>10) document.body.dataset.sysMap=mapFile.replace('.webp','');
              const css=getComputedStyle(terrain);
              if(!css.borderImageSource.includes('/'+mapFile+'"')||
                (css.backgroundImage!=='none'&&!css.backgroundImage.includes('/'+mapFile+'"')))
                errors.push([low,w,mapFile,css.borderImageSource,css.backgroundImage]);
              nyamSysBattle.stop();
              if(document.body.dataset.sysMap)throw Error('stale adventure map');
            }
          }
          return errors;
        }""")
        assert not errors, (len(errors),errors[:2])
        print(width, "40 worlds x 2 modes OK")
