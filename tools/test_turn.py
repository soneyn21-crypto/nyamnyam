# 턴제(준비→전투) 기본 모드 점검: 준비 중 시간 정지, 전투 시작 후 진행, 웨이브가 바뀌면 다시 준비, 전투 중 재료 받기 잠금, ★ 3배
import sys, shutil
from playwright.sync_api import sync_playwright
U=sys.argv[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=shutil.which("chromium"));c=b.new_context(viewport={'width':915,'height':412});p=c.new_page()
    errs=[];p.on('pageerror',lambda e:errs.append(str(e)[:200]))
    p.add_init_script("window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.helper.v1','off')")
    p.goto(U);p.wait_for_timeout(1500)
    try:p.get_by_text('게스트로 입장').first.click(timeout=3000)
    except Exception:pass
    p.wait_for_timeout(800)
    assert p.evaluate("()=>!document.querySelector('.turnChip')")
    p.evaluate("()=>{beginGame('solo')}");p.wait_for_timeout(800)
    p.evaluate("()=>{try{modal=false;document.getElementById('overlay').hidden=true}catch{}}");p.wait_for_timeout(500)
    assert p.evaluate("()=>stdTurn.on()&&stdTurn.phase==='prep'&&unitGradeFactor(3)===9")
    assert p.evaluate("()=>document.querySelector('.turnBar button').disabled")
    p.evaluate("()=>{for(let i=0;i<30;i++)actAI(player);playing=true;render()}");p.wait_for_timeout(1500)
    assert p.evaluate("()=>player.cooks>0&&player.time===0&&!document.querySelector('.turnBar').hidden"),'prep must freeze time'
    p.evaluate("()=>{document.querySelector('.turnBar button').click();speed=2}");p.wait_for_timeout(3000)
    assert p.evaluate("()=>stdTurn.phase==='fight'&&player.time>2&&roll(player)===false&&document.body.dataset.turn==='fight'")
    p.wait_for_function("()=>stdTurn.phase==='prep'&&player.wave===2||player.status!=='live'",timeout=60000)
    t=p.evaluate("()=>player.time");p.evaluate("()=>{modal=false;try{if(player.offer)applyJoker(player,player.offer.choices[0].id)}catch{}}");p.wait_for_timeout(1500)
    assert p.evaluate("t=>player.status!=='live'||player.time===t",t),'second prep must freeze time'
    r=p.evaluate("""()=>{const s=state(77);s.wave=4;s.time=143.95;s.boostUntil=150;s.nextSpawn=144.2;s.lastOfferTime=120;s.freezeTime=3;const a=stdTurn.preStep(s,.1);const one=[a,Math.round(s.time*100)/100,s.boostUntil,Math.round(s.nextSpawn*10)/10,s.lastOfferTime,s.freezeTime,s.turnExtra,stdTurn.roundOf(s)];s.turnExtra=3;s.time=143.95;const b=stdTurn.preStep(s,.1);s.wave=5;return [one,b,stdTurn.roundOf(s),stdTurn.ROUNDS]}""")
    assert r[0][0] is True and r[0][1]==108 and abs(r[0][2]-114.05)<.01 and abs(r[0][3]-108.3)<.11 and abs(r[0][4]-84.05)<.01 and r[0][5:]==[3,1,5] and r[1:]==[False,8,8],r
    assert not errs,errs
    print('PASS turn prep freeze, start, fight lock, wave return, x3 grade, 8 rounds rewind');b.close()
