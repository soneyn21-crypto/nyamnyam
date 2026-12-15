"""python3 play/qa/soak_1216.py [URL] [--minutes 30]
연속 플레이 안정성(12-16): 실제 게임 루프(2배속, 월드 1~3)로 턴제 판을 자동 진행해 여러 판 반복.
매분 JS 힙(그 1분 사이 최솟값 = GC 뒤 바닥값에 가까움)·DOM 노드 수 기록(강제 GC 호출은 이 컨테이너에서 페이지를 멈추게 해서 쓰지 않음), 콘솔 오류·페이지 오류 수집, 끝나면 새로고침해 저장 키 보존·불러오기 확인."""
import json, shutil, sys, time
import asyncio
from playwright.async_api import async_playwright

URL = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8765/play/')
OFF = '--off' in sys.argv
MIN = float(sys.argv[sys.argv.index('--minutes') + 1]) if '--minutes' in sys.argv else 30

start_battle = """n=>{
 try{document.querySelectorAll('dialog[open]').forEach(d=>{try{d.close()}catch{}});if(modal)close()}catch{}
 beginGame('solo');if(modal)close();playing=false;paused=false;ended=false;modal=false;economy='kill';
 const s=player=Object.assign(state(1000+n),{stageNo:1+n%3,levelNo:1+(n*3)%10,recipeDeck:[]});
 stdTurn.prepare(s);document.body.dataset.stage=String(s.stageNo);paintStageEdges(s.stageNo,s.levelNo,mode);
 for(let i=0;i<40;i++){actAI(s);combineReady(s)}
 s.jokerQueue=[];s.offer=null;modal=false;render();stdTurn.start();playing=true;speed=2;render();window.__gameT=(window.__gameT||0);
 if(!window.__auto)window.__auto=setInterval(()=>{try{const s=player;if(!s||s.status!=='live')return;if(s.adHold){document.querySelector('dialog.adRevive .adNo')?.click();return}
  if(modal&&!ended)close();if(s.offer||s.jokerQueue.length)actAI(s);if(stdTurn.phase==='prep'){for(let i=0;i<20;i++){actAI(s);combineReady(s)}stdTurn.start()}}catch(e){}},300);
}"""


async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-precise-memory-info'])
        ctx = await b.new_context(viewport=dict(width=844, height=390), has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:200]))
        pg.on('console', lambda m: m.type == 'error' and errs.append('console: ' + m.text[:200]))
        await pg.add_init_script("window.stdTurnInTest=true;localStorage.setItem('nyamnyam.play.tutorial.v1','done');" + ("localStorage.setItem('nyamnyam.play.horde1216','off');localStorage.setItem('nyamnyam.play.perf1216','off');" if OFF else ''))
        await pg.goto(URL); await pg.wait_for_selector('#boot', state='detached', timeout=60000)
        await pg.tap('#guest'); await pg.wait_for_timeout(800)
        keys0 = await pg.evaluate("Object.keys(localStorage).sort()")
        t0 = time.time(); n = 0; results = []; mem = []; last = 0; stalls = 0
        await pg.evaluate(start_battle, n)
        while time.time() - t0 < MIN * 60:
            await asyncio.sleep(3)   # page.wait_for_timeout 은 긴 세션에서 Playwright 쪽이 멈추는 일이 있어 쓰지 않음
            try:
                st = await asyncio.wait_for(pg.evaluate("(()=>{const h=performance.memory?.usedJSHeapSize||0;window.__heapMin=Math.min(window.__heapMin??h,h);const t=player.time;window.__gameT+=Math.max(0,t-(window.__lastT??0));window.__lastT=t;return player.status})()"), 30)
            except asyncio.TimeoutError:
                stalls += 1; continue
            if st != 'live':
                results.append(st); n += 1
                await pg.evaluate("window.__lastT=0")
                await pg.evaluate(start_battle, n)
            if time.time() - last >= 60:
                last = time.time()
                m = await pg.evaluate("({game:Math.round(window.__gameT/6)/10,heap:Math.round((window.__heapMin||0)/1048576*10)/10,nodes:document.getElementsByTagName('*').length,enemies:player.enemies.length})")
                m['t'] = round((time.time() - t0) / 60, 1); mem.append(m); await pg.evaluate('window.__heapMin=undefined')
                print(json.dumps(m), flush=True)
        game = await pg.evaluate("Math.round(window.__gameT/6)/10")
        await pg.evaluate("clearInterval(window.__auto);playing=false")
        # 저장 → 새로고침 → 불러오기
        saved = await pg.evaluate("({sys:localStorage.getItem('nyamnyam.play.sys.v1'),stars:localStorage.getItem('nyamnyam.play.stars.v1')})")
        await pg.reload(); await pg.wait_for_selector('#boot', state='detached', timeout=60000)
        keys1 = await pg.evaluate("Object.keys(localStorage).sort()")
        after = await pg.evaluate("({sys:localStorage.getItem('nyamnyam.play.sys.v1'),stars:localStorage.getItem('nyamnyam.play.stars.v1')})")
        await pg.tap('#guest'); await pg.wait_for_timeout(800)
        lobby = await pg.evaluate("!document.getElementById('homeScreen').hidden")
        lost = sorted(set(keys0) - set(keys1))
        half = mem[len(mem) // 2:] if mem else []
        out = dict(minutes=MIN, game_minutes=game, battles=len(results), won=results.count('won'), lost=results.count('lost'), stalls=stalls,
                   errors=errs[:10], error_count=len(errs), heap_first=mem[1]['heap'] if len(mem) > 1 else None, heap_last=mem[-1]['heap'] if mem else None,
                   heap_max=max((m['heap'] for m in mem), default=0), heap_second_half_range=[min((m['heap'] for m in half), default=0), max((m['heap'] for m in half), default=0)],
                   nodes_max=max((m['nodes'] for m in mem), default=0), keys_lost=lost, save_same=saved == after, lobby_after_reload=lobby)
        print(json.dumps(out, ensure_ascii=False))
        await b.close()


if __name__ == '__main__':
    asyncio.run(main())
