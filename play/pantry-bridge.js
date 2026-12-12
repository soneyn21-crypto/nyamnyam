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
  [...RECIPE_POOL,...PANTRY].find(r=>r.id===id&&r.need.length&&r.need.every(i=>deck.ids.includes(i))):undefined;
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
 window.pantryStamp=key=>{
  if(!ready)return '';
  const i=keys.indexOf(key);
  if(i<0)return '';
  const x=(i%cols)*100/(cols-1),y=Math.floor(i/cols)*100/(rows-1);
  return '<span aria-hidden="true" class="piece pantryStamp" data-art="'+key+'" style="display:inline-block;vertical-align:middle;background:url(pantry-icons.webp?v='+sha256+') '+x+'% '+y+'% / '+cols*100+'% '+rows*100+'% no-repeat!important;image-rendering:auto!important"></span>';
 };
 window.pantryGoalDeck=(deck,r)=>{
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
