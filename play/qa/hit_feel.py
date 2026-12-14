"""Run from repo root with the /play/ URL. Requires Chromium, Playwright, Pillow and ffmpeg."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from subprocess import run
from io import BytesIO
import sys,base64
from playwright.sync_api import sync_playwright
from PIL import Image

dest=Path(__file__).parents[1]/'docs/skill-range-1214'
url=sys.argv[1]
with sync_playwright() as pw, TemporaryDirectory() as tmp:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(viewport={'width':844,'height':390})
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script("""window.stdTurnInTest=window.stdBattleFxInTest=true;
    for(const [k,v] of Object.entries({tutorial:'done',helper:'off',autoMerge:'off',power:'low'}))
      localStorage.setItem('nyamnyam.play.'+k+'.v1',v);
    const raf=requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
    """)
    def setup():
        p.goto(url)
        p.wait_for_selector('#boot',state='detached')
        return p.evaluate("""async()=>{
          beginGame('solo');if(modal)close();paused=modal=ended=false;
          document.querySelectorAll('dialog[open]').forEach(d=>d.close());
          const s=player;s.board.fill(null);s.enemies=[];s.cooks=1;s.chef=null;
          s.stageNo=1;s.levelNo=1;s.nextSpawn=Infinity;playing=true;stdTurn.start();
          window.pack=n=>{
            s.enemies=[];s.shots=[];s.time+=1;
            for(let j=0;j<n;j++){
              spawn(s,'normal');const e=s.enemies.at(-1);e.d=(.1+j/n)%1;e.max=e.hp=1e6;
            }
            render();syncEnemies(s.enemies);paintEnemyMotion(s,1);
          };
          await motionBank.curvesReady;dish('gDragon');pack(12);
          if(!stdPower.low||!stdBattleFx.ready())throw Error('fixture');
          const fx=stdBattleFx;
          const types=window.types={};
          for(const r of dishIndex.values())for(let grade=1;grade<=9;grade++){
            const {kind,shot}=fx.describe({id:r.id,grade});
            const a=types[kind]??={id:r.id,grade,shot,count:0};
            a.count++;
          }
          window.equip=(id,grade,i=3)=>{
            fx.clear();clearContacts();s.board.fill(null);s.shots.length=0;
            const u=s.board[i]=makeUnit(dish(id),grade,0);
            s.time++;render();syncEnemies(s.enemies);paintEnemyMotion(s,1);
            const e=fx.pickTarget(s,i,u);
            if(!e)throw Error('no target '+id);
            document.querySelectorAll('.stdToast').forEach(n=>n.remove());
            window.aim={u,i,e};return aim;
          };
          return types;
        }""")
    types=setup()
    assert sum(t['count'] for t in types.values())==286*9
    assert len(types)==16
    p.wait_for_function("['slash','fire','fire2'].every(k=>stdBattleFx.atlas.has(k))")
    p.evaluate("""()=>{
      const fx=stdBattleFx;
      for(const [kind,element,skill,key] of [
        ['sword','earth','','slash'],['sword','earth','burst','slash'],
        ['breath','fire','','fire2'],['breath','fire','burn','fire'],
        ['sword','earth','area','fire'],['magic','ice','','ice']]){
        const model={kind,element};
        if(fx.slot(model,skill,'')!==key)throw Error('slot '+key);
      }
      for(const [id,g,skill,key] of [['ex01',3,'','slash'],['ex01',3,'burst','slash'],
        ['gDragon',4,'','fire2'],['gDragon',4,'burn','fire'],['ex01',3,'area','fire']]){
        const {i,u,e}=equip(id,g);fx.impact(i,u,e,skill);
        const node=document.querySelector('[data-art="vfx-'+key+'"]');
        const keys=node?.querySelector('span span').getAnimations()[0].effect.getKeyframes();
        if(node?.style.mixBlendMode!=='screen'||new Set(keys.map(k=>k.transform)).size!==8)throw Error('real grid '+key);
      }
    }""")
    print(types,flush=True)
    p.wait_for_timeout(600)
    results=p.evaluate("""()=>{
      const fx=stdBattleFx,s=player,out=[];
      for(const [k,t] of Object.entries(types)){
        const {u,i,e}=equip(t.id,t.grade);
        fx.shoot(i,u,e,135);
        const proj=document.querySelector('[data-projectile]');
        if(t.shot&&(!proj?.querySelector('.shotTrail')||!document.querySelector('[data-muzzle]')))throw Error('flight '+k);
        fx.impact(i,u,e);
        const strip=document.querySelector('[data-impact]');
        if(!strip||strip.dataset.kind!==k)throw Error('impact '+k);
        const q=queueHit(s,i,e,null,null,183);syncHits(s);
        if(!q.feel||q.feel.count<6||!damageLabels.has(e.uid)||!mobNodes.get(e)?.recoil)throw Error('reaction '+k);
        out.push([k,t.count,t.id,t.grade,t.shot,strip.dataset.art]);
      }
      for(const key of Object.keys(fx.SKILL)){
        const {u,i,e}=aim;fx.clear();fx.impact(i,u,e,key);
        if(!document.querySelector('[data-impact="'+key+'"]'))throw Error(key);
      }
      // Run a real pre-fire tick followed by a fixed-step contact.
      const {u,i,e}=equip('ex38',3);
      u.cd=.2;s.freezeTime=10;
      step(s,.1,false);
      if(!document.querySelector('[data-projectile] .shotTrail'))throw Error('missing pre-fire');
      const hp=e.hp;step(s,.1,false);syncHits(s);
      if(e.hp>=hp||!fx.reactions.has(e))throw Error('live contact');
      const c={x:8,y:8,cx:8,cy:8,w:10,h:100/6,d:0,angle:0,reach:4};
      for(const [kind,d,expected] of [['ring',15/336,false],['blast',15/336,true],['line',.2,true],
        ['line',.875,false],['cross',.875,true],['zone',.99,true],['zone',.08,false],['fan',.06,true],['fan',.91,false]]){
        if(skillRange.covers({...c,kind},{hp:1,d})!==expected)throw Error(kind+' '+d);
      }
      return out;
    }""")
    print(results,flush=True)
    for n in (79,80,300):
        print(n,p.evaluate("""n=>{
          pack(n);const s=player,{u}=equip('gDragon',7);
          const time=s.time;u.rangeEnergy=10000;skillRange.tick(s,.1,false);
          const hits=s.shots.slice();syncHits(s);paintEnemyMotion(s,1);
          if(s.enemies.some(e=>e.hp>=e.max)||s.time!==time)throw Error('world tick');
          if(n<80&&(hits.length!==n||damageLabels.size!==n||hits.some(q=>q.feel?.hold!==120||
            q.feel.kick!==14||q.feel.count!==10)))throw Error('world '+hits.length+' '+damageLabels.size);
          return [s.enemies.length,hits.length,damageLabels.size];
        }""",n),flush=True)
    p.evaluate("()=>{pack(12);equip('gDragon',4)}")
    p.wait_for_timeout(2200)
    cdp=p.context.new_cdp_session(p)
    frames=[]
    def frame(event):
        frames.append((event['metadata']['timestamp'],base64.b64decode(event['data'])))
        cdp.send('Page.screencastFrameAck',{'sessionId':event['sessionId']})
    cdp.on('Page.screencastFrame',frame)
    cdp.send('Page.startScreencast',{'format':'jpeg','quality':95,'everyNthFrame':1})
    p.evaluate("""async()=>{
      const wait=ms=>new Promise(r=>setTimeout(r,ms)),fx=stdBattleFx,s=player;
      const end=performance.now()+12500;
      function draw(now){paintEnemyMotion(s,1);if(now<end)requestAnimationFrame(draw)}
      requestAnimationFrame(draw);
      for(const k of ['food','bow','magic','dart','breath','sword','blunt','blast','world']){
        const a=types[k]||{id:k==='blast'?'ex03':'gDragon',grade:k==='blast'?4:7};
        const {i,u,e}=equip(a.id,a.grade);

        await wait(340);
        document.querySelectorAll('.stdToast').forEach(n=>n.remove());
        if(k==='world'||k==='blast'){
          u.rangeEnergy=4000;skillRange.tick(s,.1,false);syncHits(s);
        }else{
          fx.shoot(i,u,e,195);await wait(195);
          const q=queueHit(s,i,e,null,null,dealDamage(e,1342));
          q.critical=q.lines[0].critical=k==='sword';
          if(k==='blunt')q.cadence='heavy';
          fx.impact(i,u,e,k==='blunt'?'burst':'');syncHits(s);
          if(k==='blunt'&&q.feel.hold!==70)throw Error('heavy');
        }
        await wait(510);
        if(damageLabels.size||document.querySelector('.strikeSparks'))throw Error('cleanup '+k);
      }
    }""")
    cdp.send('Page.stopScreencast')
    assert len(frames)>20,len(frames)
    with open(Path(tmp)/'input.txt','w') as f:
        for j,(stamp,data) in enumerate(frames):
            (Path(tmp)/f'{j}.jpg').write_bytes(data)
            print(f"file '{j}.jpg'",file=f)
            if j+1<len(frames):
                print('duration',frames[j+1][0]-stamp,file=f)
    run(['ffmpeg','-v','error','-y','-f','concat','-i',tmp+'/input.txt','-vf','fps=30','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',str(dest/'hit-feel.mp4')],check=True)
    # Test all slots without deploying temporary art.
    blob=BytesIO()
    Image.new('RGB',(128,64)).save(blob,'WEBP')
    p.route('**/art/fx/vfx-*.webp',lambda r:r.fulfill(body=blob.getvalue(),content_type='image/webp'))
    setup()
    p.wait_for_function('stdBattleFx.atlas.size===stdBattleFx.slots.length')
    p.evaluate("""()=>{
      const {u,i,e}=equip('gJelly',7);
      stdBattleFx.impact(i,u,e,'chain');
      const el=document.querySelector('[data-art="vfx-lightning"]');
      const keys=el?.querySelector('span span').getAnimations()[0].effect.getKeyframes();
      if(el?.style.mixBlendMode!=='screen'||new Set(keys.map(k=>k.transform)).size!==8)throw Error('grid');
      for(const key of stdBattleFx.slots){
        const fx={kind:key==='slash'?'sword':'magic',element:key};
        if(stdBattleFx.slot(fx,key==='fire'?'burn':'','')!==key)throw Error('slot '+key);
      }
    }""")
    assert not errors,errors
    b.close()
    table=['# 공격 타입 전수 검사','', '일반 모드 286종 × 9등급에서 사용하는 공격 형태를 집계했다. 대표 ID와 등급은 각 형태의 첫 검증 사례다. 투사체는 발사 섬광과 꼬리, 모든 형태는 도착 시트와 피격 반응 및 피해 숫자를 검사했다.','',
           '|공격 형태|조합 수|검사 예시|발사·꼬리|명중 시트|피격·숫자|','|---|---|---|---|---|---|']
    for k,n,uid,g,shot,strip in results:
        table.append(f'|{k}|{n}|{uid} G{g}|{shot or "근접"}|{strip}|통과|')
    (dest/'attacks.md').write_text('\n'.join(table)+'\n')
