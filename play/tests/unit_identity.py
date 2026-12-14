"""Playwright smoke test and optional export. Pass URL and optionally an output folder."""
from pathlib import Path
import json,sys,shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':915,'height':412},has_touch=True,reduced_motion='reduce')
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.add_init_script("""window.stdTurnInTest=true;
     localStorage.setItem('nyamnyam.play.tutorial.v1','done');
     localStorage.setItem('nyamnyam.play.story.v2','["opening:1"]')""")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot',state='detached')
    ev=page.evaluate
    rows=ev("""()=>{
     beginGame('solo');if(modal)close();playing=false;
     const all=[...RECIPE_POOL,...PANTRY,...guardians,dish('hiddenTteok'),...M.map((_,i)=>dish('raw'+i))];
     const budgets=[],s=player;s.chef=null;
     for(const r of all){
      const p=r.profile,raw=r.id.startsWith('raw');
      if(!p||p.interval<.25||p.interval>1.60||p.chain>6||p.pierce>6)throw Error(r.id);
      const u=makeUnit(r,3,0);
      const focus={uid:1,hp:1e9,d:.2,type:'normal',max:1e9};
      const group=Array.from({length:6},(_,j)=>({...focus,uid:j+2,d:.21+j*.003}));
      s.enemies=[focus,...group];
      const power=recipeBasePower(r);
      let secondary=0;
      unitIdentity.spread(s,u,r,focus,s.enemies,power,(e,n)=>secondary+=n);
      const direct=1+(r.highGrade?.056:0)+(r.skill==='burst'?.15:p.kind==='insect'?.12:0);
      const dps=(power*direct+.22*secondary)/p.interval;
      if(!Number.isFinite(dps)||Math.abs(dps/(raw?30:52)-1)>.12)throw Error(r.id+' '+dps);
      if(Math.abs(p.hit*p.hits-power)>1e-6||unitRange(u)!==p.range||baseUnitInterval(r)!==p.interval)throw Error(r.id);
      const forms=[];
      for(const grade of [1,3,5,6,7,8]){
       const current=makeUnit(r,grade,0),reach=unitRange(current),fx=unitFx.profile(r.id,grade);
       const expected=/^(fist|blunt|claw|sword|twin|charge)$/.test(fx.kind)?[1,1.5]:
         /^(food|spear|gust|frost|breath)$/.test(fx.kind)?[2,2.5]:[3,4];
       if(!fx.art||reach<expected[0]||reach>expected[1])throw Error([r.id,grade,fx.kind,reach]);
       if(fx.kind==='cannon'&&!p.targets)throw Error('cannon area '+r.id);
       const corrected=dps*unitIdentity.factor(reach)/unitIdentity.factor(p.range);
       if(grade>=(r.highGrade||1)&&Math.abs(corrected/(raw?30:52)-1)>.12)throw Error([r.id,grade,corrected]);
       forms.push({grade,reach,weapon:fx.kind,band:unitIdentity.band(reach)});
      }
      budgets.push([r.id,r.name,r.role,p,dps,forms]);
     }
     const ramen=dish('ramen').profile,steak=dish('steak').profile;
     if(ramen.chain!==6||ramen.hits<2||steak.crit<.2||steak.interval<1.2||!dish('gDragon').profile.radius)throw Error('flavour');
     player.board[0]=makeUnit(dish('ramen'),5,0);selected=0;render();$('inspect').click();
     return budgets;
    }""")
    assert len(rows)==len({row[0] for row in rows}) and len(rows)>=270
    out=Path(sys.argv[2]) if len(sys.argv)>2 else None
    if out:
        out.mkdir(parents=True,exist_ok=True)
        (out/'profiles.json').write_text(json.dumps(rows,ensure_ascii=False))
    for label in ('inspect','book'):
        if label=='book':
            ev("()=>{close();openRecipeBook()}")
            page.locator('#recipeSearch').fill('라면')
        page.locator('#dialog .identityMeters').first.wait_for(timeout=3500)
        if label=='book':
            page.locator('#dialog .identityMeters').first.evaluate("n=>n.scrollIntoView({block:'center'})")
        page.wait_for_timeout(400)
        if out:page.screenshot(path=out/(label+'.jpg'),quality=92)
        assert ev("""()=>[...document.querySelectorAll('#dialog .identityMeters')].every(x=>
           x.children.length===5&&x.scrollWidth<=x.clientWidth+1)""")
    assert not errors,errors
    print('PASS',len(rows),'profiles',len(set(x[3]['interval'] for x in rows)),'intervals')
    browser.close()
