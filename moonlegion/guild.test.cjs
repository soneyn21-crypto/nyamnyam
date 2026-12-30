// Portal-specific round trips with injected combat and an isolated save.
const fs=require('fs'),assert=require('node:assert/strict')
const source=['art','world','fauna','wild','games/soul-legion/rites','codex','people','evolution','war','paths','travel','games/soul-legion/roster','battle','games/soul-legion/guild','games/soul-legion/trails','games/soul-legion/saga','games/soul-legion/realms'].map(n=>fs.readFileSync(process.cwd()+'/'+n+'.js','utf8')).join('\n')
const disk=new Map()
new Function('localStorage','assert',source+'\n('+checks.toString()+')()')({
 getItem:k=>disk.get(k),setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)
},assert)
function checks(){
 globalThis.mobile=true;globalThis.punch=globalThis.sound=()=>{};globalThis.clearInput=()=>{keys={};pad.x=pad.y=0}
 Math.random=rng(17);init()
 const original=save
 // Isolate each wave. This suite injects hits. guild.browser plays from the gate.
 G.gates={route:2,log:{},total:0,slots:{},frontier:7}
 Realm.init()
 save=()=>{}
 const camps=new Set(),seals=new Set(),items=new Set(),unique=new Set()
 for(let w=0;w<8;w++){
  for(let pick=0;pick<16;pick++){
   combat=0;G.shots=[];G.blasts=[];G.mines=[]
   assert(Guild.go(w,3,pick))
   const q=Guild.warrant(w),a=Guild.ensure(w),id=w*16+pick
   assert.equal(q.pick,pick)
   assert.equal(q.n,w*4+(pick>>2))
   camps.add(Guild.grounds[q.n][pick%4])
   seals.add(Guild.sealName(id))
   unique.add([w,q.x,q.y].join('/'))
   Object.assign(H,{x:q.x,y:q.y})
   for(let wave=0;wave<3;wave++){
    G.units=G.units.filter(u=>u.good)
    Realm.refresh();Realm.refresh()
    const targets=G.units.filter(u=>Guild.enemy(u))
    assert.equal(targets.length,wave===2?3:4)
    assert.equal(targets.filter(u=>u.outlaw).length,+(wave===2))
    assert.equal(Guild.warrant(w).start,wave*4)
    for(const u of targets.reverse()){
     assert.equal(u.campStyle,pick%4)
     hurt(u,1e9,H)
     assert.equal(u.hp<=0,true)
    }
    assert.equal(G.pending.length,targets.length)
    settleArrivals(Infinity)
    for(const u of targets)assert(livingMember(u.id))
   }
   assert.equal(G.march,null)
   assert.equal(a.clears[pick],1)
   assert.equal(a.contracts,pick+1)
   assert.equal(a.down,0)
   assert.equal(Guild.sealRank(id),1)
   assert(a.pity<=3&&a.drops>=1+floor(pick/4))
   if(G.gates.guild.seal!==id)assert(Guild.wearSeal(id))
   assert.equal(Guild.sealBoost(pick%4),.02)
   const trigger=pick>>2
   G.time+=12
   Guild.invoke((trigger+1)%4);assert(!(G.gates.guild.next>G.time))
   Guild.invoke(trigger);assert.equal(G.gates.guild.next,G.time+10)
   G.time++;Guild.invoke(trigger);assert.equal(G.gates.guild.next,G.time+9)
   assert(Guild.valid(G.gates.guild))
   G.units=[]
  }
  assert(Guild.claim(w,3));assert(!Guild.claim(w,3))
  const a=Guild.record(w)
  a.stock+=10000
  for(let i=0;i<3;i++){
   items.add(Guild.gear(w,i))
   while(a.ranks[i]<5)assert(Guild.craft(w,i))
   assert(!Guild.craft(w,i))
   if(G.gates.guild.wear[i]!==w)assert(Guild.equip(w,i))
   assert.equal(Guild.rank(i),5)
  }
  assert.equal(Guild.set(),w)
  Guild.storm([],75)
 }
 assert.equal(camps.size,128);assert.equal(unique.size,128)
 assert.equal(items.size,24);assert.equal(seals.size,128)
 assert.equal(Realm.found(),0)
 const a=Guild.record(7)
 a.clears[15]+=10;a.contracts+=10
 assert.equal(Guild.sealRank(127),5)
 assert(!Guild.wearSeal(128))
 const old=Guild.chance;Guild.chance=()=>.99
 const r=Guild.empty()
 for(let i=1;i<=9;i++){
  r.contracts=i;Guild.prize(0,r)
  assert.equal(r.drops,1+floor((i-1)/4))
 }
 Guild.chance=old
 assert(Guild.valid(G.gates.guild))
 a.ranks[2]=6;assert(!Guild.valid(G.gates.guild));a.ranks[2]=5
 // Preserve open v2 portals in an old checkpoint. No free quest claims.
 G.gates={route:2,slots:{},log:{},total:3}
 for(let i=0;i<3;i++)G.gates.log[i]={wins:1,kills:42,until:0}
 Realm.init()
 assert(Realm.open(1)&&!Realm.open(2)&&!Guild.claim(0,0))
 assert(Guild.starter()&&!Guild.starter())
 assert(Guild.craft(0,0)&&!Guild.craft(0,0))
 const literalsTest=['㐀,꾐"한글',null,-1.2e-8,true,false,1234,-999,[],{text:'\\㲕㲖㲗',score:-1234.25,n:false}]
 assert.deepEqual(unpackLegion(packLegion(literalsTest)),literalsTest)
 const list=Array.from({length:6200},(_,i)=>({id:i,k:i%256,reserve:true,x:-.05*i,hp:i+.31,tag:'㐀"/.,123,속박',status:[{n:i}]}))
 function roundTrip(){
  const game={units:list},encoded=encodeExpedition(game)
  assert.deepEqual(decodeExpedition(encoded),JSON.parse(JSON.stringify(game)))
  return encoded.length
 }
 roundTrip()
 list.reverse();list[2].x=96;list[5].status[0].n=-999;list[8].extra=true
 list[0].reserve=false;list.splice(5,1);list.push({'a,b':'㐀'})
 console.log('PASS 128 camps, 384 waves, 128 seals, 24 pieces, 8 sets, pity, old portals and 6200-row round-trip.',roundTrip(),'characters')
 save=original
}
