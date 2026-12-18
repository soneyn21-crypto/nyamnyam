"""Compare the same lethal hit queue on two locally served play builds."""
from pathlib import Path
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright
import sys,shutil

SETUP="""async boss=>{
 beginGame('solo');if(modal)close();playing=false;
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 paused=modal=ended=false;
 const s=player;s.board.fill(null);s.stageNo=5;s.levelNo=7;s.nextSpawn=Infinity;s.enemies=[];
 s.economy='kill';s.coins=12;
 s.board[7]=makeUnit(dish('gDragon'),7,0);s.board[7].cd=10;
 for(let i=0;i<(boss?1:10);i++){
  spawn(s,boss?'boss':['normal','fast','armor'][i%3]);
  const e=s.enemies.at(-1);e.hp=e.max=80;e.d=boss?.35:.04+i*.042;
 }
 s.cooks=1;render();stdTurn.start();stdCoinFx.tick();await motionBank.curvesReady;
 await Promise.all(['normal','fast','armor','boss'].map(type=>{const img=new Image();img.src='art/'+(type==='boss'?'boss-373':'enemy-'+type)+'.webp';return img.decode()}));
 syncEnemies(s.enemies);paintEnemyMotion(s,1);
}"""
HIT="""()=>{
 const s=player;playing=true;
 const primary=s.enemies[0];
 for(const e of s.enemies){
  e.shieldFloor=0;dealDamage(e,8000);const n=80-e.hp;
  const hit=queueHit(s,7,e,e===primary?null:primary,e===primary?null:'splash',n);
  if(e===primary){hit.critical=true;hit.lines[0].critical=true}
 }
 step(s,.001,false);syncHits(s);syncEnemies(s.enemies);paintCombatCounters(s);stdCoinFx.tick();
 return [s.kills,s.coins];
}"""

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for label,url,boss in [('before',sys.argv[1],False),('after',sys.argv[2],False),('boss',sys.argv[2],True)]:
        errors=[]
        p=b.new_page(viewport={'width':915,'height':412})
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.add_init_script("""window.stdTurnInTest=window.stdCoinFxInTest=window.stdBattleFxInTest=true;
        localStorage.setItem('nyamnyam.play.tutorial.v1','done');
        const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);""")
        p.goto(url)
        p.wait_for_selector('#boot',state='detached')
        p.evaluate(SETUP,boss)
        p.clock.install()
        p.clock.pause_at(p.evaluate('Date.now()+500')/1000)
        result=p.evaluate(HIT)
        print(label,result,flush=True)
        if label!='before':
            assert result==([1,30] if boss else [10,22])
            if not boss:
                assert p.locator('.killBurst').inner_text()=='멀티킬 ×10'
                assert p.locator('.damageRow').count()==10
            assert p.evaluate('stdHitFeel.pace(performance.now())')==(.32 if boss else 1)
        frames=[]
        for j in range(13):
            p.clock.run_for(16 if j==0 else 100)
            p.evaluate('stdCoinFx.tick()')
            if j==3 and label!='before':
                assert not p.locator('.cfxCoin').count()
                assert p.locator('.cfxGain').inner_text()==('+1,800G' if boss else '+1,000G')
                print(p.locator('.killMeter').inner_text(),flush=True)
            if len(sys.argv)>3:
                frames.append(Image.open(BytesIO(p.screenshot())).convert('RGB'))
        p.clock.run_for(800)
        assert not p.locator('.killLayer,.killBurst,.cfxCoin,.cfxGain').count()
        assert not errors,errors
        if frames:
            frames[0].save(Path(sys.argv[3])/('kill-'+label+'.gif'),save_all=True,append_images=frames[1:],duration=100,loop=0)
        p.close()
    b.close()
