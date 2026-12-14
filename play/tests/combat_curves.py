"""Run under play/ with a served play URL. Pass an output directory for the 10 Hz contact sheet GIF."""
from pathlib import Path
from io import BytesIO
from PIL import Image
from swarm import open_game
from playwright.sync_api import sync_playwright
import shutil
import sys

SETUP = """async()=>{
 await motionBank.curvesReady;
 playing=false;speed=1;player.enemies=[];player.board.fill(null);
 const ids=['onionRoast','ramen','steak','pantry24','caviarCanape','pudding'];
 const types=['fast','normal','child','split','boss'];
 const q=document.createElement('div');
 q.id='motionQA';
 q.innerHTML=`<style>
 #motionQA{position:fixed;inset:0;z-index:2147483647;background:#112235;color:white;font:700 16px system-ui;display:block;text-align:left;padding:19px 24px;letter-spacing:.4px}
 #motionQA header{display:flex;align-items:center;justify-content:space-between;color:#ffdc89;font:700 17px system-ui}
 #motionQA section{display:flex;justify-content:space-between;margin:10px 0 20px;gap:8px}
 #motionQA article{flex:1;background:radial-gradient(ellipse at center,#33566b,#20364e);height:138px;border-radius:14px;position:relative;text-align:center;overflow:visible}
 #motionQA label{display:block;position:absolute;bottom:9px;left:0;width:100%;color:#e5f7ff;font:700 14px system-ui}
 #motionQA .food,#motionQA .qaEnemy{display:block;position:absolute;top:11px;left:50%;margin-left:-44px;width:88px;height:88px}
 #motionQA .food .piece,#motionQA .qaEnemy>.piece{display:block!important;width:100%!important;height:100%!important;position:relative;scale:1;animation:none!important}
 #motionQA .food{width:61px;height:61px;top:24px;left:36%;margin-left:-30px}
 #motionQA .qaEnemy>.piece{background:center bottom/contain no-repeat}
 #motionQA time{color:#90dcdf;font:600 14px monospace}
 </style><header>01　WEAPON MOTION <time></time></header><section></section><header>02　ENEMY GAIT <time>915 × 412　/　100 ms</time></header><section></section>`;
 document.body.append(q);
 const [top,bottom]=q.querySelectorAll('section');
 window.qa={q,ids,types,actors:[],mobs:[],original:grids.slice()};
 for(const [i,id] of ids.entries()){
  const u=player.board[i]=makeUnit(dish(id),4,0);
  const group=motionBank.family(id,4);
  const cell=document.createElement('article');
  cell.innerHTML='<span class="food">'+summonedArt(dish(id),4)+'</span><label>'+group.toUpperCase()+'</label>';
  top.append(cell);
  qa.actors.push(cell);
 }
 for(const [i,type] of types.entries()){
  spawn(player,type);const e=player.enemies.at(-1);
  const cell=document.createElement('article'),id=type==='child'?'split':type;
  cell.innerHTML='<div class="qaEnemy"><span class="piece"></span></div><label>'+gaitTable[type][0].toUpperCase()+'</label>';
  bottom.append(cell);
  const n={el:cell.firstChild};
  initEnemyMotion(n,e,player);
  n.el.style.left='50%';n.el.style.top='11px';
  n.sprite.style.backgroundImage='url(art/'+(id==='boss'?'boss-369':'enemy-'+id)+'.webp)';
  n.variant=0;n.phase=0;
  qa.mobs.push(n);
 }
 if(!summonCine.hasPose('hiddenTteok',1)||!summonCine.hasPose('curry',6))throw Error('pose');
 if(Object.keys(motionBank.curves).length!==13)throw Error('missing curves');
 const counts={};
 for(const grade of [4,7]){
  const result=counts[grade]={};
  for(const id of dishIndex.keys()){
   if(id.startsWith('raw')||guardians.some(g=>g.id===id))continue;
   const kind=summonCine.hasPose(id,grade)||id==='roastCarrot'?'pose':
    summonedArt(dish(id),grade).includes('evoActor')?motionBank.family(id,grade):'other';
   result[kind]=(result[kind]||0)+1;
  }
 }
 return counts;
}"""

FRAME = """async tick=>{
 const {q,actors,mobs}=qa;
 q.querySelector('time').textContent='G4　/　'+(tick/10).toFixed(1)+' s';
 const phase=tick%7;
 if(phase===0){
  for(const u of player.board)if(u)u.cd=.2;
  for(const e of player.enemies)e.d=.16;
  actors.forEach((cell,i)=>grids[i]=cell);
  motionBank.sync(player,null,true);
  actors.forEach((cell,i)=>grids[i]=qa.original[i]);
 }
 if(phase===2){
  actors.forEach((cell,i)=>grids[i]=cell);
  actors.forEach((cell,i)=>{
   const u=player.board[i],a=strikeActor(cell,1,0,'',u.id,u.grade);
   if(!a||!a.effect.getKeyframes().every(k=>k.transform))throw Error(u.id);
   if(i===0&&tick===16&&!a.effect.getKeyframes()[0].transform.match(/rotate\\(3[0-9]{2}/))throw Error('spin');
  });
  actors.forEach((cell,i)=>grids[i]=qa.original[i]);
 }
 if(phase===0||phase===2){
  qa.active=q.getAnimations({subtree:true});
  for(const a of qa.active)a.pause();
 }
 for(const a of qa.active){
  if(a.playState==='idle')continue;
  const t=100*(phase<2?phase:phase-2);
  if(t>=a.effect.getTiming().duration)a.finish();
  else a.currentTime=t;
 }
 mobs.forEach((n,i)=>{
  n.phase=4*((tick*5/n.stride)%1);
  gaitFrame(n,n.sprite,false);
  if(i===0&&enemySheets.get('fast')){
   n.sprite.style.backgroundImage='url('+enemySheets.get('fast')[walkCycle[Math.floor(n.phase)]].src+')';
  }
  if(!enemyReaction(n,true)||!enemyReaction(n,false))throw Error('reaction');
 });
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = open_game(browser, sys.argv[1])
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    print(page.evaluate(SETUP), flush=True)
    page.wait_for_timeout(500)
    frames = []
    for tick in range(21):
        page.evaluate(FRAME, tick)
        if len(sys.argv) > 2:
            frames.append(Image.open(BytesIO(page.screenshot())).convert('RGB'))
    assert not errors, errors
    if frames:
        frames[0].save(Path(sys.argv[2])/'combat-curves.gif', save_all=True,
                       append_images=frames[1:], duration=100, loop=0, disposal=2)
