// The optional solo lab stores the six choices, strategy and optional goal. A running battle keeps
// its original immutable pool even when the user edits the next preset.
(()=>{
 const key='nyam.pantry.v1',modes=['korean','chinese','japanese','western','dessert','seafood','veggie','joker'];
 let saved={};
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data?.version===1&&modes.includes(data.strategy)&&Array.isArray(data.selected))saved=data;
 }catch{}
 window.pantryGoalRecipe=(deck,id=deck.goalId)=>typeof id==='string'?
  [...RECIPE_POOL,...visiblePantry].find(r=>r.id===id&&r.need.length&&r.need.every(i=>deck.ids.includes(i))):undefined;
 window.currentPantryDeck=(world=Number(chosenWorld())||1)=>{
  const strategy=saved.strategy||'korean';
  const deck={...PantryEngine.build({world,strategy,selected:saved.selected}),strategy,world};
  if(pantryGoalRecipe(deck,saved.goalId))deck.goalId=saved.goalId;
  return deck;
 };
 window.commitPantryDeck=({selected,strategy,goalId})=>{
  if(!modes.includes(strategy)||!Array.isArray(selected)||selected.length!==6||
     new Set(selected).size!==6||!selected.every(i=>Number.isInteger(i)&&PantryEngine.selectable(i)))return false;
  const next={version:1,strategy,selected:[...selected]};
  if(goalId!==undefined){
   if(!pantryGoalRecipe(PantryEngine.build({...next,world:Number(chosenWorld())||1}),goalId))return false;
   next.goalId=goalId;
  }
  try{localStorage.setItem(key,JSON.stringify(next))}catch{return false}
  saved=next;window.pantryManualPin=undefined;return true;
 };
 window.pantryIcon=(key,symbol)=>{
  const src=PANTRY_DATA.art?.[key];
  if(typeof src==='string'&&/^art\/[a-zA-Z0-9_/-]+\.(png|webp)$/.test(src))
    return '<img alt="" class="piece" style="object-fit:contain;background:none" src="'+src+'">';
  return '<span class="piece" aria-hidden="true" style="display:inline-grid;place-items:center;background:none;font:20px/1 sans-serif">'+symbol+'</span>';
 };
})();

// Only the pantry lab requests this atlas. Preserve existing art while offline.
(()=>{
 const {keys,cols,size,sha256}=PANTRY_ICONS;
 const rows=Math.ceil(keys.length/cols);
 const image=new Image();
 let ready=false;
 image.onload=()=>{ready=image.naturalWidth===cols*size&&image.naturalHeight===rows*size};
 image.src='pantry-icons.webp?v='+sha256;
 window.pantryBackground=key=>{
  if(!ready)return '';
  const i=keys.indexOf(key);
  if(i<0)return '';
  const x=(i%cols)*100/(cols-1),y=Math.floor(i/cols)*100/(rows-1);
  return 'background:url(pantry-icons.webp?v='+sha256+') '+x+'% '+y+'% / '+cols*100+'% '+rows*100+'% no-repeat!important;';
 };
 window.pantryStamp=key=>{
  const bg=window.pantryBackground(key);
  if(!bg)return '';
  return '<span aria-hidden="true" class="piece pantryStamp" data-art="'+key+'" style="display:inline-block;vertical-align:middle;'+bg+'image-rendering:auto!important"></span>';
 };
 window.pantryGoalDeck=(deck,r)=>{
  if(!hasUnitArt(r))return null;
  const requested=r.need.filter(PantryEngine.selectable);
  // Displacing a specialty can also change the fallback specialty.
  for(const required of [requested.filter(i=>!deck.regional.includes(i)),requested]){
  const selected=[...new Set([...required,...deck.selected])].slice(0,6);
  for(const strategy of new Set([deck.strategy,'korean','seafood'])){
   const next=PantryEngine.build({selected,strategy,world:deck.world});
   if(r.need.every(i=>next.ids.includes(i)))return {...next,world:deck.world,strategy,goalId:r.id};
  }
  }
  return null;
 };
})();

// A single reroll replaces each open slot independently. Count at least the
// missing multiplicities, including a pair of the same pantry ingredient.
window.pantrySpinOdds=(deck,missing,n)=>{
 if(!missing.length)return 1;
 if(n<missing.length||missing.length>2)return 0;
 const [a,b]=missing.map(i=>deck.probabilities[i]||0);
 const miss=p=>(1-p)**n;
 if(missing.length===1)return 1-miss(a);
 return missing[0]===missing[1]?1-miss(a)-n*a*(1-a)**(n-1):1-miss(a)-miss(b)+miss(a+b);
};
window.pantryAdvice=(s,r)=>{
 if(!s.hand||s.status!=='live'||!s.ingredientDeck||!r)return null;
 const missing=recipeDeficit(r,s.hand);
 if(!missing.length||missing.length>2)return null;
 // Keep explicit holds first, then just enough copies for the recipe.
 const hold=s.hold.slice();
 const needed=recipeDeficit(r,hold.map(i=>s.hand[i]));
 const spare=[];
 s.hand.forEach((m,i)=>{
  if(hold.includes(i))return;
  const k=needed.indexOf(m);
  if(k<0)spare.push(i);
  else{needed.splice(k,1);hold.push(i)}
 });
 if(!spare.length)return null;
 hold.sort((a,b)=>a-b);
 const cost=rerollCost({...s,hold});
 const odds=canReroll(s)&&s.coins>=cost?pantrySpinOdds(s.ingredientDeck,missing,spare.length):0;
 const methods=[];
 let slot;
 if(missing.length===1){
  const goal=battleGoal(s),sources=exchangeGoalSources(s,goal,s.hand);
  slot=spare.find(i=>!sources.length||!losesGoalSource(sources,exchangeGoalSources(s,goal,s.hand.map((m,j)=>i===j?missing[0]:m))));
  if(slot!==undefined){
   if(!s.exchanged)methods.push(...exchangeMethods(s).filter(t=>VALUE[missing[0]]<=exchangeCap(s,t)));
   if(s.joker==='wild')methods.push(-1);
  }
 }
 return odds>0||methods.length?{hold,missing,cost,odds,methods,slot}:null;
};
// Follow the player's existing holds and lock newly found ingredients after
// each spin. Stop at completion, the live limit, budget, or three attempts.
// Kill income mode has no turn limit. Do not assume any future income.
window.pantryForecast=(s,plan)=>{
 const deck=s.ingredientDeck;
 function visit(need,held,coins,step){
  const current={...s,hold:Array(held),coins,rerollCount:s.rerollCount+step,
    rerollCoupon:step===0&&s.rerollCoupon};
  const price=rerollCost(current),n=5-held;
  if(step>=3||!canReroll(current)||coins<price||need.length>n)
   return {chance:0,meanCost:0,meanSpins:0,limit:0};
  const win=pantrySpinOdds(deck,need,n);
  const total={chance:win,meanCost:price,meanSpins:1,limit:1};
  function follow(prob,left){
   if(prob<=0)return;
   const next=visit(left,held+need.length-left.length,coins-price,step+1);
   total.chance+=prob*next.chance;
   total.meanCost+=prob*next.meanCost;
   total.meanSpins+=prob*next.meanSpins;
   total.limit=Math.max(total.limit,1+next.limit);
  }
  const [a,b]=need.map(i=>deck.probabilities[i]);
  if(need.length===1)follow(1-win,need);
  else if(need[0]===need[1]){
   follow((1-a)**n,need);
   follow(n*a*(1-a)**(n-1),[need[0]]);
  }else{
   const none=(1-a-b)**n;
   follow(none,need);
   follow((1-a)**n-none,[need[0]]);
   follow((1-b)**n-none,[need[1]]);
  }
  return total;
 }
 return visit(plan.missing,plan.hold.length,s.coins,0);
};
// Explain why an otherwise legal target action is not offered. Never relax
// a user's hold or grant resources on the actual battle state.
window.pantryBlocker=(s,r)=>{
 const missing=recipeDeficit(r,s.hand);
 if(!missing.length||missing.length>2)return '';
 const funded={...s,coins:Infinity};
 const next=pantryAdvice(funded,r);
 if(next){
  const trade=next.methods.includes(0)?exchangeCost(s,0):Infinity;
  const spin=next.odds?next.cost:Infinity;
  const price=Math.min(trade,spin);
  if(!Number.isFinite(price)||price<=s.coins)return '';
  const label=trade<=spin?'목표 교환':next.hold.length+'칸 고정 후 다시 돌리기';
  return label+' · '+price+'코인 중 '+Math.ceil(price-s.coins)+'코인 부족';
 }
 if(!s.hold.length)return '';
 // Prefer the fewest unlocks. Show only changes that enable an action now.
 const candidates=[];
 for(let mask=1;mask<(1<<s.hold.length);mask++){
  const release=s.hold.filter((_,i)=>mask&(1<<i));
  const hold=s.hold.filter(i=>!release.includes(i));
  const option=pantryAdvice({...s,hold},r);
  if(option)candidates.push({release,trade:option.methods.length>0});
 }
 const best=candidates.sort((a,b)=>a.release.length-b.release.length||Number(b.trade)-Number(a.trade))[0];
 return best?best.release.map(i=>i+1).join('·')+'번 고정 해제 시 '+(best.trade?'목표 교환 가능':'목표 다시 돌리기 가능'):'';
};
window.paintPantryAdvice=(box,s)=>{
 const r=pantryGoalRecipe(s.ingredientDeck,pinned);
 if(!r)return false;
 const key=JSON.stringify(['dish',r.id,s.hand,s.hold,s.exchanged,s.exchangeCoupon,s.joker,s.rerollCoupon,
   canReroll(s),s.rerollCount,Math.min(s.coins,Math.max(...HOLD_COST)+6),s.status,battleGoal(s)?.id]);
 if(box._exchangeOwner===s&&box._exchangeKey===key&&box._adviceHand===s.hand)return true;
 const plan=pantryAdvice(s,r);
 if(!plan){
  const text=pantryBlocker(s,r);
  if(!text)return false;
  const note=document.createElement('div');
  note.className='pantryBlocker';
  note.setAttribute('role','status');
  note.textContent=text;
  box.hidden=false;box._adviceHand=s.hand;box._exchangeOwner=s;box._exchangeKey=key;
  box.replaceChildren(note);
  return true;
 }
 const {methods,slot,missing,hold,cost,odds}=plan;
 const pay=t=>t===-1?'만능 재료 1장':t?exchangeLabel(s,t)+' 1장':exchangeCost(s,t)+'코인';
 const spin='다시 돌리기 '+(100*odds).toFixed(2)+'% · '+cost+'코인'+(s.rerollCoupon?' + 할인권':'');
 const button=document.createElement('button');
 button.type='button';button.className='exchangeGuideLine pantryAdvice';
 const preview=(hold.length?hold.length+'칸 고정 시 ':'전체 다시 ')+(100*odds).toFixed(2)+'% · '+cost+'코인'+(s.rerollCoupon?'+할인권':'');
 button.textContent=methods.length?'목표 확정 · '+pay(methods[0]):'목표 · '+preview;
 if(methods.length&&odds)button.append(document.createElement('br'),'다시 · '+preview);
 button.append(' ›');
 button.setAttribute('aria-label',r.name+' 재료 선택지 보기 · '+button.textContent);
 const hand=s.hand;
 const valid=()=>player===s&&!ended&&s.hand===hand&&pinned===r.id&&showHints&&
   box._exchangeKey===key&&JSON.stringify(pantryAdvice(s,r))===JSON.stringify(plan);
 button.onclick=()=>{
  if(modal||paused||!valid())return;
  const actions=methods.map(t=>[(slot+1)+'번 → '+M[missing[0]][0]+' · '+pay(t),()=>{
    if(!valid())return close();
    close();chooseMaterial(t===-1,slot,true,missing[0],t===-1?null:t);
  },'pantryTrade']);
  if(odds&&hold.length>s.hold.length)actions.push(['추천 칸 고정 · 무료',()=>{
   if(valid())s.hold=hold.slice();
   close();
  },'pantryHold']);
  actions.push(['닫기',close,'wide']);
  const tip=odds?'<p>'+(hold.length?hold.map(i=>i+1).join('·')+'번 고정':'전체 돌리기')+' 시 '+spin+' (1회)</p>':'';
  const forecast=odds&&pantryForecast(s,plan);
  const multi=forecast.limit>1?'<p class="pantryForecast">최대 '+forecast.limit+'회 · 완성 '+(100*forecast.chance).toFixed(2)+'% · 평균 '+forecast.meanCost.toFixed(1)+'코인<br><small>현재 코인만 사용 · 매번 목표 재료 고정 · 완성 시 중단</small></p>':'';
  dialog(r.name+' · '+missing.map(i=>M[i][0]).join(' + ')+' 필요',
    tip+multi+(methods.length?'<p>교환하면 재료 확정 · 다음 화면에서 직접 선택</p>':''),actions);
 };
 box.hidden=false;box._adviceHand=hand;box._exchangeOwner=s;box._exchangeKey=key;box.replaceChildren(button);
 return true;
};

// Distribution of remaining requirements after five independent draws.
// Identical missing items are a single draw outcome, including pantry pairs.
window.pantryOpeningOdds=(deck,recipe)=>{
 const required=recipeDeficit(recipe,[]);
 const none={natural:0,ordinary:0,advanced:0,premium:0};
 if(required.length>5||required.some(i=>!deck.probabilities[i]))return none;
 let states=new Map([[required.join(','),1]]);
 for(let slot=0;slot<5;slot++){
  const next=new Map();
  const add=(key,p)=>next.set(key,(next.get(key)||0)+p);
  for(const [key,mass] of states){
   const left=key?key.split(',').map(Number):[];
   let other=1;
   for(const id of new Set(left)){
    const probability=deck.probabilities[id];
    const rest=left.slice();
    rest.splice(rest.indexOf(id),1);
    add(rest.join(','),mass*probability);
    other-=probability;
   }
   add(key,mass*other);
  }
  states=next;
 }
 // If just one copy is missing, at least one of five unheld slots is spare.
 const natural=states.get('')||0;
 const withTrade=tier=>{
  const cap=exchangeCap({exchangeCoupon:tier},tier);
  let p=natural;
  for(const [key,mass] of states)if(key&&!key.includes(',')&&VALUE[Number(key)]<=cap)p+=mass;
  return Math.min(1,p);
 };
 return {natural,ordinary:withTrade(0),advanced:withTrade(2),premium:withTrade(3)};
};
