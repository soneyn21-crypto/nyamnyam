"""Run with python tools/test_play_battle.py (Playwright and Chromium required)."""
import functools
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def test_play_battle():
    root = Path(__file__).resolve().parents[1]
    handler = functools.partial(QuietHandler, directory=str(root))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as playwright:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = playwright.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(viewport={'width': 915, 'height': 412})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('dialog', lambda d: d.accept())
        # 3배속 체험 규칙 검사: 베타 무제한(3배속 기본 보유)을 끄고 실제 규칙으로 확인
        page.add_init_script("localStorage.setItem('nyamnyam.play.beta.limits','on')")
        page.goto(f'http://127.0.0.1:{server.server_port}/play/')
        assert not errors, errors
        page.evaluate("""() => {
          const check=(ok,msg)=>{if(!ok)throw Error(msg)};
          localStorage.setItem('nyam.speedTrial.v1','1');
          check(!speedTrialActive()&&speedTrial().available,'legacy grant');
          beginGame('solo');
          const btn=t=>[...$('dialog').querySelectorAll('button')].find(b=>b.textContent.includes(t));
          // 결제 연동 여부에 따른 노출만 검증한다. 구매는 실행하지 않는다.
          const billing=window.NYAM_BILLING_READY;
          try {
            for(const ready of [false,true]){
              window.NYAM_BILLING_READY=ready;
              $('speed').click();
              check(speed===2,'free 2x');
              $('speed').click();
              check(modal&&!battleClockActive()&&$('dialog').textContent.includes('7,900원'),'trial dialog');
              const buy=btn('영구 구매'),trial=btn('무료 체험');
              check(trial&&!trial.disabled,'free trial available');
              if(ready)check(buy&&!buy.disabled&&buy.textContent.includes('7,900원'),'permanent pass when billing ready');
              else check(!buy,'no purchase before billing');
              btn('1배속으로').click();
              check(speed===1&&!speedTrialActive(),'free 1x without trial');
            }
          } finally {
            if(billing===undefined)delete window.NYAM_BILLING_READY;
            else window.NYAM_BILLING_READY=billing;
          }
          $('speed').click();$('speed').click();
          btn('무료 체험').click();
          check(speed===3&&speedTrialActive(),'activated');
          const stamp=localStorage.getItem(SPEED_TRIAL_KEY);
          $('tutorialStart').onclick(null,true);  // 3차: 진행 중 전투 종료 확인(키트 확인창)을 수락한 경로
          check(speed===1&&$('speed').disabled&&tutorialActive,'tutorial speed');
          const s=player;
          for(let n=0;n<2;n++){
            check(n===0 ? !!s.hand : dealNext(s),'automatic practice hand');
            render();
            check($('reroll').disabled&&$('exchange').disabled&&slots[0].disabled&&!$('cook').disabled,'only cooking enabled');
            check(cook(s,options(s).find(o=>!o.id.startsWith('raw')).id),'practice cook');
          }
          const q=preview(s,0,1);
          check(q&&merge(s,0,1,q)&&!merge(s,0,1,q),'merge once');
          check(dealNext(s),'third draw');
          render();
          check($('reroll').disabled&&$('cook').disabled&&!slots[0].disabled,'hold step');
          s.hand.forEach((m,i)=>{if(m===3&&!s.hold.includes(i))slots[i].click()});  // 12/13: 당근 모두 고정
          check(!$('reroll').disabled&&$('exchange').disabled,'reroll step');
          check(reroll(s)&&s.hand[0]===3&&!exchange(s,0,1),'held ingredient');
          {const free=s.hand.findIndex((m,i)=>!s.hold.includes(i)),other=s.hand.findIndex((m,i)=>i!==free&&!s.hold.includes(i));check(free>=0&&exchange(s,free,1)&&!exchange(s,other,0),'single exchange')}
          check(cook(s,options(s)[0].id),'cook after exchange');
          check(nextOffer(s).choices.map(j=>j.id).join()==='wild,gold,coins','tutorial offer');
          check(applyJoker(s,'wild')&&tutorialStep===11,'tutorial joker');
          beginGame('ai',true,false,1);  // 3차: 새 게임 확인(키트 확인창)은 미리 수락한 것으로
          check(speed===3&&mode==='ai','AI 3x');
          player.chef=makeChef('loki');player.wave=3;
          player.jokerQueue.push({id:'full'});
          const first=nextOffer(player);
          check(first.choices.length===4&&lokiRefresh(player,first),'Loki refresh');
          const refreshed=player.offer.choices;
          check(new Set([...first.choices,...refreshed].map(j=>j.id)).size===8,'unique cards');
          check(!lokiRefresh(player,player.offer),'Loki once');
          check(localStorage.getItem(SPEED_TRIAL_KEY)===stamp,'no extension');
        }""")
        page.emulate_media(reduced_motion='reduce')
        page.evaluate('''() => {
          beginGame('ai',false,false,1);
          player.coins=997;
          player.offer={event:{id:'first',label:'첫 조커'},
            choices:['coins','gold','wild'].map(id=>JOKERS.find(j=>j.id===id))};
          maybeJoker();
        }''')
        page.locator('#dialog [data-joker-tier]').first.click(timeout=3000)
        page.evaluate('announceRank(1,[1,1,2,3,4],true)')
        chip = page.locator('#jokerstatus')
        assert chip.is_visible() and chip.inner_text() == '획득 200G'
        assert page.evaluate('player.coins') == 999
        assert page.locator('.rankStamp').is_hidden()
        page.evaluate('jokerNotice.until=0;render()')
        page.locator('.rankStamp').wait_for(state='visible',timeout=1500)
        page.reload()
        assert page.evaluate("speedTrialActive()")
        results = page.evaluate("""() => {
          beginGame('ai');
          // Drive the real frame loop synchronously at identical simulated times.
          const raf=window.requestAnimationFrame;
          window.requestAnimationFrame=()=>0;
          try {
            const values=[1,2,3].map(rate=>{
              reset();speed=rate;playing=true;prev=1000;
              player=state(901);ai=state(901);assignStage(player,ai,mode);
              player.board[0]=makeUnit(R[0],2,0);
              for(let i=1;i<=60/rate;i++)frame(1000+100*i);
              return [player.time,player.kills,player.coins,player.seed,
                player.enemies.map(e=>[e.hp,e.d]),ai.kills,ai.coins,ai.seed];
            });
            // Also compare complete fixed-step AI simulations without writing rewards.
            const full=[1,2,3].map(rate=>{
              player=state(901);ai=state(901);assignStage(player,ai,mode);speed=rate;
              for(let t=0;t<2400 && ai.status==='live';t+=rate){
                for(let i=0;i<rate;i++)step(ai,.1,true);
              }
              if(ai.status==='live')throw Error('AI did not finish');
              return JSON.stringify([ai.status,ai.time,ai.kills,ai.bossKills,ai.coins,ai.seed,
                ai.board.map(u=>u&&[u.id,u.grade])]);
            });
            if(new Set(full).size!==1)throw Error('speed mismatch '+full);
            localStorage.setItem(SPEED_TRIAL_KEY,String(Date.now()-SPEED_DAY));
            frame(prev+100);
            if(speed!==2||startSpeedTrial()||speedForReset('ai',true,3)===3)throw Error('expiry');
            return values;
          } finally {window.requestAnimationFrame=raf}
        }""")
        assert results[0] == results[1] == results[2], results
        assert abs(results[0][0]-6) < 1e-6, results
        assert not errors, errors
        browser.close()
        server.shutdown()


if __name__ == '__main__':
    test_play_battle()
    print('PASS play battle')
