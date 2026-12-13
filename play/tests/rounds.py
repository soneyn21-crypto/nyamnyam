"""Run from repo root with python play/tests/rounds.py [URL] [samples].

Use the same local Playwright and seed sequence as tools/simulate_growth.py.
The standard runner calls real-time AI every 1.6 seconds. Here the AI only
acts during preparation. No hero, inventory, purchased cards or revivals.
"""
import json
import shutil
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from tools.test_play_battle import QuietHandler

ENGINE = """({world,level,samples,tactical})=>{
 tutorialActive=false;
 mode='solo';
 playing=false;
 if(!stdTurn.on())throw Error('turn mode required');
 const rows=Array.from({length:9},()=>({seconds:0,count:0,wins:0,power:0}));
 const finish=[], spawnBase=spawn;
 let clock, born;
 spawn=function(s,type){
   spawnBase(s,type);
   born.push({enemy:s.enemies.at(-1),start:clock,row:type==='boss'?8:stdTurn.roundOf(s)-1});
 };
 // Use the same attack-per-second ranking as the live preparation phase.
 mergeAIAvailable=s=>{
   const choice=bestAutoPair(s);
   return choice&&merge(s,choice.a,choice.b,choice.p);
 };
 function optimize(s){
   for(;;){
     const dps=u=>attackPower(u)/unitInterval(dish(u.id),s,u);
     const gain=q=>dps(q.p)-dps(s.board[q.a])-dps(s.board[q.b]);
     const pair=pairOptions(s).filter(q=>gain(q)>0).sort((a,b)=>gain(b)-gain(a))[0];
     if(!pair||!merge(s,pair.a,pair.b,pair.p))break;
   }
   const order=[7,12,6,11,8,13,2,17,1,3,16,18,5,10,9,14,0,4,15,19];
   const units=s.board.filter(Boolean).sort((a,b)=>attackPower(b)-attackPower(a));
   s.board.fill(null);
   units.forEach((u,k)=>s.board[order[k]]=u);
 }
 for(let j=0;j<samples;j++){
   const s=player=state((20261212+Math.imul(j,2654435761))>>>0);
   s.stageNo=world;s.levelNo=level;
   born=[];clock=0;
   if(stdTurn.prepare){stdTurn.prepare(s);roll(s)}else step(s,.1,false);
   for(let i=0;i<8&&s.status==='live';i++){
     for(let k=0;k<36;k++){
       const before=s.cooks;
       if(tactical&&s.hand&&!s.exchanged&&s.coins>=exchangeCost(s,0)){
         const upgrade=bestExchangeRank(s,0);
         if(upgrade&&RANK_GRADE[upgrade.rankId]>RANK_GRADE[rankKey(s.hand)]){
           exchange(s,upgrade.slot,upgrade.material,0);
         }
       }
       actAI(s);
       if(s.cooks>before)stdTurn.combine?.(s);
     }
     if(tactical)optimize(s);
     rows[i].power+=s.board.reduce((sum,u)=>sum+(u?attackPower(u)/unitInterval(dish(u.id),s,u):0),0);
     stdTurn.start();
     const start=clock;
     while(s.status==='live'&&stdTurn.phase==='fight'){
       if(++clock-start>700)throw Error('battle clock stalled');
       step(s,.1,false);
       for(const item of born)if(!item.end&&item.enemy.hp<=0)item.end=clock;
     }
     if(s.status==='won'||i<7&&s.status==='live'&&stdTurn.roundOf(s)===i+2)rows[i].wins++;
     if(i===7)finish.push((clock-start)/10);
   }
   for(const {start,end,row} of born){
     // Include enemies still alive at defeat up to their last observed tick.
     rows[row].seconds+=((end||clock)-start+1)/10;
     rows[row].count++;
   }
 }
 const regular=rows.slice(0,8);
 return {world,level,samples,tactical,
   enemies:regular.reduce((n,r)=>n+r.count,0),bosses:rows[8].count,
   meanSeconds:regular.reduce((n,r)=>n+r.seconds,0)/regular.reduce((n,r)=>n+r.count,0),
   finish:finish.sort((a,b)=>a-b),
   rounds:rows.map((r,i)=>({round:i===8?'boss':i+1,seconds:+(r.seconds/r.count).toFixed(2),
      wins:i<8?r.wins:null,baseDps:i<8?Math.round(r.power/samples):null}))};
}"""


def run(url, samples):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for world, level, tactical in [(4, 10, True), (4, 10, False), (5, 3, True), (5, 3, False), (1, 1, False)]:
            page = browser.new_page(reduced_motion='reduce', service_workers='block')
            page.add_init_script("window.stdTurnInTest=true")
            if world == 1:
                page.add_init_script("window.stdHandsInTest=true")
            else:
                page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
            page.goto(url, timeout=90000)
            page.wait_for_function("typeof beginGame==='function'&&!document.querySelector('#gameScripts')")
            result = page.evaluate(ENGINE, dict(world=world, level=level,
                                                samples=samples, tactical=tactical))
            print(json.dumps(result), flush=True)
            page.close()
        browser.close()


if __name__ == '__main__':
    samples = int(sys.argv[2]) if len(sys.argv)>2 else 40
    if len(sys.argv)>1:
        run(sys.argv[1], samples)
    else:
        handler = partial(QuietHandler, directory=str(Path(__file__).resolve().parents[2]))
        with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            try:
                run(f'http://127.0.0.1:{server.server_port}/play/', samples)
            finally:
                server.shutdown()
