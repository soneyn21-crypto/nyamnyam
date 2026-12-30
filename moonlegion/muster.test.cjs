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
 // Older routes keep open portals and cannot clone an already active boss.
 G.level=12;assert.equal(sparePoints(),11)
 assert(!invest(-1)&&!invest(4))
 G.gates={log:{0:{kills:6,wins:1,until:0},1:{kills:8,wins:0,until:0}},slots:{},total:1}
 Realm.init();assert(Realm.open(1)&&Realm.ready(1)&&!Realm.open(2))
 assert(Realm.gate(1))
 const den=Realm.sites[1].den
 Object.assign(H,den);Realm.refresh()
 const old=Realm.boss(1)
 old.slot='boss1';delete G.gates.route;Realm.init();Realm.refresh()
 assert.equal(G.units.filter(u=>u.regent===2).length,1)
 for(let j=0;j<11;j++)assert(invest(j%4))
 assert(!invest(0));save();init(true)
 assert.deepEqual(G.talents,[3,3,3,2]);assert.equal(sparePoints(),0)
 const data=decodeExpedition(encodeExpedition(G))
 data.talents[1]++;assert.throws(()=>checkExpedition(data),/invested/)
 // The three secret populations can be reached in every district, away from
 // ordinary packs. Nothing from another district can complete this record.
 for(const s of Realm.sites){
  G.realm.w=s.w;G.realm.site=s.n
  for(let j=0;j<3;j++){
   const hide=s.hides[j],k=s.pool[10+j]
   assert.equal(Realm.zone(hide),s.n)
   G.units=G.units.filter(u=>u.good)
   Object.assign(H,{x:hide.x+240,y:hide.y});Realm.refresh()
   const t=Realm.trail(s.n,k)
   assert.equal(t.k,k)
   assert(t.denKind===j+1&&t.elite)
   assert.equal(G.units.filter(u=>!u.good&&u.k===k).length,1)
  }
 }
 init();G.auto=true;armed=true
 assert(Realm.gate(0))
 G.units=G.units.filter(u=>u.good)
 const s=Realm.sites[0]
 G.level=33
 const foe=spawn(s.pool[3],H.x+105,H.y)
 foe.habitatId=0;foe.slot='lab';foe.hp=foe.max=100000;foe.dmg=13
 const friendly=friends()[0],reserve=friends()[1]
 for(const u of [friendly,reserve]){
  u.hp=u.max=10000;u.x=H.x;u.y=H.y;u.rear=u===reserve
 }
 const f=[H,friendly],b=[reserve]
 H.inv=100
 for(let role=0;role<8;role++){
  Object.assign(foe,{role,x:H.x+105,y:H.y,cd:0,volley:0})
  G.realm.nextCast=0;G.mines=[]
  FieldTactics.cast(foe,f,b)
  const m=G.mines[0]
  assert.equal(m.drill,role)
  assert(m.s>=.9&&m.zones.some(z=>riteContains(z,friendly)))
  const before=friendly.hp,rear=reserve.hp
  detonate(m.s-.01,[foe],f,b)
  assert.equal(friendly.hp,before)
  detonate(.02,[foe],f,b)
  assert(friendly.hp<before&&reserve.hp<rear)
  assert(!G.mines.length)
  const after=friendly.hp
  G.mines=[{...m,t:.05}]
  detonate(.06,[],f,b);assert.equal(friendly.hp,after)
  G.mines=[{...m,t:.05}];status(foe,'기절',1)
  detonate(.06,[foe],f,b);assert.equal(friendly.hp,after)
  G.time+=2
 }
 const hit=(dest,source,bonus)=>{
  const hp=dest.hp;H.inv=0;G.talents=bonus
  hurt(dest,50,source)
  const val=hp-dest.hp;dest.hp=hp;return val
 }
 const pairs=[[foe,H],[H,foe],[foe,friendly],[friendly,foe]]
 for(let i=0;i<4;i++){
  const v=pairs[i],level=[0,0,0,0]
  const before=hit(...v,level)
  level[i]=8
  const after=hit(...v,level)
  assert(before>0&&after>0&&(i%2?after<before:after>before))
 }
 // The one field slot belongs to a new recruit. Do not backfill with reserves.
 G.talents=[0,0,0,0];G.units=G.units.filter(u=>u.good)
 const target=spawn(s.pool[10],H.x+40,H.y)
 Object.assign(target,{denKind:1,habitatId:0,slot:'0h0',elite:true})
 const victimId=target.id
 hurt(target,1e8,H)
 G.realm.next=G.time+8;G.level=33
 for(let t=0;t<25;t++)update(1/30)
 assert.equal(G.realm.boon.id,victimId)
 combat=0
 assert(Realm.pinBoon(livingMember(victimId)))
 assert.equal(G.gates.partner,victimId)
 assert.equal(Realm.count(0),1)
 assert.equal(Realm.line(),3)
 for(let j=0;j<8;j++)spawn(1,H.x,H.y,-1,true)
 reassemble();assert.equal(marching().length,3)
 hurt(livingMember(victimId),1e8,foe)
 assert.equal(Realm.line(),2);assert(!G.realm.boon&&!G.gates.partner)
 G.units=G.units.filter(v=>v.hp>0)
 reassemble();assert.equal(marching().length,2)
 save();init(true);assert(!livingMember(victimId));assert.equal(Realm.line(),2)
 assert(!Realm.partner()&&Realm.signs(0)===1)
 assert(Realm.gate(-1));assert(Realm.gate(0));assert.equal(Realm.line(),2)
 const prey=spawn(s.pool[0],H.x,H.y)
 Object.assign(prey,{habitatId:0,slot:'refill',flock:true})
 hurt(prey,1e8,H);armed=true
 for(let t=0;t<26;t++)update(1/30)
 assert.equal(Realm.line(),3);assert(livingMember(prey.id));assert(!livingMember(victimId))
 console.log('PASS old gates, live boss migration, 96 hidden nests, 8 telegraphs with cancellation, 4 stat effects, persistent losses, field refill and boon loss.')
}
