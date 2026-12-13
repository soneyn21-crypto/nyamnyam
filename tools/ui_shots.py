"""Screenshot the main /play/ screens for UI review.

python3 tools/ui_shots.py URL OUTDIR [--size 844x390] [--theme house] [--only 02,03]

Serve the repo root first (python3 -m http.server 8000) and pass
http://127.0.0.1:8000/play/ . Names follow /mnt/project-files/ui-design/before/.
Nothing is written to the real save: each run uses a fresh browser profile.
"""
import argparse
import shutil
from pathlib import Path

from playwright.sync_api import sync_playwright

LOBBY = "showHome&&showHome();document.querySelectorAll('dialog[open]').forEach(d=>d.close());"


TOAST = """{const t=document.createElement('div');t.className='stdToast';t.textContent='보상을 받았어요!';document.body.append(t);setTimeout(()=>t.remove(),1500)}"""
# Component showcase for the design system (ui-kit.css). Rendered over the current screen.
SHEET = r"""{
 document.getElementById('kitSheet')?.remove();
 const wrap=document.createElement('div');wrap.id='kitSheet';wrap.style.cssText='position:fixed;inset:6px;z-index:2147483600;display:flex';
 const d=document.createElement('div');d.className='ui-panel';wrap.append(d);
 d.style.cssText='flex:1;overflow:auto;padding:0 14px 14px;display:flex;flex-direction:column;gap:9px';
 d.innerHTML=`<div class="ui-titlebar" style="margin:0 -14px;border-radius:14px 14px 0 0"><h2>디자인 시스템</h2><button class="ui-close" style="position:absolute;right:8px">닫기</button></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
  <button class="ui-btn ui-btn--primary">${nyamIcon('play')}시작하기</button><button class="ui-btn">보조 행동</button>
  <button class="ui-btn ui-btn--danger">삭제</button><button class="ui-btn ui-btn--ghost">취소</button>
  <button class="ui-btn ui-btn--primary" disabled>잠김</button><button class="ui-btn ui-btn--icon" aria-label="설정">${nyamIcon('settings')}</button>
  <button class="ui-btn ui-btn--s">작은 버튼</button></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
  <span class="ui-chip ui-chip--coin">999,999<button class="ui-chip__add" aria-label="충전">+</button></span>
  <span class="ui-chip ui-chip--gem">1,250</span><span class="ui-chip ui-chip--ticket">32</span><span class="ui-chip ui-chip--light ui-chip--medal">마일리지 80</span>
  <span class="ui-badge">HOT</span><span class="ui-badge ui-badge--new">NEW</span><span class="ui-badge ui-badge--gold">인기</span>
  <span style="position:relative;display:inline-block" class="ui-btn ui-btn--s ui-btn--ghost">알림<i class="ui-dot"></i></span>
  <input type="checkbox" class="ui-toggle" checked aria-label="켬"><input type="checkbox" class="ui-toggle" aria-label="끔">
  <input type="checkbox" class="ui-check" checked aria-label="체크"><select class="ui-select"><option>전체 역할</option></select></div>
 <div class="ui-tabs" style="max-width:420px"><button class="ui-tab" aria-pressed="true">일일</button><button class="ui-tab">주간</button><button class="ui-tab">업적</button></div>
 <div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap">
  <div class="ui-row" style="flex:1;min-width:260px"><span class="ui-row__icon"><img src="art/ui/icon-gift.webp" alt=""></span><span class="ui-row__body"><b>전투 1판 승리</b><div class="ui-progress" style="--ui-progress:65%;margin-top:4px"><i></i></div></span><button class="ui-btn ui-btn--s ui-btn--primary">받기</button></div>
  <div class="ui-bubble" style="max-width:220px">같은 요리몬 둘을 합치면 더 강해져요!</div></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap">${['R','SR','SSR','UR','LR'].map(g=>`<div class="ui-card" data-grade="${g}" style="width:74px;height:96px"><span class="ui-card__grade">${g}</span></div>`).join('')}
  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;max-width:380px;font-size:24px;color:var(--ui-ink)">${nyamIcon.names().map(n=>nyamIcon(n)).join('')}</div></div>
 <div class="ui-toast" style="align-self:center">${nyamIcon('gift')} 보상을 받았어요!</div>`;
 document.body.append(wrap);
}"""


def shots(page, out, only):
    def snap(name, setup=None, wait=350):
        try:
            if setup:
                setup()
            if only and name.split('-')[0] not in only:
                return  # still run the step: later screens depend on it
            page.wait_for_timeout(wait)
            page.screenshot(path=str(out / f'{name}.png'))
            print('shot', name, flush=True)
        except Exception as e:  # keep going; report what failed
            print('skip', name, str(e).splitlines()[0][:160], flush=True)

    ev = page.evaluate
    close_all = lambda: ev("document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(typeof modal!=='undefined'&&modal)close()")

    snap('01-title')
    snap('02-lobby', lambda: page.tap('#guest'))
    snap('03-settings', lambda: page.tap('#homeSettings'))
    snap('04-daily-att', lambda: (close_all(), page.tap('#dailyAtt')))
    snap('05-missions', lambda: (close_all(), page.tap('#dailyMission')))
    snap('07-cinema', lambda: (close_all(), page.tap('#cinemaOpen')))
    snap('08-start', lambda: (close_all(), page.tap('#deploy')))
    snap('09-world', lambda: page.tap('#worldOpen'))
    snap('10-shop', lambda: (close_all(), page.tap('#shopOpen')), 600)
    snap('41-theme', lambda: page.tap('#themeOpen'))
    snap('11-collection', lambda: (close_all(), page.tap('#collectionOpen')), 600)
    snap('13-hero', lambda: (close_all(), page.tap('#heroOpen')), 500)
    snap('14-recipes', lambda: (close_all(), ev('openRecipeBook()')))
    snap('15-ranks', lambda: (close_all(), page.tap('#homeRanks')))
    snap('16-profile', lambda: (close_all(), page.tap('.lobProfile')))
    snap('45-account', lambda: (close_all(), ev("document.getElementById('account')?.showModal()")))
    # Battle
    def battle():
        close_all()
        ev("beginGame('solo');if(modal)close();render()")
    snap('20-battle-prep-start', battle, 700)
    snap('21-hand', lambda: page.tap('#quickDraw'), 700)
    snap('22-battle-settings', lambda: page.tap('#matchMenu'))
    snap('23-exchange', lambda: (close_all(), page.tap('#exchange')))
    def joker():
        close_all()
        ev("""player.chef=makeChef('loki');player.offer={event:{id:'mid',label:'웨이브 보상'},
            choices:eligible(player).slice(0,4)};maybeJoker()""")
    snap('30-joker-choice', joker, 1600)
    snap('31-result-win', lambda: (close_all(), ev("player.status='won';player.time=180;finish&&finish(player)")), 900)
    snap('33-result-lose', lambda: (close_all(), ev("player.status='lost';finish&&finish(player)")), 900)
    snap('90-toast', lambda: (close_all(), ev(TOAST)), 200)
    snap('99-kit-sheet', lambda: (close_all(), ev(SHEET)), 400)


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument('url')
    cli.add_argument('out', type=Path)
    cli.add_argument('--size', default='844x390')
    cli.add_argument('--theme', default='house')
    cli.add_argument('--only', default='')
    a = cli.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    w, h = map(int, a.size.split('x'))
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, reduced_motion='reduce')
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script(
            "localStorage.setItem('nyamnyam.play.tutorial.v1','done');"
            f"localStorage.setItem('nyamnyam.play.restaurant.v1',JSON.stringify({{ui:'{a.theme}',map:'{a.theme}'}}));")
        page.goto(a.url)
        page.wait_for_selector('#boot', state='detached', timeout=30000)
        page.evaluate('document.fonts.ready')
        shots(page, a.out, set(filter(None, a.only.split(','))))
        browser.close()
        if errors:
            print('page errors:', errors[:5])


if __name__ == '__main__':
    main()
