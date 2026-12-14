"""python tests/idle_life.py PLAY_URL [GIF_DIR]   (Playwright, Chromium, Pillow for GIFs)"""
import io
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

INIT = """
window.stdTurnInTest=window.stdBattleFxInTest=true;
const nativeFrame=requestAnimationFrame;
window.requestAnimationFrame=f=>f.name==='frame'?0:nativeFrame(f);
for(const [key,v] of Object.entries({tutorial:'done',helper:'off',autoMerge:'off',power:MODE}))
 localStorage.setItem('nyamnyam.play.'+key+'.v1',v);
"""
SETUP = """()=>{
 beginGame('solo');if(modal)close();
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 paused=playing=ended=modal=false;
 const s=player;s.board.fill(null);s.enemies=[];s.nextSpawn=Infinity;s.cooks=8;
 for(const [i,id,g] of [[1,'kimbap',2],[3,'grilledTteok',4],[5,'onionRoast',5],
   [9,'roastCarrot',3],[11,'gDragon',8],[15,'hiddenTteok',7],[19,'curry',7],[24,'ex05',6]])
   s.board[i]=makeUnit(dish(id),g,0);
 render();
 window.idles=()=>$('grid').getAnimations({subtree:true}).filter(a=>a.animationName?.startsWith('life'));
 window.qaTime=performance.now();window.ages=new Map();
 unitIdle.tick(s,qaTime);
}"""
CHECK = """()=>{
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const roots=[...$('grid').querySelectorAll('.idleLife')];
 assert(roots.length===8,'board');
 const phases=new Set();
 for(const root of roots){
  const anim=sel=>root.querySelector(sel).getAnimations()[0];
  const body=anim('.idleBody'),ground=anim('.idleShadow');
  const t=body.effect.getTiming();
  assert(t.duration>=2600&&t.duration<=3600&&t.delay===ground.effect.getTiming().delay,'breath');
  assert(t.duration===ground.effect.getTiming().duration,'ground');
  phases.add(t.delay);
  assert(anim('.idleWeight').playState==='running','weight');
 }
 assert(phases.size>1,'synchronized');
 assert(roots[4].querySelectorAll('.idleMote').length===3&&roots[7].querySelectorAll('.idleMote').length===2,'aura');
 assert(!roots[0].querySelector('.idleShine')&&$('grid').querySelector('.idleShine'),'tips');
 const grid=$('grid');
 grid.classList.add('unitDragging');
 assert(idles().every(a=>a.playState==='paused'),'drag');
 grid.classList.remove('unitDragging');
 const s=player;
 const random=Math.random;
 try{
  Math.random=()=>.99;
  unitIdle.tick(s,qaTime+9100);
  assert(idles().some(a=>a.animationName==='lifeGlint'),'weapon glint');
  assert(idles().some(a=>a.animationName==='lifeBrace'),'ready stance');
 }finally{Math.random=random}
 playing=true;stdTurn.start();modal=false;qaTime+=9300;
 spawn(s,'normal');spawn(s,'normal');
 const [a,b]=s.enemies;a.d=.10;b.d=.25;
 const sample=()=>unitIdle.tick(s,qaTime+=200);
 const aim=roots[1].querySelector('.idleAim');
 const watch=()=>parseFloat(aim.style.getPropertyValue('--watch'));
 sample();assert(watch()<=-1&&watch()>=-2,'nearest left '+[watch(),stdTurn.phase,playing,modal,ended,laneWidth,roots[1].isConnected,roots[1].className]);
 b.d=.14;sample();assert(watch()>=1&&watch()<=2,'nearest right '+watch());
 queuePose(s,3,s.board[3],b);
 const breath=()=>roots[1].querySelector('.idleBody').getAnimations()[0].playState;
 assert(breath()==='paused','strike');
 qaTime+=1500;sample();assert(breath()==='running','resume');
 while(s.enemies.length<79)spawn(s,'normal');
 sample();assert(idles().some(a=>a.animationName==='lifeWeight'),'79');
 spawn(s,'normal');sample();
 assert(idles().length===8&&idles().every(a=>a.animationName==='lifeBreath'),'80');
}"""


def capture(page, path):
    from PIL import Image
    frames = []
    page.evaluate("document.getAnimations().forEach(a=>Number.isFinite(a.effect.getComputedTiming().endTime)?a.finish():a.pause())")
    for t in range(0, 9600, 150):
        # Sample the real CSS timelines without tying GIF speed to screenshot latency.
        page.evaluate("""ms=>{
          unitIdle.tick(player,qaTime+ms);
          for(const a of idles()){
           if(!ages.has(a))ages.set(a,ms);
           const elapsed=ms-ages.get(a);
           if(elapsed>=a.effect.getComputedTiming().endTime){a.finish();continue}
           a.pause();a.currentTime=elapsed;
          }
        }""", t)
        im = Image.open(io.BytesIO(page.screenshot())).convert('RGB')
        if not frames:
            palette = im.convert('P', palette=Image.Palette.ADAPTIVE, colors=255)
        frames.append(im.quantize(palette=palette, dither=Image.Dither.NONE))
    path.parent.mkdir(exist_ok=True, parents=True)
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=150, loop=0)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for w,h,mode in [(360,780,'low'), (844,390,'normal')]:
        page = browser.new_page(viewport=dict(width=w,height=h), has_touch=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script(INIT.replace('MODE', repr(mode)))
        page.goto(sys.argv[1])
        page.wait_for_selector('#boot', state='detached')
        page.evaluate(SETUP)
        page.wait_for_timeout(850)
        page.evaluate(CHECK)
        page.emulate_media(reduced_motion='reduce')
        assert page.evaluate('idles().length')==0
        assert not errors, errors
        print('PASS idle',w,h,mode,flush=True)
        page.close()
        if len(sys.argv)>2:
            page = browser.new_page(viewport=dict(width=w,height=h), has_touch=True)
            page.add_init_script(INIT.replace('MODE', repr(mode)))
            page.goto(sys.argv[1])
            page.wait_for_selector('#boot',state='detached')
            page.evaluate(SETUP)
            page.wait_for_timeout(850)
            capture(page, Path(sys.argv[2])/f'idle-{w}x{h}.gif')
            page.close()
    browser.close()
