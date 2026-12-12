// node tools/joker_balance.cjs [offers=600000] [seed=20261212] > odds.json
// Runs the game's unmodified nextOffer and applyJoker via the R15/R19 simulator.
'use strict';
const {engine}=require('./simulate_play.cjs');
const assert=require('node:assert/strict');
const proposal=[40,30,19,8,3];

function stream(seed){
  let x=seed;
  return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x>>>0};
}

// Exhausting a tier reallocates its weight. At each branch track the number
// of *distinct ordered card lists* represented by this sequence of tiers.
function exact(counts,weights,width){
  const size=Math.min(width,counts.reduce((a,b)=>a+b,0));
  const slots=Array.from({length:size},()=>counts.map(()=>0));
  let legendary=0,sameOrder=0;
  const remaining=counts.slice();
  function visit(i,mass,orders){
    if(i===size){
      if(remaining[4]<counts[4])legendary+=mass;
      sameOrder+=mass*mass/orders;
      return;
    }
    const total=weights.reduce((z,w,t)=>z+(remaining[t]?w:0),0);
    assert(total>0);
    for(let t=0;t<remaining.length;t++){
      if(!remaining[t]||!weights[t])continue;
      const branch=mass*weights[t]/total;
      slots[i][t]+=branch;
      const choices=remaining[t]--;
      visit(i+1,branch,orders*choices);
      remaining[t]++;
    }
  }
  visit(0,1,1);
  return {slots,legendary,sameOrder:size?sameOrder:null};
}

function fixture(g,seed,mode,economy,wave,width){
  const s=g.setup(seed,mode,economy);
  Object.assign(s,{wave,time:36*(wave-1),chef:width===4?{id:'loki'}:null,
    enemies:[{hp:100,type:'normal',d:.25,uid:1}],hand:[0,1,2,3,4]});
  s.board[0]={cd:1,bonus:0};
  // An eligible trigger is arranged at each wave, not a claim that every
  // real match has an offer at every wave.
  if(wave>2){s.claimed.push('first');s.highHands=1}
  g.awardJokers(s);
  return s;
}

function sixSigma(observed,n,p,name){
  const margin=p===0||p===1?0:6*Math.sqrt(n*p*(1-p))+3;
  assert(Math.abs(observed-n*p)<=margin,name+' observed '+observed+' expected '+n*p);
}

function simulate(trials=600000,seed=20261212){
  assert(Number.isSafeInteger(trials)&&trials>=32&&trials<=10000000);
  assert(Number.isInteger(seed)&&seed>0&&seed<=0xffffffff);
  const g=engine(),rng=stream(seed),pick=stream((seed^0x5a5a5a5a)||1);
  const cards=Object.fromEntries(g.JOKERS.map(j=>[j.id,{tier:g.jokerTier(j),shown:0,chosen:0}]));
  assert.equal(Object.keys(cards).length,g.JOKERS.length);
  const groups=[];
  for(const mode of ['solo','ai'])for(const economy of ['kill','fixed'])
  for(const wave of [2,3,4,5])for(const width of [3,4]){
    const n=Math.floor(trials/32)+(groups.length<trials%32?1:0);
    const pool=g.eligible(fixture(g,seed,mode,economy,wave,width));
    const valid=new Set(pool.map(j=>j.id)),counts=proposal.map(()=>0);
    pool.forEach(j=>counts[g.jokerTier(j)]++);
    assert.equal(valid.has('send'),mode==='ai');
    assert.equal(valid.has('double'),economy==='kill');
    assert.equal(valid.has('reserve'),economy==='fixed'&&wave<5);
    assert.equal(valid.has('exchangePremium'),wave>=4);
    const weights=mode==='solo'&&wave>=4?[35,30,20,10,5]:g.JOKER_TIER_WEIGHT;
    const expected=exact(counts,weights,width);
    const observed=expected.slots.map(()=>counts.map(()=>0));
    let last=null,repeated=0,legendary=0;
    for(let i=0;i<n;i++){
      const s=fixture(g,rng(),mode,economy,wave,width);
      const offer=g.nextOffer(s);
      assert(offer&&offer.choices.length===width);
      const ids=offer.choices.map(c=>c.id);
      assert.equal(new Set(ids).size,width);
      assert.equal(g.nextOffer(s),offer);
      let rare=false;
      for(const [k,id] of ids.entries()){
        assert(valid.has(id),id);
        const card=cards[id];
        card.shown++;
        observed[k][card.tier]++;
        if(card.tier===4)rare=true;
      }
      legendary+=Number(rare);
      const order=ids.join(',');
      if(order===last)repeated++;
      last=order;
      const id=ids[pick()%width];
      assert(g.applyJoker(s,id));
      assert(!g.applyJoker(s,id));
      cards[id].chosen++;
    }
    observed.forEach((slot,k)=>slot.forEach((c,t)=>sixSigma(c,n,expected.slots[k][t],mode+' slot '+k+' tier '+t)));
    sixSigma(legendary,n,expected.legendary,'legendary');
    groups.push({mode,economy,wave,width,n,counts,weights,observed,legendary,repeated,expected,
      proposalFiltered:exact(counts,proposal,width).legendary,
      independentProposal:1-(1-proposal[4]/100)**width});
  }
  if(trials>=600000)for(const [id,c] of Object.entries(cards))assert(c.chosen>0,id);
  return {trials,seed,proposal,selection:'uniform synthetic pick, not player behaviour',cards,groups};
}
module.exports={exact,fixture,simulate};
if(require.main===module)console.log(JSON.stringify(simulate(...process.argv.slice(2).map(Number)),null,2));
