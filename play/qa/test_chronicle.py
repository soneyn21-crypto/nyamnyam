import sys,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/storyshots')
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 for w,h in [(568,320),(915,412),(1280,720)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
  p.set_default_timeout(16000)
  errors=[]
  p.on('pageerror',lambda error:errors.append(str(error)))
  p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
  p.goto(sys.argv[1]);p.wait_for_selector('#boot',state='detached')
  p.tap('#guest');p.wait_for_timeout(500)
  p.evaluate("beginGame('solo')")
  p.wait_for_selector('.filmScreen[open]')
  for i in range(6):
   p.wait_for_timeout(180)
   assert p.eval_on_selector('.filmLine','e=>e.scrollWidth<=e.clientWidth+1&&!!e.innerText')
   if i==3:p.screenshot(path=out/f'{w}-film.png')
   p.touchscreen.tap(40,80)
  p.wait_for_selector('.nySpeech')
  p.screenshot(path=out/f'{w}-entry.png')
  p.evaluate("worldJourney.introSlides(player)")
  assert p.locator('.filmScreen').count()==0
  p.evaluate("stdBossIntroTest(1)")
  p.wait_for_selector('.filmScreen[open]')
  p.wait_for_timeout(360)
  p.screenshot(path=out/f'{w}-boss.png')
  p.tap('.filmSkip')
  p.evaluate("""()=>{for(let w=1;w<=40;w++){
    if(!chronicle.record({stageNo:w}))throw Error('record '+w)
   }
   player.levelNo=10;chronicle.defeat(player)
   if(localStorage.getItem('nyamnyam.play.fragments.v2'))throw Error('midboss unlocked archive')
   player.levelNo=30;chronicle.defeat(player)
  }""")
  p.screenshot(path=out/f'{w}-clue.png')
  p.evaluate("chronicle.book()")
  p.wait_for_timeout(400)
  assert '검은 밀랍' in p.inner_text('.nyBook')
  assert p.locator('.nyList article').count()==40
  p.screenshot(path=out/f'{w}-book.png')
  overflow=p.evaluate("""()=>[...document.querySelectorAll('.nyList *, .nyFour *, .nyBook, .nySpeech')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.tagName+e.innerText.slice(0,15))""")
  assert not overflow, overflow
  assert not errors, errors
  p.evaluate('''()=>{
    document.querySelector('.nyBook').close()
    const old=chronicle.record
    const combos=new Set()
    for(let w=1;w<=40;w++){
      const r=old({stageNo:w})
      chronicle.record=()=>r
      const line=document.createElement('span')
      line.className='nySpeech';line.style.fontSize='clamp(12px,3.4dvh,26px)'
      document.body.append(line)
      for(const text of [r[1],r[0]+' · '+r[2],r[0]+' · '+r[3]]){
        line.textContent=text
        if(line.offsetWidth+innerHeight*.18>innerWidth*.58)throw Error('long text '+text)
      }
      line.remove()
      combos.add(r.slice(5).join())
      for(let d=0;d<3;d++){
        const s=player;s.stageNo=1+(w-1)%10;s.difficulty=d;s.levelNo=30
        s.time=5;s.enemies.length=0;spawn(s,'boss')
        const e=s.enemies.at(-1);e.hp=e.max=10000
        s.hushUntil=s.sealUntil=0
        for(let phase=0;phase<2;phase++){
          if(phase){s.time+=5;e.hp=e.max*r[7]/100}
          const before=e.hp;stageTick(s)
          if(e.hp!==before||e.storyPhase!==phase+1)throw Error('phase '+w)
          const active=[s.hushUntil>s.time,s.sealUntil>s.time,e.shellUntil>s.time,e.storyWard]
          if(!active[r[5+phase]])throw Error('ability '+w)
          if(e.storyWard&&dealDamage(e,5)!==0)throw Error('ward '+w)
          s.time+=1.3;stageTick(s);if(e.storyWard)throw Error('ward expiry')
        }
      }
    }
    chronicle.record=old
    if(combos.size!==40)throw Error('duplicate patterns')
  }''')
  print('PASS',w,'40 x 3 boss phases',flush=True)
  p.close()
