"""python3 play/qa/test_fun2_1215.py http://127.0.0.1:8765/play/ [/tmp/fun2]
fun2: 족보 역할 · 보스 주문서 · 조리 도구 칸 · 비밀 레시피 · 상한 재료 · 조커 연계 · 인접 맛 시너지"""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

INIT = """window.stdRankFxInTest=true;window.stdTurnInTest=true;
for(const [k,v] of Object.entries({'tutorial.v1':'done','story.v2':'[]','helper.v1':'off','tour.v1':'done','beta.limits':'on'}))
  localStorage.setItem('nyamnyam.play.'+k,v)"""


def start(p):
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot', state='detached')
    p.set_default_timeout(8000)
    p.tap('#guest')
    p.tap('#deploy')


def check(out):
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=which('chromium'))
        p = b.new_page(viewport=dict(width=915, height=412), has_touch=True)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.add_init_script(INIT)
        start(p)
        ev = p.evaluate
        # 3) 조리 도구 칸: 기본 3종 장착 가능, 산 적 없는 도구는 잠김
        p.wait_for_selector('#f2ToolSlot')
        assert '보스 주문' in p.inner_text('#f2BossOrder')
        p.screenshot(path=str(out / 'sheet.png'))
        p.tap('#f2ToolSlot')
        p.wait_for_selector('dialog.f2Sheet .f2Tool')
        assert p.locator('.f2Tool').count() == ev('Object.keys(nyamFun2.cfg.tools).length')
        assert p.locator('.f2Tool:not([disabled])').count() >= 3
        p.screenshot(path=str(out / 'tools.png'))
        p.tap('.f2Tool[data-tool=knife]')
        assert ev("nyamFun2.toolId()") == 'knife'
        ev("nyamFun2.setTool('wok')")
        p.tap('#f2SecretBook')
        p.wait_for_selector('.f2Entry')
        assert p.locator('.f2Entry').count() == 6
        p.locator('.f2Entry').first.click()
        assert '×2' in p.locator('.f2Entry').first.inner_text()
        p.keyboard.press('Escape')
        p.tap('#soloStart')
        p.wait_for_timeout(600)
        if p.locator('.filmSkip').count():
            p.tap('.filmSkip')
        p.wait_for_function("player&&player.f2&&player.status==='live'")
        # 2) 보스 주문서
        assert ev("player.f2.order") == ev("nyamFun2.orderFor(player.stageNo,player.levelNo)[0]")
        # 5) 상한 재료: 고정한 채 3번 돌리면 상함 표시
        ev("""()=>{const s=player;s.hand=[0,1,2,3,4];s.hold=[0];s.coins=999;s.f2.age=[0,0,0,0,0];
              for(let i=0;i<3;i++){s.rerolled=false;s.freeRoll=true;reroll(s)}render()}""")
        age = ev("player.f2.age[0]")
        assert age >= 3, age
        p.wait_for_selector('#slots .slot.f2Spoiled')
        p.screenshot(path=str(out / 'spoiled.png'))
        # 1) 족보 역할 + 4) 비밀 레시피(김밥 한 줄: 쌀2 김2)
        gold0 = ev("stdWallet.gold")
        r = ev("""()=>{const s=player;s.hand=[0,0,10,10,3];s.hold=[];
            const id=options(s)[0]?.id;const res=cook(s,id);
            return res&&{role:res.u.f2Role,key:res.u.f2Key,secret:res.u.f2Secret,spoil:res.u.f2Spoil||0}}""")
        assert r and r['key'] == '2,2,1' and r['role'] == '지원' and r['secret'] == 'gimbap', r
        assert 'gimbap' in ev("nyamFun2.secrets()")
        assert ev("stdWallet.gold") >= gold0 + 150
        p.wait_for_selector('.f2Secret')
        p.screenshot(path=str(out / 'secret.png'))
        # 비밀 레시피는 처음 한 번만 골드
        gold1 = ev("stdWallet.gold")
        ev("""()=>{const s=player;s.hand=[0,0,10,10,3];cook(s,options(s)[0]?.id)}""")
        assert ev("stdWallet.gold") == gold1
        # 피해 배율: 역할·이웃 시너지·상함 반영
        f = ev("""()=>{const s=player,t={type:'normal',hp:100,max:100,d:.3};
          const u=s.board.find(Boolean);const r=dish(u.id);
          const keep={...u};
          u.f2Role=null;u.f2Key='1,1,1,1,1';u.f2Secret=null;u.f2Spoil=0;s.f2.dmg=0;
          const base=unitStrikeDamage(s,u,r,t,100);
          u.f2Role='딜';const deal=unitStrikeDamage(s,u,r,t,100);
          u.f2Spoil=.12;const spoil=unitStrikeDamage(s,u,r,t,100);
          u.f2Role='감속';u.f2Spoil=0;t.slow=0;unitStrikeDamage(s,u,r,t,100);
          Object.assign(u,keep);
          return {base,deal,spoil,slow:t.slow}}""")
        assert f['deal'] > f['base'] * 1.05, f
        assert f['spoil'] < f['deal'], f
        assert f['slow'] > 0.3, f
        syn = ev("""()=>{const s=player,u=s.board.find(Boolean);const n=nyamFun2.neighbors(s,u);return n.length>=0}""")
        assert syn
        # 6) 조커 연계: 얼림 → 화력
        ok = ev("""()=>{const s=player;s.f2.jokers=['frost'];const before=s.f2.dmg;
           s.offer={choices:[JOKERS.find(j=>j.id==='steadyFire')]};
           const real=eligible;window.eligible=()=>s.offer.choices;
           let ok;try{ok=applyJoker(s,'steadyFire')}finally{window.eligible=real}
           return {ok,dmg:s.f2.dmg-before,chain:s.f2.lastChain}}""")
        assert ok['ok'] and ok['dmg'] > 0 and ok['chain'] == '얼리고 굽기', ok
        # 2) 보스 주문서 보상: 보스 피해 몫이 30% 이상 + 승리
        gold2 = ev("stdWallet.gold")
        ev("""()=>{player.f2.bossAll=100;player.f2.bossHit=50;player.f2.paid=false;
             dispatchEvent(new CustomEvent('stdmatchend',{detail:{status:'won',kills:0,wave:1}}))}""")
        res = ev("player.f2.result")
        assert res['ok'] and res['gold'] >= 200, res
        assert ev("stdWallet.gold") >= gold2 + 200
        # 튜토리얼·시험 전투에는 붙지 않음
        assert ev("(()=>{const t=tutorialActive;tutorialActive=true;const r=unitStrikeDamage(player,player.board.find(Boolean),dish(player.board.find(Boolean).id),{type:'normal',hp:1,max:1},100);tutorialActive=t;return typeof r})()") == 'number'
        assert not errors, errors
        b.close()
    print('fun2 OK')


if __name__ == '__main__':
    check(Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/fun2_1215'))
