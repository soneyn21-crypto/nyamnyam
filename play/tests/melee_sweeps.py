"""Three seconds of real fixed simulation ticks. Optional 915x412 GIF output."""
from pathlib import Path
from io import BytesIO
import os,shutil,sys
from PIL import Image
from playwright.sync_api import sync_playwright

SETUP="""async ([count,rate,bottom])=>{
 beginGame('solo');if(modal)close();
 playing=false;paused=ended=modal=false;speed=preferredSpeed=rate;
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 const s=player;s.stageNo=5;s.levelNo=7;s.cooks=4;s.nextSpawn=Infinity;s.chef=null;
 s.board.fill(null);s.enemies=[];
 const ids=['kimbap','onionRoast','pasta','ex05'];
 window.slotsQA=bottom?[14,16,18,20]:[0,2,4,6];
 ids.forEach((id,j)=>s.board[slotsQA[j]]=makeUnit(dish(id),4,0));
 for(let j=0;j<count;j++){
  spawn(s,'normal');const e=s.enemies.at(-1);
  const x=.16+(slotsQA[j%4]%7+.5)*.68/7;
  e.hp=e.max=1e9;e.d=bottom ? .5+(.92-x)/3.36:(x-.08)/3.36;
  e.freeze=100;e.pace=0;
 }
 stdTurn.start();render();await motionBank.curvesReady;
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 syncEnemies(s.enemies);paintEnemyMotion(s,1);
 window.aimsQA={};window.calls=[];window.seen=[];
 const pose=queuePose;
 queuePose=function(owner,i,u,e){
  if(owner===s)aimsQA[i]=pos(e.d);if(owner===s)calls.push([i,unitIdentity.form(u.id,u.grade),s.time]);
  return pose.apply(this,arguments);
 };
 playing=true;
 return [stdPower.mode,enhancedFeedback(),slotsQA.map(i=>unitIdentity.form(s.board[i].id,4))];
}"""
STEP="""capture=>{
 const sweeps=()=>[document,...Array.from(document.querySelectorAll('.weaponMount'),e=>e.shadowRoot).filter(Boolean)].flatMap(root=>[...root.querySelectorAll('[data-sweep]')]);
 const s=player,n=calls.length,prior=new Set(sweeps());
 step(s,.1,false);syncEnemies(s.enemies);syncHits(s);paintEnemyMotion(s,1);
 const added=sweeps().filter(el=>!prior.has(el));
 for(const mask of added){
  const host=mask.getRootNode().host||mask,i=grids.indexOf(host.closest('.cell')),r=mask.getBoundingClientRect();
  if(!r.width||!r.height||!mask.children.length)throw Error('invisible sweep');
  const actor=host.closest('.food').querySelector('.piece').getBoundingClientRect();
  const lane=$('enemies').getBoundingClientRect(),[x,y]=aimsQA[i];
  const dx=lane.left+lane.width*x/100-actor.left-actor.width/2;
  const dy=lane.top+lane.height*y/100-actor.top-actor.height/2;
  const m=new DOMMatrix(getComputedStyle(mask.parentElement).transform);
  if((dx*m.a+dy*m.b)<.88*Math.hypot(dx,dy))throw Error('wrong direction '+i);
  seen.push([i,mask.dataset.sweep,s.time]);
 }
 // Keep the screenshot clock independent of PNG encoding and machine load.
 if(capture){
  const ages=window.captureAges??=new WeakMap();
  for(const a of document.getAnimations()){
   const end=a.effect?.getComputedTiming().endTime;
   if(!Number.isFinite(end)||a.playState==='finished'||!a.playbackRate)continue;
   const ms=ages.has(a)?ages.get(a)+100:30;
   ages.set(a,ms);
   if(ms>=end){a.finish();continue}
   a.pause();a.currentTime=ms;
  }
 }
 return [calls.slice(n),added.length];
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for mode,count,speed in [('normal',4,1),('low',24,1),('normal',84,3),('low',180,3)]:
        p=browser.new_page(viewport={'width':915,'height':412},has_touch=True)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.add_init_script("""window.stdTurnInTest=window.stdBattleFxInTest=true;
          const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
          for(const [k,v] of Object.entries({'power.v1':'%s','tutorial.v1':'done','story.v2':'["opening:1"]','helper.v1':'off','autoMerge.v1':'off'}))
           localStorage.setItem('nyamnyam.play.'+k,v);"""%mode)
        p.goto(sys.argv[1])
        p.wait_for_selector('#boot',state='detached')
        bottom=os.getenv('BOTTOM_ROW')=='1'
        setup=p.evaluate(SETUP,[count,speed,bottom])
        print(setup,count,flush=True)
        p.wait_for_timeout(350)
        images=[]
        for tick in range(30):
            events,n=p.evaluate(STEP,len(sys.argv)>2 and speed==1)
            if events and n!=len(events):
                print('missing',events,n,flush=True)
            if len(sys.argv)>2 and speed==1:
                images.append(Image.open(BytesIO(p.screenshot())).convert('RGB'))
            else:
                p.wait_for_timeout(20)
        calls,seen=p.evaluate('[calls,seen]')
        print('attacks',len(calls),'sweeps',len(seen),flush=True)
        assert setup==[mode,True,['sword','twin','spear','blunt']],setup
        assert {c[0] for c in calls}==({14,16,18,20} if bottom else {0,2,4,6}) and sorted(calls)==sorted(seen) and not errors,(calls,seen,errors)
        if images:
            images[0].save(Path(sys.argv[2])/f'melee-{mode}.gif',save_all=True,append_images=images[1:],duration=100,loop=0)
        p.close()
    browser.close()
