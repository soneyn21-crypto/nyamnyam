"""Browser checks for solo variants. URL and optional 915x412 screenshot folder."""
import sys, shutil, os
from pathlib import Path
from playwright.sync_api import sync_playwright

SETUP="""()=>{
 beginGame('solo');if(modal)close();paused=playing=ended=modal=false;
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 const s=player;
 Object.assign(s,{stageNo:5,levelNo:7,wave:3,time:75,cooks:5,chef:null,nextSpawn:1000});
 s.board.fill(null);s.enemies=[];
 for(const [i,id] of [[1,'kimbap'],[5,'pasta'],[10,'onionRoast'],[15,'gTiger'],[19,'roastCarrot']]){
  const u=s.board[i]=makeUnit(dish(id),4,0);u.cd=20;
 }
 stdTurn.start();
 window.kinds=Object.keys(eliteMobs.types);
 window.makeMob=(id,d=.1)=>{
  spawn(s,'normal');
  const e=s.enemies.at(-1);
  Object.assign(e,{elite:id,d,lane:0,hp:800,max:1000,shieldFloor:0});return e;
 };
 const positions=[.044,.126,.206,.371,.553,.644,.864];
 for(const [j,id] of kinds.entries())makeMob(id,positions[j]);
 playing=true;render();syncEnemies(s.enemies);paintEnemyMotion(s,1);
}"""

RULES="""()=>{
 const s=player,check=(v,msg)=>{if(!v)throw Error(msg)};
 check(kinds.length===7,'catalog');
 const sample={...s,wave:1,turnExtra:0,levelNo:10};
 check(eliteMobs.chance(sample)===.01,'start');
 sample.wave=4;sample.turnExtra=3;
 check(Math.abs(eliteMobs.chance(sample)-.06)<1e-8,'late');
 s.wave=5;s.turnExtra=3;s.levelNo=10;check(!eliteMobs.chance(s),'boss');
 s.levelNo=7;check(eliteMobs.chance(s)===.06,'nonboss final');s.wave=3;s.turnExtra=0;
 const initial=s.mutationSeed;
 for(let i=0;i<300;i++){
  const e={type:['boss','armor','split','child','fast'][i%5]};eliteMobs.roll(s,e);
  check(!e.elite,'not normal');
 }
 check(initial===s.mutationSeed,'non-normal consumed RNG');
 s.mutationSeed=1214;
 const seed=s.seed,form=s.formationSeed;
 let count=0;
 for(let i=0;i<10000;i++){
  const e={type:'normal'};eliteMobs.roll(s,e);if(e.elite)count++;
 }
 check(Math.abs(count/10000-eliteMobs.chance(s))<.006&&seed===s.seed&&form===s.formationSeed,'independent odds '+count);
 const [iron,mirror,thief,sprint,split,mist,bless]=s.enemies;
 const near=s.board[1],far=s.board[19];
 check(unitRange(near)===1&&unitRange(far)>1,'range');
 const factor=r=>unitStrikeDamage(s,near,r,iron,100)/unitStrikeDamage(s,near,r,mirror,100);
 const base={...dish(near.id),role:'화력',profile:null,skill:''};
 check(Math.abs(factor(base)-.55)<.001&&factor({...base,role:'방깎'})===1&&factor({...base,skill:'pierce'})===1,'iron');
 jokerStrike(s,near,mirror,100);
 check(mirror.hp===720&&near.cd>20,'reflection');
 jokerStrike(s,far,mirror,100);
 check(mirror.hp===620&&far.cd===20,'ranged');
 check(enemyMoveFactor(s,sprint)===1.45,'sprint');
 sprint.slow=1;check(enemyMoveFactor(s,sprint)===.35,'slow');
 const long=makeUnit(dish('gJelly'),4,0),cd=long.cd;
 check(unitRange(long)===3,'long');
 jokerStrike(s,long,mirror,100);
 check(mirror.hp===520&&long.cd===cd,'long reflection '+[mirror.hp,long.cd,cd]);
 const old=mist.d;mist.d=bless.d+.01;eliteMobs.move(s,bless,2,bless.d);mist.d=old;
 check(mist.hp===840&&iron.hp===800,'local healing');
 const node=mobNodes.get(mist).el;
 node.classList.add('recentHit');check(getComputedStyle(node.querySelector('.hp')).display==='none','mist bar');
 const gold=s.coins;thief.d=.999;
 step(s,.1,false);
 check(thief.stolen===1&&s.coins===gold-1,'lap theft');
 eliteMobs.move(s,thief,.1,.999);
 check(s.coins===gold-1,'repeated theft');
 window.startingGold=gold;window.walletGold=stdWallet.gold;
 return count
}"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':915,'height':412},has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""window.stdTurnInTest=true;
      const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
      for(const [k,v] of Object.entries({'tutorial.v1':'done','story.v2':'["opening:1"]','helper.v1':'off','autoMerge.v1':'off','power.v1':'%s'}))
        localStorage.setItem('nyamnyam.play.'+k,v);"""%os.getenv("POWER","low"))
    def boot():
        page.goto(sys.argv[1])
        page.wait_for_selector('#boot',state='detached')
    def snap(name):
        if len(sys.argv)>2:
            page.screenshot(path=Path(sys.argv[2])/(name+'.png'))
    ev=page.evaluate
    boot()
    ev(SETUP)
    page.wait_for_timeout(600)
    assert page.locator('.eliteMob .eliteBadge').count()==7
    assert page.locator('.eliteIntro').count()==1
    snap('battle')
    assert ev("document.querySelectorAll('.eliteIntro').length===1")
    print(ev(RULES),flush=True)
    page.wait_for_timeout(820)
    ev("""()=>{const s=player,e=s.enemies[2];e.hp=0;step(s,.1,false);syncEnemies(s.enemies);render()}""")
    assert ev("player.coins===startingGold+3&&stdWallet.gold===walletGold+10")
    page.wait_for_timeout(180)
    assert ev("(()=>{const r=document.querySelector('.eliteWin').getBoundingClientRect();return r.left>=$('field').getBoundingClientRect().right&&r.right<=$('fightWave').getBoundingClientRect().left})()")
    assert '전투 +400G' in page.locator('.eliteWin').inner_text()
    assert ev("""()=>{
      const panel=document.querySelector('.fightBanner').getBoundingClientRect();
      return panel.top>=$('drawPanel').getBoundingClientRect().bottom &&
        panel.bottom<=document.querySelector('.fightReport').getBoundingClientRect().top &&
        [...document.querySelectorAll('.eliteWin b,.eliteWin small,#fightWave')].every(el=>{
          const r=el.getBoundingClientRect();
          return r.height>0&&r.top>=panel.top&&r.bottom<=panel.bottom&&el.scrollWidth<=el.clientWidth+1;
        });
    }""")
    snap('thief')
    ev("""()=>{
     const s=player;const other=makeMob('thief');other.hp=0;other.escort=true;
     step(s,.1,false);
     if(stdWallet.gold!==walletGold+13)throw Error('duplicate bonus');
     for(const e of s.enemies)e.hp=0;
     step(s,.1,false);
     if(s.enemies.length!==2||!s.enemies.every(e=>e.type==='child'&&e.escort&&!e.elite&&e.hp===280))throw Error('split');
     s.enemies=[];syncEnemies([]);
     makeMob(null);syncEnemies(s.enemies);
     if(document.querySelector('.eliteMob'))throw Error('pooled badge');
     s.enemies=[];const board=s.board.slice();s.board.fill(null);
     const u=s.board[0]=makeUnit(dish('kimbap'),4,0);
     const front=makeMob(null,.058),healer=makeMob('bless',.04);
     step(s,.1,false);
     if(healer.hp>=800)throw Error('priority');
     s.enemies=[];s.board=board;
     for(let j=0;j<300;j++){
      const e=makeMob(j%17===0?kinds[(j/17)%7]:null,j/300);
      e.lane=(j%3-1)*.033;
      if(j%7)e.hp=e.max;
     }
     render();syncEnemies(s.enemies);paintEnemyMotion(s,1);
    }""")
    page.wait_for_timeout(1400)
    ev('syncEnemies(player.enemies);paintEnemyMotion(player,1)')
    assert ev('crowdSize===300&&crowdPool.slice(0,300).filter(n=>n.emblem).length===18')
    snap('dense')
    page.reload()
    page.wait_for_selector('#boot',state='detached')
    ev(SETUP)
    assert not page.locator('.eliteIntro').count()
    ev("()=>{playing=false;showHome();enterLobby();$('collectionOpen').click()}")
    page.locator('#sysHub .p16Old').click()
    page.wait_for_timeout(350)
    page.locator('.labNav button',has_text='도감').click()
    page.locator('.cardLibrary aside button',has_text='변종').click()
    page.wait_for_timeout(350)
    snap('album')
    assert page.locator('.eliteAlbum .registered').count()==7
    assert ev("document.querySelector('.eliteAlbum').scrollHeight<=document.querySelector('.eliteAlbum').clientHeight+1")
    for w,h in [(568,320),(412,915)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(200)
        assert ev("[...document.querySelectorAll('.eliteAlbum section')].every(el=>el.scrollWidth<=el.clientWidth+1)")
    assert not errors,errors
    browser.close()
    print('PASS solo variants, rewards, canvas, discovery persistence')
