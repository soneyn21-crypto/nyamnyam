"""Touch the two-board match, verify the limit and compare both sides before scrolling."""
from pathlib import Path
from shutil import which
import sys

from playwright.sync_api import sync_playwright


def check(p,w,h):
    p.set_viewport_size(dict(width=w,height=h))
    run=p.evaluate

    def capture(name):
        if len(sys.argv)>2:p.screenshot(path=Path(sys.argv[2])/f'{name}-{w}.png')

    def cue(text):
        p.locator('#battleCue').wait_for(state='visible',timeout=5000)
        assert text in p.inner_text('#battleCue'),p.inner_text('#battleCue')
        assert run("""()=>{
          const node=$('battleCue'),r=node.getBoundingClientRect();
          return r.left>=0&&r.right<=innerWidth+1&&node.scrollWidth<=node.clientWidth+1&&
            r.height<=node.parentNode.clientHeight+1
        }"""),(text,w)

    run("if(modal)close();mode='ai';reset();showHints=true;render()")
    cue('동시 탈락')
    assert '대기' in p.inner_text('#rivalArenaStats')
    capture('start')
    p.tap('#quickDraw')
    p.wait_for_function("!document.querySelector('.rankStamp')")
    cue('첫 요리')
    p.tap('#cook')
    p.wait_for_function("player.time>0&&ai.time>0")
    run("""()=>{
      playing=false;player.enemies=[];ai.enemies=[];
      player.nextSpawn=ai.nextSpawn=999;
      for(let i=0;i<50;i++)spawn(player,'normal');
      for(let i=0;i<35;i++)spawn(ai,'normal');
      player.kills=77;player.cooks=8;player.merges=4;player.bossKills=1;
      ai.kills=63;ai.cooks=7;ai.merges=3;ai.bossKills=0;
      render()
    }""")
    cue('1마리')
    assert '한계' in p.inner_text('#myArenaStats')
    assert '위험' in p.inner_text('#rivalArenaStats')
    assert run("!ended&&!overflow(50)&&overflow(51)")
    capture('limit')
    run("player.exchangeCoupon=2;render()")
    assert not p.locator('#battleCue').is_visible()
    assert '고급 교환권' in p.inner_text('#jokerstatus')
    assert '한계' in p.inner_text('#myArenaStats')
    run("player.exchangeCoupon=false;render()")
    run("showHints=false;render()")
    assert not p.locator('#battleCue').is_visible()
    run("showHints=true;spawn(player,'normal');player.peakEnemies=51;player.status='lost';finish();render()")
    p.wait_for_selector('.aiRecap')
    assert p.locator('.aiRecap tbody tr').all_text_contents()==['나7784151','AI6373035']
    assert '50마리 초과' in p.inner_text('.aiRecap')
    assert run("""()=>{
      const table=document.querySelector('.aiRecap table'),r=table.getBoundingClientRect();
      const box=table.closest('.dialogBody').getBoundingClientRect();
      const [a,b]=Array.from(document.querySelectorAll('#dialog .options button'),n=>n.getBoundingClientRect());
      return r.top>=box.top-1&&r.bottom<=box.bottom+1&&r.right<=box.right+1&&
          a.height>=44&&a.height===b.height&&a.top===b.top&&b.bottom<=innerHeight+1
    }"""),w
    capture('compare')
    p.locator('#dialog .options button').filter(has_text='다시 하기').tap()
    assert run('!ended&&!modal&&player.kills===0&&ai.kills===0&&player.time===0')
    run("player.status=ai.status='won';finish()")
    assert '동시 클리어' in p.inner_text('.aiRecap')
    run("close();mode='solo';reset();player.stageNo=player.levelNo=1;render()")
    cue('시간은 멈춰요')
    run("player.status='lost';finish()")
    assert not p.locator('.aiRecap').count()
    print('PASS',w,h,'opening, 50/51, compare, retry, simultaneous clear, solo isolation')


with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    page=b.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("beginGame('ai',false)")
    page.set_default_timeout(8000)
    for size in [(568,320),(667,375),(844,390),(915,412),(1280,720)]:check(page,*size)
    assert not errors,errors
    b.close()
