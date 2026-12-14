#!/usr/bin/env node
// node tools/simulate_play.cjs [trials=100000] [seed=20261212] > report.json
// Uses the local, trusted play checkout. No network, DOM, save or installed packages.
'use strict';
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const html = readFileSync(require('node:path').join(__dirname,'../play/index.html'),'utf8');

function section(from,to){
  const start=html.indexOf(from), end=html.indexOf(to,start+from.length);
  assert(start!==-1 && end>start, 'Game source changed at '+from);
  return html.slice(start,end);
}
function engine(lab=false){
  const source=[
    'let mode,economy,player,ai,tutorialActive=false; const '+section('BOARD_COLUMNS=',', TOTAL=')+';',
    section('const M=[[','// Exact next-spin'),
    section('const JOKERS=[','const E={normal:'),
    section('function state(seed)','\n'),
    section('function rng(s)','function rewardRng'),
    section('function practiceJoker(s)','\n'),
    `return {M,VALUE,RANK,BASKET_MATCH_RATE,JOKERS,JOKER_TIER_WEIGHT,
      rankKey,drawBasket,singleDrawProbability,state,jokerTier,eligible,awardJokers,
      nextOffer,applyJoker,lokiRefresh,refreshOffer,
      setup(seed,m,e,t=false){
        mode=m; economy=e; tutorialActive=t; ai=state(seed); player=state(seed);
        return player;
      }}`
  ].join('\n');
  return new Function('location','document',source)(
    {search:lab?'?recipeLab=1':''},{getElementById:()=>null});
}

// A multiset of ingredients is sufficient: the lab bundle samples a previous
// occurrence of the same tier uniformly. Aggregate each prefix before extending
// it, retaining the probabilities of *all* orders (including repeated items).
function exactRanks(game,wave,lab){
  const base=game.M.map((_,i)=>game.singleDrawProbability(i,wave));
  assert(Math.abs(base.reduce((a,b)=>a+b,0)-1)<1e-10);
  const byTier=game.VALUE.map(v=>base.reduce((s,p,i)=>s+(game.VALUE[i]===v?p:0),0));
  let masses=new Map([['',1]]);
  for(let slot=0;slot<5;slot++){
    const next=new Map();
    for(const [key,mass] of masses){
      const hand=key?key.split(',').map(Number):[];
      for(let i=0;i<base.length;i++){
        let p=base[i];
        if(lab && game.VALUE[i]<=2){
          const pool=hand.filter(j=>game.VALUE[j]===game.VALUE[i]);
          if(pool.length){
            const copy=byTier[i]*pool.filter(j=>j===i).length/pool.length;
            p+=game.BASKET_MATCH_RATE*(copy-p);
          }
        }
        const k=[...hand,i].sort((a,b)=>a-b).join(',');
        next.set(k,(next.get(k)||0)+p*mass);
      }
    }
    masses=next;
  }
  const probabilities=Object.fromEntries(Object.keys(game.RANK).map(k=>[k,0]));
  for(const [key,p] of masses) probabilities[game.rankKey(key.split(',').map(Number))]+=p;
  assert(Math.abs(Object.values(probabilities).reduce((a,b)=>a+b,0)-1)<1e-9);
  return {hands:masses.size,probabilities};
}

function stream(seed){
  let x=seed;
  return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x>>>0};
}
function checkCounts(id,n,actual,p){
  // Broad six-sigma guard plus rounding margin for rare events.
  const tolerance=p===0?0:6*Math.sqrt(n*p*(1-p))+3;
  assert(Math.abs(actual-n*p)<=tolerance,id+' observed '+actual+' expected '+n*p);
}

function rankReport(lab,wave,trials,seed){
  const g=engine(lab),next=stream(seed);
  const result=exactRanks(g,wave,lab);
  const samples=Object.fromEntries(Object.keys(g.RANK).map(k=>[k,0]));
  for(let i=0;i<trials;i++){
    const hand=g.drawBasket({seed:next(),wave});
    samples[g.rankKey(hand)]++;
  }
  for(const [key,p] of Object.entries(result.probabilities))checkCounts(key,trials,samples[key],p);
  return {...result,samples};
}

function jokers(trials,seed){
  const g=engine(),next=stream(seed);
  const groups={},counts={},applied={},distinct=new Set();
  const sizes={3:0,4:0};
  let refreshes=0;
  for(let i=0;i<trials;i++){
    const mode=i&1?'ai':'solo', economy=i&2?'fixed':'kill';
    const loki=!!(i&4), wave=2+((i>>3)%4), n=loki?4:3;
    const s=g.setup(next(),mode,economy);
    s.wave=wave;s.time=36*(wave-1);
    s.chef=loki?{id:'loki'}:null;
    s.board[0]={cd:1,bonus:0};s.enemies=[{hp:100,type:'normal',d:.25,uid:1}];
    s.hand=[0,1,2,3,4];
    if(wave>2){s.claimed.push('first');s.highHands=1}
    g.awardJokers(s);
    const pool=g.eligible(s);
    const ids=new Set(pool.map(j=>j.id));
    assert.equal(ids.has('send'),mode==='ai');
    assert.equal(ids.has('double'),economy==='kill');
    assert.equal(ids.has('reserve'),economy==='fixed'&&wave<5);
    assert.equal(ids.has('exchangePremium'),wave>=4);
    const offer=g.nextOffer(s);
    assert.equal(g.nextOffer(s),offer);
    const verify=o=>{
      assert.equal(o.choices.length,n);
      assert.equal(new Set(o.choices.map(j=>j.id)).size,n);
      for(const j of o.choices)assert(ids.has(j.id),j.id);
    };
    verify(offer);
    sizes[n]++;
    if(wave===2)distinct.add(offer.choices.map(j=>j.id).join(','));
    const group=mode+'-'+economy+'-w'+wave;
    if(!groups[group]){
      // Only the first card follows the full tier distribution. Subsequent
      // draws remove cards and may exhaust a tier, so track them separately.
      const tiers=pool.map(g.jokerTier);
      const weights=mode==='solo'&&wave>=4?[35,30,20,10,5]:g.JOKER_TIER_WEIGHT;
      const total=weights.reduce((a,w,k)=>a+(tiers.includes(k)?w:0),0);
      groups[group]={n:0,expected:weights.map((w,k)=>tiers.includes(k)?w/total:0),
        first:weights.map(()=>0),all:weights.map(()=>0)};
    }
    const row=groups[group];
    row.n++;row.first[g.jokerTier(offer.choices[0])]++;
    for(const j of offer.choices){
      row.all[g.jokerTier(j)]++;
      counts[j.id]=(counts[j.id]||0)+1;
    }
    if((i>>5)%4===0){
      const refresh=o=>loki?g.lokiRefresh(s,o):g.refreshOffer(s,o,true);
      const allowed=loki||(mode==='solo'&&wave>2);
      assert.equal(refresh(offer),allowed);
      if(allowed){
        verify(s.offer);refreshes++;
        assert(!offer.choices.some(old=>s.offer.choices.includes(old)));
        assert(!refresh(s.offer));
      }
    }
    const pick=s.offer.choices[next()%n].id;
    assert(!g.applyJoker(s,'nonexistent'));
    assert(g.applyJoker(s,pick),pick);
    assert(!g.applyJoker(s,pick));
    applied[pick]=(applied[pick]||0)+1;
  }
  for(const [name,row] of Object.entries(groups))
    row.first.forEach((v,k)=>checkCounts(name+' tier '+k,row.n,v,row.expected[k]));
  assert(distinct.size>1);
  if(trials>=10000)for(const {id} of g.JOKERS)assert(applied[id],id+' never applied');
  return {sizes,refreshes,uniqueFirstOffers:distinct.size,counts,applied,groups};
}

function simulate(trials=100000,seed=20261212){
  assert(Number.isSafeInteger(trials)&&trials>=32&&trials<=10000000,'trials must be 32..10000000');
  assert(Number.isInteger(seed)&&seed>0&&seed<=0xffffffff,'seed must be a nonzero uint32');
  return {trials,seed,jokers:jokers(trials,seed),
    standard:rankReport(false,1,trials,seed),
    labWave1:rankReport(true,1,trials,seed),
    labWave2Plus:rankReport(true,2,trials,seed)};
}
module.exports={engine,exactRanks,jokers,simulate};
if(require.main===module)console.log(JSON.stringify(simulate(...process.argv.slice(2).map(Number)),null,2));
