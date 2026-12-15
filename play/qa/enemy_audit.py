"""Check all solo skins, both compact resolutions and DOM/crowd identity."""
import sys
from pathlib import Path
from hashlib import sha256
from shutil import which
from PIL import Image
from playwright.sync_api import sync_playwright
from battle_fixture import install,setup

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(viewport={'width':844,'height':390})
    install(p)
    setup(p,sys.argv[1])
    pools=p.evaluate("""()=>{
      const s=player,out={};
      const actors=['normal','fast','armor','split','child'].map(type=>({type}));
      for(const elite of Object.keys(eliteMobs.types))actors.push({type:'normal',elite});
      for(const a of actors){
        const key=a.elite||'base-'+a.type,skins=new Set();
        for(let stage=1;stage<=10;stage++)for(let level=1;level<=30;level++){
          s.stageNo=stage;s.levelNo=level;
          const group=new Set();
          for(let uid=1;uid<=3;uid++){
            const path=mobVariant({...a,uid});
            if(!path)throw Error(key);
            skins.add(path);group.add(path);
          }
          if(group.size!==(a.elite?1:3))throw Error('duplicate '+key);
        }
        out[key]=[...skins].sort();
      }
      s.stageNo=1;s.levelNo=1;
      pack(actors.length);
      s.enemies.forEach((e,i)=>Object.assign(e,actors[i]));
      syncEnemies([]);syncEnemies(s.enemies);
      for(const e of s.enemies){
        const bg=mobNodes.get(e).sprite.style.backgroundImage;
        if(e.type==="fast"&&mobNodes.get(e).layers?.every(img=>img.src.includes("/enemy-fast-")))continue;
        if(!bg.includes(stdPower.asset(mobVariant(e))))throw Error('DOM '+e.type+' '+bg);
      }
      const group=s.enemies.slice();
      for(let j=0;j<40;j++)spawn(s,'normal');
      syncEnemies(s.enemies);
      for(const e of group){
        const slot=crowdPool.find(n=>n.enemy===e);
        if(!slot?.img.src.endsWith(stdPower.asset(mobVariant(e))))throw Error('crowd '+e.type);
      }
      return out;
    }""")
    b.close()
root=Path(__file__).resolve().parents[1]
for size in (0,48,96):
    ids={}
    for kind,paths in pools.items():
        for path in paths:
            src=root/path if not size else root/'compact'/f'{size}-mob-{Path(path).name}'
            with Image.open(src) as im:
                digest=sha256(im.convert('RGBA').tobytes()).hexdigest()
                assert digest not in ids,(src,ids.get(digest))
                ids[digest]=src
    print(size or 'original',len(ids),'unique')
