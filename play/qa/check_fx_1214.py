"""python3 play/qa/check_fx_1214.py http://127.0.0.1:8766/play/ [snapshot.json]"""
from pathlib import Path
from shutil import which
import json
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport=dict(width=915, height=412))
    issues = []
    page.on('pageerror', lambda e: issues.append(str(e)))
    page.on('console', lambda m: issues.append(m.text) if m.text.startswith('battlefx') else None)
    page.add_init_script("window.stdBattleFxInTest=true;const raf=requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f)")
    page.goto(sys.argv[1], wait_until='domcontentloaded', timeout=90000)
    page.wait_for_selector('#boot', state='detached', timeout=60000)
    data = page.evaluate("""()=>{
      dish('gDragon');
      const fx=stdBattleFx;
      const units=Array.from(dishIndex.values(),r=>{
        const {id,name,role,skill,signature}=r;
        const grades=[1,2,3,4,5,6,7].map(grade=>{
          const u={id,grade},p=fx.describe(u);
          return {...p,wp:fx.weapon(u),el:fx.element(u)};
        });
        return {id,name,role,skill,signature,grades};
      });
      return {units,groups:fx.SHAPE,signatures:fx.SIGNATURE};
    }""")
    root = Path(__file__).resolve().parents[1] / 'art' / 'fx'
    roster=json.loads((root.parents[1]/'data/units.json').read_text())
    assert len(data['units'])==len(roster['units'])+len(roster['ingredients'])
    from collections import Counter
    assert max(Counter(data['groups'].values()).values()) <= 2
    for u in data['units']:
        for g in u['grades']:
            for image in [g['basic'], *g['skills'].values()]:
                assert image in data['groups'] and (root / (image + '.webp')).is_file(), image
            assert all(data['groups'][a] != data['groups'][g['basic']] for a in g['skills'].values()), u['id']
            if g['shot']:
                assert (root / (g['shot'] + '.webp')).is_file()
                assert g['family'] in ('magic', 'bow', 'dragon')
        assert u['grades'][2] == u['grades'][4] and u['grades'][5] == u['grades'][6]
    if len(sys.argv)>2:
        Path(sys.argv[2]).write_text(json.dumps(data, ensure_ascii=False))
    result = page.evaluate("""async()=>{
      const fx=stdBattleFx;
      tutorialActive=paused=ended=modal=false;
      $('homeScreen').hidden=true;
      mode='solo';
      const s=player=state(803);
      s.nextSpawn=Infinity;
      for(let n=0;n<4;n++){
        spawn(s,'normal');
        const e=s.enemies[n];e.hp=e.max=100000;e.d=(unitCenter(2)[0]-8)/336+n*.006;
      }
      const [e]=s.enemies;
      const actors=['gDragon','ex03','gTiger','pizza','ex19'].map(id=>makeUnit(dish(id),7,0));
      s.board[2]=actors[0];
      render();
      playing=true;
      const nodes=()=>[...document.querySelectorAll('.bfLayer [data-impact],#enemies .arenaImpact[data-impact]'),...document.querySelector('.bfLayer')?.shadowRoot?.querySelectorAll('[data-impact]')||[]];
      // An authored impact on the skill canvas replaces its fallback DOM strip.
      const sequence=fx.skillSequence, canvasHits=[];
      fx.skillSequence=c=>{
        const seq=sequence(c);
        if(seq?.impact)canvasHits.push(c.skill);
        return seq;
      };
      const show=async (i,isolated=false)=>{
        const u=s.board[2]=actors[i];
        queuePose(s,2,u,e);
        const r=dish(u.id);
        unitIdentity.spread(s,u,r,e,isolated?[e]:s.enemies,10,(target,amount,from,style)=>{
          const loss=dealDamage(target,amount);
          queueHit(s,2,target,from,style,loss);
        });
        extraSkill(s,2,u,e,10,false,10);
        await Promise.resolve();
      };
      await show(0,true);
      const dragon=fx.describe(s.board[2]).shot;
      const basic=nodes().map(n=>n.dataset.art);
      await show(1);
      await show(1);
      await show(0);
      const area=nodes().map(n=>n.dataset.impact).concat(canvasHits.splice(0));
      const clear=async()=>{
        for(const el of nodes())for(const a of el.getAnimations())a.finish();
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      };
      await clear();
      actors[3].signatureHits=2;
      await show(3);
      const spread=nodes().map(n=>n.dataset.impact).concat(canvasHits.splice(0));
      await clear();
      await show(4);
      const chain=nodes().map(n=>n.dataset.impact).concat(canvasHits.splice(0));
      await clear();
      const claw=actors[2];
      s.board[2]=claw;
      fx.impact(2,claw,e);
      fx.impact(2,claw,{...e,uid:99991});
      if(nodes().length!==1)throw Error('duplicate neighboring claw');
      await clear();
      speed=3;
      while(s.enemies.length<300)spawn(s,'normal');
      await show(0);
      const dense=nodes().length;
      playing=false;
      return {basic,area,spread,chain,dense,dragon};
    }""")
    print(result, issues)
    assert result['dragon']=='sk-pierce' and result['basic']==['sheet-manual-aoe']
    # Sparse boards retain the initial stroke until its fade completes.
    assert result['area']==['basic','area','area','area'] and result['spread']==['area']
    assert result['chain'] and set(result['chain'])=={'chain'}
    assert not result['dense'] and not issues
    browser.close()
