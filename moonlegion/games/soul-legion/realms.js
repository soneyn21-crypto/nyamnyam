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
 sites:[],quotas:[1,2,2,2,3,3,3,4],
 zone(pos=H,w=G.realm.w){return w*4+(pos.x>=0?1:0)+(pos.y>=0?2:0)},
 current(){return this.sites[this.zone()]},
 progress(n){return G.gates?.log[n]||{kills:0,wins:0,until:0}},
 found(){return G.gates?.total||0},
 open(w){return w===0||this.cleared(w-1)>=this.quotas[w-1]},
 cleared(w){return this.worlds[w].areas.filter((_,j)=>this.progress(w*4+j).wins>0).length},
 wait(n){return max(0,Math.ceil(this.progress(n).until-G.time-1e-8))},
 ready(n){return this.progress(n).kills>=this.sites[n].need&&!this.wait(n)},
 stats(n){
  const s=this.sites[n],v=s.lv-1,a=s.j
  return {
   max:round((1040+207*v+48*v*v)*(1+a*.1)*(1+.16*(G.cycle-1))),
   dmg:round(13+v*1.31+a*1.9),
   pactHp:round((150+v*5+a*12)*(1+.25*G.perks[4])),
   pactDmg:round(11+v*.36+a*1.1)
  }
 },
 block(){
  if(G.pending.length)return '영혼이 합류한 뒤 이동하세요'
  if(G.raid||G.flank||G.sky||G.ore||G.eclipse||G.tide||G.reef||G.mirage||G.drop||G.hunt.id||G.hunt.pursuit)
   return '진행 중인 사냥이나 전투를 마치세요'
  if(G.fallen||H.hp<=0||H.dash>0||G.blasts.length||G.siege.length||G.mines.length||G.shots.length)
   return '공격이 끝나면 이동할 수 있어요'
  if(combat>0&&G.units.some(u=>!u.good&&u.hp>0&&dist(H,u)<380))return '적과 거리를 벌려 주세요'
  return ''
 },
 gate(n){
  if(mode!=='command'&&mode!=='play'||this.block())return false
  const s=this.sites[n]
  if(n===-1?!G.realm:!s||!this.open(s.w))return false
  const home=G.realm?.home||{x:H.x,y:H.y,foes:G.units.filter(u=>!u.good&&u.hp>0)}
  const party=friends()
  G.units=party;G.guide=false
  G.gates??={log:{},total:0,slots:{}}
  G.march=null;G.shots=[];G.blasts=[];G.mines=[]
  delete G.riders;delete G.swoop;delete G.footpath
  if(s){
   G.gates.last=n;G.realm={home,w:s.w,site:n,entered:G.time}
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
  const g=G.gates,r=G.realm
  for(const key in g.slots)if(g.slots[key]<=G.time)delete g.slots[key]
  const busy=new Set()
  G.units=G.units.filter(u=>{
   if(u.good)return true
   if(!u.slot||u.hp<=0||dist(pos,u)>1910)return false
   busy.add(u.slot);return true
  })
  const add=(s,x,y,k,key,elite=false,lord=false)=>{
   if(busy.has(key)||g.slots[key]>G.time||abs(x)>this.width-30||abs(y)>this.height-30||
    dist(pos,{x,y})>1410||!lord&&(dist({x,y},s.gate)<231||dist({x,y},s.den)<248))return
   // Delay spawning on top of the party. Spawn points stay in place.
   if(!lord&&dist(pos,{x,y})<104)return
   const u=spawn(k,x,y)
   u.slot=key;u.habitatId=s.n;u.elite=elite;u.lv=s.lv+(elite?2:0)
   u.hp=u.max=round(stats[k][0]*(.63+s.lv*.20+s.lv*s.lv*.0035)*(elite?2.36:1))
   u.dmg=round(stats[k][1]*(.39+s.lv*.083)*(elite?1.42:1))
   u.instinct=1.6;u.cd=1.1
   if(lord){
    const v=this.stats(s.n)
    u.regent=s.n+1;u.lv+=3;u.max=u.hp=v.max;u.dmg=v.dmg;u.speed=97;u.range=97;u.rate=1.46;u.pulse=1.15
    u.grade=s.j===3?2:s.j?1:0
   }
   busy.add(key)
  }
  for(let n=r.w*4;n<r.w*4+4;n++){
   const s=this.sites[n]
   if(this.ready(n))add(s,s.den.x,s.den.y,s.k,'boss'+n,false,true)
   // Two juvenile packs, one group of adults, then the territorial elite.
   for(let i=0;i<4;i++){
    const a=s.nests[i]
    if(dist(a,pos)>1580)continue
    for(let j=0;j<4;j++){
     const k=s.pack[i===3?6:i===0?j%2:(2*i+j%2)%7]
     add(s,a.x+cos(j*2.4)*86,a.y+sin(j*2.4)*63,k,n+'p'+i+'-'+j,i===3&&j===0)
    }
   }
  }
  // Only cells near the party are materialized across the 25,000 × 19,000 field.
  const size=740
  for(let x=floor(pos.x/size)-2;x<=floor(pos.x/size)+2;x++)
   for(let y=floor(pos.y/size)-2;y<=floor(pos.y/size)+2;y++){
    const rnd=rng(173897+x*238177+y*4487+r.w*1357)
    const cx=(x+.27+.46*rnd())*size,cy=(y+.25+.5*rnd())*size
    const s=this.sites[this.zone({x:cx,y:cy})]
    if(dist({x:cx,y:cy},s.gate)<1540||hypot(pos.x-cx,pos.y-cy)>1550)continue
    const k=floor(rnd()*7),count=3+floor(rnd()*3)
    for(let i=0;i<count;i++)add(s,cx+cos(i*2.4)*90,cy+sin(i*2.4)*78,s.pack[(i+k)%7],r.w+'c'+x+'_'+y+'_'+i,i===0&&rnd()<.34)
   }
  r.next=G.time+.5
 },
 boss(n){return G.units.find(u=>!u.good&&u.hp>0&&u.regent===n+1)},
 relic(n=this.zone()){
  return nearest(H,this.sites[n].relics.filter(a=>!G.gates.relics?.[a.id]),1e6)
 },
 travel(){
  if(G.march?.relic!=null){G.march=null;save();return}
  const a=this.relic()
  if(a){marchTo(a);G.march.relic=a.id;save()}
 },
 goal(n){
  const s=this.sites[n]
  if(this.ready(n))return this.boss(n)||s.den
  const foe=nearest(H,G.units.filter(u=>!u.good&&u.habitatId===n&&!u.regent),1800)
  return foe||s.nests.find((_,i)=>!(G.gates.slots[n+'p'+i+'-0']>G.time))||s.nests[0]
 },
 follow(){
  const s=this.current(),v=this.goal(s.n)
  if(G.march?.huntZone!=null){G.march=null;save();return}
  marchTo(v);G.march.huntZone=s.n;save()
 },
 tick(dt){
  const r=G.realm,n=this.zone()
  if(r.site!==n){r.site=n;msg(this.sites[n].name+'   ·   Lv.'+this.sites[n].lv,cyan);r.next=0}
  if(!(r.next>G.time))this.refresh()
  const s=this.sites[n]
  for(const a of s.relics){
   if(dist(H,a)<112&&!G.gates.relics?.[a.id]){
    G.gates.relics??={};G.gates.relics[a.id]=true
    legacy.ore+=4;persist()
    G.charge=100;heal(H,H.max*.38,true)
    G.hunt.checkpoint=true
    if(G.march?.relic===a.id)G.march=null
    r.found={at:G.time,name:a.name}
    fx('nova',a.x,a.y,gold,.64,156);sound('win')
   }
  }
  if(G.march?.huntZone!=null){
   const v=this.goal(n)
   if(dist(H,v)<82){
    if(v.regent)G.march=null
    else{G.march.x=H.x;G.march.y=H.y}
   }
   else{G.march.x=v.x;G.march.y=v.y}
  }
  const u=this.boss(n)
  if(!u||dist(H,u)>592)return
  if(!u.enraged&&u.hp<=u.max*.48){
   u.enraged=true;u.pulse=.45;u.speed=132
   pop(u,'분노!',gold,28);fx('nova',u.x,u.y,'#ff906d',.55,180)
  }
  u.pulse-=dt
  if(u.pulse<=0){
   const f=this.sites[n].rite,s=u.enraged?1.12:1.57
   const zones=riteShape(f,u,H,u.grade)
   // A second footprint tracks the foremost squad. The same cast can
   // only hit each target once, even if it stands in several footprints.
   const front=nearest(u,marching(),318)
   if(front&&n>=4)zones.push({x:front.x,y:front.y,r:94+4*this.sites[n].w,hole:0})
   G.mines.push({rite:f,zones,x:H.x,y:H.y,source:u.id,k:u.k,t:s,s,good:false,col:ranges[f][6],d:u.dmg*(u.enraged?2.6:2.08)})
   u.pulse=u.enraged?3.45:4.8;sound('warn')
  }
 },
 kill(u){
  const g=G.gates,n=u.habitatId,s=this.sites[n],r=G.realm
  const a=g.log[n]??={kills:0,wins:0,until:0}
  if(!u.regent){
   g.slots[u.slot]=G.time+this.commonDelay
   a.kills++
   if(u.elite){legacy.ore++;persist();pop(u,'제련석 +1',gold)}
   if(a.kills===s.need){msg(types[s.k]+' 등장!',gold);sound('war');r.next=0}
  }else{
   const locked=!this.open(s.w+1)
   if(G.march?.huntZone!=null)G.march=null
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
  G.hunt.checkpoint=true
 },
 recruit(u){
  const s=this.sites[u.habitatId]
  if(u.regent){
   const v=this.stats(s.n)
   u.oathRank=3+(s.j===3?1:0);u.max=v.pactHp;u.dmg=v.pactDmg
   u.range=stats[u.k][2];u.speed=stats[u.k][3];u.rate=stats[u.k][4]
   delete u.enraged;delete u.pulse
  }else{
   u.max=round(stats[u.k][0]*(1.04+s.w*.105)*(u.elite?1.29:1)*(1+.25*G.perks[4]))
   u.dmg=stats[u.k][1]*(.69+s.w*.06)*(u.elite?1.12:1)
   if(u.elite)u.vanguard=true
  }
  delete u.slot;delete u.habitatId
  u.hp=u.max
 }
}
for(const {w,areas,lv} of Realm.worlds)for(const [j,[k,name,rite]] of areas.entries()){
 const n=w*4+j,gate={x:j%2?6250:-6250,y:j>1?4750:-4750}
 const angle=n===0?.09:(w*1.37+j*1.83+.2)%TAU
 const at=(d,b)=>({x:round(gate.x+d*cos(angle+b)),y:round(gate.y+d*sin(angle+b))})
 const den=at(2110,0),nests=[at(403,0),at(814,.31),at(1210,-.24),at(1614,.05)]
 const pack=Array.from({length:8},(_,i)=>(k>>3)*8+i).filter(id=>id!==k).sort((a,b)=>stats[a][0]-stats[b][0])
 if(!n)pack.splice(0,7,1,2,0,3,4,6,7)
 const relics=['나그네의 샘','달빛 석실','잊힌 보물'].map((name,i)=>({
  id:n*3+i,hp:1,name,...at([3030,3760,4300][i],i*2.09+1.37)
 }))
 Realm.sites.push({n,w,j,k,name,rite,gate,den,nests,pack,relics,lv:lv+j,need:6+j*2+w*2})
}
