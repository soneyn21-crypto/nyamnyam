// Old progress, natural casts, directed sorties and independent replacements.
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle'].map(s=>fs.readFileSync(__dirname+'/'+s+'.js','utf8')).join('\n')
const disk=new Map()
new Function('assert','localStorage',src+'\n('+exercise.toString()+')()')(assert,{
 setItem:(k,v)=>disk.set(k,v),getItem:k=>disk.get(k),removeItem:k=>disk.delete(k)
})
function exercise(){
 globalThis.sound=globalThis.clearInput=globalThis.punch=()=>{}
 Math.random=rng(673)
 init()
 let sum=0
 for(let lv=1;lv<33;lv++){
  const old=4+floor(2.55*lv)
  assert.ok(need(lv)>=old)
  if(lv>1)assert(need(lv)>need(lv-1))
  sum+=need(lv)
  for(const n of [0,1,old-1,old,old+1]){
   G.level=lv;G.xp=n
   delete G.trainingCurve;delete G.legacyTier;loadMagic()
   if(n<old)assert(Math.abs(n/old-G.xp/need())<1/need()+1e-8)
   else assert(G.xp>=need())
   const current=G.xp
   loadMagic();assert.equal(G.xp,current)
   assert.equal(tier(),lv>=7?3:lv>=5?2:lv>=3?1:0)
  }
 }
 init()
 assert.equal(need(),6);assert.deepEqual([1,2,3,4].map(forgeCost),[15,35,80,160])
 assert(huntXP({alpha:true})>huntXP({}))
 for(let k=0;k<256;k++){G.mastery[k]=k%11;G.paths[k]=k%4}
 G.level=8;G.xp=7
 delete G.trainingCurve
 save();init(true)
 assert.equal(tier(),3)
 const first=JSON.stringify(G.mastery)
 for(let k=0;k<256;k++){
  assert.equal(tierOf(k),k%11===10?2:k%11>=3?1:0)
  assert.equal(G.paths[k],k%4)
 }
 save();init(true)
 assert.equal(JSON.stringify(G.mastery),first)
 init()
 const u=friends()[0],k=u.k
 G.mastery[k]=firstEvolution-1
 gainMastery(u,3);assert.equal(tierOf(k),1);assert(G.newEvo.includes(k))
 G.mastery[k]=finalEvolution-2
 gainMastery(u,3);assert.equal(tierOf(k),2);assert.equal(G.mastery[k],finalEvolution)
 assert.equal(G.newEvo.filter(i=>i===k).length,1)
 hurt(u,1e7,{x:0,y:0,k:8,good:false})
 assert(!livingMember(u.id))
 const v=spawn(k,40,40,-1,true)
 assert.notEqual(u.id,v.id);assert.equal(honors(v),0);assert.equal(tierOf(v.k),2)
 save();init(true);assert(!livingMember(u.id));assert(livingMember(v.id))
 console.log('PASS. 256 paths, old XP, tiers, overshoot, death and reload. XP to Lv.33',sum)
}
