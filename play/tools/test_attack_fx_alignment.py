"""python tools/test_attack_fx_alignment.py PLAY_URL [SCREEN_DIR [BASE_URL]]"""
import json
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

SETUP = """async()=>{
 beginGame('solo');if(modal)close();
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 playing=false;speed=1;modal=paused=ended=false;
 const s=player;s.hand=[1,2,3,4,5];s.enemies=[];s.stageNo=5;s.levelNo=7;s.board.fill(null);s.nextSpawn=Infinity;
 const ids=['onionRoast','ramen','steak','pantry24','caviarCanape','pudding'];
 window.indices=[0,2,4,N-5,N-3,N-1];
 for(const [j,id] of ids.entries())s.board[indices[j]]=makeUnit(dish(id),4,0);
 for(const i of indices){
  const [x,y]=unitCenter(i);
  const d=y<50?(x-8)/336:.5+(92-x)/336;
  spawn(s,'normal');const e=s.enemies.at(-1);e.d=d;e.hp=e.max=1000000;
 }
 s.cooks=ids.length;stdTurn.start();render();await motionBank.curvesReady;
 window.box=el=>{const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}};

}"""

CHECK = """async()=>{
 const fx=stdBattleFx,s=player,res=[];
 playing=true;fx.ready();paintEnemyMotion(s,1);
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 // Exercise the gameplay roll separately from the deterministic screenshot fixtures.
 const sample={stageNo:5,levelNo:7},unit1={id:'ramen',grade:1};
 check(critChance(sample,unit1,{})===.05,'base chance');
 const boosted={...unit1,grade:7,jokerBonus:true};
 check(critChance(sample,boosted,{role:'보스'})>.19,'grade, joker and role');
 let count=0,sum=0,normal,critical;
 for(let t=0;t<20000;t++){
  sample.time=t*.1;
  const roll=criticalStrike(sample,unit1,{},1);
  sum+=roll.factor;
  if(roll.critical){count++;critical=roll.factor}else normal=roll.factor;
 }
 check(Math.abs(count/20000-.05)<.006&&Math.abs(sum/20000-1)<.005&&
   Math.abs(critical/normal-1.8)<1e-6,'crit probability, mean and ratio');
 function verify(i,e,key){
  const el=document.querySelector('[data-impact="'+key+'"][data-target="'+e.uid+'"]');
  check(el,'missing '+key);
  const actor=grids[i].querySelector('.evoActor');
  const a=box(actor),b=box(mobNodes.get(e).sprite),p=box(el);
  const distance=Math.hypot(p.x-b.x,p.y-b.y);
  const cos=((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/
   (Math.hypot(p.x-a.x,p.y-a.y)*Math.hypot(b.x-a.x,b.y-a.y));
  check(distance<2&&cos>.99&&p.h<=1.5*b.h+1,JSON.stringify({a,b,p,distance,cos,key}));
  const sweep=grids[i].querySelector('[data-sweep]');
  let cover=0;
  if(sweep){
   const m=new DOMMatrix(getComputedStyle(sweep.parentElement).transform);
   const aim=(m.a*(b.x-a.x)+m.b*(b.y-a.y))/Math.hypot(b.x-a.x,b.y-a.y);
   check(aim>.95,'backwards swing '+i+' '+aim);
   // Sample the clipped outward half-ellipse, not its rotated AABB.
   const r=box(sweep.parentElement),size=sweep.parentElement.offsetWidth;
   const aperture=box(sweep);
   const reach=((aperture.x-a.x)*m.a+(aperture.y-a.y)*m.b-sweep.offsetWidth/2)/(size/2);
   check(reach>.58&&reach<1.04,'sweep origin '+reach);
   let count=0;
   for(let x=.005;x<1;x+=.01)for(let y=.005;y<1;y+=.01){
    const dx=a.x+(x-.5)*a.w-r.x,dy=a.y+(y-.5)*a.h-r.y;
    const u=(dx*m.a+dy*m.b)/size-.5,v=(-dx*m.b+dy*m.a)/size;
    if(u>=0&&u*u+v*v<=.54*.54)count++;
   }
   cover=count/10000;
   check(cover<.2,'body covered '+JSON.stringify({i,cover,a,r,size,b,m}));
  }
  res.push([key,i,+distance.toFixed(2),+cos.toFixed(4),cover]);
 }
 for(const [j,i] of indices.entries()){
  const e=s.enemies[j],u=s.board[i],a=box(grids[i].querySelector('.evoActor')),b=box(mobNodes.get(e).sprite);
  check(inUnitRange(i,u,e),'fixture range '+i);
  const family=motionBank.family(u.id,u.grade);
  fx.shoot(i,u,e,200);
  if(['bow','magic'].includes(family)){
   const el=document.querySelector('[data-projectile="'+family+'"]');
   check(el,'missing projectile');
   const m=new DOMMatrix(getComputedStyle(el).transform);
   check((m.a*(b.x-a.x)+m.b*(b.y-a.y))/Math.hypot(b.x-a.x,b.y-a.y)>.99,'projectile direction');
  }
  strikeActor(grids[i],b.x-a.x,b.y-a.y,'',u.id,4);
  check(grids[i].querySelector('[data-sweep]'),'missing sweep '+family);
  fx.impact(i,u,e);verify(i,e,'basic');
 }
 for(const [j,skill] of Object.keys(fx.SKILL).entries()){
  const i=indices[j%6],target=s.enemies[j%6],u=s.board[i]={...s.board[i]};
  fx.skillFx({i,u,target,s,skill,extra:[]});verify(i,target,skill);
 }
 const far={...s.enemies[0],uid:999999,d:.5},unit=makeUnit(dish('onionRoast'),4,0);
 check(!inUnitRange(0,unit,far),'negative control');
 fx.impact(0,unit,far);check(!document.querySelector('[data-target="999999"]'),'out of range');
 playing=false;
 return res;
}"""

CAPTURE = """async mode=>{
 const s=player;playing=true;paused=false;
 const i=indices[2],u=s.board[i],e=s.enemies[2];
 if(mode==='boss'){e.type='boss';s.enemies.splice(2,1);syncEnemies(s.enemies);s.enemies.push(e);e.hp=e.max*.68;syncEnemies(s.enemies);paintEnemyMotion(s,1)}
 if(mode==='before'||mode==='after'){
  for(const [j,k] of indices.entries()){
   const target=s.enemies[j];queuePose(s,k,s.board[k],target);
   queueHit(s,k,target,null,null,670);
  }
  syncHits(s);await Promise.resolve();
 }else{
  clearContacts();
  const shots=mode==='multi'?[120.3,84,62.5]:[mode==='boss'?104858:86.4];
  for(const loss of shots){const q=queueHit(s,i,e,null,null,loss);if(mode!=='multi'){q.critical=true;q.lines.at(-1).critical=true}}
  queuePose(s,i,u,e);syncHits(s);await Promise.resolve();
 }
 for(const a of document.getAnimations())if(a.effect?.getTiming().iterations===1){a.pause();a.currentTime=Math.min(90,a.effect.getTiming().duration*.41)}
 for(const entry of damageLabels.values())clearTimeout(entry.timer);
 if(['multi','critical','boss'].includes(mode)){
  const label=box(document.querySelector('.hitLoss[data-target="'+e.uid+'"]')),target=box(mobNodes.get(e).sprite);
  if(Math.abs(label.x-target.x)>target.w*.5||label.y>=target.y)throw Error('damage anchor '+JSON.stringify({label,target}));
 }
 if(mode==='multi'&&document.querySelectorAll('.damageRow').length!==3)throw Error('missing hit rows');
 if(mode==='critical'&&!document.querySelector('.crit'))throw Error('missing critical');
 if(mode==='boss'&&!document.querySelector('#battleBossHP')?.textContent.includes('68%'))throw Error('boss gauge');
 playing=false;paused=true;
}"""

def open_page(browser, url):
    p=browser.new_page(viewport={'width':915,'height':412})
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("""Object.defineProperty(navigator,'hardwareConcurrency',{value:8});
      Object.defineProperty(navigator,'deviceMemory',{value:8});
      localStorage.setItem('nyamnyam.play.power.v1','normal');
      window.stdTurnInTest=window.stdBattleFxInTest=true;
      const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      for(const [k,v] of Object.entries({tutorial:'done',helper:'off',autoMerge:'off'}))
        localStorage.setItem('nyamnyam.play.'+k+'.v1',v);""")
    p.goto(url)
    p.wait_for_selector('#boot',state='detached')
    p.evaluate(SETUP)
    p.wait_for_timeout(650)
    return p


if __name__=='__main__':
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        p=open_page(browser,sys.argv[1])
        print(json.dumps(p.evaluate(CHECK)),flush=True)
        p.close()
        if len(sys.argv)>2:
            for mode in (['before'] if len(sys.argv)>3 else [])+['after','multi','critical','boss']:
                p=open_page(browser,sys.argv[3] if mode=='before' else sys.argv[1])
                p.evaluate(CAPTURE,mode)
                p.wait_for_timeout(75)
                p.screenshot(path=Path(sys.argv[2])/('attack-'+mode+'.png'))
                p.close()
        assert not errors,errors
