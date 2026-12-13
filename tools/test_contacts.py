"""Check animated hit sheets, guardian attack poses and reduced motion in Chromium."""
from playwright.sync_api import sync_playwright
import shutil
import sys


def run(page,url,lab):
    page.goto(url+('&' if '?' in url else '?')+'recipeLab='+str(int(lab)))
    page.wait_for_selector('#boot', state='detached')
    page.evaluate("beginGame('solo');if(modal)close();render()")
    for reduced in (False,True):
        page.emulate_media(reduced_motion='reduce' if reduced else 'no-preference')
        result=page.evaluate("""async reduced=>{
          const expected=RECIPE_LAB?'ice':'fire';
          const recipe=RECIPE_LAB?RECIPE_POOL.find(r=>r.skill==='zone'):dish('ex46');
          const check=(ok,label)=>{if(!ok)throw Error(label)};
          const image=new Image();
          image.src=chefImpactAssets[expected][reduced?'low':'full'].src;
          await image.decode();
          check(image.naturalWidth===512&&image.naturalHeight===(reduced?128:256),'sheet');
          clearPoses();reset();playing=true;
          const s=player;
          s.board[0]=makeUnit(recipe,3,0);
          spawn(s,'normal');
          const enemy=s.enemies[0];enemy.d=.001;enemy.hp=10000;
          render();step(s,.1,false);
          const hp=enemy.hp;
          check(hp<10000&&s.shots.some(q=>q.recipeCue===recipe.skill),'confirmed '+recipe.skill);
          syncHits(s);
          const effect=document.querySelector('#field [data-element="'+expected+'"]');
          check(effect&&effect.dataset.recipeCue===recipe.skill,'element');
          check(effect.style.animationName===(reduced?'chefContactStill':'chefContactSheet'),'motion mode');
          check(enemy.hp===hp,'extra damage');
          clearPoses();
          check(!effect.isConnected,'cancel');
          for(const guardian of guardians){
            const u=makeUnit(guardian,3,0);s.board[0]=u;
            render();queuePose(s,0,u,enemy);syncPoses(s,!reduced);
            const attack=activePoses.get(0);
            if(reduced)check(!attack,'reduced pose');
            else{
              // Guardians either step a sprite sheet (backgroundPositionX) or, since summon-cine, swing the
              // shared key pose (transform keyframes on the guardian actor). Either way a real attack animation runs.
              const frames=attack.animation.effect.getKeyframes();
              const sheet=frames[0].backgroundPositionX==='100%';
              const keyPose=frames.length>=3&&frames.some(f=>f.transform&&f.transform!=='none')&&attack.animation.effect.target?.classList.contains('guardianActor');
              check(sheet||keyPose,guardian.id);
            }
            clearPoses();
            check(!activePoses.size,'pose cleanup');
          }
          playing=false;return [recipe.id,recipe.skill,expected,reduced];
        }""",reduced)
        print(result,flush=True)


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(viewport={'width':844,'height':390})
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        errors=[]
        page.on('pageerror', lambda e: errors.append(str(e)))
        for lab in (False,True):
            run(page,sys.argv[1],lab)
        assert not errors, errors
        browser.close()
