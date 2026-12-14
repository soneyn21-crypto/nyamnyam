"""python3 play/qa/fx_motion.py http://127.0.0.1:8878/play/ [output]"""
from pathlib import Path
from shutil import which
from io import BytesIO
import sys
from PIL import Image, ImageDraw, ImageChops
from playwright.sync_api import sync_playwright
from battle_fixture import install,setup

dest=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parents[1]/'docs/fx_review_1214'
dest.mkdir(exist_ok=True,parents=True)
cases=dict(slash='ex19', thrust='ex03', blunt='ex05', bow='ex38', magic='ex02',
           beam='gDragon', area='ex03', chain='ex02', zone='ex07', pierce='ex05')
# Pin browser animations and animation-frame callbacks to one presentation clock.
clock="""async()=>{
 const now=performance.now.bind(performance);
 let stamp=now()+1000,serial=0;
 const frames=new Map(),timers=new Map(),animations=new Map();
 const animate=Element.prototype.animate;
 Element.prototype.animate=function(...args){
   const a=animate.apply(this,args);a.pause();a.currentTime=0;animations.set(a,stamp);return a;
 };
 performance.now=()=>stamp;
 window.requestAnimationFrame=f=>{frames.set(++serial,f);return serial};
 window.cancelAnimationFrame=id=>frames.delete(id);
 window.setTimeout=(fn,delay=0,...args)=>{timers.set(++serial,{at:stamp+delay,fn,args});return serial};
 window.clearTimeout=id=>timers.delete(id);
 let start=stamp;
 window.advance=ms=>{
   stamp=start+ms;
   for(const [id,t] of timers)if(t.at<=stamp){timers.delete(id);t.fn(...t.args)}
   const jobs=[...frames.values()];frames.clear();
   for(const f of jobs)f(stamp);
   for(const [a,at] of animations){
     if(a.playState==='idle'){animations.delete(a);continue}
     a.currentTime=stamp-at;
     if(a.currentTime>=a.effect.getComputedTiming().endTime){animations.delete(a);a.finish()}
   }
 };
 const real=CanvasRenderingContext2D.prototype.drawImage;
 window.stamps=0;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...v){
   if(this.canvas.matches('.skillRangeArt,.strikeSparks')){
    const [sw,sh]=v.length===8?v.slice(2,4):[img.naturalWidth,img.naturalHeight];
    const [w,h]=v.slice(-2);
    if(Math.abs(w*sh-h*sw)>.01)throw Error('distortion '+img.src);
    stamps++;
   }
   return real.call(this,img,...v);
 };
 const s=player,fx=stdBattleFx;
 window.prepare=(key,id)=>{
   advance(3000);start=stamp+1000;
   pack(5);
   const {u,i}=equip(id,4);
   const ranged=['magic','bow','beam'].includes(key);
   const ds=key==='chain'?[.062,.103,.145,.184,.21]:[ranged?.059:.09,.112,.134,.156,.178];
   const multi=['area','chain','zone','pierce'].includes(key);
   if(!multi)s.enemies.splice(1);
   for(const [j,e] of s.enemies.entries())e.d=ds[j];
   s.time+=1;syncEnemies(s.enemies);paintEnemyMotion(s,1);
   const e=s.enemies[0];
   if(!inUnitRange(i,u,e))throw Error('range '+id);
   window.sample={key,id,i,u,e};
   window.stamps=0;
   document.querySelectorAll('.stdToast').forEach(n=>n.remove());
 };
 window.sampleFrame=n=>{
   const {i,u,e,key,id}=sample,t=n*1000/30;
   if(n===0){
    advance(0);fx.shoot(i,u,e,166.6667);
   }
   if(n>=5&&key==='zone')s.time+=(1/30);
   advance(t);paintEnemyMotion(s,1);
   if(n===5){
    if(['area','zone','pierce'].includes(key)){
     u.rangeEnergy=3500;skillRange.tick(s,.1,false);
     const kind={area:'blast',zone:'zone',pierce:'line'}[key];
     if(!s.shots.some(q=>q.rangeKind===kind))throw Error('missing '+kind);
    }else{
     const q=queueHit(s,i,e,null,null,dealDamage(e,118));
     if(key==='blunt')q.cadence='heavy';
     if(key==='chain'){
      const extra=s.enemies.slice(1);
      for(const v of extra)queueHit(s,i,v,e,'chain',dealDamage(v,120));
      fx.skillFx({s,i,u,target:e,skill:'chain',extra});
     }else fx.impact(i,u,e,key==='blunt'?'burst':'');
    }
    const [ax,ay]=fx.origin(i),[x,y]=fx.point(e);
    const cell=grids[i],sprite=cell.querySelector('.food .piece');
    if(sprite)motionBank.attack(cell,sprite,x-ax,y-ay,id,u.grade);
    syncHits(s);
    if(key==='slash'&&!document.querySelector('[data-art="vfx-slash"]'))throw Error('slash');
    advance(t);
   }
   document.querySelectorAll('.stdToast').forEach(n=>n.remove());
   return stamps;
 };
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(viewport={'width':844,'height':390})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    install(p)
    setup(p,sys.argv[1])
    p.wait_for_function("stdBattleFx.atlas.has('slash')")
    p.wait_for_timeout(450)
    p.evaluate(clock)
    for key,uid in cases.items():
        p.evaluate('args=>prepare(...args)',[key,uid])
        p.wait_for_timeout(160)
        x,y,w,h=(2,46,552,176) if key=='pierce' else (112,46,328,158)
        cols=3 if key=='pierce' else 6
        strip=Image.new('RGB',((w+2)*cols,(h+20)*(18//cols)),'#142132')
        draw=ImageDraw.Draw(strip)
        prev=None
        changes=[]
        for n in range(18):
            stamps=p.evaluate('n=>sampleFrame(n)',n)
            im=Image.open(BytesIO(p.screenshot(clip=dict(x=x,y=y,width=w,height=h)))).convert('RGB')
            if prev is not None:
                changes.append(sum(ImageChops.difference(prev,im).convert('L').histogram()[10:]))
            prev=im
            a,bx=n%cols*(w+2),n//cols*(h+20)
            strip.paste(im,(a,bx+18))
            draw.text((a+5,bx+1),f'{key.upper()}    {n:02d}    {n/30:.3f}s',fill='#e4f1ff')
        assert not errors,errors
        assert stamps>0,(key,stamps)
        assert min(changes[:12])>0,(key,changes)
        print(key,stamps,changes,flush=True)
        strip.save(dest/(key+'.png'))
    b.close()
