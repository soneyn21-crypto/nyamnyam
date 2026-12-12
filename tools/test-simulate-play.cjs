'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {engine,exactRanks,jokers,simulate}=require('./simulate_play.cjs');

test('same seed replays all groups and changes when rerolled',()=>{
  const first=jokers(2048,1337);
  assert.deepEqual(first,jokers(2048,1337));
  assert.notDeepEqual(first.counts,jokers(2048,1338).counts);
  assert.deepEqual(first.sizes,{3:1024,4:1024});
  assert.equal(Object.keys(first.groups).length,16);
  assert.throws(()=>simulate(2048,0),/seed/);
});

test('every joker changes game state once, including the AI transfer',()=>{
  const g=engine();
  const seen=new Set();
  for(const j of g.JOKERS){
    const s=g.setup(17,'ai',j.id==='basketAid'?'fixed':j.economy||'kill');
    Object.assign(s,{wave:4,time:108,hand:[1,2,3,4,5],enemies:[{type:'normal',hp:100,d:0}]});
    s.board[0]={cd:1,bonus:0};
    assert(g.eligible(s).includes(j),j.id);
    const before=structuredClone(s);
    s.offer={event:{id:'wave4'},choices:[j]};
    assert(g.applyJoker(s,j.id));
    assert.equal(s.offer,null);
    assert.notDeepEqual(s,before,j.id);
    assert(!g.applyJoker(s,j.id));
    seen.add(j.id);
  }
  assert.equal(seen.size,36);
});

test('blocked rewards stay out of offers, including a previously valid card',()=>{
  const g=engine();
  const s=g.setup(123,'solo','kill');
  const wild=g.JOKERS.find(j=>j.id==='wild');
  s.offer={event:{id:'first'},choices:[wild]};
  Object.assign(s,{wave:2,coins:999,joker:'gold',exchangeCoupon:1,freeRoll:true,
    freezeTime:3,mergeSpice:true,rerollCoupon:true,bountyLeft:1,killMultiplier:2});
  const pool=g.eligible(s).map(j=>j.id);
  for(const id of ['wild','gold','coins','exchange','exchangeHigh','roll','freeze',
    'merge','reroll','bounty','double','send','panic','knifeReady','extraDraw'])
    assert(!pool.includes(id),id);
  assert(!g.applyJoker(s,wild.id));
  assert(!g.nextOffer(s).choices.includes(wild));
  s.status='lost';
  assert.equal(g.nextOffer(s),null);
});

test('tutorial keeps its fixed hand and normal first offers are gated by wave',()=>{
  const g=engine();
  const s=g.setup(33,'solo','kill',true);
  s.jokerQueue.push({id:'first'});
  assert.deepEqual(g.nextOffer(s).choices.map(j=>j.id),['wild','gold','coins']);
  const t=g.setup(33,'solo','kill');
  g.awardJokers(t);
  assert.equal(g.nextOffer(t),null);
  t.wave=2;
  g.awardJokers(t);
  assert(g.nextOffer(t));
  assert.deepEqual(g.JOKER_TIER_WEIGHT,[40,30,19,8,3]);
});

test('all 15 ranks accounted for and five identical draws match the closed form',()=>{
  for(const [lab,wave] of [[false,1],[true,1],[true,2]]){
    const g=engine(lab);
    const {hands,probabilities}=exactRanks(g,wave,lab);
    assert.equal(hands,lab?278256:26334);
    assert.equal(Object.keys(probabilities).length,15);
    const p=g.M.map((_,i)=>g.singleDrawProbability(i,wave));
    const five=p.reduce((sum,v,i)=>{
      const tier=p.reduce((s,u,j)=>s+(g.VALUE[i]===g.VALUE[j]?u:0),0);
      const q=lab&&g.VALUE[i]<=2?v*.92+tier*.08:v;
      return sum+v*q**4;
    },0);
    assert(Math.abs(five-probabilities['5'])<1e-13);
  }
});
