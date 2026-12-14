"""Maximum one-win-per-stage budgets without bonuses, purchases or losses."""
import json
from pathlib import Path
import re
import sys

root=Path(__file__).resolve().parents[1]/'play'
sys.path.insert(0,str(root/'tests'))
from swarm import open_game, sync_playwright, shutil

shop=(root/'shop.js').read_text()
def price(sku):
    return int(re.search(r"id:'"+sku+r"'[^\n}]*?currency:'gold',price:(\d+)",shop)[1])

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=open_game(browser,sys.argv[1])
    data=p.evaluate("""()=>{
      playing=false;
      const lab=collectionLab;
      const wins=[0,1,2].map(difficulty=>{
        const s=player=Object.assign(state(42),{status:'won',stageNo:10,levelNo:30,
          difficulty,time:180,wave:5,kills:2000,cooks:2});
        const g=stdWallet.gold,t=lab.state.tokens;
        for(let k=0;k<2;k++){
          dispatchEvent(new CustomEvent('stdmatchend',{detail:{status:'won',kills:s.kills}}));
          lab.matchReward(s,'win');
        }
        return [stdWallet.gold-g,lab.state.tokens-t];
      });
      const rare=new Set(lab.list.filter(r=>r.season?(r.hidden||r.need.length===5):r.need.some(i=>i===16||i===17)).map(r=>r.id));
      const top=()=>lab.odds('mom').reduce((n,r)=>n+(rare.has(r.id)?r.ppm:0),0);
      lab.state.pity=8;const ninth=top();
      lab.state.pity=9;const tenth=top();
      return {wins,ninth,tenth,cost:lab.slots.mom.cost};
    }""")
    browser.close()
assert data['wins']==[[220,12],[330,18],[484,26]],data
assert data['ninth']<data['tenth']==1000000 and data['cost']==12,data
prices={k:price(k) for k in ('i-startcoin','i-charm','i-revive','x-tokens10')}
assert prices['i-revive']>max(g for g,t in data['wins'])
assert prices['i-charm']*2<prices['x-tokens10']
assert prices['i-startcoin']<=data['wins'][0][0]
gold,tokens=[300*sum(x) for x in zip(*data['wins'])]
print(json.dumps(dict(data,prices=prices,gold=gold,tokens=tokens,highDraws=tokens//data['cost'],
                      legacyGold=100*data['wins'][0][0],legacyTokens=100*data['wins'][0][1])))
