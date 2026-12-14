"""python tests/summon_tips.py PLAY_URL [SCREEN_DIR]  (Chromium, Playwright, Pillow)"""
from io import BytesIO
from pathlib import Path
import shutil
import sys
from PIL import Image
from playwright.sync_api import sync_playwright
from swarm import open_game

INIT = """async()=>{
 playing=false;
 await motionBank.curvesReady;
 await Promise.all(['hiddenTteok','curry'].flatMap(id=>['ready','slash','finish'].map(key=>{
  const img=new Image();img.src='art/pose/'+id+'-'+key+'.webp';return img.decode();
 })));
 window.startScene=async(id,grade,band,short)=>{
  summonCine.cancel();document.querySelector('.stdCine')?.remove();
  const schedule=window.setTimeout,jobs=[];
  window.setTimeout=(fn,ms,...args)=>{jobs.push({fn,ms,args});return -1};
  try{
   if(band)stdCutInTest('로열 스트레이트 플러시',false,{id,grade});
   else summonCine.show({id,grade},grids[7],null,new WeakMap(short?[[player,new Set([id])]]:[]));
  }finally{window.setTimeout=schedule}
  const root=document.querySelector(band?'.stdCine':'.summonScene');
  const host=root.querySelector(band?'.cineArt':'.scHero');
  const scene=root.getAnimations({subtree:true});
  for(const a of scene)a.pause();
  const delay=band?550:short?110:1040;
  const duration=short?260:640;
  const job=jobs.find(j=>j.ms===delay);
  if(!job)throw Error('missing reveal '+id);
  for(let i=0;i<60&&!host.querySelector('.evoActor');i++)await new Promise(requestAnimationFrame);
  const sprite=host.querySelector('.evoActor');
  const img=new Image();img.src=sprite.style.backgroundImage.slice(5,-2);await img.decode();
  job.fn(...job.args);
  const motions=host.getAnimations({subtree:true}).filter(a=>!scene.includes(a));
  if(!motions.length)throw Error('no swing '+id);
  for(const a of motions)a.pause();
  const trail=host.querySelector('.tipTrail'),pose=summonCine.hasPose(id,grade);
  if(!!trail===pose)throw Error('wrong trail '+id);
  const marker=document.createElement('span');
  const tip=({salmonSteak:grade===5?[95,24]:[95,7],onionRoast:[90,44]})[id];
  if(tip){
   marker.style.cssText='position:absolute;width:0;height:0;left:'+tip[0]+'%;top:'+tip[1]+'%';
   sprite.append(marker);
  }
  window.sampleScene=t=>{
   for(const a of scene)a.currentTime=t+delay;
   for(const a of motions)a.currentTime=t;
   const f=t/duration;
   if(pose){
    const key=f<.32?'ready':f<.72?'slash':f<1?'finish':'';
    if(key&&!getComputedStyle(sprite).backgroundImage.includes(id+'-'+key))throw Error('wrong frame '+id+' '+key);
    return key;
   }
   if(f>=1)return 0;
   const svg=trail.querySelector('svg'),scale=new DOMMatrix(getComputedStyle(svg).transform).a;
   if((f<.21||f>.56)&&scale>.001)throw Error('stray stroke');
   if(Math.abs(f-.32)<.02&&scale<.8)throw Error('missing stroke');
   if(scale<.001)return 0;
   const end=svg.querySelector('circle'),point=new DOMPoint(end.cx.baseVal.value,end.cy.baseVal.value).matrixTransform(end.getScreenCTM());
   const r=marker.getBoundingClientRect(),error=Math.hypot(point.x-r.x,point.y-r.y);
   const mask=getComputedStyle(svg.parentElement);
   if(error>1||Number(getComputedStyle(sprite).zIndex)>=Number(getComputedStyle(trail).zIndex)||
      !mask.maskComposite.startsWith('exclude')||!mask.maskImage.includes(img.src))
    throw Error('misaligned '+id+' '+t+' '+error);
   return error;
  };
 };
}"""

# Check each distinct illustration once per grade, including aliases whose
# underlying picture differs from their recipe ID. Require ink near each tip.
ATLAS = """async()=>{
 const seen=new Set(),blank=[],box=document.createElement('div');
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 ctx.canvas.width=ctx.canvas.height=200;
 for(const grade of [5,6])for(const id of dishIndex.keys()){
  if(id.startsWith('raw')||summonCine.hasPose(id,grade))continue;
  box.innerHTML=resultArt(dish(id),grade);
  const el=box.querySelector('.evoActor'),url=el?.style.backgroundImage;
  if(!url||seen.has(url+grade))continue;
  seen.add(url+grade);
  const swing=summonCine.reveal(el,id,grade,640);
  if(!swing)throw Error('no body motion '+id);
  const svg=box.querySelector('.tipTrail svg');
  swing.cancel();
  if(!svg){
   if(!box.querySelector('.unitAccent'))throw Error('missing alternate '+id);
   blank.push([url,grade]);continue;
  }
  const [x,y]=svg.style.transformOrigin.split(' ').map(parseFloat);
  const img=new Image();img.src=url.slice(5,-2);await img.decode();
  ctx.clearRect(0,0,200,200);
  ctx.drawImage(img,0,-200*Number(el.dataset.evoForm),200,600);
  const px=ctx.getImageData(x*2-4,y*2-4,9,9).data;
  if(!px.some((a,i)=>i%4===3&&a>125))throw Error('detached tip '+id+grade);
 }
 if(seen.size<115||blank.length<60||blank.length>=seen.size)throw Error('check sockets '+JSON.stringify([seen.size,blank]));
 return [seen.size,blank.length];
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = open_game(browser, sys.argv[1])
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.evaluate(INIT)
    print("atlas forms and unarmed forms", page.evaluate(ATLAS),flush=True)
    for name, species, grade in [('salmon','salmonSteak',6),('salmon5','salmonSteak',5),
                                 ('onion','onionRoast',5),('hidden','hiddenTteok',6),
                                 ('curry','curry',6),('band','salmonSteak',5),
                                 ('short','salmonSteak',6)]:
        page.evaluate('args=>startScene(...args)', [species, grade, name=='band', name=='short'])
        frames = []
        times = range(0, 301 if name=='short' else 701, 100)
        values = page.evaluate('times=>times.map(sampleScene)', list(range(0, times.stop, 10)))
        print(name, max((v for v in values if isinstance(v,float)),default=0),flush=True)
        if len(sys.argv)>2:
            folder=Path(sys.argv[2])
            for t in times:
                page.evaluate('sampleScene', t)
                png=page.screenshot()
                if name=='salmon' and t==200:
                    (folder/'summon-after.png').write_bytes(png)
                frames.append(Image.open(BytesIO(png)).convert('RGB'))
            frames[0].save(folder/('summon-'+name+'.gif'), save_all=True,
                           append_images=frames[1:], duration=100, loop=0, disposal=2)
    assert not errors,errors
    browser.close()
