"""Run from repo root, with play URL and optional width. Isolated Chromium storage."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

BASE=Path(__file__).parent
URL=sys.argv[1]
FLUSH="async()=>{await Promise.all([collectionLab.whenSaved(),heroSaveQueue,worldJourney.whenSaved()])}"
INIT="""window.stdTurnInTest=true;
localStorage.setItem('nyamnyam.play.herograde.v1',JSON.stringify({version:1,grades:{loki:1,midas:2,chronos:3,ares:4,hera:5,zeus:6}}));
for(const [key,val] of Object.entries({'tutorial.v1':'done','story.v2':'["opening:1"]','helper.v1':'off','tour.v1':'done','beta.limits':'on','firstopen.shop':'done','firstopen.hero':'done','firstopen.collection':'done'}))
localStorage.setItem('nyamnyam.play.'+key,val);"""
FIT="""e=>{
 const r=e.getBoundingClientRect(), t=document.createRange();t.selectNodeContents(e);
 const v=t.getBoundingClientRect();
 return r.width>0&&r.height>0&&r.x>=-1&&r.right<=innerWidth+1&&r.y>=-1&&r.bottom<=innerHeight+1&&
 v.left>=r.left-1&&v.right<=r.right+1&&v.top>=r.top-2&&v.bottom<=r.bottom+2&&
 e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
}"""

def run(browser,w,h):
    out=BASE/f'{w}x{h}'
    out.mkdir(exist_ok=True)
    errors=[]
    p=browser.new_page(viewport=dict(width=w,height=h),has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(9000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    p.add_init_script(INIT)
    ev=p.evaluate
    def load():
        if p.url=='about:blank':p.goto(URL,timeout=40000)
        else:p.reload(timeout=40000)
        p.wait_for_selector('#boot',state='detached',timeout=30000)
    def shot(key):
        p.wait_for_timeout(210)
        p.screenshot(path=out/(key+'.jpg'),quality=85)
        print(w,key,errors,flush=True)
    def result(key):
        p.wait_for_timeout(1400)
        shot(key)
        assert ev("""()=>{const d=$('dialog');
         const clear=e=>{const r=e.getBoundingClientRect();
           return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
         const actions=[...d.querySelectorAll('.options button')];
         return actions.length>=2&&actions.every(clear)&&clear($('battleDialogTitle'))&&
           !document.querySelector('body>.stdToast')}"""),key
    load()
    ev("""()=>{enterLobby();$('heroOpen').click();$('heroPanel').dataset.view='hero'}""")
    p.wait_for_selector('.stdGradeUp')
    for g,cost in enumerate([30,60,100,150,220,None],1):
        # Inject separate level-10 grade fixtures into the live portrait, without spending.
        ev("""g=>{const block=document.querySelector('#heroPanel .stdGrade');
        const id=['loki','midas','chronos','ares','hera','zeus'][g-1];
        block.replaceWith(heroGradeBlock(id,true,10,()=>{}))}""",g)
        up=p.locator('.stdGradeUp')
        shot('grade'+str(g))
        assert up.evaluate(FIT),up.bounding_box()
        if cost is None:
            assert '최고 등급' in up.inner_text()
            break
        assert '토큰 '+str(cost) in up.inner_text(),up.inner_text()
        up.tap()
        tk=p.locator('.stdGradeNeed li').last
        shot('cost'+str(g))
        assert tk.evaluate(FIT) and '토큰 '+str(cost)+' ' in tk.inner_text()
        ev("document.querySelector('dialog.stdGradeSheet').close()")
    ev("heroGradeInfo(6)")
    p.locator('.stdGradeList li').first.tap()
    assert not p.is_visible('.stdGradeSheet.info')
    ev("""()=>{$('heroPanel').close();const c=collectionLab;
       c.list.slice(0,8).forEach(r=>c.state.cards[r.id]=9);$('collectionOpen').click()}""")
    for key,i in [('cards',1),('album',2)]:
        p.locator('.labNav button').nth(i).tap()
        shot(key)
        assert ev("""()=>{let d=$('collectionLab');return getComputedStyle(d.querySelector('header')).backgroundColor==='rgb(49, 75, 64)'&&d.scrollWidth<=d.clientWidth+1}""")
    p.locator('.labNav button').nth(3).tap()
    shot('history-empty')
    p.tap('#collectionLab .stdEmptyGo')
    p.wait_for_selector('.packSlot')
    ev("""()=>{$('store').close();const q=collectionLab.quote('me');collectionLab.draw(q.id)}""")
    p.wait_for_function("$('collectionLab').parentElement===document.body")
    ev("$('collectionOpen').click()")
    p.locator('.labNav button').nth(3).tap()
    shot('history')
    assert '토큰' in p.inner_text('.collectionBody') and '잔액' in p.inner_text('.collectionBody')
    ev("$('collectionLab').close();$('homePaid').click()")
    shot('mail')
    ev("$('collectionLab').close();$('shopOpen').click()")
    p.wait_for_selector('#store .stdCard')
    for sec in ['featured','utility','money','skin','bundle','free']:
        ev("sec=>document.querySelector('#store [data-section='+sec+']').click()",sec)
        shot('shop-'+sec)
        assert not p.locator('#store .stdPrice').filter(has_text='준비 중').count()
        assert '출시 예정' not in p.inner_text('#shelf')
    ev("$('store').close();void nyamAlert('안내를 눌러 닫아요.')")
    shot('alert')
    p.tap('#uiConfirmText')
    assert not p.is_visible('.ui-confirm')
    ev("void nyamConfirm('결정을 확인해요.')")
    p.tap('#uiConfirmText')
    assert p.is_visible('.ui-confirm')
    p.tap('.ui-confirm [data-act=no]')
    load()
    ev("""()=>{enterLobby();setFirstGuidePhase('shop');beginGame('solo',false,false,1);if(modal)close();render()}""")
    p.wait_for_selector('#cook:enabled')
    ev("$('rankbook').click()")
    shot('rank')
    p.tap('#dialog .dialogBody p')
    assert not ev('modal')
    ev("""dialog('비용 안내','<p>3코인</p><p>100G 필요</p><p>G3</p>',[['3코인',close]])""")
    assert ev("""()=>[...document.querySelectorAll('#dialog p,#dialog .options button')].map(e=>e.textContent)""")==['300 골드','100 골드 필요','★3','300G']
    ev('close()')
    for k in ['available','expired']:
        if k=='expired':ev('localStorage.setItem(SPEED_TRIAL_KEY,String(Date.now()-2*SPEED_DAY))')
        ev("speed=2;$('speed').click()")
        shot('speed-'+k)
        assert ('24시간 무료 체험' in p.inner_text('#dialog'))==(k=='available')
        assert '이용권 필요' in p.inner_text('#dialog')
        ev('close()')
    ev("localStorage.setItem(SPEED_TRIAL_KEY,String(Date.now()));$('speed').click()")
    assert ev('speed===3&&speedHint().includes("체험 중")')
    ev("speed=2;localStorage.setItem(SPEED_OWNED_KEY,'1');$('speed').click()")
    assert ev('speed===3')
    ev("speed=1;preferredSpeed=1")
    p.tap('#cook')
    p.wait_for_function('player.cooks>0')
    p.wait_for_timeout(800)
    ev("""()=>{window.savedBoard=player.board;const u=player.board.find(Boolean);
     player.board=player.board.map(()=>({...u,uid:uid(),mergeLocked:true}));render();stdTurn.syncPanel()}""")
    p.wait_for_selector('#turnStart:visible')
    p.wait_for_function("document.querySelector('.turnBar:not(.yield)')!==null")
    shot('full')
    assert p.is_enabled('#turnStart') and '바로 전투' in p.inner_text('.turnBar')
    ev('player.board=savedBoard;render()')
    p.tap('#turnStart')
    p.wait_for_function("player.time>.3")
    for n in [1,7]:
        ev("""n=>{const s=player;s.powerEnd=3;
        if(n>1){s.saleEnd=s.interestEnd=s.huntEnd=s.frostEnd=3;s.reserve=10;s.board.find(Boolean).jokerBonus=1}
        paintJokerEffects(s)}""",n)
        shot('joker'+str(n))
        rect=ev("""()=>{const chip=$('jokerWaves'),r=chip.getBoundingClientRect();
         const clear=['#field','.fightReport','#drawPanel','.battleTools'].every(sel=>{
          const a=document.querySelector(sel).getBoundingClientRect();
          return a.width===0||a.right<=r.x||a.bottom<=r.y+1||r.right<=a.x||r.bottom<=a.y+1});
         return [clear,r.x,r.y,r.right,r.bottom,chip.innerText]}""")
        print(rect)
        assert rect[0] and rect[1]>=0 and rect[3]<=w+1 and rect[4]<=h+1 and rect[5]
    ev("""()=>{const s=player;s.powerEnd=s.saleEnd=s.interestEnd=s.huntEnd=s.frostEnd=s.reserve=0;
      s.board.find(Boolean).jokerBonus=0;s.time=145;s.wave=5;s.turnExtra=3;s.enemies=[];s.nextSpawn=200;
      finalPack(s);paused=true;render();syncEnemies(s.enemies)}""")
    shot('boss')
    snap="[player.time,player.enemies.map(e=>[e.uid,e.hp,e.d]),orchardCheckpoint(player),stdTurn.phase,collectionLab.state.tokens]"
    before=ev(snap)
    print(before)
    assert before[2:4]==['보스','fight']
    load()
    print(ev(snap))
    assert ev(snap)==before and p.is_visible('#resumeGame')
    p.tap('#resumeGame')
    shot('restored')
    ev("""()=>{paused=false;player.time=179.99;for(let i=0;i<25&&player.status==='live';i++){player.enemies.forEach(e=>e.hp=0);step(player,.1,false)}finish();finish()}""")
    ev(FLUSH)
    result('reward')
    assert '토큰' in p.inner_text('#dialog') and '8웨이브' in p.inner_text('.resultSheet')
    assert '+12' in p.inner_text('.stdGainRow')
    ev("$('dialog').scrollTop=$('dialog').scrollHeight")
    shot('reward-bottom')
    print(ev("[player.status,player.bossKills,collectionLab.state.tokens,$('dialog').innerText.slice(0,140)]"))
    assert ev("player.status==='won'&&player.bossKills===1")
    assert ev("collectionLab.state.tokens")>before[4]
    after=ev("collectionLab.state.tokens")
    for _ in range(2):
        load()
        ev(FLUSH)
        assert ev('collectionLab.state.tokens')==after and not ev('sessionStarted')
    shot('rejoined')
    assert ev("firstGuidePhase==='shop'")
    ev("""()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());setFirstGuidePhase('');
      beginGame('solo',false,false,1);if(modal)close();player.status='lost';finish()}""")
    result('loss')
    assert not errors,errors
    print('PASS',w,h)
    p.close()

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    for w,h in [(844,390),(390,844),(1280,720)]:
        if len(sys.argv)<3 or int(sys.argv[2])==w:run(b,w,h)
    b.close()
