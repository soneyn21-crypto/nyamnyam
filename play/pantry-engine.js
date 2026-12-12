// Opt-in ingredient decks. Building a deck never modifies the inventory or RNG.
(function (root) {
'use strict';
const common = Object.freeze([0,6,1,7,4,22]);
const starters = [3,5,8,9,10,11,12,13,18,19,21,23,24,26,27,28,29];
const preferences = {
  korean:   [19,12,20,28,29,11,38,3,10,42],
  chinese:  [20,40,24,28,42,38,44,43,29,47],
  japanese: [15,10,9,49,18,24,38,21,27,11],
  western:  [2,5,8,31,27,21,70,15,20,73],
  dessert:  [30,31,64,55,63,68,61,66,26,65],
  seafood:  [25,15,24,9,49,50,51,52,53,56],
  veggie:   [3,27,45,38,46,41,44,35,40,5],
  joker:    [14,13,23,65,72,43,11,56,18,12]
};

function selectable(id) {
  const item = Number.isInteger(id) && root.PANTRY_DATA.ingredients[id];
  return !!item && !item.seasoning && item.rarity !== 7 && !common.includes(id);
}

function build({selected=[], world=1, strategy='korean', owned, size=16}={}) {
  const {ingredients,worlds} = root.PANTRY_DATA;
  const all = ingredients.map((_,i)=>i);
  const stage = Number.isInteger(world) && worlds[world-1] ? world : 1;
  const style = typeof strategy==='string' && Object.prototype.hasOwnProperty.call(preferences,strategy) ? strategy : 'korean';
  const capacity = (Number.isInteger(size) ? Math.max(12,Math.min(18,size)) : 16)-common.length-4;
  const inventory = owned===undefined ? null : new Set(Array.isArray(owned) ? owned : []);
  const used = new Set(common);
  const choices=[], regional=[], rare=[], loaned=[];

  function fill(dest, candidates, limit, eligible) {
    for (const id of candidates) {
      if (dest.length >= limit) break;
      if (used.has(id) || !eligible(id)) continue;
      dest.push(id);
      used.add(id);
    }
  }

  // A manual choice takes precedence over its regional slot. Preserve the
  // other specialty and fill any gap from nearby worlds in stable order.
  const available = id=>selectable(id) && (!inventory || inventory.has(id));
  fill(choices,Array.isArray(selected) ? selected : [],capacity,available);
  const regionalPool = worlds.slice(stage-1).concat(worlds.slice(0,stage-1)).flat();
  const recommended = preferences[style].concat(starters,all);
  const fillRegions = ()=>fill(regional,regionalPool.concat(all),2,selectable);
  fillRegions();
  fill(choices,recommended,capacity,available);
  // A small inventory may need both local ingredients. Reassign their
  // regional slots before resorting to free, non-persistent starter loans.
  if (choices.length < capacity) {
    for (const id of regional) used.delete(id);
    regional.length=0;
    fill(choices,recommended,capacity,available);
    fillRegions();
    const count=choices.length;
    fill(choices,starters,capacity,selectable);
    loaned.push(...choices.slice(count));
  }

  const premium = style==='seafood' ? [54,16] : stage===7 ? [54,17] : [16,17];
  fill(rare,premium.concat(all),2,id=>ingredients[id]?.rarity===7 && !ingredients[id].seasoning);
  if (choices.length!==capacity || regional.length!==2 || rare.length!==2)
    throw new RangeError('Insufficient eligible pantry ingredients');

  const deck={common:common.slice(), selected:choices, regional, rare, loaned,
              ids:[...common,...choices,...regional,...rare], probabilities:{}};
  for (const [group,weight] of groups)
    for (const id of deck[group]) deck.probabilities[id]=weight/100/deck[group].length;
  return deck;
}

// One shared integer table for both published probabilities and drawing.
// Integer cumulative thresholds avoid e.g. .45 + .40 > .85 rounding.
const groups = [['common',45],['selected',40],['regional',10],['rare',5]];
let cumulative=0;
const cutoffs=groups.map(([,weight])=>(cumulative+=weight)/100);
if (cumulative!==100) throw new RangeError('Invalid pantry weights');
function draw(deck,rng) {
  // Match drawMat's two independent draws. One roll determines the pool,
  // the second chooses uniformly within it. No retries or hidden pity.
  const p=rng(), q=rng();
  if (!Number.isFinite(p) || !Number.isFinite(q) || p<0 || p>1 || q<0 || q>1) throw new RangeError('Invalid pantry RNG');
  let i=0;
  while (i<groups.length-1 && p>=cutoffs[i]) i++;
  const pool=deck[groups[i][0]];
  return pool[Math.min(pool.length-1,Math.floor(q*pool.length))];
}
root.PantryEngine=Object.freeze({build,draw,selectable,common});
})(typeof window==='undefined'?globalThis:window);
