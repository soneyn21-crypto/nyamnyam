"""Check slot feedback priority on a served play build. Optional screenshot folder."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

if __name__ == '__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        p=b.new_page(viewport=dict(width=568,height=320),has_touch=True,reduced_motion='reduce')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        p.goto(sys.argv[1])
        p.wait_for_selector('#boot',state='detached')
        p.evaluate("beginGame('solo');if(modal)close()")
        for name,hand,enhanced,gold,quick,expected in [
            ('pair',[0,0,1,2,3],True,False,False,''),
            ('triple',[0,0,0,1,2],True,True,False,'+70%'),
            ('four',[0,0,0,0,2],True,True,False,'+180%'),
            ('quick',[0,0,0,0,2],True,True,True,'+180%'),
            ('off',[0,0,0,0,0],False,False,False,'')]:
            p.evaluate("""([hand,enhanced,gold,quick])=>{
              silenceReels();clearBattleMoment();reset();$('strongFeedback').checked=enhanced;
              player.hand=hand;player.joker=gold?'gold':null;render();revealHand();
              if(quick){player.joker=null;player.cooks++;player.hand=null}
            }""",[hand,enhanced,gold,quick])
            p.wait_for_function("!!rankStamp",timeout=3000)
            plaque,small=p.evaluate("""()=>[rankCelebrationNode?.textContent||'',
                    $('battleMoment').hidden?'':$('battleMoment').textContent]""")
            assert bool(plaque)==(name in ('four','quick')) and bool(small)==(name=='triple'),(name,plaque,small)
            assert expected in plaque+small,(name,plaque,small)
            if len(sys.argv)>2:p.screenshot(path=Path(sys.argv[2])/f'rank-{name}.png')
            print('PASS',name,plaque or small or 'compact stamp only')
        assert not errors,errors
        b.close()
