"""python3 play/qa/test_ui_yorimon_1216.py [PLAY_URL]
12-16 작업 검사: 신규 요리몬 11종 연결(전투 시트·공격 프레임·대표 그림) · 물량 전투(무리 배수·대형 웨이브·별 판정 보정)
· 결과/일시정지 창 그림 패널·그림 버튼 · 전투 하단 안내 한 줄 · 콘솔 오류 0."""
import shutil, sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/play/'
IDS = ['roastCarrot', 'onionRoast', 'seaweedRoll', 'salmonSteak', 'swirlPotato', 'frenchFries', 'butterCornGrill', 'popcorn', 'chiliFry', 'mushSkewer', 'caprese']


def boot(b, w, h, turn=False):
    pg = b.new_page(viewport=dict(width=w, height=h), has_touch=True)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script(("window.stdTurnInTest=true;" if turn else "") + "localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
    pg.goto(URL)
    if h>w:
        pg.wait_for_selector('iframe')
        pg=pg.query_selector('iframe').content_frame()
        pg.wait_for_selector('#guest',state='attached')
        assert pg.evaluate('innerWidth > innerHeight')
    pg.wait_for_selector('#boot', state='detached', timeout=60000)
    return pg, errs


def to_battle(pg):
    pg.tap('#guest'); pg.wait_for_timeout(700)
    pg.evaluate("document.getElementById('deploy').click()"); pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('#startSheet[open] #soloStart')?.click()")
    pg.evaluate("""async()=>{for(let i=0;i<25;i++){const b=document.querySelector('#filmSkip,.filmSkip');if(b&&b.offsetParent)b.click();await new Promise(r=>setTimeout(r,150))}}""")
    pg.evaluate("try{if(modal)close()}catch{}")


def yorimon(b):
    pg, errs = boot(b, 844, 390)
    assert pg.evaluate("yorimon.count") == 11
    assert pg.evaluate("ids=>ids.every(id=>yorimon.species[id]&&nyamUnits.available(id,null))", IDS)
    pool = pg.evaluate("RECIPE_POOL.map(r=>r.id)")
    for i in IDS[4:]:
        assert i in pool, i                                 # 게임에 없던 레시피 5~11 추가
    # 대표 그림(도감·뽑기) = 1단계 0번 프레임 3단 시트
    assert pg.evaluate("foodEvolutionArt('swirlPotato',1)").count('art/yorimon/px/005_pt.webp') == 1
    to_battle(pg)
    pg.evaluate("ids=>{ids.forEach((id,i)=>player.board[i]=makeUnit(dish(id),[1,3,6][i%3],0));render()}", IDS)
    pg.wait_for_timeout(400)
    n = pg.evaluate("document.querySelectorAll('#grid .yoriActor').length")
    assert n == 11, n
    st = pg.evaluate("""(()=>{const a=document.querySelector('#grid .yoriActor[data-yori=roastCarrot]');const cs=getComputedStyle(a);return [cs.backgroundImage,cs.backgroundSize,a.dataset.yidle]})()""")
    assert '001_s1.webp' in st[0] and st[2] == '2', st          # 1단계 시트 · 대기 2프레임 반복
    st6 = pg.evaluate("getComputedStyle(document.querySelector('#grid .yoriActor[data-yori=seaweedRoll]')).backgroundImage")
    assert '003_s3.webp' in st6, st6                             # ★6 → 3단계 시트
    anim = pg.evaluate("""(()=>{const c=[...document.querySelectorAll('#grid .cell')].find(c=>c.querySelector('.yoriActor[data-yori=roastCarrot]'));strikeActor(c,10,0,'감속','roastCarrot',1);
      const a=c.querySelector('.yoriActor');return a.getAnimations().some(x=>x.effect?.getKeyframes?.().some(k=>k.backgroundPosition))})()""")
    assert anim, '공격 프레임 재생'
    assert not errs, errs
    pg.close()


def horde(b):
    pg, errs = boot(b, 844, 390, turn=True)
    r = pg.evaluate("""(()=>{beginGame('solo');if(modal)close();playing=false;
      const s=player=Object.assign(state(7),{stageNo:2,levelNo:3,recipeDeck:[]});stdTurn.prepare(s);for(let i=0;i<30;i++){actAI(s);combineReady(s)}stdTurn.start();
      let peak=0;const mega=horde1216.stats.mega;for(let i=0;i<1500&&s.status==='live'&&horde1216.stats.mega===mega;i++){if(stdTurn.phase==='prep'){for(let j=0;j<20;j++){actAI(s);combineReady(s)}stdTurn.start()}step(s,.1,false);if(s.adHold)break;peak=Math.max(peak,s.enemies.length)}
      return {peak,mega:horde1216.stats.mega-mega,extra:horde1216.stats.extra,core:s.peakCore,all:s.peakEnemies,lim:defeatLimit()}})()""")
    assert r['mega'] > 0 and r['extra'] > 0, r
    assert r['peak'] >= 40, r
    assert r['core'] <= r['all'], r                            # 별 판정은 대형 웨이브 잡몹 제외
    assert not errs, errs
    pg.close()


def dialogs(b, w, h):
    pg, errs = boot(b, w, h)
    to_battle(pg)
    pg.evaluate("document.getElementById('cook')?.click()"); pg.wait_for_timeout(500)
    one = pg.evaluate("(()=>{const g=document.getElementById('contextGuide');if(!g||g.hidden||!g.offsetHeight)return true;return g.scrollHeight<=g.clientHeight+2&&getComputedStyle(g).whiteSpace==='nowrap'})()")
    assert one, '하단 안내 한 줄'
    pg.evaluate("""()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))}""")
    pg.wait_for_timeout(300)
    p = pg.evaluate("(()=>{const d=document.getElementById('dialog');return [d.classList.contains('r16Pause'),!!d.querySelector('.r16PauseArt'),d.querySelectorAll('.options>.r16Btn').length]})()")
    assert p[0] and p[1] and p[2] == 3, p
    pg.evaluate("close()")
    for status, word in (('won', '승리'), ('lost', '패배')):
        pg.evaluate("s=>{ended=false;playing=true;player.status=s;finish()}", status); pg.wait_for_timeout(400)
        r = pg.evaluate("""(()=>{const d=document.getElementById('dialog');const bs=[...d.querySelectorAll('.options>button')];
          return [d.classList.contains('r16Result'),d.querySelector('.r16Ribbon b')?.textContent,d.querySelectorAll('.r16Gains img').length,
           bs.every(b=>b.classList.contains('r16Btn')&&b.querySelector('img.r16Ico')),
           bs.every(b=>b.scrollWidth<=b.clientWidth+2), d.scrollWidth<=d.clientWidth+2]})()""")
        assert r[0] and r[1] == word and r[2] >= 2 and r[3] and r[4] and r[5], (w, h, status, r)
        pg.evaluate("close()")
    assert not errs, errs
    (pg.page if h>w else pg).close()


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=shutil.which('chromium'))
        yorimon(b)
        horde(b)
        for w, h in [(568, 320), (844, 390), (390, 844), (1280, 720)]:
            dialogs(b, w, h)
        b.close()
    print('test_ui_yorimon_1216: ok')


if __name__ == '__main__':
    main()
