"""UI kit (chunk A) smoke test. python3 tools/test_ui_kit.py http://127.0.0.1:8000/play/

Checks: layer order, theme-driven tokens, kit components, icon helper and that the
common dialog skin applies without page errors.
"""
import shutil
import sys

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8000/play/'

KIT = """() => {
 const check=(c,m)=>{if(!c)throw Error(m)};
 const sheets=[...document.styleSheets].map(s=>s.href||'').filter(Boolean);
 const kit=sheets.findIndex(h=>h.includes('ui-kit.css'));
 check(kit>=0,'ui-kit.css linked');
 for(const f of ['ui-lobby.css','ui-battle.css','ui-meta.css'])check(sheets.some(h=>h.includes(f)),f+' linked');
 const layered=sheets.map((h,i)=>[h,i]).filter(([h])=>/kitchen\\.css|ui-art\\.css/.test(h));
 check(layered.every(([,i])=>i>kit),'ui-kit.css declares its layers before kitchen/ui-art');
 const host=document.createElement('div');host.innerHTML=`
  <div class="ui-panel" id="tkPanel"><div class="ui-titlebar"><h2>제목</h2></div>
  <button class="ui-btn ui-btn--primary" id="tkGold">확인</button><button class="ui-btn" id="tkJade">보조</button>
  <button class="ui-btn ui-btn--danger" id="tkWine">위험</button><button class="ui-close" id="tkClose">닫기</button>
  <span class="ui-chip ui-chip--coin" id="tkChip">999<button class="ui-chip__add">+</button></span>
  <div class="ui-tabs"><button class="ui-tab" aria-pressed="true" id="tkTab">일일</button><button class="ui-tab">주간</button></div>
  <input type="checkbox" class="ui-toggle" id="tkToggle" checked><select class="ui-select" id="tkSelect"><option>하나</option></select>
  <div class="ui-progress" style="--ui-progress:40%"><i></i></div><div class="ui-card" data-grade="SSR" id="tkCard"><span class="ui-card__grade">SSR</span></div>
  <button id="tkEmoji" data-ui-icons>⚙️ 설정 🎁</button></div>`;
 document.body.append(host);
 const cs=id=>getComputedStyle(document.getElementById(id));
 check(cs('tkGold').backgroundImage.includes('gradient'),'gold face');
 check(cs('tkGold').backgroundImage!==cs('tkJade').backgroundImage,'gold differs from jade');
 check(cs('tkWine').backgroundImage!==cs('tkJade').backgroundImage,'wine differs from jade');
 check(cs('tkClose').backgroundImage.includes('svg'),'close uses svg X');
 check(cs('tkClose').color==='rgba(0, 0, 0, 0)','close hides its text');
 check(cs('tkPanel').backgroundImage.includes('svg'),'panel ornaments');
 check(getComputedStyle(document.getElementById('tkChip'),'::before').backgroundImage.includes('icon-coin'),'coin chip icon');
 check(cs('tkToggle').appearance==='none'&&cs('tkSelect').appearance==='none','native controls replaced');
 check(cs('tkCard').boxShadow!=='none','grade card glow');
 check(typeof nyamIcon==='function'&&nyamIcon.names().length>=30,'icon set');
 check(nyamIcon.swap(document.getElementById('tkEmoji'))===2,'emoji swap');
 check(document.querySelectorAll('#tkEmoji svg.ui-ico').length===2&&!document.getElementById('tkEmoji').textContent.includes('⚙'),'swapped icons');
 const before=cs('tkJade').backgroundImage;
 restTheme.preview('paris');
 const after=cs('tkJade').backgroundImage;
 restTheme.restore();
 check(before!==after,'theme recolours the kit');
 host.remove();
 return 'ok';
}"""

if __name__ == '__main__':
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which('chromium'))
        for w, h in [(844, 390), (568, 320)]:
            page = browser.new_page(viewport=dict(width=w, height=h), has_touch=True)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
            page.goto(URL)
            page.wait_for_selector('#boot', state='detached')
            assert page.evaluate(KIT) == 'ok'
            page.tap('#guest')
            page.tap('#homeSettings')
            page.wait_for_timeout(200)
            skin = page.evaluate("""() => {
              const d=document.getElementById('settingsSheet'), x=d.querySelector('.sheetHead form button');
              return [getComputedStyle(d).borderImageSource, getComputedStyle(d).backgroundImage.includes('svg'),
                      getComputedStyle(x).backgroundImage.includes('svg'), getComputedStyle(x,'::before').content];
            }""")
            assert skin[0] == 'none' and skin[1] and skin[2] and skin[3] in ('none', 'normal'), skin
            assert not errors, errors
            page.close()
            print(f'{w}x{h} OK')
        browser.close()
