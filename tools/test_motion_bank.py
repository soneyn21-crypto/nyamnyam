"""Exercise live guardian clips and a separate, temporary six-component test delivery."""
import json,sys,shutil
from tempfile import TemporaryDirectory
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
from gemini_register import register


def delivery(root):
    source=root/'Gemini_Generated_Image_QA.png'
    sheet=Image.new('RGBA',(384,192))
    draw=ImageDraw.Draw(sheet)
    clips=[]
    for j,part in enumerate(['body','projectile','impact','persistent','summon','idle']):
        for i in range(3):
            x=(3*j+i)%6*64
            y=(3*j+i)//6*64
            draw.rectangle((x+10,y+10,x+32+i*4,y+50),fill=(42*j,50+i*70,90,255))
        clips.append(dict(source=source.name,component=part,grid=[6,3],range=[3*j,3*j+2],
                          fps=10,pivot=[.5,.9] if part in ('body','idle') else [.5,.5],
                          releaseFrame=1,hitFrame=2))
    sheet.save(source)
    # Exercise explicit split delivery. The contact pose is in a second file.
    sheet.crop((128,0,192,64)).save(root/'contact.png')
    body=clips[0]
    for k in ('source','range','grid'):
        del body[k]
    body.update(frameCount=3,segments=[
        dict(source=source.name,grid=[6,3],range=[0,1]),
        dict(source='contact.png',grid=[1,1],range=[0,0])])
    ledger=root/'ledger.json'
    actions=[]
    for group,skill in [(clips[:4],'burn'),(clips[4:],'')]:
        actions.append(dict(characterId='ex46',attackId='skill' if skill else 'basic',skillId=skill,
                            revision=1,required=[r['component'] for r in group],clips=group))
    ledger.write_text(json.dumps(dict(version=1,actions=actions)))
    return register(ledger,root,root/'motions')


def check(b,url,root=None):
    p=b.new_page(viewport=dict(width=844,height=390),has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    if root:
        p.route('**/motions/**',lambda r:r.fulfill(path=root/'motions'/r.request.url.split('?')[0].split('/')[-1]))
    p.goto(url)
    p.wait_for_selector('#boot',state='detached')
    assert p.evaluate('motionBank.ready')==(2 if root else 8)
    p.evaluate("beginGame('solo');if(modal)close();playing=false")
    ids=['ex46'] if root else ['gJelly','gTiger','gCloud','gDragon','raw1','raw3']
    if not root and p.evaluate('!!globalThis.PANTRY_DATA'):
        ids.extend(['raw22','raw30'])
    for id in ids:
        p.wait_for_function("id=>!!motionBank.get(id)&& (id!=='ex46'||!!motionBank.get(id,'burn'))",arg=id,timeout=8000)
        result=p.evaluate("""async id=>{
          const rows=[],qa=id==='ex46',check=(v,k)=>{if(!v)throw Error(k)};
          for(const rate of [1,2,3]){
            clearPoses();reset();playing=true;speed=rate;
            const s=player,u=makeUnit(dish(id),3,0);
            s.nextSpawn=Infinity;s.board[0]=u;spawn(s,'normal');
            const e=s.enemies[0];e.d=.001;e.hp=e.max=10000;u.cd=.06;
            render();
            const part=t=>document.querySelector('[data-motion="'+t+'"]');
            if(id.startsWith('raw')){
              check(grids[0].querySelector('.rawActor')&&part('body')?.dataset.frame==='1','raw prep '+id);
              check(!ingredientArt(Number(id.slice(3))).includes('rawActor'),'food icon');
            }
            if(qa){
              motionBank.summon(s,0,u);await Promise.resolve();await Promise.resolve();
              check(part('summon')&&part('projectile')&&part('body')?.dataset.frame==='1','launch');
            }
            check(e.hp===10000,'premature damage');
            const prep=part('body');
            step(s,.1,false);const hp=e.hp;
            if(qa){
              motionBank.sync(s,pendingPoses.get(s),true);
              check(prep===part('body')&&!part('projectile'),'retain pose, retire shot');
            }
            syncHits(s);
            if(qa)for(const layer of ['impact','persistent']){
              check(document.querySelectorAll('[data-motion="'+layer+'"]').length===1,'duplicate '+layer);
            }
            const actor=part('body');
            check(hp<10000&&actor?.dataset.character===id&&actor.offsetHeight>0,'actor '+id);
            check(actor.dataset.frame===(qa||id.startsWith('raw')?'2':'1'),'contact frame');
            check(getComputedStyle(actor).imageRendering==='auto','downsampling');
            if(qa)check(e.burnDps>0&&actor.dataset.skill==='burn'&&part('impact')&&part('persistent')&&!part('projectile'),'burn');
            syncHits(s);check(hp===e.hp,'duplicate damage');
            rows.push([rate,actor.dataset.frame,10000-hp]);
            s.time+=.5;u.cd=.6;syncHits(s);
            check(!part('body')&&!part('impact')&&(!qa||part('idle')),'recovery');
            clearPoses();check(!document.querySelector('[data-motion]'),'cleanup');
            playing=false;
          }
          return rows;
        }""",id)
        assert len(set(r[2] for r in result))==1
        print('PASS',id,result,flush=True)
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,TemporaryDirectory() as folder:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        check(browser,sys.argv[1])
        if '--live-only' not in sys.argv:
            root=Path(folder)
            delivery(root)
            check(browser,sys.argv[1],root)
        browser.close()
