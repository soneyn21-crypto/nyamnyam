"""python tools/test_exchange_best.py [URL] [--baseline REV] [--report FILE]"""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import subprocess
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

# Independent exhaustive search. Run real exchange, cook and merge on disposable
# states, sharing only game rules and the definition of expected field power.
CHECK = """([first,last])=>{
 const stats={costOnly:0,before:0,after:0,skipped:0,swaps:0,dishes:0,examples:[],times:[]};
 const price=(s,t)=>t===-1?0:exchangeCost(s,t);
 const label=p=>p?(p.slot+1)+'번→'+M[p.material][0]+' / '+p.recipe+' ('+p.cost*100+'G)':'추천 없음';
 for(let seed=first;seed<=last;seed++){
  const s=player=state(Math.imul(seed,0x9e3779b1)>>>0);
  Object.assign(s,{stageNo:1+seed%10,levelNo:1+seed%30,wave:1+seed%5,
    coins:seed%11?12:0,exchangeCoupon:[0,1,2,3][seed%4],recipeCombo:seed%3===0,
    joker:seed%7===0?'wild':seed%9===0?'gold':null,exchanged:seed%37===0,
    mergeSpice:seed%17===0,hold:seed%3?[seed%5]:[],totalRolls:2});
  autoMergeEnabled=seed%3!==0;
  s.hand=drawBasket(s);
  if(seed%6===0)s.ingredientDeck={ids:[...new Set([...s.hand,0,1,2,3,4,5,6,7])]};
  for(let i=0;i<seed%4;i++){
   const r=R[Math.floor(rng(s)*R.length)];
   s.board[i]=makeUnit(r,2+i,(seed%5)*.05);
   s.board[i].mergeLocked=seed%13===0;
  }
  for(let i=0;i<seed%6;i++)s.enemies.push({uid:i+1,d:.1+i*.04,hp:70,max:100,
    type:i?'normal':['armor','fast','boss'][seed%3]});
  guardianGoal=seed%8===0?guardians[0]:null;
  const snapshot=JSON.stringify(s);
  const legacy=window.previousGuide?.(s);
  const start=performance.now(),plan=bestExchangeRank(s);
  stats.times.push(performance.now()-start);
  if(JSON.stringify(s)!==snapshot)throw Error('preview mutated seed '+seed);
  const targets=exchangeTargets(s);
  function outcomes(hand){
   const scores=[];
   for(const r of options({...s,hand})){
    const q={...s,[projectedTurn]:true,hand:hand.slice(),board:s.board.slice(),
      jokerQueue:[],claimed:[],summoned:new Set()};
    if(!cook(q,r.id))throw Error('invalid cook '+seed);
    if(autoMergeEnabled){
     let pair;
     while((pair=bestAutoPair(q))){
      if(!merge(q,pair.a,pair.b,pair.p))throw Error('failed merge '+seed);
     }
    }
    scores.push({recipe:r.name,id:r.id,utility:exchangeFieldPower(q,targets)});
    stats.dishes++;
   }
   return scores.sort((a,b)=>b.utility-a.utility);
  }
  const base=outcomes(s.hand)[0].utility;
  let best=null,oldResult=null,newResult=null;
  for(let slot=0;slot<5;slot++)for(let material=0;material<M.length;material++){
   const valid=[];
   for(const method of [0,1,2,3]){
    const copy={...s,hand:s.hand.slice()};
    if(exchange(copy,slot,material,method))valid.push(method);
   }
   if(s.joker==='wild'&&!s.hold.includes(slot)&&s.hand[slot]!==material&&marketAllows(s,material))valid.push(-1);
   if(!valid.length)continue;
   stats.swaps++;
   const hand=s.hand.slice();hand[slot]=material;
   const scores=outcomes(hand);
   for(const method of valid){
    const cost=price(s,method),top=scores[0];
    const match=p=>p&&p.slot===slot&&p.material===material&&p.method===method;
    if(match(legacy))oldResult={...scores.find(x=>x.recipe===legacy.recipe),slot,material,cost};
    if(match(plan))newResult={...scores.find(x=>x.id===plan.recipeId),slot,material,cost};
    if(top.utility>base&&(!best||top.utility>best.utility||top.utility===best.utility&&cost<best.cost))
     best={...top,slot,material,cost};
   }
  }
  const ok=(p,res)=>best?res&&res.utility===best.utility&&res.cost===best.cost:!p;
  if(!best)stats.skipped++;
  if(window.previousGuide&&!ok(legacy,oldResult)){
   stats.before++;
   if(best&&oldResult?.utility===best.utility)stats.costOnly++;
   if(stats.examples.length<5)stats.examples.push([seed,s.hand.map(i=>M[i][0]).join(' · '),label(oldResult),label(best)]);
  }
  if(seed<=5&&plan){
   const coins=s.coins;
   render();
   document.querySelector('.exchangeGuideLine').click();
   const red=document.querySelectorAll('.exchangeGuideChoice');
   if(red.length!==1||s.coins!==coins)throw Error('recommendation preview '+seed);
   red[0].click();
   if(activeRecipe!==plan.recipeId||s.coins!==coins-plan.cost||s.hand.join()!==plan.hand.join())
    throw Error('summon disagrees with recommendation '+seed);
  }
  if(!ok(plan,newResult)||plan&&plan.utility!==best.utility){
   stats.after++;
   if(stats.after===1)stats.failure={seed,plan,best,newResult};
  }
 }
 return stats;
}"""


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(url, args):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(viewport=dict(width=915,height=412),reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("""window.stdTurnInTest=true;
          localStorage.setItem('nyamnyam.play.stageUnlock.v1','7');
          localStorage.setItem('nyamnyam.play.tutorial.v1','done');
          localStorage.setItem('nyamnyam.play.helper.v1','off')""")
        page.goto(url,wait_until='domcontentloaded')
        page.wait_for_selector('#boot',state='detached',timeout=60000)
        page.evaluate("()=>{beginGame('solo');if(modal)close();playing=false;silenceReels()}")
        if args.baseline:
            source = subprocess.check_output(['git','show',args.baseline+':play/index.html'],cwd=ROOT,text=True)
            start = source.index('const exchangeGuideCache=')
            end = source.index('function openingFoodTrade',start)
            page.evaluate('()=>{'+source[start:end]+'\nwindow.previousGuide=bestExchangeRank}')
        results = []
        for first in range(1,1001,50):
            row = page.evaluate(CHECK,[first,first+49])
            results.append(row)
            print(first+49, row.get('failure','OK'),flush=True)
            assert not row['after'], row.get('failure')
        assert not errors,errors
        browser.close()
    totals = {k:sum(r[k] for r in results) for k in ('costOnly','before','after','swaps','dishes','skipped')}
    print(totals,'p95 ms',sorted(t for r in results for t in r['times'])[949])
    examples = [x for r in results for x in r['examples']][:5]
    if args.report:
        assert args.baseline
        table='\n'.join('| '+' | '.join(map(str,row))+' |' for row in examples)
        args.report.write_text(f"""# 추천 교환 검증

수정 전 기준은 `{args.baseline}`이며 같은 시드 1~1,000을 사용했다.

| 구현 | 판 수 | 전수 최적과 불일치 | 불일치율 |
|---|---:|---:|---:|
| 수정 전 | 1,000 | {totals['before']} | {totals['before']/10:.1f}% |
| 수정 후 | 1,000 | {totals['after']} | {totals['after']/10:.1f}% |

수정 전 불일치 중 {totals['costOnly']}판은 전력이 같고 골드 지출만 더 컸다. 나머지 {totals['before']-totals['costOnly']}판은 전력 또는 추천 여부가 달랐다. 교환권·만능 재료를 사용하는 판이 많은 회귀 시험이며 실제 유저의 불일치 빈도를 추정하는 표본은 아니다.

## 수정 전 불일치 사례

| 시드 | 패 | 기존 추천 | 전수 최적 및 수정 후 추천 |
|---:|---|---|---|
{table}

## 비교 방법

- 기존 구현은 족보가 오르지 않는 후보와 목표 요리에 불리한 후보를 제외했다. 개선 후에는 교환 전 가장 강한 조합보다 강해지는 후보를 모두 비교한다. 0G는 교환권이나 만능 재료 사용 등 골드 지출이 없는 경우다.
- 처음 다섯 시드는 추천 표시가 한 장인지 확인하고 직접 눌러 패, 차감액, 소환 요리까지 대조한다.
- 각 판은 준비 단계 한 번의 결정이다. 첫 추첨이 연속 시드에 편중되지 않도록 시드에 0x9e3779b1을 곱해 하위 32비트를 썼다. 스테이지·웨이브·적 배치·기존 유닛·자동 합성·고정 칸·교환권·만능 재료·골드와 재료 덱을 바꿨다.
- 합법적인 교환 {totals['swaps']:,}개를 조사했다. 교환 전을 포함해 {totals['dishes']:,}개 요리를 복제 상태에서 실제로 소환하고 자동 합성했다. 추천 함수와 별도 루프에서 실제 교환 가능 여부를 확인하고 결과를 비교했다.
- 같은 전장 기대 초당 피해 함수를 기준으로, 동점이면 낮은 골드 비용을 택했다. 전력과 비용이 모두 같으면 다른 칸도 정답이다. 유효한 강화가 없어 추천하지 않는 판은 {totals['skipped']}판이다.
- 족보와 재료 보정, 등급, 공격 간격, 보유 강화, 대상 방어, 스킬과 아군 효과를 반영한다. 적이 없으면 일반 적 세 마리를 가정한다. 주기 기술은 발동 주기로 나누며 치명타는 게임의 정규화된 평균을 쓴다. 이동·사거리·과잉 피해·다음 웨이브 운은 예측하지 않는다. 0%는 이 평가식의 전수 탐색과 일치한다는 뜻이며 실전 승률을 보장하지 않는다.

## 재현

```sh
python tools/test_exchange_best.py --baseline {args.baseline} --report docs/exchange_best.md
```
""",encoding='utf-8')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('url',nargs='?')
    parser.add_argument('--baseline')
    parser.add_argument('--report',type=Path)
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT))) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            verify(args.url or f'http://127.0.0.1:{server.server_port}/play/',args)
        finally:
            server.shutdown()
