// The expedition remains on its own coordinates. Only the live party crosses
// a gate. World clocks are measured in active game seconds, including travel.
const Realm={
 width:12500,height:9500,home:{x:-178,y:-102},commonDelay:26,bossDelay:90,
 // All 32 families have a territory. The last number selects a distinct combat pattern.
 worlds:[
  ['바람들판',1,'#91ce72','#5b9d5f','#fff1a4','#f5da93',[
   [5,'새싹 둔덕',6],[13,'안개 숲길',0],[56,'꿀벌 정원',7],[176,'덩굴 폭포',13]]],
  ['소라해안',5,'#75d4ce','#459caa','#edffef','#f7dc9e',[
   [33,'물풀 늪지',9],[42,'산호 만',4],[168,'해골 부두',5],[160,'해룡 소용돌이',11]]],
  ['녹슨광산',9,'#cba477','#9e705b','#ffda77','#edd0a4',[
   [151,'고블린 굴',2],[18,'구리 채석장',14],[208,'보물 창고',10],[80,'폐쇄된 갱도',11]]],
  ['눈꽃고원',13,'#baddec','#689bc1','#eefaff','#e9f5fc',[
   [54,'빙하 해변',1],[194,'설원 고갯길',8],[140,'서리 절벽',0],[98,'얼음 호수',15]]],
  ['모래왕국',17,'#e9b668','#b87b4e','#fff4ba','#fddba2',[
   [200,'달아오른 사구',9],[66,'오아시스 요새',13],[240,'화석 골짜기',14],[128,'붉은 협곡',0]]],
  ['잿불화산',21,'#9b6566','#643f52','#ffb169','#c99070',[
   [216,'용암 제련소',11],[91,'유황 분화구',3],[191,'검댕 동굴',7],[153,'용의 심장',2]]],
  ['황혼묘지',25,'#847dab','#534d7e','#ffb6ce','#aca3ce',[
   [28,'묘비 언덕',12],[224,'핏빛 별궁',6],[118,'지옥문',3],[232,'균열의 끝',13]]],
  ['별빛군도',29,'#7375b7','#494979','#bff6fd','#b2b3de',[
   [78,'불사조 정원',8],[111,'천공 다리',1],[127,'빛의 궤도',10],[248,'은하의 심장',15]]]
 ].map(([name,lv,ground,deep,tone,road,areas],w)=>({name,lv,ground,deep,tone,road,w,areas})),
 sites:[],quotas:[3,3,3,4,4,4,4,4],
 zone(pos=H,w=G.realm.w){return w*4+(pos.x>=0?1:0)+(pos.y>=0?2:0)},
 current(){return this.sites[this.zone()]},
 progress(n){return G.gates?.log[n]||{kills:0,wins:0,until:0}},
 found(){return G.gates?.total||0},
 // A regional collection counts once. Use the habitat records so old
 // parties keep their discoveries and a companion's death never shuts a gate.
 signs(w){
  let bits=0
  for(let n=w*4;n<w*4+4;n++)bits|=this.progress(n).seen||0
  return (bits>>10)&7
 },
 credit(w){return w<7&&this.signs(w)===7?1:0},
 open(w){
  return Number.isInteger(w)&&w>=0&&w<=8&&(w<=(G.gates?.frontier||0)||Saga.pass(w-1))
 },
 // Suggest the nearest unfinished step even when a faraway world was tapped.
 route(w){
  let from=0
  while(from<w-1&&this.open(from+1))from++
  const sites=this.sites.slice(from*4,from*4+4)
  const score=s=>this.stage(s.n)*100+min(s.need,this.progress(s.n).kills)
  const boss=sites.filter(s=>!this.progress(s.n).wins).sort((a,b)=>score(b)-score(a))[0]||sites[0]
  const signs=this.signs(from)
  const rare=Array.from({length:3},(_,i)=>{
   const has=s=>this.progress(s.n).seen&(1<<(10+i))
   const site=sites.find(has)||sites[i]
   return {site,k:site.pool[10+i],got:!!(signs&1<<i)}
  })
  return {from,boss,rare,done:this.cleared(from),need:this.quotas[from]}
 },
 cleared(w){return this.worlds[w].areas.filter((_,j)=>this.progress(w*4+j).wins>0).length},
 wait(n,i=2){
  const a=this.progress(n)
  return max(0,Math.ceil(((i===2?a.until:a.cool?.[i])||0)-G.time-1e-8))
 },
 // 'stage' is the first undefeated officer. Completed districts never
 // have to reopen the den, even if the two sentries have since returned.
 stage(n){
  const a=this.progress(n)
  return a.wins?2:a.stage||0
 },
 ready(n,i=2){
  const a=this.progress(n)
  return (a.wins||this.stage(n)>i||this.stage(n)===i&&a.kills>=this.sites[n].chiefs[i].need)&&!this.wait(n,i)
 },
 index(u){return u.officer?u.officer-1:2},
 chief(n,i=this.stage(n)){return this.sites[n].chiefs[i]},
 init(){
  const g=G.gates
  if(!g)return
  Saga.init(g)
  Guild.migrate(g)
  if(g.route===2)return
  for(const [w,q] of [1,2,2,2,3,3,3,4].entries())if(this.cleared(w)>=q)g.frontier=w+1
  for(const [n,a] of Object.entries(g.log)){
   const s=this.sites[n]
   if(a.wins||a.kills>=6+s.j*2+s.w*2){
    a.stage=2;a.kills=max(a.kills,s.need)
   }
  }
  g.route=2
  if(G.realm){
   g.field=min(commandLimit(),friends().length);G.realm.next=0
   // A live pre-route boss and the new den share one spawn slot.
   for(const u of G.units)if(!u.good&&u.regent)u.slot='chief'+(u.regent-1)+'_2'
  }
 },
 line(){return min(commandLimit(),G.gates?.field??commandLimit())},
 gap(){return max(0,commandLimit()-this.line())},
 boonNames:['검의 가호','무리의 가호','수호의 가호'],
 boonEffect:['기사 피해 +18%','소환수 피해 +15%','소환수 받는 피해 −16%'],
 // A pinned boon belongs to one individual, never to its species.
 partner(){
  const u=G.gates?.partner&&livingMember(G.gates.partner)
  return u?.denKind?u:null
 },
 pinBoon(u){
  if(!G.gates||!u?.denKind||livingMember(u.id)!==u||this.block()||!this.line())return false
  if(u.id===G.gates.partner)delete G.gates.partner
  else G.gates.partner=u.id
  if(G.realm){
   if(G.gates.partner)G.realm.boon={id:u.id,i:u.denKind-1}
   else delete G.realm.boon
   delete G.realm.trophy
   reassemble()
  }
  save();sound('guard');return true
 },
 enlist(u){
  if(!G.realm)return
  if(u.denKind){
   const partner=this.partner()
   if(!partner)G.realm.boon={id:u.id,i:u.denKind-1}
   G.realm.trophy={at:G.time,k:u.k,id:u.id,unlock:G.realm.openedBy===u.id}
   sound('rise')
  }
  G.gates.field=min(commandLimit(),this.line()+1)
  G.realm.joined=(G.realm.joined||0)+1
  if(!this.gap()&&G.march?.forage){G.march=null;msg('충원 완료  ·  부대가 다 모였어요',cyan)}
 },
 fallen(u){
  if(G.realm?.boon?.id===u.id){delete G.realm.boon;delete G.realm.trophy;msg('은둔종 전사  ·  가호 소멸','#ffb08b')}
  if(!G.realm||u.reserve)return
  G.gates.field=max(0,this.line()-1)
  const r=G.realm
  r.casualties=(r.casualties||0)+1;r.lossAt=G.time
 },
 stats(n,i=2){
  const s=this.sites[n],v=s.lv-1,a=s.j
  const mid=i!==2
  return {
   max:round((1320+320*v+68*v*v)*(1+a*.09)*(1+.16*(G.cycle-1))*[.39,.57,1][i]),
   dmg:round((15+v*1.44+a*1.9)*[.78,.89,1][i]),
   pactHp:round((150+v*5+a*12)*(1+.25*G.perks[4])*(mid?.73:1)),
   pactDmg:round((11+v*.36+a*1.1)*(mid?.82:1))
  }
 },
 commitment(){
  if(G.realm?.nest)return '왕수 둥지에서 먼저 귀환하세요'
  if(G.fallen||H.hp<=0)return '원정에서 재정비하세요'
  if(G.raid)return '토벌을 마치거나 토벌 메뉴에서 철수하세요'
  if(G.flank)return '기습대를 먼저 격퇴하세요'
  if(G.sky||G.ore||G.eclipse||G.tide||G.reef||G.mirage)return '거점 전투를 마친 후 이동하세요'
  if(G.hunt.id)return '희귀종을 처치하거나 도주할 때까지 싸우세요'
  if(G.hunt.pursuit)return '사냥 메뉴에서 환수 추적을 중단할 수 있어요'
  return ''
 },
 block(){
  const hard=this.commitment()
  if(hard)return hard
  if(H.dash>0||G.drop)return '기술이 끝나면 출발해요'
  if((combat>0||G.shots.length||G.blasts.length||G.mines.length)&&
     G.units.some(u=>!u.good&&u.hp>0&&dist(H,u)<380))return '이동 예약  ·  적을 처치하거나 거리를 벌리세요'
  if(G.siege.some(a=>dist(H,a)<a.r+125))return '포격 범위에서 벗어나세요'
  return ''
 },
 valid(n){
  return Number.isInteger(n)&&(n===-1?!!G.realm:!!this.sites[n]&&this.open(this.sites[n].w))
 },
 // An order belongs to the current live game only. Closing a tab, dying,
 // or issuing a different march never starts an unexpected transfer.
 order:null,
 request(n,k){
  if(!this.valid(n)||this.commitment()||!['command','play'].includes(mode))return false
  if(!this.block())return this.depart(n,k)
  this.order={n,k,until:G.time+20}
  G.march=null;clearInput();mode='play';armed=true
  msg((n<0?'원정 복귀':this.sites[n].name)+' 예약  ·  적과 거리를 벌리세요',cyan,2.6)
  return true
 },
 depart(n,k){
  if(!this.gate(n))return false
  if(k?.trip!=null)Saga.start(k.trip)
  else if(k?.resupply!=null){
   G.realm.resupply=k.resupply
   if(this.gap())this.follow(true)
   msg('처치로 충원  ·  수호자에게 입힌 피해 유지',cyan,3);save()
  }
  else if(k?.job!=null)Guild.begin(n,k.job,k.pick)
  else if(k!=null)this.track(n,k)
  return true
 },
 checkOrder(){
  const q=this.order
  if(!q)return false
  if(G.march||this.commitment()||q.until<=G.time){
   this.order=null;msg('이동 예약 취소',gold)
   return false
  }
  if(this.block())return false
  this.order=null
  return this.depart(q.n,q.k)
 },
 gate(n){
  if(mode!=='command'&&mode!=='play'||!this.valid(n)||this.block())return false
  this.order=null
  const s=this.sites[n]
  // The menu freezes the simulation, so settle valid transfers here.
  if(settleArrivals(Infinity))return false
  if(G.realm?.duelist)Saga.withdraw()
  const home=G.realm?.home||{x:H.x,y:H.y,foes:G.units.filter(u=>!u.good&&u.hp>0)}
  const party=friends()
  G.units=party;G.guide=false
  G.gates??={log:{},total:0,slots:{}}
  this.init()
  G.gates.field??=min(commandLimit(),party.length)
  G.march=null;G.shots=[];G.blasts=[];G.mines=[];G.siege=[]
  delete G.riders;delete G.swoop;delete G.footpath
  if(s){
   G.gates.last=n;G.realm={home,w:s.w,site:n,entered:G.time}
   const partner=this.partner()
   if(partner&&this.line())G.realm.boon={id:partner.id,i:partner.denKind-1}
   this.refresh(s.gate)
   regroupAt({...s.gate,name:this.worlds[s.w].name+'   ·   '+s.name})
  }else{
   delete G.realm;G.units.push(...home.foes)
   regroupAt({x:home.x,y:home.y,name:regions[chapter]+' 원정 복귀'})
  }
  H.inv=max(H.inv||0,1.2);combat=0;save();return true
 },
 // Local packs have deterministic positions and type. Only dead slots are
 // persistent. Regeneration creates a new unit ID, never a fallen companion.
 refresh(pos=H){
  if(G.realm?.nest||G.realm?.trip!=null)return
  const g=G.gates,r=G.realm
  for(const key in g.slots)if(g.slots[key]<=G.time)delete g.slots[key]
  const busy=new Set()
  G.units=G.units.filter(u=>{
   if(u.good)return true
   if(!u.slot||u.hp<=0||dist(pos,u)>1910)return false
   busy.add(u.slot);return true
  })
  const add=(s,x,y,k,key,elite=false,i=-1,flock=false,secret=0)=>{
   if(busy.has(key)||g.slots[key]>G.time||abs(x)>this.width-30||abs(y)>this.height-30||
    dist(pos,{x,y})>1250||i<0&&(dist({x,y},s.gate)<240||s.chiefs.some(b=>dist({x,y},b)<254)))return
   if(i<0&&dist(pos,{x,y})<104)return
   const u=spawn(k,x,y)
   u.slot=key;u.habitatId=s.n;u.elite=elite;u.lv=s.lv+(elite?2:0)
   const power=s.lv
   u.hp=u.max=round(stats[k][0]*(.74+power*.35+power*power*.009)*(elite?2.65:1)*(flock?.61:1))
   u.dmg=round(stats[k][1]*(.56+power*.113)*(elite?1.38:1)*(flock?.54:1))
   u.instinct=1.6;u.cd=.22+(u.id%6)*.079
   u.speed*=1.15+s.w*.052
   if(flock)u.flock=true
   if(secret){
    u.denKind=secret;u.lv+=2
    u.max=u.hp=round(this.stats(s.n,0).max*.92)
    u.dmg=round(this.stats(s.n).dmg*.96)
    u.speed*=1.12
   }
   if(i>=0){
    const v=this.stats(s.n,i)
    u.regent=s.n+1
    if(i<2)u.officer=i+1
    u.lv+=i+1;u.max=u.hp=v.max;u.dmg=v.dmg;u.speed=116;u.range=105;u.rate=1.31;u.pulse=.84
    u.grade=i<2?i:s.j===3?2:s.j?1:0
   }
   busy.add(key)
  }
  for(let n=r.w*4;n<r.w*4+4;n++){
   const s=this.sites[n]
   for(const b of s.chiefs)if(this.ready(n,b.i))add(s,b.x,b.y,b.k,'chief'+n+'_'+b.i,false,b.i)
   for(const [i,a] of s.hides.entries())if(dist(a,pos)<1350){
    const key=n+'h'+i
    add(s,a.x,a.y,s.pool[10+i],key,true,-1,false,i+1)
    for(let j=0;j<3;j++)add(s,a.x+cos(j*2.09)*170,a.y+sin(j*2.09)*170,s.pool[(s.j+i*3+j)%10],key+'g'+j)
   }
   for(const [i,a] of s.nests.entries()){
    if(dist(a,pos)>1420)continue
    for(let j=0;j<a.count;j++){
     const k=s.pool[(i*3+j)%10]
     add(s,a.x+cos(j*2.4)*98,a.y+sin(j*2.4)*85,k,n+'p'+i+'-'+j,i%2===1&&j===0)
    }
   }
   // Outlying weaker packs make it possible to rebuild after a rout.
   for(const [i,a] of s.flocks.entries())if(dist(a,pos)<1400){
    for(let j=0;j<7;j++)add(s,a.x+cos(j*2.4)*86,a.y+sin(j*2.4)*82,s.pool[(i*3+j)%10],n+'f'+i+'-'+j,false,-1,true)
   }
  }
  const size=816
  for(let x=floor(pos.x/size)-2;x<=floor(pos.x/size)+2;x++)
   for(let y=floor(pos.y/size)-2;y<=floor(pos.y/size)+2;y++){
    const rnd=rng(173897+x*238177+y*4487+r.w*1357)
    const cx=(x+.27+.46*rnd())*size,cy=(y+.25+.5*rnd())*size
    const s=this.sites[this.zone({x:cx,y:cy})]
    if(dist({x:cx,y:cy},s.gate)<1550||hypot(pos.x-cx,pos.y-cy)>1410||
     s.nests.some(a=>hypot(cx-a.x,cy-a.y)<470)||s.flocks.some(a=>hypot(cx-a.x,cy-a.y)<450))continue
    const k=floor(rnd()*10),count=4+floor(rnd()*3)
    for(let i=0;i<count;i++)add(s,cx+cos(i*2.4)*90,cy+sin(i*2.4)*78,s.pool[(i+k)%10],r.w+'c'+x+'_'+y+'_'+i,i===0&&rnd()<.45)
   }
  Guild.refresh(pos,busy)
  r.next=G.time+.55
 },
 boss(n,i=2){return G.units.find(u=>!u.good&&!u.outlaw&&!u.sentinel&&u.hp>0&&u.regent===n+1&&this.index(u)===i)},
 danger(){
  return nearest(H,G.units.filter(u=>!u.good&&u.regent),586)
 },
 relic(n=this.zone()){
  return nearest(H,this.sites[n].relics.filter(a=>!G.gates.relics?.[a.id]),1e6)
 },
 travel(){
  if(G.march?.relic!=null){G.march=null;save();return}
  const a=this.relic()
  if(a){marchTo(a);G.march.relic=a.id;save()}
 },
 count(n){
  let bits=this.progress(n).seen||0,i=0
  for(;bits;bits&=bits-1)i++
  return i
 },
 trail(n,k){
  const s=this.sites[n],slot=s.pool.indexOf(k)
  if(slot<0){
   const chief=s.chiefs.find(b=>b.k===k)
   if(!chief||!this.ready(n,chief.i))return this.goal(n)
   return this.boss(n,chief.i)||chief
  }
  const live=nearest(H,G.units.filter(u=>!u.good&&u.habitatId===n&&u.k===k),1700)
  if(live)return live
  if(slot>=10){
   const hide=s.hides[slot-10],a=ang(hide,H)
   return {x:hide.x+cos(a)*180,y:hide.y+sin(a)*180}
  }
  let best=null,score=Infinity
  for(const f of [false,true]){
   const list=f?s.flocks:s.nests
   for(let i=0;i<list.length;i++){
    const j=(slot+10-i*3%10)%10
    if(j>=(f?7:list[i].count))continue
    const key=n+(f?'f':'p')+i+'-'+j
    const delay=max(0,(G.gates.slots[key]||0)-G.time)
    const v={x:list[i].x+cos(j*2.4)*(f?86:98),y:list[i].y+sin(j*2.4)*85}
    const d=dist(H,v)+delay*345
    if(d<score){score=d;best=v}
   }
  }
  // Leave the spawn point clear while the pack regenerates.
  if(!best)return s.gate
  const a=ang(best,H)
  return {x:best.x+cos(a)*164,y:best.y+sin(a)*164}
 },
 track(n,k){
  if(!G.realm||G.realm.w!==floor(n/4))return
  marchTo(this.trail(n,k));G.march.huntZone=n;G.march.targetKind=k;save()
 },
 goal(n,forage=false){
  const s=this.sites[n],i=this.stage(n)
  if(!forage&&this.ready(n,i))return this.boss(n,i)||s.chiefs[i]
  const key=forage?'f':'p',sites=forage?s.flocks:s.nests
  const foes=G.units.filter(u=>!u.good&&u.habitatId===n&&!u.regent&&u.hp>0&&(!forage||u.flock))
  const near=nearest(H,foes,480)
  if(near)return near
  let best,score=Infinity
  for(let j=0;j<sites.length;j++){
   const a=sites[j],limit=forage?7:a.count
   const d=dist(a,H)+(forage||j>>1===i?0:1800)
   if(d>=score)continue
   for(let k=0;k<limit;k++)if(!(G.gates.slots[n+key+j+'-'+k]>G.time)){
    best=a;score=d;break
   }
  }
  if(best)return nearest(best,foes,220)||best
  return nearest(H,foes,1350)||sites[0]
 },
 follow(forage=false){
  const s=this.current()
  if(G.march?.huntZone!=null&&!!G.march.forage===forage){G.march=null;save();return}
  const v=this.goal(s.n,forage)
  marchTo(v);G.march.huntZone=s.n;G.march.forage=forage;save()
 },
 tick(dt){
  if(G.realm.nest)return Lodge.tick(dt)
  const r=G.realm,n=this.zone()
  if(r.site!==n){r.site=n;msg(this.sites[n].name+'   ·   Lv.'+this.sites[n].lv,cyan);r.next=0}
  if(r.trip!=null)Saga.tick()
  else if(!(r.next>G.time))this.refresh()
  const s=this.sites[n]
  if(r.trip==null)for(const a of s.relics){
   if(dist(H,a)<134&&!G.gates.relics?.[a.id]){
    G.gates.relics??={};G.gates.relics[a.id]=true
    Guild.ensure(s.w).stock+=8
    legacy.ore+=4;persist()
    G.charge=100;heal(H,H.max*.38,true)
    G.hunt.checkpoint=true
    if(G.march?.relic===a.id)G.march=null
    r.found={at:G.time,name:a.name}
    fx('nova',a.x,a.y,gold,.64,156);sound('win')
   }
  }
  if(G.march?.patrol&&this.progress(G.march.huntZone).kills>=G.march.patrol){
   G.march=null;msg('소탕 의뢰 완료   ·   수첩에서 다음 의뢰 선택',gold,2.5);G.hunt.checkpoint=true
  }
  if(G.march?.huntZone!=null){
   const m=G.march,tracing=m.targetKind!=null
   const v=m.warrant?Guild.aim():tracing?this.trail(m.huntZone,m.targetKind):this.goal(m.huntZone,!!(m.forage||m.patrol))
   if(dist(H,v)<(v.hp?82:tracing?16:82)){
    G.march.x=H.x;G.march.y=H.y
   }
   else{G.march.x=v.x;G.march.y=v.y}
  }
  // A commander attacks the formation and can be interrupted by a dash.
  for(const u of G.units)if(u.regent&&!u.good&&u.hp>0&&dist(H,u)<525){
   if(!u.enraged&&u.hp<=u.max*.48){
    u.enraged=true;u.pulse=.42;u.speed=145
    pop(u,'분노!',gold,26);fx('nova',u.x,u.y,'#ff906d',.55,180)
   }
   u.pulse-=dt
   if(u.pulse>0||channel(u))continue
   const f=riteFamily(u),delay=u.enraged?1.16:1.52
   const team=marching(),front=nearest(u,team.filter(v=>!v.rear),390)
   const aim=front||H,zones=riteShape(f,u,aim,u.grade)
   if(front)zones.push({x:front.x,y:front.y,r:88+5*s.w,hole:0})
   const back=team.filter(v=>v.rear)
   if(back.length&&s.w>=2&&(!u.officer||u.officer===2)){
    const v=back[floor(back.length/2)]
    zones.push({x:v.x,y:v.y,r:126+4*s.w,hole:0})
   }
   if(u.skyLaw!=null)Saga.hazard(u,zones,back)
   G.mines.push({rite:f,zones,x:aim.x,y:aim.y,source:u.id,k:u.k,t:delay,s:delay,good:false,col:ranges[f][6],d:u.dmg*(u.enraged?2.28:1.9)})
   u.pulse=u.enraged?3.15:4.35;sound('warn')
  }
 },
 kill(u){
  if(u.sentinel)return Saga.win(u)
  if(u.crown)return Lodge.kill(u)
  const g=G.gates,n=u.habitatId,s=this.sites[n],r=G.realm
  const a=g.log[n]??={kills:0,wins:0,until:0}
  Guild.addKill(u,s,a)
  if(u.contract)return
  const prior=a.seen,locked=!!(u.denKind||u.regent)&&!this.open(s.w+1)
  const idx=u.regent?13+this.index(u):s.pool.indexOf(u.k)
  if(idx>=0&&!(a.seen&(1<<idx))){
   a.seen=(a.seen||0)|(1<<idx)
   const total=this.count(n)
   if(total%4===0){
    const ore=total===16?12:3
    legacy.ore+=ore;persist()
    pop(u,'서식종 '+total+'/16  ·  제련석 +'+ore,gold,22)
   }
  }
  if(G.march?.targetKind===u.k&&G.march.huntZone===n){
   G.march=null;msg(types[u.k]+' 추적 완료  ·  영혼 귀속',cyan)
  }
  if(!u.regent){
   g.slots[u.slot]=G.time+(u.denKind?90:this.commonDelay)
   a.kills++
   if(u.denKind&&locked&&this.open(s.w+1))r.openedBy=u.id
   if(u.elite){legacy.ore++;persist();pop(u,'제련석 +1',gold)}
   if(a.kills===this.chief(n).need){msg(types[this.chief(n).k]+' 등장!',gold);sound('war');r.next=0}
  }else if(u.officer){
   const i=u.officer-1
   a.cool??=[0,0];a.cool[i]=G.time+64
   const first=!a.wins&&this.stage(n)===i
   if(first)a.stage=i+1
   const stone=first?3+s.w:1
   legacy.ore+=stone;persist()
   r.reward={n,officer:u.officer,at:G.time,id:u.id,first,stone}
   r.next=0
   G.mines=G.mines.filter(m=>m.source!==u.id)
   if(!G.march?.forage&&G.march?.targetKind==null)G.march=null
   pop(u,'수문장 격파',gold,25);fx('pact',u.x,u.y,cyan,.72,87);sound('rise')
  }else{
   if(G.march?.huntZone!=null&&G.march.targetKind==null)G.march=null
   a.until=G.time+this.bossDelay
   const first=!a.wins++
   if(first)g.total++
   const unlock=locked&&this.open(s.w+1)
   G.xp+=6+s.w
   G.mines=G.mines.filter(m=>m.source!==u.id)
   const stone=first?6+s.w:2
   legacy.ore+=stone
   const loot=spoils[floor(n/2)]
   const gearFound=first&&loot!=null&&!legacy.ranks[loot]
   if(gearFound)legacy.ranks[loot]=1
   persist()
   r.reward={n,at:G.time,id:u.id,first,unlock,stone,item:gearFound?loot:null}
   pop(u,first?'첫 정복!':'보스 격파!',gold,32)
   fx('pact',u.x,u.y,cyan,.96,120);sound('win')
   if(typeof punch==='function')punch(1.18,H,u,gold)
  }
  if(u.regent||u.elite||a.seen!==prior||G.time-(r.saved||0)>=3){
   G.hunt.checkpoint=true;r.saved=G.time
  }
 },
 recruit(u){
  if(u.crown)return Lodge.bind(u)
  const s=this.sites[u.habitatId]
  if(u.regent){
   const v=this.stats(s.n,this.index(u))
   u.oathRank=u.officer?2+this.index(u):3+(s.j===3?1:0);u.max=v.pactHp;u.dmg=v.pactDmg
   u.range=stats[u.k][2];u.speed=stats[u.k][3];u.rate=stats[u.k][4]
   delete u.enraged;delete u.pulse
  }else{
   u.max=round(stats[u.k][0]*(1.04+s.w*.105)*(u.elite?1.29:1)*(1+.25*G.perks[4]))
   u.dmg=stats[u.k][1]*(.69+s.w*.06)*(u.elite?1.12:1)
   if(u.elite)u.vanguard=true
   if(u.denKind){u.oathRank=3;u.dmg*=1.16;u.max=round(u.max*1.24)}
  }
  if(u.sentinel)Saga.bind(u)
  if(u.outlaw){u.oathRank=3;u.dmg*=.9}
  if(u.contract&&!u.outlaw){u.range=stats[u.k][2];u.speed=stats[u.k][3];u.role=atlas[u.k].role}
  delete u.campStyle;delete u.contract;delete u.starlit
  delete u.preparing;delete u.flock;delete u.slot;delete u.habitatId
  u.hp=u.max
 }
}
// Every province has 32 native and 32 visiting species. Select by habitat
// rather than rolling from the whole atlas. Regional bosses never migrate.
const visitors=[
 [34,35,32,36,73,75,50,49],[48,51,52,53,196,193,197,77],[38,37,69,74,187,189,185,190],[65,68,67,72,79,243,245,131],
 [7,3,4,61,183,178,133,181],[9,52,97,100,202,205,246,198],[26,27,29,31,81,83,212,213],[89,90,136,142,132,134,158,154],
 [68,67,64,70,31,27,29,180],[206,202,203,103,61,242,129,217],[26,25,169,170,175,227,230,119],[221,220,219,222,223,218,233,102],
 [9,15,11,8,44,41,46,43],[65,71,69,72,10,177,181,77],[132,134,89,95,154,158,159,90],[21,17,23,207,205,215,109,106],
 [6,4,38,39,37,36,59,61],[146,145,149,148,19,21,20,16],[95,93,92,94,177,178,179,180],[142,141,156,152,99,102,221,220],
 [86,81,82,87,16,19,22,20],[130,135,134,142,247,241,138,102],[60,61,57,59,202,207,201,203],[113,116,119,239,234,237,238,235],
 [175,172,170,169,213,212,214,210],[8,10,11,14,69,65,64,68],[147,150,146,19,20,102,96,103],[184,190,188,186,159,158,137,143],
 [53,55,51,50,49,182,179,196],[185,63,62,57,14,15,193,195],[23,21,17,99,97,100,87,84],[89,95,155,159,136,139,163,165]
]
for(const {w,areas,lv} of Realm.worlds)for(const [j,[k,name,rite]] of areas.entries()){
 const n=w*4+j,gate={x:j%2?6250:-6250,y:j>1?4750:-4750}
 const angle=n===0?.09:(w*1.37+j*1.83+.2)%TAU
 const at=(d,b)=>({x:round(gate.x+d*cos(angle+b)),y:round(gate.y+d*sin(angle+b))})
 const den=at(3840,0)
 const pack=Array.from({length:8},(_,i)=>(k>>3)*8+i).filter(id=>id!==k).sort((a,b)=>stats[a][0]-stats[b][0])
 if(!n)pack.splice(0,7,1,2,0,3,4,6,7)
 const pool=[...pack.slice(0,5),...visitors[n]]
 const need=25+3*w+2*j
 const chiefs=[at(1960,-.81),at(3170,.72),den].map((v,i)=>({...v,i,k:i===2?k:pack[5+i],
  need:i===2?need:Math.ceil(need*(i+1)/3),rite:(rite+[5,11,0][i])%16}))
 const nests=[],route=[gate]
 for(const b of chiefs){
  const v=route.at(-1)
  for(const f of [.32,.66]){
   const a={x:round(v.x+(b.x-v.x)*f),y:round(v.y+(b.y-v.y)*f),count:Math.ceil(need/6)+1}
   nests.push(a);route.push(a)
  }
  route.push(b)
 }
 const flocks=[at(692,2.3),at(1450,2.42),at(2270,2.8),at(2920,3.5),at(2060,3.81),at(1150,4.06)]
 // Keep these three species off the main road and out of replenishment packs.
 const hides=[at(3910,-1.29),at(4180,1.79),at(4250,3.17)]
 const outposts=[at(2850,-1.56),at(3270,2.27),at(3360,-2.51),at(2550,1.58)]
 const relics=Guild.regions[w].places.map((name,i)=>({
  id:n*3+i,hp:1,name,...at([3030,3760,4300][i],i*2.09+1.37)
 }))
 Realm.sites.push({n,w,j,k,name,rite,gate,den,nests,pack,pool,route,chiefs,flocks,hides,relics,outposts,lv:lv+j,need})
}
// Field attacks use the same footprint for preview, movement and collision.
// The role chooses a tactic, species and tier alter reach and recovery.
const FieldTactics={
 names:['부채 베기','옆구리 돌진','후열 화살비','생명 수확','지진파','연쇄 화염','십자 속박','관통창'],
 rites:[3,0,2,12,9,6,13,11],
 cast(u,party,rear){
  const s=Realm.sites[u.habitatId],r=G.realm
  if(u.regent||u.flock||u.cd>1.2||u.hp<=0||u.volley>G.time||dist(u,H)>474||
    active(u,'기절')||active(u,'봉인')||active(u,'침묵')||active(u,'수면'))return
  const role=u.role,live=G.mines.filter(m=>m.drill!=null)
  if(live.length>=(s.w>=3?3:2)||live.some(m=>m.drill===role)||r.nextCast>G.time)return
  const candidates=party.filter(a=>a!==H&&a.hp>0&&dist(u,a)<455)
  const back=rear.filter(a=>a.hp>0)
  let v=nearest(u,candidates,455)||H
  if(role===2&&back.length)v=back[(u.k+u.id)%back.length]
  if(role===1&&candidates.length)v=candidates.reduce((a,b)=>abs(a.x-H.x)>abs(b.x-H.x)?a:b)
  if(role===5&&candidates.length)v=candidates[(u.k+u.id)%candidates.length]
  const d=dist(u,v)
  if(d>[189,365,900,300,178,442,412,380][role])return
  const zones=[],dir=ang(u,v),adj=u.elite?12:u.k%4*2
  const disk=(a,r,hole=0)=>zones.push({x:a.x,y:a.y,r:r+adj,hole})
  const lane=(a,angle,len,r)=>zones.push({x:a.x,y:a.y,dir:angle,len,r:r+adj})
  switch(role){
   case 0:for(let i=-1;i<=1;i++)lane(u,dir+i*.5,168,36);break
   case 1:lane(u,dir,d+44,39);disk(v,67);break
   case 2:for(let j=-1;j<=1;j++)disk({x:v.x+j*116,y:v.y+j*14},76);break
   case 3:disk(v,116);break
   case 4:disk(u,225,54);break
   case 5:for(let i=-1;i<=1;i++)disk({x:v.x+cos(dir)*113*i,y:v.y+sin(dir)*113*i},78);break
   case 6:for(const a of [dir,dir+PI/2])lane({x:v.x-153*cos(a),y:v.y-153*sin(a)},a,306,39);break
   case 7:lane(u,dir,d+159,43);break
  }
  const t=[.92,.95,1.45,1.19,1.18,1.29,1.26,1][role]
  G.mines.push({rite:this.rites[role],drill:role,x:v.x,y:v.y,zones,source:u.id,k:u.k,t,s:t,good:false,
   d:u.dmg*[1.7,2.05,1.8,2.3,2.05,1.78,1.46,1.84][role],col:ranges[this.rites[role]][6]})
  r.nextCast=G.time+(s.w<2?.61:.38)
  u.volley=G.time+4.05+(u.k%6)*.29
  u.preparing=G.time+t
  u.cd=t+.18
 },
 resolve(m,u,party,rear){
  if(active(u,'기절')||active(u,'수면')||active(u,'봉인'))return
  const role=m.drill
  const src={x:u.x,y:u.y,k:u.k,owner:u.id,good:false,echo:true}
  fx('rite',m.x,m.y,m.col,.42,1,{zones:m.zones,rite:m.rite,good:false})
  if(role===1){
   fx('afterWild',u.x,u.y,m.col,.32,1,{k:u.k})
   u.x=m.x;u.y=m.y;bound(u)
  }
  for(const a of party.concat(rear)){
   if(a.hp<=0||!m.zones.some(z=>riteContains(z,a)))continue
   const hp=a.hp
   hurt(a,m.d*(a===H?.63:1),src,role===4?310:role===1?186:42)
   if(hp<=a.hp)continue
   if(role===3)heal(u,min(hp,hp-a.hp)*.33)
   if(a.hp<=0)continue
   if(role===5)status(a,'침식',1.7)
   if(role===6)status(a,'속박',a===H?.34:1.05)
  }
  sound('hit')
 }
};
