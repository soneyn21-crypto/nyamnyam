// The optional solo lab stores only the six choices. A running battle keeps
// its original immutable pool even when the user edits the next preset.
(()=>{
 const key='nyam.pantry.v1',modes=['korean','chinese','japanese','western','dessert','seafood','veggie','joker'];
 let saved={};
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data?.version===1&&modes.includes(data.strategy)&&Array.isArray(data.selected))saved=data;
 }catch{}
 window.currentPantryDeck=(world=Number(chosenWorld())||1)=>{
  const strategy=saved.strategy||'korean';
  return {...PantryEngine.build({world,strategy,selected:saved.selected}),strategy,world};
 };
 window.commitPantryDeck=({selected,strategy})=>{
  if(!modes.includes(strategy)||!Array.isArray(selected)||selected.length!==6||
     new Set(selected).size!==6||!selected.every(i=>Number.isInteger(i)&&PantryEngine.selectable(i)))return false;
  const next={version:1,strategy,selected:[...selected]};
  try{localStorage.setItem(key,JSON.stringify(next))}catch{return false}
  saved=next;return true;
 };
 window.pantryIcon=(key,symbol)=>{
  const src=PANTRY_DATA.art?.[key];
  if(typeof src==='string'&&/^art\/[a-zA-Z0-9_/-]+\.(png|webp)$/.test(src))
    return '<img alt="" class="piece" style="object-fit:contain;background:none" src="'+src+'">';
  return '<span class="piece" aria-hidden="true" style="display:inline-grid;place-items:center;background:none;font:20px/1 sans-serif">'+symbol+'</span>';
 };
})();
