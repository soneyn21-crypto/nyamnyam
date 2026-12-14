"""Same-document background, lobby and restart transitions. No progress writes."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright


def check(w,h,mode,side):
    p.set_viewport_size(dict(width=w,height=h))
    run("""m=>{
        if(modal)close();
        mode=m;reset();sessionStarted=true;$('homeScreen').hidden=true;render();
    }""",mode)
    def menu(label):
        p.tap('#matchMenu')
        p.locator('#dialog .options button').filter(has_text=label).tap()
    if run('leftControls()')!=side:
        menu('왼손 조작')
        p.tap('.settingDone')
    def snapshot():
        return run("""()=>[leftControls(),mode,playing,paused,...[player,ai].map(s=>[
            s.time,s.coins,s.seed,s.hand,s.hold,s.draws,s.kills,s.merges,
            s.board.map(u=>u&&[u.uid,u.id,u.grade]),s.enemies.map(e=>e.hp)])]""")
    p.tap('#quickDraw')
    p.wait_for_function("!document.querySelector('.rankStamp')")
    p.locator('#slots .slot').nth(2).tap()
    assert run("player.hold.includes(2)")
    hand=snapshot()
    menu('로비')
    assert ('AI 대전' if mode=='ai' else '솔로') in p.inner_text('#record')
    assert run("""()=>{
      const buttons=[...document.querySelectorAll('#resumeGame,#deploy,#heroLobbyEntry button,#cinemaOpen,.homeTools button')];
      return buttons.every(n=>{
        const r=n.getBoundingClientRect();
        return !r.width||r.top>=0&&r.bottom<=innerHeight+1&&r.height>=40&&
          n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      })
    }"""),(w,mode)
    p.tap('#resumeGame')
    assert snapshot()==hand
    p.tap('#cook')
    p.wait_for_function('player.time>0')
    assert run('player.board.some(Boolean)')
    # Simulate visibility events in headless Chromium, preserving the real frame loop.
    run("""()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'))
    }""")
    hidden=snapshot()
    p.wait_for_timeout(340)
    assert snapshot()==hidden
    run("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
    # Returning from the background now requires an explicit resume.
    assert hidden[3] and snapshot()==hidden and run('modal && paused')
    p.locator('#dialog').get_by_role('button',name='계속하기',exact=True).tap()
    assert run('!modal && !paused')
    p.wait_for_function('t=>player.time>t',arg=hidden[4][0])
    if side:
        menu('일시정지')
        assert run('paused')
    menu('로비')
    saved=snapshot()
    assert ('일시정지' in p.inner_text('#record'))==side
    if len(sys.argv)>2 and w in (568,844):
        p.screenshot(path=Path(sys.argv[2])/f'lobby-{mode}-{w}.png')
    p.set_viewport_size(dict(width=h,height=w))
    p.set_viewport_size(dict(width=w,height=h))
    p.tap('#deploy')
    p.tap('#aiStart')  # 3차: 기본 confirm() 대신 키트 확인창(dialog.ui-confirm)
    p.wait_for_selector('dialog.ui-confirm[open]')
    p.tap('dialog.ui-confirm [data-act=no]')
    assert p.is_visible('#startSheet') and snapshot()==saved
    # The snack trial shares the Back button's styling in s44.
    if not side:
        p.tap('#feastEntry')
        assert p.is_visible('#feastSheet')
        p.tap('#fsHeroes button')
        p.wait_for_timeout(600)
        assert p.evaluate('feastDebug()&&feastDebug().t>0')  # 폭식 대작전 재작업(12/13): 신수 선택 후 실시간 진행
        p.locator('#feastSheet').get_by_role('button',name='닫기',exact=True).tap()
        assert p.is_visible('#startSheet') and snapshot()==saved
    p.locator('#startSheet .sheetHead form button').tap()
    p.tap('#resumeGame')
    if side:
        assert snapshot()==saved
        menu('전투 계속')
    p.wait_for_function('t=>player.time>t',arg=saved[4][0])
    assert run('leftControls()')==side
    menu('로비')
    p.tap('#deploy')
    p.tap('#aiStart')
    p.wait_for_selector('dialog.ui-confirm[open]')
    p.tap('dialog.ui-confirm [data-act=yes]')
    assert run("mode==='ai'&&!playing&&!paused&&!player.time&&!ai.time&&!player.hand&&!player.board.some(Boolean)")
    assert run('leftControls()')==side
    print('PASS',w,mode,'left' if side else 'right','hold, visibility, resume, cancel and restart')


with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(has_touch=True,reduced_motion='reduce')
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.helper.v1','off')")
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    p.set_default_timeout(6000)
    run=p.evaluate
    run("beginGame('ai',false)")
    for w,h in [(568,320),(844,390),(1280,720)]:
        for mode in ('solo','ai'):
            for side in (False,True):
                check(w,h,mode,side)
    run('player.time=181;showHome()')
    assert '연장전' in p.inner_text('#record')
    assert not errors,errors
    b.close()
