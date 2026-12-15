"""python3 play/qa/shots_1216.py OUT_DIR [PLAY_URL] [screens,comma]
전 화면 × 6개 화면 크기 스크린샷(디자인 검수용). 저장은 격리된 새 브라우저 문맥."""
import shutil, sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/shots')
URL = sys.argv[2] if len(sys.argv) > 2 else 'http://127.0.0.1:8765/play/'
ONLY = set(sys.argv[3].split(',')) if len(sys.argv) > 3 and sys.argv[3] else None
SIZES = [(568, 320), (640, 360), (844, 390), (915, 412), (1280, 720), (390, 844)]
import os
if os.environ.get('SIZES'): SIZES = [tuple(map(int, x.split('x'))) for x in os.environ['SIZES'].split(',')]

RESET = """()=>{try{if(typeof modal!=='undefined'&&modal)close()}catch{};try{nyamSysUI&&nyamSysUI.close()}catch{};
document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch{}});}"""

def lobby(pg):
    pg.evaluate(RESET)
    if pg.evaluate("document.getElementById('homeScreen').hidden"):
        pg.evaluate("try{showHome()}catch{}")
    pg.wait_for_timeout(400)
    pg.evaluate(RESET)

def battle(pg):
    pg.goto(URL); pg.wait_for_selector('#boot', state='detached', timeout=45000)
    pg.wait_for_timeout(300); pg.tap('#guest'); pg.wait_for_timeout(900)
    pg.evaluate("document.getElementById('deploy').click()")
    pg.wait_for_timeout(700)
    pg.evaluate("document.querySelector('#startSheet[open] #soloStart')?.click()")
    pg.wait_for_timeout(1200)
    for _ in range(30):
        if pg.evaluate("!document.querySelector('dialog#filmScreen[open]')&&!document.querySelector('#filmSkip:not([hidden]),.filmSkip')"): break
        pg.evaluate("document.querySelector('#filmSkip,.filmSkip')?.click()"); pg.wait_for_timeout(250)
    pg.evaluate("try{if(typeof modal!=='undefined'&&modal)close()}catch{}")
    pg.wait_for_timeout(2500)

def S(name, fn):
    return (name, fn)

def sc_title(pg): pass
def sc_lobby(pg): lobby(pg)
def sc_stage(pg): lobby(pg); pg.evaluate("document.querySelector('.lobStage').click()"); pg.wait_for_timeout(700)
def sc_shop(pg): lobby(pg); pg.evaluate("document.getElementById('shopOpen').click()"); pg.wait_for_timeout(900)
def hub(tab):
    def f(pg):
        lobby(pg); pg.evaluate("t=>nyamSysUI.open(t)", tab); pg.wait_for_timeout(900)
    return f
def sc_collection(pg): lobby(pg); pg.evaluate("document.getElementById('collectionOpen').click()"); pg.wait_for_timeout(900)
def sc_hero(pg): lobby(pg); pg.evaluate("document.getElementById('heroOpen').click()"); pg.wait_for_timeout(900)
def sc_settings(pg): lobby(pg); pg.evaluate("document.getElementById('homeSettings').click()"); pg.wait_for_timeout(700)
def sc_att(pg): lobby(pg); pg.evaluate("document.querySelector('.dailyAtt,#dailyAtt')?.click()"); pg.wait_for_timeout(700)
def sc_mission(pg): lobby(pg); pg.evaluate("document.querySelector('.dailyMission,#dailyMission')?.click()"); pg.wait_for_timeout(700)
def sc_mail(pg): lobby(pg); pg.evaluate("document.getElementById('homePaid').click()"); pg.wait_for_timeout(700)
def sc_battle(pg): battle(pg)
def start_fight(pg):
    pg.evaluate("document.getElementById('cook')?.click()"); pg.wait_for_timeout(900)
def sc_crowd(pg):
    battle(pg); start_fight(pg)
    pg.evaluate("()=>{for(let i=0;i<70;i++)spawn(player,i%9?'normal':'fast');player.enemies.forEach((e,i)=>e.pos=(i*0.7)%40)}")
    pg.wait_for_timeout(1500)
def sc_menu(pg): battle(pg); pg.evaluate("document.getElementById('matchMenu').click()"); pg.wait_for_timeout(600)
def sc_pause(pg):
    battle(pg); start_fight(pg)
    pg.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))}")
    pg.wait_for_timeout(700)
def sc_win(pg): battle(pg); pg.evaluate("player.status='won';finish()"); pg.wait_for_timeout(1500)
def sc_lose(pg): battle(pg); pg.evaluate("player.status='lost';finish()"); pg.wait_for_timeout(1500)
def sc_gachapull(pg):
    lobby(pg); pg.evaluate("nyamSys.state.tickets=500;nyamSys.save();nyamSysUI.open('gacha')"); pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('#sysHub [data-pull=\"10\"]')?.click()"); pg.wait_for_timeout(1500)

SCREENS = [S('title', sc_title), S('lobby', sc_lobby), S('stage', sc_stage), S('shop', sc_shop),
    S('hub_camp', hub('camp')), S('hub_form', hub('form')), S('hub_gacha', hub('gacha')), S('gacha_pull', sc_gachapull),
    S('hub_codex', hub('codex')), S('hub_shop', hub('shop')), S('hub_missions', hub('missions')), S('hub_pass', hub('pass')),
    S('collection', sc_collection), S('hero', sc_hero), S('settings', sc_settings), S('attend', sc_att), S('mission', sc_mission),
    S('mail', sc_mail), S('battle', sc_battle), S('crowd', sc_crowd), S('battle_menu', sc_menu), S('pause', sc_pause),
    S('win', sc_win), S('lose', sc_lose)]

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    report = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=shutil.which('chromium'))
        for w, h in SIZES:
            ctx = b.new_context(viewport=dict(width=w, height=h), has_touch=True, device_scale_factor=1)
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.sys.v1',JSON.stringify({legacy:true}))")
            pg.goto(URL); pg.wait_for_selector('#boot', state='detached', timeout=45000)
            pg.wait_for_timeout(500)
            for name, fn in SCREENS:
                if ONLY and name not in ONLY: continue
                if name == 'title':
                    pg.screenshot(path=str(OUT / f'{name}_{w}x{h}.png'))
                    pg.tap('#guest'); pg.wait_for_timeout(1200); continue
                try:
                    fn(pg)
                    pg.screenshot(path=str(OUT / f'{name}_{w}x{h}.png'))
                except Exception as e:
                    errs.append(f'{name}: {e}'[:200])
            report[f'{w}x{h}'] = errs
            ctx.close()
        b.close()
    print(json.dumps(report, ensure_ascii=False, indent=1))

if __name__ == '__main__':
    main()
