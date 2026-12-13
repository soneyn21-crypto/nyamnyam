"""Protected guardian upgrades, cancellation, role/party cost and toast identity."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

setup="""([id,cost,g,reverse])=>{
 if(modal)close();reset();playing=false;skipMerge=true;guardianGoal=null;
 const s=player;s.cooks=2;
 const ids=[id,cost];if(reverse)ids.reverse();
 ids.forEach((name,i)=>s.board[i]=makeUnit(dish(name),g,0));
 s.summoned=new Set([id]);render();
 const q=preview(s,0,1);
 const expected=ids[0]===q.id?ids[1]:ids[0];
 if(!guardianUpgrade(q)||isSummonChoice({p:q}))throw Error('wrong class');
 const before=JSON.stringify(s);
 selected=0;chooseCell(1,false,true);
 if(!modal||before!==JSON.stringify(s))throw Error('unprotected');
 return [q.id,foodMonsterName(expected,g),before];
}"""
cases=[('gJelly','flatbread',3),('gCloud','sushi',3),('gTiger','gDragon',4),('gDragon','gDragon',8)]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1],timeout=45000)
    p.wait_for_selector('#boot',state='detached')
    p.evaluate("beginGame('solo');if(modal)close()")
    p.set_default_timeout(5000)
    for w,h in [(568,320),(844,390),(1280,720)]:
        p.set_viewport_size(dict(width=w,height=h))
        for i,case in enumerate(cases):
            for rev in (False,True):
                result,cost,prior=p.evaluate(setup,[*case,rev])
                assert p.inner_text('#battleDialogTitle') in ('신수 강화','수호신 강화')
                assert any(cost+m+str(case[2]) in p.inner_text('.upgradeCost') for m in (' G',' ★'))
                text=p.inner_text('.upgradePower')
                assert all(x in text for x in ('일반','방어형','보스'))
                if len(sys.argv)>2 and not rev:p.screenshot(path=Path(sys.argv[2])/f'upgrade-{w}-{i}.png')
                assert p.evaluate("""()=>[...document.querySelectorAll('.upgradeCost,.upgradePower,#dialog .options')].every(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1)&&
                   [...document.querySelectorAll('#dialog .options button')].every(el=>el.getBoundingClientRect().bottom<=innerHeight)""")
                if not rev:
                    p.locator('#dialog .options button').filter(has_text='취소').tap()
                    assert prior==p.evaluate('JSON.stringify(player)')
                else:
                    p.tap('#dialog .options .primary')
                    assert p.evaluate("""([id,g])=>player.merges===1&&!player.board[0]&&player.board[1].id===id&&
                      player.board[1].grade===g&&player.summoned.size===1&&/(신수|수호신) 강화/.test($('cookreceipt').textContent)""",[result,case[2]+1])
        print('PASS guardian upgrade',w,flush=True)
    assert not errors,errors
    b.close()
