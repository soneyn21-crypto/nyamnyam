// node tools/test-lottery-stream.cjs [path/to/play/index.html] [--historical]
// Trusted local checkout only. Does not load or change any player or browser data.
const fs=require('node:fs'), assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]==='-' ? 0 : process.argv[2] || require('node:path').join(__dirname,'../play/index.html'),'utf8');
function slice(start,end){
 const i=source.indexOf(start),j=source.indexOf(end,i+1);
 assert(i>=0 && j>i,start);
 return source.slice(i,j);
}
const game=Function("const "+(source.includes('BOARD_COLUMNS=')?slice('BOARD_COLUMNS=',', TOTAL='):'N=20')+",economy='kill',tutorialActive=true;"+
 slice('function rng(s)','function uid()')+
 slice('function takeTierJoker(s,pool)','\n')+
 slice('const LOTTERY_COST','function base(m)')+
 'return {state,purchaseLottery,takeTierJoker,rewardRng,rng,LOTTERY_TIERS,LOTTERY_COST,LOTTERY_MAX}')();
const {state,purchaseLottery:buy,takeTierJoker,rewardRng,rng,LOTTERY_TIERS:tiers,LOTTERY_COST:cost}=game;
assert.equal(game.LOTTERY_MAX,2);
assert.equal(tiers.reduce((x,t)=>x+t.weight,0),100);
function block(s,solo=true,practice=false){
 const before=JSON.stringify(s);assert.equal(buy(s,solo,practice),null);assert.equal(JSON.stringify(s),before);
}
for(let i=0;i<1024;i++){
 const s=state(i),t=state(i);block(s);s.wave=t.wave=2;block(s,false);block(s,true,true);
 block({...s,coins:cost-1});block({...s,status:'lost'});
 const a=buy(s,true,false);block(s);
 for(let j=0;j<i%8+1;j++){
  assert.equal(rng(s),rng(t));assert.equal(rewardRng(s),rewardRng(t));
  assert.equal(takeTierJoker(s,[0,1,2,3]),takeTierJoker(t,[0,1,2,3]));
 }
 assert.deepEqual(buy(t,true,false),a);
 s.wave=t.wave=3;assert.deepEqual(buy(t,true,false),buy(s,true,false));s.wave=4;block(s);
 const cap=state(i);cap.wave=2;cap.coins=999;buy(cap,true,false);assert(cap.coins<=999);
}
const samples=1000000;
function run(duplicates){
 const byTier=Object.fromEntries(tiers.map(t=>[t.tier,{weight:t.weight,count:0,eco12:0,tag6:0}]));
 let sum=0,sum2=0,seed=20261212;
 for(let i=0;i<samples;i++){
  // Reproducible xorshift32 seed source, separate from the game's PRNG.
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  const s=state(seed>>>0);s.wave=2;s.coins=100;
  if(duplicates){s.rerollCoupon=s.mergeSpice=true;s.joker='wild'}
  const row=byTier[buy(s,true,false).tier],reward=rewardRng(s);
  row.count++;row.eco12+=reward<.12;row.tag6+=reward<.06;
  const d=s.coins-100;
  if(row.delta!==undefined)assert.equal(d,row.delta);
  row.delta=d;sum+=d;sum2+=d*d;
 }
 let mean=0,second=0,maxZ=0;
 for(const row of Object.values(byTier)){
  const p=row.weight/100,n=row.count;
  mean+=p*row.delta;second+=p*row.delta*row.delta;
  row.conditional12=row.eco12/n;row.conditional6=row.tag6/n;
  assert(Math.abs(n-p*samples)<6*Math.sqrt(samples*p*(1-p)));
  for(const [k,r] of [[row.eco12,.12],[row.tag6,.06]])maxZ=Math.max(maxZ,Math.abs(k-r*n)/Math.sqrt(n*r*(1-r)));
 }
 return {byTier,netCoinMean:mean,netCoinVariance:second-mean*mean,observedNet:sum/samples,observedVariance:sum2/samples-(sum/samples)**2,maxZ};
}
const empty=run(false),full=run(true);
assert.deepEqual(tiers.map(t=>empty.byTier[t.tier].delta),[-6,-4,-6,-6,-6,6]);
assert.deepEqual(tiers.map(t=>full.byTier[t.tier].delta),[-6,-4,-3,-1,2,12]);
if(process.argv[2])console.log(JSON.stringify({samples,cost,empty,full},null,2));
else console.log('Lottery 2 ×',samples,'purchases. Max conditional reward z-score',empty.maxZ);
if(!process.argv.includes('--historical'))assert(Math.max(empty.maxZ,full.maxZ)<6,'lottery/reward dependence');
