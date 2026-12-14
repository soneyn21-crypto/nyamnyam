"""Reload a live game and compare both boards, RNG streams, offers and settlement."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright
from test_save_recovery import FLUSH, STATE

SNAP="""()=>[mode,playing,paused,seq,speed,collectionSnapshot,...[player,ai].map(s=>[
    s.time,s.seed,s.rewardSeed,s.offerSeed,s.lotterySeed,s.stageNo,s.levelNo,s.coins,s.hand,
    s.hold,s.rerollCount,s.exchangeCoupon,s.cooks,s.kills,s.merges,s.chef,s.board,s.enemies,
    s.claimed,s.jokerQueue,s.offer?.choices.map(c=>c.id)])]"""


def check(browser,mode):
    p=browser.new_page(viewport=dict(width=568,height=320),has_touch=True,reduced_motion='reduce')
    p.add_init_script("""window.stdTurnInTest=true;
        localStorage.setItem('nyamnyam.play.stageUnlock.v1','7');
        localStorage.setItem('nyamnyam.play.tour.v1','done');
        localStorage.setItem('nyamnyam.play.helper.v1','off');
        localStorage.setItem('nyamnyam.play.tutorial.v1','done');
        localStorage.setItem('nyamnyam.play.controls.v1','left');
        localStorage.setItem('nyamnyam.play.story.v2','["opening:1"]');
        localStorage.setItem('nyamnyam.play.beta.limits','on')""")
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    run=p.evaluate
    run("m=>{beginGame(m,false);if(modal)close();player.chef=makeChef('loki');render()}",mode)
    p.set_default_timeout(8000)

    def reload():
        p.reload()
        p.wait_for_selector('#boot',state='detached')
        assert not errors,errors

    def recover(tag):
        saved=run(SNAP)
        reload()
        assert p.is_visible('#resumeGame') and '복구' in p.inner_text('#record'),(mode,tag,errors)
        assert run("leftControls()&&!battleClockActive()&&!navigation.currentEntry.getState()")
        if len(sys.argv)>2:
            p.screenshot(path=Path(sys.argv[2])/f'{mode}-{tag}.png')
        assert saved==run(SNAP),(tag,saved,run(SNAP))
        p.tap('#resumeGame')
        assert saved==run(SNAP),tag

    p.wait_for_selector('#cook:enabled')
    p.wait_for_timeout(800)
    p.wait_for_function("!document.querySelector('.rankStamp')")
    p.locator('#slots .slot').nth(1).tap()
    p.wait_for_timeout(400)
    p.tap('#reroll')
    p.wait_for_timeout(600)
    p.wait_for_function("!document.querySelector('.rankStamp')")
    assert run('player.rerollCount===1&&player.hold.includes(1)')
    recover('hand')
    p.tap('#cook')
    if mode=='solo':p.tap('#turnStart')
    p.wait_for_function('player.time>=1 && player.enemies.length>0')
    p.tap('#matchMenu')
    p.locator('#dialog .options button').filter(has_text='일시정지').tap()
    assert run('paused')
    run("player.board.find(Boolean).mergeLocked=true;player.exchangeCoupon=2;speed=2;render()")
    recover('pause')
    p.tap('#matchMenu')
    p.locator('#dialog .options button').filter(has_text='전투 계속').tap()
    p.wait_for_function('t=>player.time>t',arg=run('player.time'))
    run("""()=>{
      for(const s of mode==='ai'?[player,ai]:[player]){s.time=36;s.wave=2}
      awardJokers(player);maybeJoker()
    }""")
    p.wait_for_selector('.jokerchoice button[data-joker-tier]')
    recover('joker')
    assert run("player.offer.choices.length===4")
    p.locator('.jokerchoice button[data-joker-tier]').first.tap()
    p.wait_for_function('!modal&&!player.offer')
    run("player.status='won';player.time=180;finish();finish()")
    run(FLUSH)
    settled=run(STATE)
    assert settled[0]>120,settled
    for _ in range(2):
        reload()
        run(FLUSH)
        assert not run('sessionStarted') and settled==run(STATE),settled
    print('PASS',mode,'first hand, hold, reroll, live enemies, lock, speed, 4 jokers, settlement x1',settled)
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for mode in ['solo','ai']:
        check(browser,mode)
    browser.close()
