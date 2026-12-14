"""python play/tools/test_no_artless.py [PLAY_URL] — isolated Chromium, no live saves."""
import json
import shutil
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'tests'))
from roster_runtime import PROBE

CHECK = r"""catalog=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const units=catalog.units, live=new Set(units.filter(u=>u.active).map(u=>u.id));
 const held=units.filter(u=>!u.active);
 const valid=(id,path)=>{
  check(live.has(id)&&!foodArtPending(id)&&nyamUnits.available(id),path+' '+id);
 };
 const counts={draws:0,rewardPacks:0,packs:0,packCards:0,recipes:0,redirects:0,merges:0,book:0,upgrade:0,attendance:0,pass:0};
 tutorialActive=false;
 let seed=1214;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 // Use the actual draw / drawMany implementations with every stage unlocked.
 const wallet=collectionCore([...ALL_RECIPES,...PANTRY],random);
 const keys=Object.keys(wallet.slots);
 wallet.state.tokens=100000;
 const pool=new Set();
 for(const key of keys){
  const odds=wallet.odds(key);
  check(odds.reduce((n,o)=>n+o.ppm,0)===1000000,key);
  for(const o of odds){valid(o.id,'pool');pool.add(o.id)}
  for(const o of collectionLab.odds(key))valid(o.id,'shop');
 }
 check(pool.size===wallet.list.length,'unreachable card');
 for(let j=0;j<2000;j++){
  const ticket=wallet.quote(keys[j%keys.length]);
  valid(wallet.draw(ticket.id)?.id,'draw');counts.draws++;
 }
 for(let j=0;j<200;j++){
  const ticket=wallet.quote(keys[j%keys.length]),batch=wallet.drawMany(ticket.id,10);
  check(batch?.length===10,'incomplete pack');
  for(const r of batch){valid(r.id,'pack');counts.packCards++}
  counts.packs++;
 }
 for(const r of recipeBookRoster()){valid(r.id,'book');counts.book++}
 check(counts.book===live.size,'book size');
 for(const r of wallet.list){
  valid(r.id,'enhancement');
  wallet.state.cards[r.id]=20;
  check(wallet.upgrade(r.id),'upgrade '+r.id);counts.upgrade++;
 }
 wallet.state.mileage=100000;
 for(const {id} of held){
  wallet.state.cards[id]=30;
  check(!wallet.cardProgress(id)&&!wallet.upgrade(id)&&!wallet.acceptsCopy(id)
   &&!wallet.exchange(id,wallet.state.rev)&&!cardPresentation.recipeById(id),'archived card '+id);
 }
 for(const u of units){
  const id=u.id,expected=u.active?id:u.result,r=dish(id);
  check(foodResultId(id)===expected,'result '+id);
  valid(expected,'recipe '+id);
  const s=state(1214);
  Object.assign(s,{wave:5,recipeCombo:true,stageNo:10,levelNo:30});
  if(u.sources||id==='hiddenTteok'){
   for(const parent of u.sources||['tteok']){
    s.board[0]=makeUnit(dish(parent),2,0);
    s.board[1]=u.sources?makeUnit(dish(parent),2,0):makeUnit(dish('raw1'),1,0);
    const result=preview(s,0,1);
    check(result?.id===expected,'special merge '+parent+' -> '+result?.id);
    counts.merges++;
   }
  }else{
   s.hand=[...(u.hand||u.need)];
   while(s.hand.length<5)s.hand.push(s.hand[0]);
   if(u.hand)check(rankKey(s.hand)===u.key,'rank '+id);
   const menu=options(s);
   for(const opt of menu)if(!opt.id.startsWith('raw'))valid(opt.id,'option');
   check(menu.some(o=>o.id===expected),'missing option '+id);
   const result=cook(s,id);
   check(result?.u.id===expected&&result.r.id===expected&&s.board[0]?.id===expected,'cook '+id);
   if(!u.active)counts.redirects++;
  }
  counts.recipes++;
 }
 const {ATT,EVOLUTIONS,prize,passCard,candidates,packPick,legendChoices}=window.auditRewards;
 check(ATT.length===7&&EVOLUTIONS.length>=3,'reward tables');
 for(let n=0;n<200;n++){
  valid(packPick(keys[n%keys.length])?.id,'reward pack');
  counts.rewardPacks++;
 }
 for(const id of EVOLUTIONS)valid(id,'fixed reward');
 for(let n=0;n<ATT.length;n++){
  const row=ATT[n];
  if(row.form){
   for(let week=0;week<EVOLUTIONS.length;week++){
    const choices=candidates(n+week*7);
    check(choices.length===3,'attendance choices');
    for(const item of choices){
     valid(item.id,'attendance');
     if(row.choose)for(const bonus of legendChoices(item.id))valid(bonus.id,'legend');
    }
   }
  }else valid(packPick(row.key)?.id,'attendance pack');
  counts.attendance++;
 }
 for(let n=1;n<=30;n++){
  const reward=prize(n),id=passCard(n);
  if(!reward.gold)valid(id,'season pass '+n);
  counts.pass++;
 }
 check(counts.redirects===held.length&&counts.recipes===units.length,'coverage');
 return {...counts,pendingExposed:0};
}"""


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def test(url):
    data=json.loads((ROOT/'data/units.json').read_text())
    roster=[u['id'] for u in data['units'] if u['active']]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        # Inspect private reward selectors in the test tab only.
        def intercept(route):
            response=route.fetch()
            source=response.text().replace('window.stdDaily={',
                'window.auditRewards={ATT,EVOLUTIONS,prize,passCard,candidates,packPick,legendChoices};window.stdDaily={')
            route.fulfill(response=response,body=source)
        page.route('**/daily.js*',intercept)
        page.goto(url)
        page.wait_for_selector('#boot',state='detached',timeout=60000)
        assert page.evaluate('nyamUnits.units.filter(u=>u.packId==="base")')==data['units'], 'stale units.js'
        counts=page.evaluate(CHECK,data)
        observed=page.evaluate(PROBE,roster)
        assert set(observed['ids'])==set(roster)
        assert not errors,errors
        print('PASS',json.dumps(counts))
        browser.close()


if __name__=='__main__':
    if len(sys.argv)>1:
        test(sys.argv[1])
    else:
        with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT))) as server:
            Thread(target=server.serve_forever,daemon=True).start()
            try:
                test(f'http://127.0.0.1:{server.server_port}/')
            finally:
                server.shutdown()
