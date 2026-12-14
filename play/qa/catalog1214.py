"""Check all deployed recipe IDs, portraits, ingredients, exchange plans and shop cards."""
import json
import shutil
import sys
from playwright.sync_api import sync_playwright

audit = r"""async()=>{
 const issues=[], symbols=[], files=new Set(), dps=[];
 const check=(ok,message)=>{if(!ok)issues.push(message)};
 const cards=new Set(collectionLab.list.map(r=>r.id));
 const list=[...RECIPE_POOL,...PANTRY,...guardians,dish('hiddenTteok')];
 const ids=new Set(list.map(r=>r.id));
 check(ids.size===list.length,'duplicate ID');
 check(cards.size===collectionLab.list.length,'duplicate card');
 for(const id of [...cards,...collectionLab.state.deck,...Object.keys(foodEvolutionHQ07)])
  check(ids.has(id),'unknown '+id);
 function art(id,html){
  check(!!html&&!/undefined|NaN/.test(html),'invalid art '+id);
  const box=document.createElement('div');box.innerHTML=html;
  if(!box.firstElementChild){
   const raw=/^(?:raw|slot)(30|71|72|73)$/.exec(id);
   check(raw&&html===M[Number(raw[1])][1]&&html.trim().length>0,'missing '+id);
   symbols.push(id);
  }
  for(const m of html.matchAll(/url\(["']?([^"')]+)["']?\)/g))files.add(m[1]);
  for(const img of box.querySelectorAll('img'))files.add(img.getAttribute('src'));
 }
 for(let i=0;i<M.length;i++){
  art('raw'+i,rawBattleArt('raw'+i));
  art('slot'+i,ingredientArt(i));
 }
 for(const r of list){
  check(!/undefined|NaN/.test(bookEntry(r,1,null,100)),'book '+r.id);
  check(dish(r.id).name===r.name,'dish '+r.id);
  for(const id of r.sources||[])check(ids.has(id),'parent '+id);
  for(const i of r.need||[])check(!!M[i],'ingredient '+r.id+' '+i);
  art(r.id,bookIcon(r));
  for(const g of [1,3,5,6,9]){
   check(!!foodMonsterName(r.id,g),'name '+r.id);
   art(r.id,resultArt(r,g));
  }
  if(r.sources)continue;
  if(r.id!=='hiddenTteok'){
   check(cards.has(r.id),'card '+r.id);
   check(Number.isFinite(opensAt(r)),'locked '+r.id);
  }
  const interval=baseUnitInterval(r);
  dps.push([r.id,r.name,r.power/interval,recipeBasePower(r)/interval,opensAt(r)]);
 }
 for(const src of Object.values(window.stdAssets?.cutin||{}))if(typeof src==='string')files.add(src);
 for(let n=1;n<=300;n++){
  const s=Object.assign(state(n),{stageNo:Math.ceil(n/30),levelNo:(n-1)%30+1,recipeDeck:[]});
  for(const r of cookingPool(s))check(ids.has(r.id)&&opensAt(r)<=n,'pool '+r.id);
  roll(s);
  const plan=bestExchangeRank(s);
  if(plan)check(marketAllows(s,plan.material)&&(!plan.recipe||options({...s,hand:plan.hand}).some(r=>r.name===plan.recipe)),'exchange '+n);
 }
 const urls=[...files];
 for(let i=0;i<urls.length;i+=8)await Promise.all(urls.slice(i,i+8).map(async src=>{
  const img=new Image();img.src=src;
  try{await img.decode();check(img.naturalWidth>0&&img.naturalHeight>0,src)}catch{issues.push(src)}
 }));
 const composite=list.find(r=>resultArt(r,3).includes('recipeIngredientPreview')&&!window.stdAssets?.cutin?.[r.id]);
 if(composite){
  stdCutInTest('포카드',false,makeUnit(composite,3,0));
  check(document.querySelector('.stdCine .cineArt .recipeIngredientPreview')?.childElementCount>0,'four of a kind');
 }
 return {issues,symbols,raw:M.length,files:files.size,cards:cards.size,recipes:ids.size,dps};
}"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('response', lambda r: errs.append(r.url) if r.status >= 400 else None)
    page.add_init_script("""window.stdTurnInTest=true;
      localStorage.setItem('nyamnyam.play.tutorial.v1','done')""")
    page.goto(sys.argv[1])
    page.wait_for_selector('#boot', state='detached')
    page.evaluate("beginGame('solo');if(modal)close();playing=false")
    result = page.evaluate(audit)
    result['issues'].extend(errs)
    print(json.dumps(result, ensure_ascii=False))
    assert not result['issues'], result['issues']
    browser.close()
