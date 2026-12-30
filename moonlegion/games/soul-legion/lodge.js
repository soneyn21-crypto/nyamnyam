// One variant per world. A wild and a bound sovereign share anatomy, family,
// evolution and signature attack. Permanent lodge records never store a unit.
const Lodge={
 lords:[
  ['꽃뿔 모루',13,0,6,'벚꽃 들이받기','꽃바람 언덕','#d6746f','#ffe3b0','#9fe4ad'],
  ['유리등 해온',46,4,11,'물거울 소용돌이','하얀 산호초','#358bac','#dffbec','#76f5ea'],
  ['망치손 도굴',18,14,2,'광맥 분쇄','울림 대공동','#926458','#ffe590','#7ce9ed'],
  ['눈깃 설아',49,8,1,'눈보라꽃','고요한 빙벽','#7195c1','#fff8e9','#a1fbfc'],
  ['해고리 라온',200,9,10,'태양의 허물','해시계 신전','#b96242','#ffdd85','#57debb'],
  ['숯불 갈탄',152,3,14,'화산 숨결','불꽃 둥지','#ab3c52','#ffcb77','#ff8958'],
  ['등불 까막',51,13,12,'그믐 낙인','유령 종탑','#514478','#fca5ba','#88f5de'],
  ['별꼬리 미르',74,15,7,'별자리 폭우','천문 정원','#8164b4','#fff2cb','#91ecff']
 ].map(([name,k,rite,second,skill,place,coat,fur,gem],w)=>({w,name,k,rite,second,skill,place,coat,fur,gem})),
 x:-1480,y:-1560,
 record(w){return G.gates?.dens?.[w]||{won:0,until:0}},
 wait(w){return max(0,Math.ceil(this.record(w).until-G.time))},
 trail(w){
  for(let n=w*4;n<w*4+4;n++){
   const a=Realm.progress(n)
   if(a.wins||a.stage||a.seen&7168)return true
  }
  return false
 },
 // A new expedition chooses living workers, not unlocked album entries.
 crew(w){
  const pref=this.record(w).crew||[]
  const pair=[[],[]]
  for(const u of friends())pair[airborne(u)?0:1].push(u)
  return pair.map((list,i)=>{
   const found=list.find(v=>v.id===pref[i])
   const unique=new Map()
   if(found)unique.set(found.k,found)
   for(const u of list)if(!unique.has(u.k))unique.set(u.k,u)
   return [...unique.values()]
  })
 },
 params(w,rank){
  const s=Realm.stats(w*4+1)
  return {max:round(s.max*(1.48+.56*(rank-1))),dmg:round(s.dmg*(1.07+.14*(rank-1))),hp:round(s.pactHp*(1.22+.1*(rank-1))),atk:round(s.pactDmg*(1.28+.1*(rank-1)))}
 },
 source(w,air){
  for(const n of [0,1,2,3].map(j=>w*4+j)){
   const s=Realm.sites[n],k=s.pool.find((k,i)=>i<10&&!!airKinds[k]===air)
   if(k!=null)return {n,k}
  }
  return this.source(0,air)
 },
 start(w,crew,rank){
  if(!Realm.open(w)||!this.lords[w]||!this.trail(w)||this.wait(w)||G.realm?.nest||Realm.block()||
    !Number.isInteger(rank)||rank<1||rank>min(3,1+(this.record(w).best||0)))return false
  if(!Array.isArray(crew)||crew.length!==2)return false
  const [sky,land]=crew.map(livingMember)
  if(!sky||!land||!airborne(sky)||airborne(land)||(G.gates.field??friends().length)<2)return false
  if(!Realm.gate(w*4))return false
  const r=G.realm,a=this.lords[w],p=this.params(w,rank)
  G.gates.dens??={}
  const rec=G.gates.dens[w]??={won:0,until:0}
  rec.crew=crew.slice()
  G.units=friends()
  const u=spawn(a.k,this.x,this.y-146)
  Object.assign(u,{crown:w+1,crownRank:rank,habitatId:w*4,regent:w*4+1,slot:'king'+w,lv:Realm.worlds[w].lv+3+rank,grade:2,
   hp:p.max,max:p.max,dmg:p.dmg,range:99,rate:1.55,speed:116,cd:2,pulse:2})
  r.nest={id:u.id,rank,sky:sky.id,land:land.id,at:G.time,cycle:0,breaks:0,next:G.time+1.9,fall:G.lost}
  Terrain.ensure()
  regroupAt({x:this.x,y:this.y+170,name:a.place+'  ·  '+a.name})
  G.march={x:u.x,y:u.y,duelKing:true}
  sound('war');save();return true
 },
 // During each charge the flying scout surveys a new flank. Move into its
 // signal to order the ground worker to shatter the shell. A dash interrupts
 // a strike, but only a broken shell exposes the full damage window.
 tick(dt){
  const r=G.realm,q=r.nest
  if(q.done)return
  const a=this.lords[r.w],u=G.units.find(v=>v.id===q.id&&!v.good&&v.hp>0)
  if(!u)return
  const scout=livingMember(q.sky),digger=livingMember(q.land)
  const m=channel(u)
  const angry=u.hp<=u.max*.5
  if(!u.enraged&&angry){
   u.enraged=true;u.speed=149
   fx('nova',u.x,u.y,a.gem,.62,202);sound('war');pop(u,'두 번째 각성',gold,24)
  }
  if(q.mark){
   if(!m||!scout||!digger){
    delete q.mark
   }else if(dist(H,q.mark)<78){
    delete q.mark;disruptRite(u);q.breaks++
    const boost=atlas[digger.k].role%2===0
    u.fracture=G.time+(boost?3.8:2.8)
    u.cd=2;u.flash=.22
    q.next=u.fracture+.55
    fx('beam',digger.x,digger.y-28,cyan,.36,6,{to:u})
    fx('nova',u.x,u.y,a.gem,.5,134)
    if(!boost)for(const v of [H,...marching()])heal(v,.14*v.max,true)
    pop(u,boost?'균열  ·  피해 2배':'균열  ·  군단 회복',cyan,24);sound('guard')
    if(typeof punch==='function')punch(1.23,H,u,cyan)
    G.hunt.checkpoint=true
   }
  }
  if(G.time<q.next||m||u.fracture>G.time)return
  const f=angry&&q.cycle%2?a.second:a.rite
  const aim={x:H.x,y:H.y},zones=riteShape(f,u,aim,2)
  const swift=scout&&atlas[scout.k].role%2===0
  const delay=(angry?1.64:2.02)+(swift?.38:0)-.08*(q.rank-1)
  q.next=G.time+delay+(angry?1.13:1.78);q.cycle++
  G.mines.push({rite:f,zones,x:aim.x,y:aim.y,source:u.id,k:u.k,t:delay,s:delay,good:false,col:a.gem,d:u.dmg*(angry?2.22:1.87)})
  if(scout&&digger){
   const turn=ang(u,H)+(q.cycle%2?1:-1)*1.72,d=swift?201:149
   q.mark={x:clamp(H.x+d*cos(turn),this.x-315,this.x+315),y:clamp(H.y+d*sin(turn),this.y-310,this.y+310)}
   fx('beam',scout.x,scout.y-44,cyan,.52,4,{to:q.mark})
  }
  sound('warn')
 },
 aim(){
  const q=G.realm?.nest
  if(!q||q.done)return
  const v=q.mark||G.units.find(v=>v.id===q.id)
  if(v){marchTo(v);G.march.duelKing=true}
 },
 kill(u){
  const r=G.realm,q=r.nest,rec=G.gates.dens[r.w]
  q.done=true;delete q.mark;G.march=null
  q.first=(rec.best||0)<q.rank
  rec.won++;rec.best=max(rec.best||0,q.rank);rec.until=G.time+120
  q.ore=q.first?12*q.rank+4*r.w:3*q.rank
  legacy.ore+=q.ore;persist()
  G.mines=G.mines.filter(m=>m.source!==u.id)
  fx('pact',u.x,u.y,cyan,1.12,140);sound('win')
  if(typeof punch==='function')punch(1.35,H,u,gold)
  G.hunt.checkpoint=true
 },
 bind(u){
  const a=this.params(u.crown-1,u.crownRank)
  u.oathRank=u.crownRank===3?5:4;u.max=u.hp=a.hp;u.dmg=a.atk
  u.speed=stats[u.k][3];u.rate=stats[u.k][4];u.range=stats[u.k][2]
  for(const k of ['habitatId','slot','enraged','pulse','fracture'])delete u[k]
 },
 leave(){
  const r=G.realm
  if(!r?.nest||G.fallen)return
  settleArrivals(Infinity)
  const done=r.nest.done
  delete r.nest
  G.units=friends();G.march=null;G.shots=[];G.blasts=[];G.mines=[];G.siege=[];delete G.drop
  combat=0;H.inv=1.5;G.realm.next=0
  Terrain.ensure()
  regroupAt({...Realm.sites[r.w*4].gate,name:done?'왕수 영입  ·  탐사 완료':'탐사대 철수  ·  생존자만 귀환'})
 }
};
