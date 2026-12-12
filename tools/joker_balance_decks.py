"""Paired W4 scripted battles, one card vs no card. No purchases or progression."""
import json
import sys
from shutil import which
from playwright.sync_api import sync_playwright

DECKS = {
    "power": ["omelet", "bulgogi", "salmonSteak"],
    "speed": ["eggRice", "pasta", "friedEgg"],
    "area": ["bibimbap", "bibimbap", "bibimbap"],
    "guardian": ["gJelly", "gTiger", "gDragon"],
    "starter": ["raw0", "raw1", "raw2"],
    "economy": ["pancake", "pudding", "pancake"],
    "control": ["soup", "onion", "curry"],
    "boss": ["sushi", "fish", "sushi"]
}

RUN = """({deck,ids,seed,core})=>{
 const grade=deck==='starter'?1:deck==='guardian'?3:2;
 function one(rule,card){
  seq=0;
  economy=rule;
  mode='solo';
  tutorialActive=false;
  collectionSnapshot={};
  player=state(seed);ai=state(seed);
  const s=player;
  Object.assign(s,{stageNo:1,levelNo:1,wave:4,time:108,nextSpawn:108.1,coins:16,
    hand:drawBasket(s),claimed:['first','merge3','wave4'],recipeDeck:[]});
  ids.forEach((id,k)=>{
    const r=dish(id);
    if(r.id!==id)throw Error(id);
    s.board[[6,8,12][k]]=Object.assign(makeUnit(r,grade,0),{cd:.6});
  });
  core.forEach((id,k)=>{s.board[[7,11,13,2,17][k]]=Object.assign(makeUnit(dish(id),4,0),{mergeLocked:true})});
  for(let i=0;i<6;i++)spawn(s,i%2?'normal':'armor');
  if(card){
    if(!eligible(s).includes(card))throw Error(card.id);
    s.offer={event:{id:'wave4'},choices:[card]};
    if(!applyJoker(s,card.id))throw Error('invalid');
  }
  let boss=null;
  for(let i=0;i<1030&&s.status==='live';i++){
    if(i%16===0)actAI(s);
    step(s,.1,false);s.shots.length=0;
    if(s.bossKills&&boss===null)boss=Math.round((s.time-144)*10)/10;
  }
  if(s.status==='live')throw Error('timeout');
  return {won:s.status==='won',coins:s.coins,kills:s.kills,cooks:s.cooks,
          merges:s.merges,remaining:s.enemies.length,bossSeconds:boss};
 }
 const baseline={kill:one('kill'),fixed:one('fixed')};
 const cards={};
 for(const c of JOKERS){
   if(c.id==='send')continue; // no second board in this experiment
   const rule=c.economy||(c.id==='basketAid'?'fixed':'kill');
   cards[c.id]={rule,...one(rule,c)};
 }
 return {seed,baseline,cards};
}"""


def simulate(url,n,sparse=False):
    core=[] if sparse else ["omelet","eggRice","bibimbap","curry","sushi"]
    assert 1<=n<=100
    results={}
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=browser.new_page()
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(url)
        page.wait_for_selector('#boot',state='detached')
        for deck,ids in DECKS.items():
            results[deck]=[page.evaluate(RUN,dict(deck=deck,ids=ids,core=core,seed=20261212+i)) for i in range(n)]
            print(deck, len(results[deck]),file=sys.stderr,flush=True)
        browser.close()
    return {'core':core,'decks':DECKS,'samples':n,'results':results}


if __name__=='__main__':
    print(json.dumps(simulate(sys.argv[1],int(sys.argv[2]) if len(sys.argv)>2 else 3,"--sparse" in sys.argv),ensure_ascii=False))
