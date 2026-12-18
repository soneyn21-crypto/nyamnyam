"""Run with the /play/ URL. Serve non-square test cells in memory only."""
from io import BytesIO
from pathlib import Path
from shutil import which
import json
import sys
from PIL import Image
from playwright.sync_api import sync_playwright
from battle_fixture import install, setup

manifest=json.loads((Path(__file__).parents[1]/'art/fx/skill/index.json').read_text())
manifest['elements']['fire']['impact']={'cols':3,'rows':4,'frames':12}
assets={}
for element in ('fire','ice','earth'):
    for phase,default in manifest['defaults'].items():
        if element=='ice' and phase!='residue':
            continue
        spec=manifest['elements'][element].get(phase,default)
        image=Image.new('RGBA',(32*spec['cols'],20*spec['rows']))
        for k in range(spec['frames']):
            x,y=k%spec['cols']*32,k//spec['cols']*20
            image.paste((k*15,255-k*12,90,255),(x,y,x+32,y+20))
        out=BytesIO()
        image.save(out,'WEBP',lossless=True)
        assets[f'{element}_{phase}.webp']=out.getvalue()

manifest['available']=[Path(name).stem for name in assets]

def serve(route):
    name=route.request.url.split('/')[-1]
    if name=='index.json':
        route.fulfill(json=manifest)
    elif name in assets:
        route.fulfill(body=assets[name],content_type='image/webp')
    else:
        route.fulfill(status=404)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(viewport={'width':844,'height':390})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    install(p)
    p.route('**/art/fx/skill/**',serve)
    setup(p,sys.argv[1])
    p.evaluate('async()=>{await stdBattleFx.skillSheetsReady}')
    result=p.evaluate("""()=>{
      const fx=stdBattleFx,{i,u,e}=equip('gDragon',4);
      let now=performance.now(),jobs=new Map(),serial=0,draws=[];
      performance.now=()=>now;
      window.requestAnimationFrame=f=>{jobs.set(++serial,f);return serial};
      window.cancelAnimationFrame=id=>jobs.delete(id);
      const proto=CanvasRenderingContext2D.prototype,real=proto.drawImage;
      proto.drawImage=function(img,...args){
        if(this.canvas.matches('.skillRangeArt')){
          const [sx,sy,sw,sh,,,w,h]=args,m=this.getTransform();
          if(Math.abs(sw*h-sh*w)>.01)throw Error('stretched');
          draws.push({name:img.src.split('/').pop(),k:sy/sh*img.naturalWidth/sw+sx/sw,
            x:m.e,y:m.f,a:this.globalAlpha});
        }
        return real.call(this,img,...args);
      };
      const check=(v,msg)=>{if(!v)throw Error(msg)};
      function run(element,recipe=false){
        fx.clear();const start=now;
        const area={...skillRange.locate(i,skillRange.describe(dish(u.id),4),player.enemies),kind:'strike',element};
        if(recipe)fx.skillFx({s:player,i,u,target:e,extra:[],skill:'burn'});
        else fx.rangeCast(i,u,area,[e]);
        return ms=>{
          now=start+ms;draws=[];
          const pending=[...jobs.values()];jobs.clear();pending.forEach(f=>f(now));
          return draws;
        };
      }
      for(const [el,frames,recipe] of [['fire',12,false],['earth',16,false],['fire',12,true]]){
        const sample=run(el,recipe);
        function phase(name,t,k){
          const items=sample(t),q=items.at(-1);
          check(q?.name===el+'_'+name+'.webp'&&q.k===k,name+' '+t+' '+JSON.stringify(items));
          return q;
        }
        let source;
        for(let k=0;k<8;k++)source=phase('cast',14*k,k);
        const first=phase('projectile',112,0);
        check(first.x===source.x&&first.y===source.y,'origin');
        const mid=phase('projectile',176,0);
        check(draws.length===5&&draws[0].a<mid.a,'trail');
        const last=phase('projectile',239,7);
        check(Math.hypot(last.x-first.x,last.y-first.y)>10,'travel');
        for(let k=0;k<frames;k++){
          const q=phase('impact',240+(k+.5)*224/frames,k);
          check(Math.hypot(q.x-last.x,q.y-last.y)<5,'target');
        }
        let alpha=2;
        for(let k=0;k<8;k++){
          const q=phase('residue',464+k*16,k);
          check(q.a<alpha,'fade');alpha=q.a;
        }
        check(!sample(600).length&&!document.querySelector('.skillRangeArt'),'cleanup');
      }
      const partial=run('ice');
      check(partial(45).some(q=>q.name==='hit-flash.webp'),'cast fallback');
      check(partial(160).some(q=>q.name==='wp-iceshard.webp'),'projectile fallback');
      check(partial(310).some(q=>q.name==='sk-boss.webp'),'impact fallback');
      check(partial(545).some(q=>q.name==='ice_residue.webp'),'partial');
      const absent=run('water');
      check(absent(35).some(q=>q.name==='sk-boss.webp'),'no delay without sheets');
      const cancelled=run('fire');cancelled(30);fx.clear();
      check(!cancelled(300).length,'cancel');
      return 'PASS 8 + loop/trail + 12/16 + 8, recipe/range, partial/absent, aspect, cleanup';
    }""")
    assert not errors,errors
    print(result)
    browser.close()
