// The atlas stores a route, never a second copy of a living monster.
// One journal per expedition. A chapter can be set aside and picked up later.
const Saga={
 books:[
 ['달뿔의 귀향','발자국 추적','숫자 순서로 새끼를 찾아 집에 데려가세요.','풀잎 편지|여우의 샛길|무너진 둑|잃어버린 무리|사슴지기의 밤|달뿔의 약속|귀향의 행렬|뿌리 아래 정원','새끼들이 사라진 밤, 풀잎에 남은 발자국이 빛났다.','길을 잃은 무리가 다시 숲을 밝힌다.','새순','폭풍으로 전열을 추가 회복',6],
 ['파도에 잠긴 편지','조류 구조','표류자를 모두 구하고 등대로 가세요. 화살표는 급류예요.','첫 조난 신호|유리병 우편|진주 여울|닻 없는 배|안개 등대|인어의 해도|바다 우체국|가라앉은 왕실','백 년 전 우편선에서 아직도 구조 신호가 온다.','마지막 편지가 산호초 너머로 배달됐다.','해류','돌진하면 기사에게 보호막',4],
 ['자정의 마지막 열차','선로 복원','선로를 눌러 두 역을 이으세요. 금색 못은 고정돼요.','석탄역|도둑의 지선|철새 승강장|유실 화물칸|뒤집힌 광맥|침묵의 기관실|자정의 출발|지하 도시','광부를 태운 마지막 열차가 빈 승강장을 맴돈다.','광산의 오래된 승강기가 다시 움직인다.','강철','출격하면 폭풍 대기 감소',11],
 ['녹지 않는 봄','빙판 활주','방향을 고르면 벽까지 미끄러져요. 얼음꽃을 모두 모으세요.','첫 서리|빙정 호수|눈 아래 샘|설인의 어깨|조각난 계절|눈꽃 표본실|한겨울의 봄|백야의 온실','눈 속에 갇힌 봄을 얼음꽃이 기억하고 있다.','서리 아래서 첫 꽃이 피었다.','서리','집결할 때 주위 적 속박',8],
 ['사막을 걷는 도시','오아시스 상단','한 칸에 물 1통. 우물에서 채우고 화물을 모두 배달하세요.','소금 수레|거울 오아시스|떠돌이 장터|비단길|타버린 대상단|모래의 문서고|도시가 멈춘 날|금빛 지하수','잠들지 않는 상단이 물을 찾아 사막을 떠돈다.','마지막 수레가 새 우물가에 닻을 내렸다.','사금','집결하면 군단 가속',10],
 ['재에서 태어난 심장','화로 단조','풀무를 두드려 모든 불을 끄세요. 표시된 이웃도 뒤집혀요.','부서진 모루|붉은 숯|용광로의 맥|불새의 둥지|용의 허물|검은 불꽃|심장의 주조|꺼지지 않는 별','쇳물 속에서 오래전 멈춘 심장 소리가 들린다.','도시를 데우는 심장이 다시 뛴다.','불꽃','폭풍으로 추가 화염 피해',3],
 ['이름을 돌려주는 밤','등불 잠입','붉은 다음 시야를 피해 혼백을 모으세요. 내 칸을 누르면 대기해요.','빈 묘비|향 없는 꽃|잠든 호위병|소리 없는 종|망자의 증언|달 없는 정원|이름의 행렬|새벽의 만찬','기억을 잃은 영혼이 불 꺼진 등대 앞에 서 있다.','돌아오지 못한 이름들이 등불에 새겨졌다.','영혼','출격하면 천검 충전',12],
 ['별을 잇는 항해사','별자리 항해','이웃 별을 한 번씩만 밟아 마지막 별에 도착하세요.','그믐의 항구|길잡이 별|하늘고래|밤의 경계|이중성의 춤|별을 잃은 용|첫 번째 새벽|별이 태어난 곳','여덟 세계를 잇던 별길이 밤하늘에서 사라졌다.','여덟 개의 별길을 따라 낯선 하늘이 열린다.','혜성','돌진하면 주위 적에 취약 낙인',15]
 ].map(([name,game,rule,names,opening,ending,art,perk,rite],w)=>({w,name,game,rule,names:names.split('|'),opening,ending,art,perk,rite})),
 moons:['들개','진주','청동','고드름','저울','불비','그믐','은하','까마귀','폭풍','쌍성','여명'],
 // A deep sky changes the counterplay, not just HP. The recovered crest
 // offers a related passive. Only one crest can be active across the atlas.
 laws:[
  ['무리 사냥','기사 피해 반감. 소환수로 공격하세요','군단이 체력 절반 이하 적에게 추가 피해'],
  ['물거울','멀리서 공격하면 방어. 기사와 붙으세요','기사 주변 아군이 받는 피해 감소'],
  ['청동 갑주','돌진으로 갑주를 깨면 4초간 약점 노출','돌진 공격 피해 증가'],
  ['빙하 고리','수호자 곁에선 방어. 기사와 거리를 두세요','후열 소환수 공격 피해 증가'],
  ['균형의 저울','체력 절반부터 군단 저항. 기사로 마무리','검격 막타 중 기사 피해 증가'],
  ['유성우','전열과 기사에게 유성 3발 추가. 산개하세요','폭풍 직후 기사 피해 증가'],
  ['검은 해','시전 중 방어. 돌진으로 차단하세요','영창 중인 적에게 추가 피해'],
  ['별빛 물결','이중 고리 안쪽을 파고드세요','기사가 근접한 적에게 추가 피해'],
  ['그림자 습격','후열에 십자 공격. 집결로 피하세요','후열이 받는 피해 감소'],
  ['회오리','돌격 진형에 날개바람. 호위나 산개가 유리해요','호위 진형에서 군단 공격 피해 증가'],
  ['쌍성 교차','기사와 군단이 번갈아 치면 약점 노출','수호자와 지역 보스 동료의 공격 강화'],
  ['여명의 심판','각성 후 출격이나 집결로 방어를 푸세요','체력 35% 이하 전우가 받는 피해 감소']
 ],
 badges(i){
  let n=0
  for(const a of Object.values(G.gates?.saga?.zones||{}))if(a.medals&1<<i)n++
  return n
 },
 strength(i){return 6+2*this.badges(i)},
 select(i){
  const t=G.gates?.saga
  if(!t||!this.laws[i]||!this.badges(i))return false
  if(t.crest===i)delete t.crest
  else t.crest=i
  this.rates()
  save();sound('up');return true
 },
 // Combat reads the value cached on selection or discovery, never scans
 // the journal for each unit in a volley.
 crestHit(i,u,from,dash){
  if(u.good){
   return i===1&&u!==H&&dist(u,H)<185||i===8&&u.rear||i===11&&u!==H&&u.hp<.35*u.max
  }
  const hero=from===H||from.owner===0
  return i===0&&!hero&&u.hp<=u.max*.5||i===2&&dash||i===3&&from.rear||
   i===4&&hero&&H.atk>0&&H.combo===2||i===5&&hero&&G.cd[2]>G.cool[2]-.12||
   i===6&&!!channel(u)||i===7&&hero&&dist(u,H)<142||i===9&&G.order===1&&!hero||
   i===10&&from.regent&&!from.officer
 },
 ward(u,hero,dash){
  const i=u.skyLaw
  switch(i){
   case 0:return hero?.5:1.14
   case 1:return dist(H,u)>178?.44:1.18
   case 2:if(dash)u.crack=G.time+4;return u.crack>G.time?1.37:.42
   case 3:return dist(H,u)<155?.55:1.24
   case 4:return hero===(u.hp<=.5*u.max)?1.26:.55
   case 6:return channel(u)&&!dash?.27:1
   case 9:return G.order===0?.53:1.15
   case 10:{
    const alternate=u.lastSide!=null&&u.lastSide!==hero
    u.lastSide=hero
    return alternate?1.85:.6
   }
   case 11:return u.switched&&!(u.crack>G.time)?.4:1.09
   default:return 1
  }
 },
 hazard(u,zones,back){
  const i=u.skyLaw
  if(i===5)for(let n=-1;n<=1;n++)zones.push({x:H.x+n*119,y:H.y-n*60,r:84,hole:0})
  if(i===7)for(let d=0;d<2;d++)zones.push({x:u.x,y:u.y,r:201+142*d,hole:136+142*d})
  if(i===8)zones.push(...riteShape(13,u,back[0]||H,1))
  if(i===9&&G.order===0)zones.push(...riteShape(3,u,H,1))
 },
 // Forks are authored, not kill quotas. Numbers are bit masks of preconditions.
 routes:[
  [0,1,1,6,8,8,48,127],[0,1,1,2,4,24,32,127],
  [0,1,2,4,4,24,32,127],[0,1,1,6,8,16,32,127],
  [0,1,2,2,12,16,32,127],[0,1,1,6,8,8,48,127],
  [0,1,2,4,8,8,48,127],[0,1,1,6,8,16,32,127]
 ],
 // Either branch is enough at these crossroads. The final secret requires both.
 forks:[[3],[5],[5],[3],[4],[6],[6],[3]],
 stages:[1,2,2,3,2,3,3,3],
 init(g){
  if(g.saga){this.rates();return}
  for(let w=0;w<8;w++)if(Guild.report(w).pass)g.frontier=max(g.frontier||0,w+1)
  g.saga={zones:{},gems:0,ranks:Array(8).fill(0),wear:[],earned:0}
 },
 valid(t){
  const integer=(v,n=1e9)=>Number.isInteger(v)&&v>=0&&v<=n
  return t&&(t.crest==null||integer(t.crest,11))&&integer(t.gems)&&integer(t.earned)&&Array.isArray(t.ranks)&&t.ranks.length===8&&t.ranks.every(v=>integer(v,12))&&
   Array.isArray(t.wear)&&t.wear.length<=2&&new Set(t.wear).size===t.wear.length&&t.wear.every(v=>integer(v,7)&&t.ranks[v])&&
   t.zones&&typeof t.zones==='object'&&!Array.isArray(t.zones)&&Object.entries(t.zones).every(([key,a])=>/^[0-7]$/.test(key)&&a&&integer(a.loop)&&(a.medals==null||integer(a.medals,4095))&&(a.loop?integer(a.sky,11):a.sky==null)&&integer(a.mask,255)&&integer(a.secrets,255)&&
    Array.isArray(a.trips)&&a.trips.length===8&&a.trips.every((q,j)=>q&&(q.wound==null||Number.isFinite(q.wound)&&q.wound>0&&q.wound<=1&&q.room===this.stages[j]&&!(a.mask&1<<j))&&integer(q.room,this.stages[j])&&integer(q.chests,7)&&Array.isArray(q.moves)&&q.moves.length<=256&&q.moves.every(v=>integer(v,35))&&
     (!q.moves.length||this.validMoves(+key,a,q,j))))&&
   (t.crest==null||Object.values(t.zones).some(a=>a.medals&1<<t.crest))
 },
 validMoves(w,a,q,j){
  if(q.room>=this.stages[j]||(a.mask&1<<j))return false
  const b=Trails.build(this.rule(w,j,q.room,a.loop),j,q.room,a.loop?8*a.loop+w:0)
  let s=Trails.initial(b)
  for(const i of q.moves){
   s=Trails.move(b,s,i)
   if(!s||Trails.won(b,s))return false
  }
  return true
 },
 empty(){return {loop:0,mask:0,secrets:0,trips:Array.from({length:8},()=>({room:0,moves:[],chests:0}))}},
 record(w){return G.gates?.saga?.zones[w]||this.empty()},
 ensure(w){return G.gates.saga.zones[w]??=this.empty()},
 complete(w){const a=G.gates?.saga?.zones[w];return !!(a&&(a.loop||a.mask&64))},
 // One journey and the local lords are the story. The six commissions
 // show optional progress in parallel with the field hunts.
 pass(w){return Guild.bossDone(w)&&this.complete(w)},
 open(w,j){
  if(!this.books[w]||!Number.isInteger(j)||j<0||j>7||!Realm.open(w))return false
  const a=this.record(w),need=this.routes[w][j]
  return !need||(this.forks[w].includes(j)?!!(need&a.mask):(need&a.mask)===need)
 },
 next(w){
  const a=this.record(w)
  if(a.mask===255)return 7
  for(const j of [6,5,4,3,1,2,0,7])if(this.open(w,j)&&!(a.mask&1<<j))return j
  return 0
 },
 // Every chapter is reached at actual map coordinates. All waypoints stay
 // inside the selected district, far from its neighbouring portal.
 place(w,j,room,loop=0){
  const n=w*4+((j+w+loop)%4),gate=Realm.sites[n].gate
  const r=rng(59137*(w+2)+7429*(j+1)+Math.imul(loop,73856093))
  const angle=r()*TAU+room*(1.68+.78*r())
  const d=(j===0&&!loop?1780:2730)+r()*970
  return {n,x:round(gate.x+d*cos(angle)),y:round(gate.y+d*sin(angle))}
 },
 point(w,j){
  const a=this.record(w),room=min(a.trips[j].room,this.stages[j]-1)
  return this.place(w,j,room,a.loop)
 },
 // A later sky rotates the companion species and the two halves of the fight.
 keeper(w,j){
  const a=this.record(w),s=Realm.sites[w*4+((j+w+a.loop)%4)]
  const k=s.pool[(j*3+4+a.loop*5+floor(a.loop/4))%13]
  const phase=(w+j+a.loop)%8
  return {k,phase,rite:(this.books[w].rite+j+a.loop*3+(a.sky||0))%16,name:this.books[w].art+'의 '+types[k],rank:min(5,3+(j>=6?1:0)+(a.loop?1:0))}
 },
 // Later circuits splice neighbouring mechanics into the middle chamber.
 rule(w,j,room,loop){return room===1&&loop?(w+1+(loop-1+j)%7)%8:w},
 board(w,j){
  const a=this.record(w),t=a.trips[j]
  if(t.room>=this.stages[j])return
  const kind=this.rule(w,j,t.room,a.loop),tag=[w,j,t.room,a.loop].join('.')
  if(this.cache?.tag!==tag){
   const b=Trails.build(kind,j,t.room,a.loop?8*a.loop+w:0)
   this.cache={b,tag}
  }
  const b=this.cache.b
  let s=Trails.initial(b)
  for(const i of t.moves){s=Trails.move(b,s,i);if(!s)return}
  return {b,s,t}
 },
 ready(w,j){
  const r=G.realm
  return r?.w===w&&r.trip===j&&r.arrived&&dist(H,this.point(w,j))<215&&!r.duelist&&!(this.record(w).mask&1<<j)
 },
 press(w,j,id){
  if(!this.ready(w,j))return false
  const data=this.board(w,j)
  if(!data)return false
  const {b,s,t}=data
  if(id===-1||id===-2){
   if(id===-1)t.moves.pop();else t.moves=[]
   return true
  }
  if(t.moves.length>=256)return false
  const v=Trails.move(b,s,id)
  if(!v)return false
  t.moves.push(id)
  if(Trails.won(b,v)){this.resolve(w,j,false);this.walk(w,j)}
  else if(t.moves.length%8===0)save()
  return true
 },
 // A recruited local species knows these trails. The record alone never
 // qualifies. A living individual takes a place at the front and is at risk.
 guide(w,j){
  const a=this.record(w),n=w*4+((j+w+a.loop)%4),i=(j+a.loop+w)%3
  const k=Realm.sites[n].pool[10+i]
  const alive=v=>v.k===k&&v.good&&v.hp>0&&v.denKind
  return {k,n,i,u:G.units.find(v=>alive(v)&&!v.reserve)||G.units.find(alive)}
 },
 canGuide(w,j){
  const a=this.record(w),t=a.trips[j]
  return !!(a.loop||t.room>0)&&t.room<this.stages[j]&&!(a.mask&1<<j)
 },
 guidePath(w,j){
  if(!this.ready(w,j)||!this.canGuide(w,j)||!Realm.line())return false
  const u=this.guide(w,j).u
  if(!u)return false
  G.realm.scout=u.id
  this.resolve(w,j,true)
  this.walk(w,j)
  return true
 },
 resolve(w,j,shortcut){
  const t=this.record(w).trips[j]
  t.moves=[];t.room++;G.realm.arrived=false
  if(!shortcut){
   G.gates.saga.gems++;G.gates.saga.earned++
   Guild.ensure(w).stock+=6
  }
  sound('win')
  if(t.room===this.stages[j])this.summon(w,j)
 },
 go(w,j){
  if(!this.open(w,j)||this.record(w).mask&1<<j||Realm.commitment())return false
  const p=this.point(w,j)
  if(G.realm?.w===w&&G.realm.trip===j){
   if(this.ready(w,j))return true
   this.walk(w,j)
   return true
  }
  return Realm.request(p.n,{trip:j})
 },
 start(j){
  const r=G.realm,w=r.w
  this.ensure(w)
  r.trip=j
  G.units=friends()
  if(this.record(w).trips[j].room>=this.stages[j]){
   const p=this.point(w,j)
   regroupAt({x:p.x-195,y:p.y+90})
   this.summon(w,j)
  }
  this.walk(w,j)
 },
 walk(w,j){
  const p=this.point(w,j)
  marchTo(p);G.march.pilgrim=true
  G.realm.arrived=false
  save()
 },
 // A retreat changes the field, not the outcome of this fight. Timed
 // effects expire on transfer, and the second phase shield cannot respawn.
 withdraw(){
  const r=G.realm
  if(!r?.duelist||r.trip==null)return
  const u=G.units.find(v=>v.id===r.duelist&&!v.good&&v.hp>0)
  if(u)this.ensure(r.w).trips[r.trip].wound=min(1,u.hp/u.max)
 },
 restock(){
  const r=G.realm
  if(!r?.duelist||r.trip==null||!Realm.gap())return false
  return Realm.request(r.site,{resupply:r.trip})
 },
 summon(w,j){
  const r=G.realm
  if(r.duelist)return
  const a=this.record(w),p=this.point(w,j),o=this.keeper(w,j)
  const u=spawn(o.k,p.x+148,p.y-83),v=Realm.stats(p.n)
  const factor=1+min(1.6,Math.log2(1+a.loop)*.29)
  u.max=u.hp=round(v.max*(1.15+.15*j)*factor)
  Object.assign(u,{slot:'story'+w+'_'+j,habitatId:p.n,lv:Realm.sites[p.n].lv+3,regent:p.n+1,
   sentinel:w+1,folio:j,markRite:o.rite,phase:o.phase,grade:2,elite:true,pulse:1.4,cd:1.15,speed:146,range:112,rate:1.36,
   dmg:round(v.dmg*(1+.06*j)*sqrt(factor)),inv:0})
  if(a.loop){
   u.skyLaw=a.sky
  }
  const t=a.trips[j]
  if(t.wound){
   u.hp=u.max*t.wound
   if(t.wound<=.48)this.phase(u,true)
   delete t.wound
  }
  r.duelist=u.id
  sound('war')
 },
 cachePoint(w,j){
  const a=this.record(w),q=a.trips[j],r=q.room
  if(r>=this.stages[j]||q.chests&1<<r)return
  const p=this.point(w,j),from=r?this.place(w,j,r-1,a.loop):Realm.sites[p.n].gate
  const d=ang(from,p)+(j+r+w+a.loop&1?1:-1)*PI/2
  return {x:(p.x+from.x)*.5+cos(d)*294,y:(p.y+from.y)*.5+sin(d)*294}
 },
 phase(u,returning=false){
  u.switched=true;u.markRite=(u.markRite+5+u.phase)%16
  if(u.phase%2)u.rate*=.77
  else if(!returning)u.shield=round(.07*u.max)
  if(!returning)fx('nova',u.x,u.y,Realm.worlds[u.sentinel-1].tone,.47,155)
 },
 tick(){
  const r=G.realm,j=r.trip,w=r.w
  if(j==null)return
  const a=this.ensure(w),t=a.trips[j]
  if(r.duelist){
   const u=G.units.find(v=>v.id===r.duelist&&v.hp>0&&!v.good)
   if(u){
    if(G.march?.pilgrim){G.march.x=u.x;G.march.y=u.y}
    if(u.hp<=u.max*.48&&!u.switched)this.phase(u)
   }
   return
  }
  const chest=this.cachePoint(w,j)
  if(chest&&dist(chest,H)<126){
   t.chests|=1<<t.room;a.secrets|=1<<j
   G.gates.saga.earned+=3;G.gates.saga.gems+=3
   G.charge=100
   sound('win');fx('nova',H.x,H.y,gold,.53,133);pop(H,'숨은 보물  ·  별가루 +3',gold,24)
   G.hunt.checkpoint=true
   if(G.march?.treasure)this.walk(w,j)
  }
  if(dist(H,this.point(w,j))<159){
   if(!r.arrived){sound('rise');r.arrived=true;G.march=null;G.hunt.checkpoint=true}
  }else if(r.arrived&&dist(H,this.point(w,j))>=215)r.arrived=false
 },
 win(u){
  const r=G.realm,w=u.sentinel-1,j=u.folio,a=this.ensure(w)
  if(u.id!==r.duelist||a.mask&1<<j)return
  if(Realm.order?.k?.resupply===j)Realm.order=null
  a.mask|=1<<j
  delete a.trips[j].wound
  if(j===7&&a.loop){
   a.medals|=1<<a.sky
   G.gates.saga.crest??=a.sky
   this.rates()
   pop(H,this.moons[a.sky]+' 훈장   ·   '+G.gates.saga.stars+'/12',gold,26)
  }
  const bonus=(j===7?12:j===6?8:4)+(a.secrets&1<<j?2:0)
  G.gates.saga.gems+=bonus;G.gates.saga.earned+=bonus
  const kit=Guild.ensure(w)
  kit.stock+=16
  r.memory={w,j,k:u.k,id:u.id,bonus,at:G.time}
  G.march=null;delete r.trip;delete r.duelist;delete r.arrived;delete r.scout
  G.mines=G.mines.filter(m=>m.source!==u.id)
  G.hunt.checkpoint=true;r.next=G.time+1
  sound('win');fx('pact',u.x,u.y,cyan,.84,174)
  pop(H,'별가루 +'+bonus,gold,25)
 },
 bind(u){
  const w=u.sentinel-1,o=this.keeper(w,u.folio)
  u.oathRank=o.rank;u.dmg*=1+.07*o.rank;u.max=round(u.max*(1+.09*o.rank))
  delete u.switched;delete u.phase;delete u.skyLaw;delete u.crack;delete u.lastSide
 },
 // Sky advances are per-world. A returning player can finish a secret branch
 // whenever they like. All bonds and trophies survive the change of routes.
 rates(){
  const t=G.gates?.saga
  if(t){
   t.rate=t.crest==null?0:this.strength(t.crest)*.01
   t.stars=this.laws.filter((_,i)=>this.badges(i)).length
  }
 },
 ascend(w,sky=0){
  const a=this.record(w)
  if(a.mask!==255||!Number.isInteger(sky)||!this.laws[sky]||!Realm.open(w)||G.realm?.trip!=null)return false
  G.gates.saga.zones[w]={...this.empty(),loop:a.loop+1,medals:a.medals||0,sky}
  save();sound('level');return true
 },
 price(i){return 4+3*(G.gates?.saga?.ranks[i]||0)},
 upgrade(i){
  const t=G.gates?.saga
  if(!t||!this.completeSite(i)||!(t.ranks[i]<12)||t.gems<this.price(i))return false
  t.gems-=this.price(i);t.ranks[i]++
  if(t.wear.length<2&&!t.wear.includes(i))t.wear.push(i)
  save();sound('up');return true
 },
 completeSite(i){const a=this.record(i);return a.loop>0||a.mask>0},
 wear(i){
  const t=G.gates?.saga
  if(!t?.ranks[i])return false
  const k=t.wear.indexOf(i)
  if(k>=0)t.wear.splice(k,1)
  else if(t.wear.length<2)t.wear.push(i)
  else return false
  save();sound('guard');return true
 },
 // A bound keeper must actually deploy to amplify its school.
 linked(i){return G.units.some(u=>u.hp>0&&u.good&&!u.reserve&&u.sentinel===i+1)},
 trigger(slot,en){
  const t=G.gates?.saga
  if(!t||!slot)return
  if(slot>=3&&G.realm?.duelist){
   const u=G.units.find(v=>v.id===G.realm.duelist)
   if(u?.skyLaw===11&&u.switched){u.crack=G.time+6;pop(u,'심판 해제',gold)}
  }
  for(const i of t.wear){
   if([2,1,4,3,3,2,4,1][i]!==slot)continue
   const r=t.ranks[i],v=(1+r*.12)*(this.linked(i)?1.6:1)
   if(i===0)for(const u of marching())if(!u.rear)heal(u,.025*v*u.max,true)
   if(i===1){status(H,'수막',3);H.shield=max(H.shield||0,round((9+G.level)*v))}
   if(i===2)G.cd[2]=max(0,G.cd[2]-.72*v)
   if(i===3)for(const u of en)if(dist(u,H)<320)status(u,'속박',.7*v)
   if(i===4)for(const u of marching())status(u,'가속',1.15*v)
   if(i===5)for(const u of en)if(u.hp>0&&dist(u,H)<260)hurt(u,(10+G.level*1.4)*v,H,35)
   if(i===6)G.charge=min(100,G.charge+5*v)
   if(i===7)for(const u of en)if(dist(u,H)<430)u.starlit=max(u.starlit||0,G.time+1.4*v)
   fx('ring',H.x,H.y,Realm.worlds[i].tone,.45,127)
  }
 }
};
