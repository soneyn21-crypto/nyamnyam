"""Exercise real queueHit, including secondary damage and detached sprites."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright

probe="""() => {
 if(modal)close();reset();playing=false;
 const field=$('field'),s=player;
 s.board[0]=makeUnit(dish('raw1'),3,0);
 spawn(s,'normal');spawn(s,'normal');render();
 const [a,b]=s.enemies, count=()=>flightSurface(field).querySelectorAll('.foodShot').length;
 function shoot(from=null,branch=null,source=null){
  s.shots.length=0;
  const hit=queueHit(s,0,b,from,branch,5,source);
  showContacts(field,[hit],{numbers:false});
  return count();
 }
 const launch=()=>{s.board[0].cd=.08;syncFoodFlights(s,.02);return count()};
 const direct=launch(),node=flightSurface(field).querySelector('.foodShot');
 const grade=node?.style.scale;
 const clear=()=>{clearContacts();const n=count();flightSurface(field).querySelectorAll('.foodShot').forEach(el=>el.remove());return n};
 const left=clear(),burn=shoot(null,null,'residual-burn');clear();
 const splash=shoot(a,'splash');clear();
 const chain=shoot(a,'chain');clear();
 for(let i=0;i<15;i++){launch();flightSurface(field).querySelector('.foodShot')?.remove();clearContacts()}
 const next=launch();clear();
 s.board[0]=makeUnit(dish('raw31'),1,0);
 const expanded=launch(),atlas=flightSurface(field).querySelector('.foodShot')?.style.backgroundImage.includes('pantry-icons.webp');clear();
 return {direct,left,burn,splash,chain,next,expanded,atlas,grade};
}"""
clock="""([rate,size])=>{
 const raf=requestAnimationFrame;
 window.requestAnimationFrame=()=>0;
 try{
  if(modal)close();reset();clearBattleClock();speed=rate;
  const s=player=state(803);s.nextSpawn=Infinity;s.chef=null;
  const u=s.board[0]=makeUnit(dish('raw1'),1,0);u.cd=.18;
  for(let i=1;i<size;i++){
   s.board[i]=makeUnit(dish('raw1'),1,0);s.board[i].cd=2;
  }
  spawn(s,'normal');const e=s.enemies[0];e.hp=e.max=100000;e.d=.05;
  playing=true;paused=ended=modal=false;prev=1000;render();
  const field=$('field'),shots=()=>flightSurface(field).querySelectorAll('.foodShot').length;
  const sim=t=>frame(1000+t/rate);
  sim(110);const before=shots(),hp=e.hp;
  sim(180);
  const el=flightSurface(field).querySelector('.foodShot');
  if(el){
   const box=field.getBoundingClientRect(),art=el.getBoundingClientRect();
   const [x,y]=pos(e.d+E.normal.speed*.1),[sx,sy]=unitCenter(0);
   const distance=(a,b)=>Math.hypot((a-x)*box.width,(b-y)*box.height);
   const ax=(art.left+art.width/2-box.left)*100/box.width;
   const ay=(art.top+art.height/2-box.top)*100/box.height;
   if(!(distance(ax,ay)<distance(sx,sy)))throw Error('projectile did not approach target');
  }
  sim(201);
  const burst=field.querySelector('.contactBurst')||flightSurface(field).querySelector('.contactBurst');
  return {rate,speed,before,after:shots(),damage:hp-e.hp,delay:burst?.style.animationDelay||'0s',contact:!!burst};
 }finally{window.requestAnimationFrame=raf;playing=false}
}"""

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(viewport={'width':844,'height':390},reduced_motion='no-preference')
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(sys.argv[1]+('?ingredientDeck=1' if '?' not in sys.argv[1] else '&ingredientDeck=1'))
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("beginGame('solo');if(modal)close();playing=false;startSpeedTrial()")
    page.wait_for_function("!!window.pantryStamp?.('food/raw31')",timeout=5000)
    result=page.evaluate(probe)
    print(result)
    assert result==dict(direct=1,left=0,burn=0,splash=0,chain=0,next=1,expanded=1,atlas=True,grade='1.105')
    assert page.evaluate('''()=>{
      const s=player;clearContacts();
      for(let i=0;i<20;i++){
       s.board[i]=makeUnit(dish('raw1'),1,0);s.board[i].cd=.08;
       spawn(s,'normal');s.enemies.at(-1).d=i/20;
      }
      syncFoodFlights(s,.01);
      const full=foodShotsLive.size===12;
      s.enemies=[];syncFoodFlights(s,.05);
      return full&&!foodShotsLive.size&&!flightSurface($('field')).querySelector('.foodShot');
    }''')
    for w,h in [(568,320),(844,390),(1280,720)]:
        page.set_viewport_size(dict(width=w,height=h))
        for rate in (1,2,3):
            result=page.evaluate(clock,[rate,1])
            print(w,result)
            assert result==dict(rate=rate,speed=rate,before=1,after=0,damage=21,delay='0s',contact=True)
    for rate in (1,2,3):
        assert page.evaluate(clock,[rate,20])==dict(rate=rate,speed=rate,before=1,after=0,damage=21,delay='0s',contact=True)
    assert page.evaluate('''()=>{
      const make=parent=>{
        const n=document.createElement('span');
        n.className='contactBurst highGradeContact recipeSkillContact gold';
        n.dataset.recipeCue='mark';
        parent.append(n);
        const css=getComputedStyle(n);
        const value=[css.width,css.animationName,css.animationDuration,css.backgroundImage,css.getPropertyValue('--recipe-glow')];
        n.remove();return value;
      };
      const field=$('field'),a=make(field),b=make(flightSurface(field));
      return a[1]!=='none'&&a[3].includes('impacts.webp')&&a[4]==='#d4a6ff'&&JSON.stringify(a)===JSON.stringify(b);
    }''')
    page.emulate_media(reduced_motion='reduce')
    assert page.evaluate(probe)['direct']==0
    quiet=page.evaluate(clock,[2,1])
    assert quiet['before']==quiet['after']==0 and quiet['damage']==21
    print('PASS food shots')
    browser.close()
