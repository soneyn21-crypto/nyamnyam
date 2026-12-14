// Five exact cards. Keep these IDs independent of the eventual portrait and localized title.
(()=>{
 // Approved targeting functions stay executable. Order, cost and skills live in data/units.json.
 const targets={
  thermidor:e=>e.type==='armor',
  pekingDuck:(e,t)=>e.d>t.d,
  blackRisotto:(e,t)=>e.d<t.d,
  wagyu:e=>e.hp>e.max*.75,
  blini:e=>e.hp<=e.max*.25,
  bouillabaisse:e=>e.d<.2,
  bisqueRamen:e=>e.type==='fast',
  imperialSoup:e=>e.type==='boss',
  lambCrown:e=>e.d>.8,
  porcini:e=>e.d>=.4&&e.d<=.6,
  tunaRose:(e,t)=>e.uid%2!==t.uid%2,
  goldCrab:(e,t)=>e.hp>t.hp,
  abaloneMoon:(e,t)=>e.hp<t.hp,
  foieOpera:(e,t)=>e.type!==t.type,
  azureDragon:(e,t)=>e!==t&&e.type===t.type,
  scarletPearl:e=>e.hp>=e.max*.25&&e.hp<=e.max*.75
 };
 const rows=nyamUnits.units.filter(u=>u.highGrade).sort((a,b)=>a.priority-b.priority);
 const recipes=rows.map(u=>({
  id:u.id,highGrade:u.highGrade,key:u.key,hand:u.hand,role:u.role,skillName:u.skillName,
  period:u.period,select:targets[u.id],pattern:u.pattern,skill:u.skill,name:u.name,
  need:u.need,power:u.power,icon:'？'
 }));
 const REVEALED=Object.fromEntries(rows.filter(u=>u.active).map(u=>[u.id,u.name]));
 const ids=new Map(recipes.map((r,i)=>[r.id,i]));
 function portrait(id){
  if(!ids.has(id)||REVEALED[id])return '';
  // Silhouette of approved existing artwork only.
  return '<span class="piece dishArt highSecret" aria-hidden="true" style="display:inline-block;vertical-align:middle;background:url(guardian-actions.webp) 0 '+(ids.get(id)%4*100/3)+'% / 200% 400% no-repeat;filter:brightness(0)!important"></span>';
 }
 function matches(r,hand){
  return rankKey(hand)===r.key&&r.hand.length===hand.length&&!recipeDeficit(r,hand).length;
 }
 // Divide a fixed damage budget. A lone opponent takes the entire pulse.
 function strike(s,u,r,target,damage,hit){
  u.hauteBeat=(u.hauteBeat||0)+1;
  if(u.hauteBeat<r.period)return;
  u.hauteBeat=0;
  const [,limit,share]=r.pattern,others=[];
  for(const e of s.enemies){
   if(e===target||e.hp<=0||!r.select(e,target))continue;
   others.push(e);
   if(others.length===limit)break;
  }
  const total=damage*.056*r.period;
  if(!others.length){hit(target,total);return}
  const main=target.hp>0?total*share:0;
  if(main)hit(target,main);
  for(const e of others)hit(e,(total-main)/others.length,target,'splash');
 }
 globalThis.highKitchen={recipes,portrait,matches,strike};
})();
