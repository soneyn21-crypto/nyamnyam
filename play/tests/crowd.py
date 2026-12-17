"""Check dense canvas ownership, label reuse, and automatic aura suspension."""
import shutil
import sys

from playwright.sync_api import sync_playwright
from swarm import open_game

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for cores in (2, 8):
        page = open_game(browser, sys.argv[1])
        page.add_init_script(f"Object.defineProperty(navigator,'hardwareConcurrency',{{value:{cores}}})")
        page.reload()
        page.wait_for_selector('#boot', state='detached')
        page.evaluate("""()=>{
          beginGame('solo');if(modal)close();playing=false;
          const s=player;
          s.board[0]=makeUnit(dish('gCloud'),7,0);s.cooks=1;stdTurn.start();
          for(let i=0;i<120;i++){spawn(s,'normal');s.enemies[i].d=i/120}
          render();
        }""")
        page.wait_for_function("()=>{syncEnemies(player.enemies);return crowdSize===120}")
        page.evaluate("""()=>{
          if(mobNodes.size||document.querySelectorAll('#enemies canvas').length!==1)throw Error('not batched');
          player.enemies.shift();
          const survivor=player.enemies[0];
          survivor.hp=survivor.max/2;
          batchEnemies(player.enemies);
          if(crowdPool[0].enemy!==survivor||!crowdPool[0].flash)throw Error('lost flash after death');
          const field=$('field'),hits=Array.from({length:20},(_,i)=>({
            enemy:{uid:i,type:'normal'},x:10+i%4*23,y:34+Math.floor(i/4)*18,loss:i+1
          }));
          if([1,100,1e5,1e9].map(fmtDmg).join('/')!=='1,000/10만/1억/1조')throw Error('damage scale');
          const printed=[],ctx=CanvasRenderingContext2D.prototype,fill=ctx.fillText;
          ctx.fillText=function(...args){printed.push(args[0]);return fill.apply(this,args)};
          try{speed=3;showDamage(field,hits)}finally{ctx.fillText=fill}
          if(stdPower.low){
           if(printed.join('/')!==fmtDmg(210)||damageLabels.size||crowdNumbers.filter(n=>n.until).length!==1)throw Error('combined numbers '+printed);
           clearContacts();
           speed=1;showDamage(field,hits);
           if(damageLabels.size||!crowdNumbers.some(n=>n.until))throw Error('low at 1x');
           clearContacts();
           player.enemies.length=1;syncEnemies(player.enemies);
           if(!crowdLayer.hidden||mobNodes.size!==1)throw Error('low sparse');
           return;
          }
          if(printed.join('/')!==hits.slice(0,12).map(h=>fmtDmg(h.loss)).join('/'))throw Error('canvas damage '+printed);
          if(damageLabels.size||crowdNumbers.filter(n=>n.until).length!==12)throw Error('3x cap');
          clearContacts();
          speed=1;showDamage(field,hits);
          const pool=new Set([...damageLabels.values()].map(n=>n.el));
          for(const [id,n] of damageLabels){
            if(n.el.textContent!==fmtDmg(hits[id].loss))throw Error('DOM damage');
          }
          clearContacts();showDamage(field,hits);
          if(pool.size!==12||damageLabels.size!==12||[...damageLabels.values()].some(n=>!pool.has(n.el)))throw Error('pool');
          clearContacts();
          if(damageLabels.size||damagePool.length!==12)throw Error('release');
          player.enemies.length=1;syncEnemies(player.enemies);
          if(!crowdLayer.hidden||mobNodes.size!==1)throw Error('sparse');
        }""")
        assert page.evaluate("stdPower.low") == (cores == 2)
        # Power saving uses cached aura stamps. Offscreen boards still stop.
        page.wait_for_function("!$('unitAura').hidden")
        page.evaluate("$('grid').style.transform='translateX(-300vw)'")
        page.wait_for_function("$('unitAura').hidden && $('grid').classList.contains('aura-paused')")
        # Exercise the real loss transition, including the visible counter.
        page.evaluate("""()=>{
          const s=player;
          s.nextSpawn=Infinity;s.chef=null;
          s.stdPotUsed=1;s.adRevived=true; // Isolate the free rescue from both optional revives.
          if(defeatLimit()!==300||overflow(299)||!overflow(300))throw Error('defeat threshold');
          stdTurn.start();
          // Reaching 300 consumes the free rescue once. After that the same limit ends the run.
          for(const [count,remaining,status] of [[299,299,'live'],[300,180,'live'],[299,299,'live'],[300,300,'lost']]){
            for(let i=s.enemies.length;i<count;i++)spawn(s,'normal');
            for(const e of s.enemies)e.hp=e.max=1e12;
            const before=s.time;
            step(s,.1,false);
            paintCombatCounters(s);
            if(s.time<=before||s.enemies.length!==remaining||$('count').textContent!==remaining+' / 300'
               ||s.status!==status){
              throw Error(JSON.stringify([count,s.time,s.status,$('count').textContent]));
            }
          }
        }""")
        page.close()
    print("PASS crowd, damage recycling, aura and 299/300 defeat boundary")
