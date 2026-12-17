"""python3 play/qa/perf_1216.py [URL] [--rate 4] [--runs 2] [--profile] [--stage 15] [--secs 8] [--crowd 300 --speed 3 --width 915 --height 412]
물량 전투(12-16) 실제 판 측정: 턴제 자동 진행(actAI) + 대형 웨이브, 915×412 모바일, CPU N배 느리게.
최적화 켬/끔(localStorage nyamnyam.play.perf1216=off)을 같은 빌드에서 비교. 출력: 평균 fps · 하위 1% fps · 50ms 넘는 프레임 · 평균/최대 적 수 · JS 힙 증가."""
import json, shutil, statistics, sys
from collections import Counter
from playwright.sync_api import sync_playwright

URL = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8765/play/')
arg = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
RATE, RUNS, STAGE, SECS = arg('--rate', 4), arg('--runs', 2), arg('--stage', 15), arg('--secs', 8)
BURST = arg('--burst',0)
CROWD = arg('--crowd',0)
if not 0 <= BURST <= CROWD: raise ValueError('burst must be between zero and crowd')
SPEED = arg('--speed',3 if CROWD else 1)
WIDTH, HEIGHT = arg('--width',915), arg('--height',412)
PROFILE = '--profile' in sys.argv
SOFTWARE_GL = '--software-gl' in sys.argv
ONLY = arg('--only', '')

setup = """n=>{
 beginGame('solo');if(modal)close();playing=false;paused=false;ended=false;modal=false;economy='kill';
 const s=player=Object.assign(state(20261216),{stageNo:Math.ceil(n/10),levelNo:(n-1)%10+1,recipeDeck:[]});
 stdTurn.prepare(s);document.body.dataset.stage=String(s.stageNo);paintStageEdges(s.stageNo,s.levelNo,mode);
 for(let i=0;i<40;i++){actAI(s);combineReady(s)}
 s.wave=2;s.time=36.2;s.nextSpawn=s.time+.2;
 const ids=['roastCarrot','swirlPotato','frenchFries','popcorn','chiliFry','mushSkewer','caprese','steak','pizza','sushi'];
 for(let i=0;i<s.board.length;i++)if(!s.board[i])s.board[i]=makeUnit(dish(ids[i%ids.length]),i%3?2:4,0);
 s.claimed=['first','full','wave4'];s.jokerQueue=[];s.offer=null;modal=false;
 render();stdTurn.start();playing=true;speed=1;render();
 // 준비 단계가 오면 자동 진행
 window.__auto=setInterval(()=>{try{if(modal)close();if(s.offer||s.jokerQueue.length)actAI(s);if(stdTurn.phase==='prep'){for(let i=0;i<20;i++){actAI(s);combineReady(s)}stdTurn.start()}}catch(e){}},400);
 // 대형 웨이브가 바로 오도록(측정 구간 안에)
 if(window.horde1216){horde1216.times=[[0.5,1.5],[6,7.5],[12,13.5]];s._hordeRound=null}
}"""
sample = """async(secs)=>{
 let fallback=false,minSpeed=Infinity;const kills=player.kills,d=[],alive=[],start=performance.now();let t=start;const heap0=performance.memory?.usedJSHeapSize||0;
 do{await new Promise(requestAnimationFrame);const now=performance.now();d.push(now-t);t=now;alive.push(player.enemies.length);fallback ||= !!window.stdPower?.low;minSpeed=Math.min(minSpeed,speed)}while(t-start<secs*1000);
 const sorted=[...d].sort((a,b)=>b-a);const tail=sorted.slice(0,Math.max(1,Math.ceil(d.length*.01)));
 return {fallback,minSpeed,minimum:Math.min(...alive),kills:player.kills-kills,late:d.filter(x=>x>1000/60+1).length,frames:d.length,p99:sorted[Math.floor(sorted.length*.01)],fps:d.length*1000/(t-start),low:1000*tail.length/tail.reduce((a,b)=>a+b),long:d.filter(x=>x>50).length,
  alive:alive.reduce((a,b)=>a+b,0)/alive.length,peak:Math.max(...alive),heapMB:((performance.memory?.usedJSHeapSize||0)-heap0)/1048576,status:player.status};
}"""


def run(browser, on):
    page = browser.new_page(viewport=dict(width=WIDTH, height=HEIGHT), is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    cdp = page.context.new_cdp_session(page)
    page.add_init_script("""window.stdTurnInTest=window.stdBattleFxInTest=window.stdCoinFxInTest=true;
      localStorage.setItem('nyamnyam.play.tutorial.v1','done');localStorage.setItem('nyamnyam.play.helper.v1','off');
      localStorage.setItem('nyamnyam.play.perf1216','%s');""" % ('on' if on else 'off'))
    if CROWD or '--normal' in sys.argv:
        page.add_init_script("localStorage.setItem('nyamnyam.play.power.v1','normal')")
    page.goto(URL)
    page.wait_for_selector('#boot', state='detached', timeout=60000)
    cdp.send('Emulation.setCPUThrottlingRate', dict(rate=RATE))
    if SOFTWARE_GL:
        # For shader verification only, never advertise emulated throughput as device FPS.
        page.evaluate('''()=>{
          const make=createCrowdBatch;
          createCrowdBatch=canvas=>make(canvas,false);
          if(!pendingLane&&!gpuLane)warmLane();
        }''')
    page.evaluate(setup, STAGE)
    if not CROWD and SPEED!=1:
        page.evaluate('rate=>{speedTrialActive=()=>true;speed=rate;render()}', SPEED)
    if CROWD:
        # Isolated stress fixture only. Normal games end at 300.
        page.evaluate('''([count,rate,burst])=>{
          const s=player;
          speedTrialActive=()=>true;speed=rate;
          defeatLimit=()=>count+1;
          s.enemies.length=0;
          for(let i=0;i<count;i++){
            spawn(s,['normal','fast','armor'][i%3]);
            const e=s.enemies.at(-1);e.hp=e.max=1e10;e.d=i/count;
          }
          const create=spawn;
          if(burst){
            const original=step;
            let next=s.time+.5;
            step=function(state,dt,ai){
              if(state===s&&s.time>=next){
                next+=1.5;
                for(const e of s.enemies.slice(0,burst))dealDamage(e,e.hp);
              }
              const result=original.apply(this,arguments);
              if(state===s&&s.status==='live')for(let i=s.enemies.length;i<count;i++){
                create(s,['normal','fast','armor'][i%3]);
                const e=s.enemies.at(-1);e.hp=e.max=1e10;
              }
              return result;
            }
          }
          spawn=()=>{};s.nextSpawn=1e6;s.eliteRound=jokerRound(s);
          if(window.horde1216)horde1216.enabled=false;
          render()
        }''',[CROWD,SPEED,BURST])
    page.wait_for_timeout(2500)
    if PROFILE:
        cdp.send('Profiler.enable'); cdp.send('Profiler.start')
    if PROFILE:
        cdp.send('Performance.enable')
        def metrics():
            return {m['name']:m['value'] for m in cdp.send('Performance.getMetrics')['metrics']}
        before = metrics()
    row = page.evaluate(sample, SECS)
    backend = page.evaluate('''()=>{
      if(typeof gpuLane==="undefined"||!gpuLane)return 'Canvas2D';
      const gl=crowdLayer.getContext('webgl2');
      const info=gl.getExtension('WEBGL_debug_renderer_info');
      return 'WebGL2 '+(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unknown GPU');
    }''')
    print(backend,flush=True)
    if SOFTWARE_GL and CROWD:
        assert backend.startswith('WebGL2'), backend
    if PROFILE:
        # JS samples alone hide browser style/layout work in "(program)".
        after = metrics()
        duration = after['Timestamp'] - before['Timestamp']
        print('renderer ms/sec', {k:round((after[k]-before[k])*1000/duration,1)
              for k in ('RecalcStyleDuration','LayoutDuration','ScriptDuration','TaskDuration')}, flush=True)
    if CROWD or '--normal' in sys.argv:
        assert not row['fallback'] and not page.evaluate('stdPower.low'), 'unexpected quality fallback'
        assert row['minSpeed']==SPEED and page.evaluate('speed')==SPEED and not errors, (row,errors)
    if CROWD:
        if BURST: assert row['kills']>0
        print(row, page.evaluate('[speed,player.time,stdPower.low]'),flush=True)
        assert row['minimum']==CROWD and row['alive']==CROWD and row['status']=='live' and page.evaluate('speed')==SPEED and not errors
    if PROFILE:
        prof = cdp.send('Profiler.stop')['profile']
        nodes = {n['id']: n for n in prof['nodes']}
        parent = {c: n['id'] for n in prof['nodes'] for c in n.get('children', [])}
        dt = prof.get('timeDeltas', []); cnt = Counter()
        for sid, d in zip(prof.get('samples', []), dt):
            f = nodes[sid]['callFrame']
            if f['url'] == '' and f['functionName'] not in ('(program)', '(idle)', '(garbage collector)') and sid in parent:
                pf = nodes[parent[sid]]['callFrame']; f = dict(f, functionName=f['functionName'] + '<' + (pf['functionName'] or 'anon'), url=pf['url'], lineNumber=pf['lineNumber'])
            cnt[(f['functionName'] or '(anon)') + ' ' + f['url'].split('/')[-1].split('?')[0] + ':' + str(f['lineNumber'])] += d
        tot = sum(cnt.values()) or 1
        row['top'] = [(k, round(100 * v / tot, 1)) for k, v in cnt.most_common(18)]
    row['errors'] = errors[:3]
    page.context.close()
    return row


def main():
    print(URL.split('?')[0],WIDTH,HEIGHT,'speed',SPEED,'crowd',CROWD,'burst',BURST,'sec',SECS,flush=True)
    out = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-precise-memory-info']+(['--enable-unsafe-swiftshader'] if SOFTWARE_GL else []))
        for on in ([True] if ONLY == 'on' else [False] if ONLY == 'off' else [False, True]) * RUNS:
            out.setdefault('on' if on else 'off', []).append(run(browser, on))
        browser.close()
    for k, v in out.items():
        s = {m: round(statistics.mean(r[m] for r in v), 1) for m in ('fps', 'low','frames','late','kills','p99', 'long', 'minimum', 'alive', 'peak', 'heapMB')}
        print(k, json.dumps(s, ensure_ascii=False), [r.get('errors') for r in v if r.get('errors')])
        if PROFILE:
            for r in v[:1]:
                for t in r['top']: print('   ', t)


if __name__ == '__main__':
    main()
