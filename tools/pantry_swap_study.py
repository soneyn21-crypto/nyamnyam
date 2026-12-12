"""One selected slot at a time, same 1-1 seeds and R47 decision policy."""
import argparse
import json
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
from pantry_study import load, rate, paired
from pantry_hero_study import scenario

DECKS="""id=>{
 const base=currentPantryDeck(1);
 if(!PantryEngine.selectable(id)||base.ids.includes(id))throw Error('choose a new selectable ingredient');
 return [-1,0,1,2,3,4,5].map(slot=>{
  const selected=base.selected.slice(),removed=selected[slot];
  if(slot>=0)selected[slot]=id;
  const deck=PantryEngine.build({selected,world:1,strategy:base.strategy});
  const odds={};
  for(const r of [...PANTRY,...RECIPE_POOL]){
   const natural=pantryOpeningOdds(deck,r).natural;
   if(natural>0)odds[r.id]=natural;
  }
  return {slot,selected,removed:M[removed]?.[0],added:M[id][0],odds};
 });
}"""


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--port',type=int,default=8872)
    parser.add_argument('--ingredient',type=int,default=9)
    parser.add_argument('--hero',default='none',choices=['none','fire','anubis','ice','team','storm'])
    args=parser.parse_args()
    baseline=json.loads(args.baseline.read_text())
    seeds=baseline['seeds']
    src=scenario()
    old='const deck=id?pantryGoalDeck(currentPantryDeck(1),dish(id)):currentPantryDeck(1);'
    assert src.count(old)==1
    src=src.replace(old,"const deck=PantryEngine.build({selected,world:1,strategy:'korean'});").replace('seeds,id,policy','seeds,id,selected,policy')
    hook='return {won,afterSpawn'
    assert src.count(hook)==1
    src=src.replace(hook,"return {bossRole:s.board.some(u=>u&&dish(u.id).role==='보스'),won,afterSpawn")
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=load(browser,f'http://127.0.0.1:{args.port}/play/',True)
        rows=page.evaluate(DECKS,args.ingredient)
        before=rows[0]['odds']
        for row in rows:
            games=page.evaluate(src,dict(id='',seeds=seeds,selected=row['selected'],policy='defer',hero=args.hero,reserve=False))
            wins=[g['won'] for g in games]
            if row['slot']==-1:
                assert sum(wins)==baseline['heroes'][args.hero]['immediate']['wins']['success']
                base=wins
            odds=row['odds']
            row.update(hero=args.hero,bossRoleAtEnd=sum(g['bossRole'] for g in games),wins=rate(wins),vsBase=paired(wins,base),bossLeft=sum(g['boss'] for g in games),
                       lost=sorted(before.keys()-odds.keys()),new=sorted(odds.keys()-before.keys()),
                       changed=sorted(k for k in before.keys()&odds.keys() if abs(before[k]-odds[k])>1e-12))
            print(row.get('removed'),sum(wins),row['bossLeft'],row['lost'],row['new'],row['changed'],flush=True)
        browser.close()
    args.output.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
