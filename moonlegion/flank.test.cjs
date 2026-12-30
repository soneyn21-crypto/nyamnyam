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
 function fresh(){
  init();armed=true;G.order=2
  G.units=friends();G.time=15;G.guide=false;G.hunt.next=999;G.hunt.tier=3;G.nextWave=999
  effects=[]
 }
 function setup(){
  fresh();G.level=33;G.cycle=2;G.stars=16
  const hero=spawn(9,-50,22,-1,true)
  G.standardId=hero.id
  const scarce=spawn(11,68,110,-1,true)
  const ace=spawn(128,68,120,-1,true)
  ace.alpha=true;ace.grade=1;listVeteran(ace)
  for(let j=0;j<260;j++)spawn(1+j%6,10,10,-1,true)
  const foe=spawn(19,195,102);foe.hp=foe.max=50000
  const all=friends(),[,rear]=ranks(all)
  flankTick(.01,all,rear)
  assert(ambusher());assert(G.flank.ids.length>10)
  for(const id of [hero.id,ace.id,scarce.id,1,2])assert(!G.flank.ids.includes(id))
  return {foe,ace,all,rear}
 }
 setup()
 const marked=G.flank.ids,firstId=G.flank.id
 save();init(true)
 assert.deepEqual(marked,G.flank.ids);assert.equal(ambusher().id,firstId)
 armed=true
 const troops=friends()
 // Reassign one marked soldier, switch another into the front and keep
 // the rare veteran alive. The remaining targets cannot be substituted.
 G.standardId=marked[0]
 const promoted=livingMember(marked[1]);promoted.rear=false
 const guard=livingMember(marked[0])
 G.flank.t=.09;flankTick(.1,troops,troops.filter(a=>a.rear))
 assert(guard.hp===guard.max&&promoted.hp===promoted.max)
 const loss=G.lost,dead=marked.filter(id=>!livingMember(id))
 assert.equal(loss,dead.length);assert(loss>5)
 assert(!G.flank&&!ambusher())
 save();init(true)
 assert(!dead.some(livingMember))
 function defended(){
  const group=setup()
  G.standardId=G.flank.ids[0]
  livingMember(G.flank.ids[1]).rear=false
  return group
 }
 const rally=defended()
 G.flank.t=.09;use(3);flankTick(.1,rally.all,rally.rear)
 const saved=G.lost
 assert(saved<loss)
 const escort=defended();G.order=1
 G.flank.t=.09;flankTick(.1,escort.all,escort.rear)
 const sheltered=G.lost
 assert(sheltered<loss)
 const hunt=defended(),raider=ambusher()
 hurt(raider,900000,hunt.all[0]);assert(raider.hp>0&&G.flank)
 G.echoId=hunt.ace.id;G.standardId=null
 launchSortie()
 assert(!G.flank&&G.lost===0&&G.flankResult.saved>0)
 if(raider.hp>0)hurt(raider,5000,H)
 assert(G.pending.some(v=>v.u.id===raider.id))
 for(let i=0;i<26;i++)update(1/30)
 assert.equal(sortieLeader().id,raider.id)
 const before=hunt.foe.hp
 launchSortie()
 assert(hunt.foe.hp<before)
 assert(effects.some(f=>f.kind==='rite'&&f.rite===riteFamily(raider)&&f.good))
 hurt(livingMember(raider.id),1e6,hunt.foe)
 assert.equal(sortieLeader().id,hunt.ace.id)
 assert(!livingMember(raider.id))
 fresh()
 assert(!sortieLeader())
 const lead=spawn(5,80,0)
 hurt(lead,12345,H)
 assert(!sortieLeader())
 for(let i=0;i<25;i++)update(1/30)
 assert.equal(sortieLeader().id,lead.id)
 const leader=sortieLeader()
 const enemy=spawn(7,100,0);enemy.hp=enemy.max=50000
 launchSortie()
 assert.equal(G.mastery[lead.k],3)
 const ready=G.sortieReady
 const group=[11,12,13,14].map(k=>spawn(k,70,0,-1,true))
 for(const a of group)receiveFighter(a)
 assert.equal(G.sortieReady,ready-4)
 hurt(group[0],1e6,enemy)
 status(group[1],'기절',20)
 assert.equal(newBlood(leader).length,2)
 const pre=enemy.hp
 launchSortie();assert.equal(enemy.hp,pre)
 G.time=ready
 launchSortie()
 assert.equal(G.strikeBanner.helpers,2)
 assert.equal(effects.filter(a=>a.kind==='joinAttack').length,2)
 assert.equal(group[0].service,undefined)
 assert.equal(G.mastery[lead.k],6)
 assert.equal(G.mastery[1]||0,0)
 for(let j=0;j<finalEvolution-6;j++){
  G.time+=6
  spell(leader,enemy,[enemy],[H,leader])
 }
 assert.equal(tierOf(lead.k),2)
 assert.equal(G.mastery[1]||0,0)
 save();init(true)
 assert.equal(tierOf(5),2)
 assert(!livingMember(group[0].id))
 assert.equal(sortieLeader().id,lead.id)
 assert(!newBlood(sortieLeader()).some(u=>u.id===group[0].id))
 console.log({ignored:loss,rally:saved,escort:sheltered,rare:0,helpers:2,mastery:G.mastery[5]})
 // Exercise every species as a deployed captain and all 16 rare versions.
 for(let k=0;k<256;k++){
  fresh()
  const a=spawn(k,70,0,-1,true);G.standardId=a.id
  const b=spawn(2,165,30);b.hp=b.max=20000
  launchSortie()
  assert(Number.isFinite(b.hp)&&b.hp<b.max,types[k])
  if(k>=128&&k%8===0){
   a.alpha=true;a.grade=2;G.sortieReady=0;effects=[]
   const hp=b.hp
   launchSortie()
   assert(b.hp<hp&&effects.some(f=>f.kind==='rite'&&f.rite===riteFamily(a)&&f.good))
  }
 }
 console.log('256 captains and 16 rare family attacks passed')
}
