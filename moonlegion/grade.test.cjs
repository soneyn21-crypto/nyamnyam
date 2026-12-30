const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+check.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function check(){
 globalThis.punch=globalThis.sound=()=>{}
 globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(319)
 init();armed=true;G.order=1
 const ally=livingMember(1),foe=spawn(0,40,10)
 foe.hp=foe.max=20000;ally.dmg=100;ally.rear=true;G.standardId=ally.id
 const damage=[]
 for(const [i,score] of honorSteps.entries()){
  ally.hits=score;ally.service=0
  assert.equal(summonGrade(ally),i)
  const before=foe.hp
  standardAttack(foe,[foe]);damage.push(before-foe.hp)
  assert.equal(ally.service,1)
  assert.equal(ally.hits,score)
 }
 assert.deepEqual(damage,[100,130,170,220,290,400])
 const hp=foe.hp
 status(ally,'기절',2);standardAttack(foe,[foe])
 assert.equal(foe.hp,hp)
 const records=[]
 for(let i=0;i<1600;i++){
  const u=spawn(i%256,80,0,-1,true)
  u.hits=i%85;u.service=(i*23)%70
  records.push([u.id,u.k,honors(u),summonGrade(u)])
 }
 const last=records.at(-1),same=records.at(-257)
 assert.equal(last[1],same[1])
 assert.notEqual(last[2],same[2])
 G.standardId=last[0]
 save();init(true)
 assert.deepEqual(friends().slice(2).map(u=>[u.id,u.k,honors(u),summonGrade(u)]),records)
 assert.equal(G.standardId,last[0])
 const attacker=G.units.find(v=>!v.good)
 hurt(livingMember(last[0]),1e6,attacker)
 assert.equal(G.standardId,null)
 const fresh=spawn(last[1],100,0,-1,true)
 assert.equal(honors(fresh),0)
 save();init(true)
 assert(!livingMember(last[0])&&!G.standardId)
 assert.equal(honors(livingMember(same[0])),same[2])
 assert.equal(honors(livingMember(fresh.id)),0)
 console.log('Grade damage',damage,'stun, rear, 1600 individual records, death, independent replacement OK')
}
