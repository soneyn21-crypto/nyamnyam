// Isolated fixtures for all three difficulties on each landmark and the finale.
const fs=require('fs'),assert=require('node:assert/strict')
const sources=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','journey','games/soul-legion/roster','battle']
const disk=new Map()
new Function('localStorage','assert',sources.map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')+'\n('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(77)
 // Fixtures check state transitions and rewards, not victory balance.
 init();G.region=3;configure(3);G.camps.forEach(a=>a.won=true)
 initWar();initTravel();mode='victory'
 assert.ok(changeProvince(3,true))
 assert.equal(startTrial(24,1),false)
 let stars=0
 for(let k=0;k<=24;k++){
  if(k<24){
   const n=floor(k/6)
   if(chapter!==n)assert.ok(changeProvince(n))
   assert.equal(startTrial(k,1),false)
   G.travel.seen[k]=true
  }
  for(let rank=1;rank<=3;rank++){
   assert.equal(startTrial(k,rank+1),false)
   assert.ok(startTrial(k,rank))
   assert.equal(startTrial(k,1),false)
   assert.equal(changeProvince((chapter+1)%4),false)
   const bonus=legacy.ore
   for(let t=0;t<30&&G.raid;t++){
    let q=G.raid
    if(q.state==='claim'){
     // Resolve the same delayed recruitment queue as the field.
     G.pending.forEach(a=>a.t=.001);armed=true;update(.02)
    }else if(q.beacon){
     H.x=q.beacon.x;H.y=q.beacon.y
     if(q.rule===4){
      H.dash=0;trialTick(.2);assert.equal(q.progress,0)
      H.dash=.1
     }
     trialTick(3);H.dash=0
    }else{
     for(const u of G.units.filter(v=>v.trial&&v.hp>0)){
      let hp=u.hp;hurt(u,1e6,H)
      if(u.elder&&q.lock)assert.equal(u.hp,hp)
     }
     trialTick(.01)
    }
    if(G.raid&&q.lock&&q.guards){save();checkExpedition(decodeExpedition(lastRaw));init(true);assert.equal(mode,"play");assert.ok(G.raid.guards)}
   }
   assert.equal(mode,'report')
   assert.equal(G.stars,++stars)
   assert.equal(legacy.ore,bonus+10+5*rank+(stars===1?15:0))
   assert.equal(cleared(k),rank)
   const u=friends().find(v=>v.oathRank>=3)
   assert.equal(u.k,trialSpecies[k]);assert.ok(G.comrades[u.id])
   assert.ok(summonGrade(u)>=(k===24?5:k%6===5?4:3))
   delete G.trialReport;mode='play';effects=[]
   // Keep this unit test small. Full-army identity is checked by --atlas.
   G.units=G.units.filter(v=>v.id<=2);combat=0
  }
 }
 save();checkExpedition(decodeExpedition(lastRaw));init(true)
 assert.equal(G.stars,75);assert.ok(G.legendEnd&&earned(3))
 for(let i=0;i<7;i++){
  equipSigil(i);assert.equal(sigilBonus(i),sigils[i][2]*3)
  assert.equal(sigilBonus((i+1)%7),0)
 }
 assert.equal(mode,"play");H.dash=0;G.charge=0;G.cd.fill(0);equipSigil(4);use(1);assert.equal(G.charge,12)
 G.cd[2]=5;equipSigil(1);use(3);assert.equal(G.cd[2],.5)
 G.cd[3]=0;equipSigil(5);use(3);assert.equal(H.shield,60)
 G.charge=100;G.cd[3]=10;equipSigil(6);ultimate();assert.equal(G.cd[3],1)
 console.log('75 trial clears, difficulty locks, guard reloads, grades, recruitment, rewards, seven sigils OK')
}
