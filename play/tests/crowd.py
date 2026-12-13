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
          s.board[0]=makeUnit(dish('gCloud'),7,0);s.cooks=1;
          for(let i=0;i<120;i++){spawn(s,'normal');s.enemies[i].d=i/120}
          render();
        }""")
        page.wait_for_function("()=>{syncEnemies(player.enemies);return crowdSize===120}")
        page.evaluate("""()=>{
          if(mobNodes.size||document.querySelectorAll('#enemies canvas').length!==1)throw Error('not batched');
          const field=$('field'),hits=Array.from({length:20},(_,i)=>({
            enemy:{uid:i,type:'normal'},x:10+i%4*23,y:34+Math.floor(i/4)*18,loss:i+1
          }));
          speed=3;showDamage(field,hits);
          if(damageLabels.size||crowdNumbers.filter(n=>n.until).length!==3)throw Error('3x cap');
          clearContacts();
          speed=1;showDamage(field,hits);
          const pool=new Set([...damageLabels.values()].map(n=>n.el));
          clearContacts();showDamage(field,hits);
          if(pool.size!==4||damageLabels.size!==4||[...damageLabels.values()].some(n=>!pool.has(n.el)))throw Error('pool');
          clearContacts();
          if(damageLabels.size||damagePool.length!==4)throw Error('release');
          player.enemies.length=1;syncEnemies(player.enemies);
          if(!crowdLayer.hidden||mobNodes.size!==1)throw Error('sparse');
        }""")
        if cores == 8:
            page.wait_for_function("!$('unitAura').hidden")
            page.evaluate("$('grid').style.transform='translateX(-300vw)'")
            page.wait_for_function("$('unitAura').hidden")
        else:
            page.wait_for_function("$('grid').classList.contains('aura-paused')")
            assert page.evaluate("$('unitAura').hidden")
        page.close()
    print("PASS crowd, damage recycling and aura")
