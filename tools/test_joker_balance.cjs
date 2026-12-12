'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {engine}=require('./simulate_play.cjs');
const {exact,fixture,simulate}=require('./joker_balance.cjs');

test('availability renormalizes after depletion; no phantom legendary',()=>{
  const row=exact([1,0,0,0,1],[1,1,1,1,3],4);
  assert.deepEqual(row.slots,[[.25,0,0,0,.75],[.75,0,0,0,.25]]);
  assert.equal(row.legendary,1);
  assert.equal(row.sameOrder,.625);
  assert.equal(exact([2,1,0,0,0],[1,1,1,1,3],4).legendary,0);
});

test('empty, undersized and invalidated pools preserve a pending event',()=>{
  const g=engine(),s=fixture(g,555,'solo','kill',4,4);
  const cards=g.JOKERS.splice(0);
  const event=s.jokerQueue[0];
  assert.equal(g.nextOffer(s),null);
  assert.equal(s.jokerQueue[0],event);
  g.JOKERS.push(...cards.filter(j=>['coins','riskCoin'].includes(j.id)));
  assert.equal(g.nextOffer(s).choices.length,2);
  assert(!g.lokiRefresh(s,s.offer));
  s.coins=999;
  assert(!g.applyJoker(s,'riskCoin'));
  assert.equal(g.nextOffer(s),null);
  assert.equal(g.nextOffer(s),null);
  assert.deepEqual(s.jokerQueue,[event]);
  s.coins=5;
  g.JOKERS.splice(0,2,...cards);
  assert.equal(g.nextOffer(s).choices.length,4);
  assert.equal(s.offer.event,event);
});

test('unselected cards confer no benefit and a second claim is rejected',()=>{
  const g=engine(),s=fixture(g,55,'solo','kill',4,4);
  s.offer={event:s.jokerQueue.shift(),choices:g.JOKERS.filter(j=>['roll','wild','coins','exchangeHigh'].includes(j.id))};
  assert(!g.applyJoker(s,'gold'));
  const before=structuredClone(s);
  assert(g.applyJoker(s,'coins'));
  assert.deepEqual(s,{...before,coins:before.coins+8,offer:null});
  assert(!g.applyJoker(s,'coins'));
});

test('wave gating, event cap and deterministic replay',()=>{
  const g=engine(),s=g.setup(87,'solo','kill');
  g.awardJokers(s);assert.equal(g.nextOffer(s),null);
  for(const wave of [2,3,4,5]){
    s.wave=wave;s.time=36*(wave-1);s.highHands=1;s.merges=3;
    g.awardJokers(s);
    const o=g.nextOffer(s);
    if(wave===5)assert.equal(o,null);
    else assert(g.applyJoker(s,o.choices[0].id));
  }
  assert.equal(s.claimed.length,3);
  assert.deepEqual(simulate(320,1337),simulate(320,1337));
});
