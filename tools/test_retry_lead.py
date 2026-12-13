"""No scrolling or automatic loadout changes needed for solo loss guidance."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import sys

setup="""kind=>{
 if(modal)close();reset();playing=false;
 const s=player;s.time=210;s.wave=5;s.bossSpawn=true;s.cooks=kind==='empty'?0:2;
 if(s.cooks)s.board[0]=makeUnit(dish(kind==='counter'?'onionRoast':'raw1'),1,0);
 if(kind==='boss'||kind==='overflow'){
  spawn(s,'boss');s.enemies[0].hp=s.enemies[0].max*.25;
 }else s.bossKills=1;
 if(kind==='armor'||kind==='counter')spawn(s,'armor');
 if(kind==='crowd'||kind==='overflow')while(s.enemies.length<100)spawn(s,'normal');
 if(kind==='empty'||kind==='cleanup')spawn(s,'fast');
 s.status=kind==='win'?'won':'lost';
 finish();
}"""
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
        for kind,reason,action in [('boss','보스 25%','보스'),('armor','방어형','방어 무시'),('counter','방어형','유지'),
                                   ('empty','시간 종료','첫 요리'),('crowd','100마리','광역'),('overflow','100마리','광역'),
                                   ('cleanup','시간 종료','화력')]:
            p.evaluate(setup,kind)
            if len(sys.argv)>2 and kind in ('boss','counter','crowd'):
                p.screenshot(path=Path(sys.argv[2])/f'lead-{kind}-{w}.png')
            if '--before' in sys.argv:continue
            text=p.inner_text('#retryLead')
            assert reason in text and action in text.split('→')[-1],text
            if kind in ('boss','armor','crowd','overflow'):
                role={'boss':'보스','armor':'방깎'}.get(kind,'광역')
                assert p.evaluate('role=>retryRecipe(player,role).name',role) in text
            assert p.evaluate("""()=>{
              const lead=$('retryLead'),body=lead.closest('.dialogBody'),box=lead.getBoundingClientRect();
              return body.scrollTop===0&&box.top>=body.getBoundingClientRect().top-1&&
                box.bottom<=body.getBoundingClientRect().bottom&&lead.scrollWidth<=lead.clientWidth+1&&
                box.height<44&&[...document.querySelectorAll('#dialog .options button')].every(n=>{
                 const r=n.getBoundingClientRect();return r.height>=44&&r.bottom<=innerHeight;
                })
            }"""),(kind,w,text)
            p.get_by_role('button',name='다시 하기',exact=True).tap()
            assert p.evaluate("!modal&&player.status==='live'&&player.stageNo===1&&player.levelNo===1")
    p.evaluate(setup,'win')
    assert p.locator('#retryLead').count()==0
    assert '다음 스테이지 1-2' in p.inner_text('#dialog .options')
    if "--before" not in sys.argv:print("PASS retry lead 21")
    assert not errors,errors
    b.close()
