// node --test tools/test_pantry_engine.cjs
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../play/pantry-data.js');
require('../play/pantry-engine.js');
const {ingredients,worlds}=globalThis.PANTRY_DATA;
const {build,draw,selectable}=globalThis.PantryEngine;
const strategies=['korean','chinese','japanese','western','dessert','seafood','veggie','joker'];
const weights={common:.45,selected:.40,regional:.10,rare:.05};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-12);

function validate(deck,size) {
  assert.deepEqual(deck.common,[0,6,1,7,4,22]);
  assert.equal(deck.selected.length,size-10);
  assert.equal(deck.regional.length,2);
  assert.equal(deck.rare.length,2);
  assert.deepEqual(deck.ids,Object.keys(weights).flatMap(g=>deck[g]));
  assert.equal(new Set(deck.ids).size,size);
  assert.equal(Object.keys(deck.probabilities).length,size);
  near(Object.values(deck.probabilities).reduce((a,b)=>a+b),1);
  for(const [group,weight] of Object.entries(weights)){
    for(const id of deck[group]){
      assert.equal(ingredients[id].id,'raw'+id);
      assert.equal(ingredients[id].seasoning,false);
      assert.equal(ingredients[id].rarity===7,group==='rare');
      near(deck.probabilities[id],weight/deck[group].length);
    }
  }
}

test('all 560 stage, strategy and size combinations have legal distinct draws',()=>{
  for(let world=1;world<=10;world++) {
    const seen=new Set();
    for(const strategy of strategies) {
      for(let size=12;size<=18;size++) {
        const deck=build({size,world,strategy});
        validate(deck,size);
        assert.deepEqual(deck.regional,worlds[world-1]);
        assert.deepEqual(deck.loaned,[]);
        if(size===16) seen.add(deck.selected.join(','));
      }
    }
    assert.equal(seen.size,strategies.length);
  }
});

test('repair invalid saved IDs and regional duplicates without losing legal user choices',()=>{
  const selected=Object.freeze([36,36,37,'3',5,1,16,17,54,32,33,34,69,0,-1,1000,null,2,3,8,9]);
  const deck=build({selected});
  validate(deck,16);
  assert.deepEqual(deck.selected,[36,37,5,2,3,8]);
  assert.ok(deck.selected.every(selectable));
  assert.deepEqual(build({strategy:'__proto__',world:999}),build());
  validate(build({size:2}),12);
  validate(build({size:200}),18);
  const next=build({world:2,selected:deck.selected});
  assert.deepEqual(next.selected,deck.selected);
  assert.deepEqual(next.regional,worlds[1]);
});

test('exhaust owned choices including both regional ingredients before loans',()=>{
  const owned=Object.freeze([36,37,45,14,55,50,54,0,69,55]);
  const deck=build({owned,selected:[3,5,45,55]});
  validate(deck,16);
  assert.deepEqual(deck.loaned,[]);
  assert.deepEqual(deck.selected.slice(0,2),[45,55]);
  assert.ok(deck.selected.every(i=>owned.includes(i)));
  const starter=build({owned:[],size:18});
  validate(starter,18);
  assert.deepEqual(starter.loaned,starter.selected);
  const partial=build({owned:[55,19]});
  assert.equal(partial.loaned.length,4);
  assert.deepEqual(partial.selected.filter(i=>!partial.loaned.includes(i)).sort(),[19,55]);
});

test('two independent random calls, exact group boundaries and uniform intra-group draws',()=>{
  const deck=build();
  for(const [p,g] of [[0,'common'],[.45,'selected'],[.85,'regional'],[.95,'rare'],[1,'rare']]){
    for(const q of [0,1]){
      const rolls=[p,q];
      assert.equal(draw(deck,()=>rolls.shift()),deck[g].at(q?-1:0));
      assert.equal(rolls.length,0);
    }
  }
  assert.throws(()=>draw(deck,()=>NaN),RangeError);
  // Stratified product grid has exact expected mass for groups of 2 and 6.
  const counts=new Map(deck.ids.map(id=>[id,0]));
  for(let a=0;a<100;a++)for(let b=0;b<1200;b++){
    let i=0;
    const id=draw(deck,()=>i++ ? (b+.5)/1200 : (a+.5)/100);
    counts.set(id,counts.get(id)+1);
  }
  for(const [id,count] of counts) near(count/120000,deck.probabilities[id]);
});

test('sparse inventories maximize valid owned entries before lending starter slots',()=>{
  const pool=ingredients.map((_,i)=>i).filter(selectable);
  let seed=20261212;
  const index=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n);
  for(let trial=0;trial<500;trial++){
    const size=12+index(7), world=1+index(10);
    const owned=Array.from({length:index(14)},()=>pool[index(pool.length)]);
    const selected=[...worlds[world-1],...owned.slice(0,4),...owned.slice(0,3)];
    const params={owned,selected,size,world,strategy:strategies[index(strategies.length)]};
    const deck=build(params);
    validate(deck,size);
    assert.deepEqual(build(params),deck);
    assert.equal(deck.loaned.length,Math.max(0,size-10-new Set(owned).size));
    assert.deepEqual(deck.selected.filter(id=>!owned.includes(id)),deck.loaned);
    const expected=[...new Set(selected.filter(i=>owned.includes(i)))].slice(0,size-10);
    assert.deepEqual(deck.selected.slice(0,expected.length),expected);
  }
});
