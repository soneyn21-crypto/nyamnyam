"""Playwright touch sweep. Run python tools/audit_screens.py [--output /tmp/screens].
Screenshots and report.json stay outside the game by default. Requires Chromium
and Python playwright. Smaller controls are warnings, not automatic failures.
"""
import argparse
from collections import Counter
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import tempfile
from threading import Thread

from playwright.sync_api import sync_playwright, Error

ROOT = Path(__file__).resolve().parents[1]
CHECK = """root => {
 const findings = [], controls = [], rect = n => n.getBoundingClientRect();
 const name = n => n.id || n.getAttribute('aria-label') || (n.innerText || n.textContent).trim().slice(0,32) || n.className;
 const issue = (kind,n,extra={}) => findings.push({kind, name:name(n) || name(n.closest('label') || n), ...extra});
 for(const n of root.querySelectorAll('.heroPickerCard .heroContractArt')){
   if(!n.offsetWidth || !n.offsetHeight)issue('missing-media',n);
 }
 const box = rect(root);
 if(box.x < -1 || box.right > innerWidth+1 || box.y < -1 || box.bottom > innerHeight+1)
   issue('outside',root);
 if(root.scrollWidth > root.clientWidth+1) issue('horizontal-scroll',root);
 for(const n of root.querySelectorAll('button,summary,input,select,img,video,h2,h3,p,small')){
   const r=rect(n);
   if(!n.checkVisibility({visibilityProperty:true}) || (n.closest("details:not([open])") && !n.matches("summary")))continue;
   if(!r.width || !r.height || getComputedStyle(n).visibility==='hidden')continue;
   if(n.tagName==='IMG' && n.complete && !n.naturalWidth || n.tagName==='VIDEO' && n.error)
     issue('missing-media',n,{url:n.currentSrc});
   const css=getComputedStyle(n);
   if(css.clipPath !== 'none' && r.width <= 1 && r.height <= 1)continue;
   if(n.clientWidth && n.scrollWidth>n.clientWidth+2 && css.textOverflow!=='ellipsis'
       && !['auto','scroll'].includes(css.overflowX)) issue('text-width',n,{excess:n.scrollWidth-n.clientWidth});
   if(!n.matches('button,summary,input,select') || n.disabled)continue;
   // Treat a checkbox with a wrapping label as one hit target.
   const hit = n.matches('input[type=checkbox]') ? (n.closest('label') || n) : n, b=rect(hit), x=b.x+b.width/2,y=b.y+b.height/2;
   if(b.width<40 || b.height<30) issue('small',n,{width:Math.round(b.width),height:Math.round(b.height)});
   if(n.scrollHeight>n.clientHeight+2) issue('text-height',n,{excess:n.scrollHeight-n.clientHeight});
   let scrolled=false;
   const clipped={left:b.left,right:b.right,top:b.top,bottom:b.bottom};
   for(let p=hit.parentElement;p;p=p.parentElement){
     const s=getComputedStyle(p), q=rect(p);
     if(s.overflowY!=='visible'){
       clipped.top=Math.max(clipped.top,q.top);clipped.bottom=Math.min(clipped.bottom,q.bottom);
     }
     if(s.overflowX!=='visible'){
       clipped.left=Math.max(clipped.left,q.left);clipped.right=Math.min(clipped.right,q.right);
     }
     if((['scroll','auto'].includes(s.overflowY) && (y<q.top||y>q.bottom)) ||
        (['scroll','auto'].includes(s.overflowX) && (x<q.left||x>q.right)))scrolled=true;
   }
   if(scrolled)continue;
   const top=document.elementFromPoint(x,y);
   if(!hit.contains(top))issue('blocked',n,{by:top?name(top):'viewport',x:Math.round(x),y:Math.round(y)});
   for(const [other,q] of controls){
     const w=Math.min(clipped.right,q.right)-Math.max(clipped.left,q.left),h=Math.min(clipped.bottom,q.bottom)-Math.max(clipped.top,q.top);
     if(w>2 && h>2 && !other.contains(hit) && !hit.contains(other))
       issue('overlap',n,{other:name(other),width:Math.round(w),height:Math.round(h)});
   }
   controls.push([hit,clipped]);
 }
 return {controls:controls.length, findings};
}"""


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class Sweep:
    def __init__(self, browser, url, out, size):
        self.width, self.height = size
        self.folder = out / f'{self.width}x{self.height}'
        self.folder.mkdir(exist_ok=True)
        self.reports = {}
        self.events = []
        self.page = browser.new_page(viewport=dict(width=self.width, height=self.height),
                                     has_touch=True, reduced_motion='reduce')
        p = self.page
        p.set_default_timeout(3500)
        p.on('pageerror', lambda e: self.events.append(dict(kind='javascript', error=e.stack or str(e))))
        p.on('response', lambda r: self.events.append(dict(kind='http', status=r.status, url=r.url))
             if r.status >= 400 else None)
        p.on('requestfailed', lambda r: self.events.append(dict(kind='request', url=r.url, error=r.failure))
             if r.failure != 'net::ERR_ABORTED' else None)
        p.goto(url)
        p.wait_for_selector('#boot', state='detached')
        p.evaluate('document.fonts.ready')

    def capture(self, name, selector, tap=None):
        p = self.page
        if tap:
            p.locator(tap).first.tap()
        root = p.locator(selector)
        root.wait_for(state='visible')
        p.wait_for_timeout(100)
        self.reports[name] = root.evaluate(CHECK)
        p.screenshot(path=self.folder / f'{name}.jpg', type='jpeg', quality=88)

    def rotate(self, name, selector):
        self.page.set_viewport_size(dict(width=self.height, height=self.width))
        self.capture(name+'-portrait', '#rotateNotice')
        self.page.set_viewport_size(dict(width=self.width, height=self.height))
        self.capture(name+'-return', selector)

    def run(self):
        p, snap = self.page, self.capture
        snap('tutorial', '.wrap')
        snap('tutorial-exit', '#dialog', '#tutorialExit')
        p.get_by_role('button', name='로비', exact=True).tap()
        snap('title', '#homeScreen', '#backWelcome')
        snap('lobby', '#homeScreen', '#guest')
        self.rotate('lobby', '#homeScreen')
        snap('hero', '#heroPanel', '#heroOpen')
        snap('hero-picker', '#heroPanel', '.heroChoose')
        snap('hero-catalog', '#heroPanel', '.heroPickerFilters button:last-child')
        p.tap('#heroPanel header button')
        for i, key in enumerate(('equipment', 'stats', 'pet', 'mount', 'wing'), 2):
            snap(key, '#heroPanel', f'.heroLayout nav button:nth-child({i})')
        p.tap('#heroPanel header button:last-child')
        snap('collection', '#collectionLab', '#collectionOpen')
        for i, key in enumerate(('upgrade', 'deck', 'premium', 'history'), 2):
            snap(key, '#collectionLab', f'#collectionLab .labNav button:nth-child({i})')
        p.tap('.collectionClose')
        snap('cinema', '#cinemaTheater', '#cinemaOpen')
        p.tap('#cinemaClose')
        snap('store', '#store', '#shopOpen')
        snap('store-cosmetics', '#store', '#store .stdTabs [data-section=skin]')
        assert p.locator('#store .stdTabs [data-section=skin]').get_attribute('aria-pressed')=='true'
        p.tap('#store header form button')
        for key, button in [('recipes', '#homeBook'), ('ranks', '#homeRanks')]:
            snap(key, '#dialog', button)
            if key == 'recipes':
                p.fill('#recipeSearch', '양파')
                snap('recipe-filter', '#dialog')
            p.locator('#dialog').get_by_role('button', name='닫기', exact=True).tap()
        snap('settings', '#settingsSheet', '#homeSettings')
        p.tap('#settingsSheet header button')
        snap('start', '#startSheet', '#deploy')
        snap('world', '#worldSheet', '#worldOpen')
        self.rotate('world', '#worldSheet')
        p.tap('#worldSheet header button')
        p.tap('#soloStart')
        skip=p.get_by_role('button', name='건너뛰기', exact=True)
        if skip.is_visible():
            snap('prologue', '#dialog')
            skip.tap()
        snap('battle', '.wrap')
        snap('battle-settings', '#dialog', '#matchMenu')
        snap('guardian-goal', '#dialog', '.goalPicker')
        p.get_by_role('button',name='뒤로',exact=True).tap()
        p.tap('.settingDone')
        p.tap('#quickDraw')
        p.wait_for_selector('#slots .ingredientName:visible')
        snap('hand', '.wrap')
        self.rotate('hand', '.wrap')
        snap('exchange', '#dialog', '#exchange')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path)
    parser.add_argument('--sizes', nargs='+', default=['568x320','844x390','915x412','1280x720'])
    args = parser.parse_args()
    out = args.output or Path(tempfile.mkdtemp(prefix='nyam-screens-'))
    out.mkdir(parents=True, exist_ok=True)
    print(out, flush=True)
    results, counts = {}, Counter()
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for size in args.sizes:
            s = Sweep(browser, f'http://127.0.0.1:{server.server_port}/play/', out, map(int,size.split('x')))
            try:
                s.run()
            except Error as exc:
                s.events.append(dict(kind='interaction', error=str(exc)))
                s.page.screenshot(path=s.folder/'failure.jpg')
            finally:
                s.page.close()
            results[size] = dict(screens=s.reports, events=s.events)
            counts.update(f['kind'] for r in s.reports.values() for f in r['findings'])
            counts.update(e['kind'] for e in s.events)
            (out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
            print(size, len(s.reports), s.events, flush=True)
        browser.close()
    print(dict(counts))
    return int(bool(set(counts) - {'small','text-width','text-height','overlap','blocked','horizontal-scroll','outside'}))


if __name__ == '__main__':
    raise SystemExit(main())
