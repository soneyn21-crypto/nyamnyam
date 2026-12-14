"""python tests/roster_runtime.py http://localhost:8522/"""
import csv
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parents[1] / 'docs/dedup_1214'
PROBE = r"""async expected=>{
 const approved=new Set(expected), observed=new Set(), replacements=[];
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 function expose(r,where){
  check(r&&approved.has(r.id)&&!foodArtPending(r.id),where+': '+r?.id);
  observed.add(r.id);
 }
 tutorialActive=false;
 for(const r of recipeBookRoster())expose(r,'book');
 for(const r of [...tutorialPool,...legacyPool,...RECIPE_POOL,...visiblePantry,...collectionLab.list])expose(r,'pool');
 for(let i=0;i<300;i++){
  const s={stageNo:1+Math.floor(i/30),levelNo:1+i%30};
  for(const r of cookingPool(s))expose(r,'stage '+i);
 }
 const sources=[...ALL_RECIPES,...PANTRY],held=sources.filter(r=>foodArtPending(r.id));
 if(globalThis.PantryEngine){
  const initial=currentPantryDeck(1);
  for(const r of held)check(!pantryGoalDeck(initial,r),'held deck goal '+r.id);
  for(const r of rosterById.values()){
   const deck=pantryGoalDeck(initial,r);
   check(deck&&pantryGoalRecipe(deck)===r,'deck goal '+r.id);
   const s=state(3);
   s.ingredientDeck=deck;
   s.hand=(r.pantry?[r.need[0],r.need[0]]:r.need).concat(deck.common).slice(0,5);
   check(options(s).some(item=>item.id===r.id),'missing deck option '+r.id);
  }
 }
 // Exercise shop odds and pack grants in an isolated, unsaved wallet.
 for(const key of Object.keys(collectionLab.slots)){
  for(const item of collectionLab.odds(key))expose(item,'shop');
  const core=collectionCore(sources,()=>0.51);
  for(const item of core.list)expose(item,'pack');
  const batch=core.drawMany(core.quote(key).id,10);
  check(batch?.length===10,key);
  for(const item of batch)expose(item,'draw');
 }
 for(const r of held){
  check(!cardAvailable(r)&&!cardPresentation.recipeById(r.id)&&!collectionLab.acceptsCopy(r.id),'store '+r.id);
  const target=rosterResult(r);
  expose(target,'substitute '+r.id);
  const s=state(1);
  Object.assign(s,{stageNo:10,levelNo:30,wave:5,recipeCombo:true,hand:[...r.need]});
  while(s.hand.length<5)s.hand.push(s.hand[0]);
  const choices=options(s).filter(x=>!x.id.startsWith('raw'));
  for(const choice of choices)expose(choice,'hand '+r.id);
  check(choices.some(x=>x.id===target.id),'missing route '+r.id);
  check(new Set(choices.map(x=>x.id)).size===choices.length,'duplicate '+r.id);
  const made=cook(s,r.id);
  check(made?.u.id===target.id&&made.r.id===target.id&&s.board[0].id===target.id,'cook '+r.id);
  if(r.pantry){
   const raw={id:'raw'+r.need[0],grade:1};
   check(foodMergeResult(raw,raw,s).id===target.id,'merge '+r.id);
  }
  replacements.push([r.id,target.id]);
 }
 const host=document.createElement('div'),files=new Set();
 document.body.append(host);
 for(const id of observed){
  const r=dish(id);
  for(const g of [1,3,6,7,8]){
   host.innerHTML=summonedArt(r,g);
   const el=host.querySelector('.piece:not(.recipeIngredientPreview)');
   const url=el&&getComputedStyle(el).backgroundImage.match(/url\("(.+?)"\)/)?.[1];
   check(url,'no sprite '+id+' @'+g);
   files.add(url);
  }
 }
 host.remove();
 await Promise.all([...files].map(async src=>{
  const img=new Image();img.src=src;await img.decode();
  check(img.naturalWidth>0,'unreadable '+src);
 }));
 return {ids:[...observed],replacements};
}"""


def main(url):
    with (OUT/'roster_final.csv').open(encoding='utf-8-sig') as f:
        roster = [r['id'] for r in csv.DictReader(f)]
    with (OUT/'need_art.csv').open(encoding='utf-8-sig') as f:
        pending = {r['id'] for r in csv.DictReader(f)}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for mode in ('', '?ingredientDeck=1', '?recipeLab=1'):
            page = browser.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(url+mode)
            page.wait_for_selector('#boot', state='detached')
            result = page.evaluate(PROBE, roster)
            assert not errors, errors
            if not mode:
                assert set(result['ids']) == set(roster)
                assert {r[0] for r in result['replacements']} == pending
            print(mode or 'default',len(result['ids']),'visible,',len(result['replacements']),'mapped, 0 missing',flush=True)
            page.close()
        browser.close()


if __name__ == '__main__':
    main(sys.argv[1])
