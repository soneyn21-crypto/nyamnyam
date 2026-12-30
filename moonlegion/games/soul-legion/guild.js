// The journal belongs to this expedition, not the account or a companion.
// All objectives can progress in parallel. A lost recruit is never reconstructed.
const Guild={
 regions:[
  ['숲지기 로아','바람꽃','씨앗 도둑','새순','풀피리','초록 행진','군단 체력 9% 회복','씨앗을 훔친 무리를 쫓아 숲길을 되찾자.','이슬 우물','숲지기 묘소','꽃바람 금고'],
  ['잠수부 소담','진주','암초 해적','해무','파도','물결 장막','군단에 3초 보호막','난파선의 진주가 암시장으로 흘러가고 있어.','소라 샘','침몰 예배당','인어 금고'],
  ['대장장이 탄','별철','도굴단','황동','기관','과충전','돌진과 집결 대기 2초 감소','도둑맞은 별철로 멈춘 승강기를 고쳐 줘.','수갱','용광로 터','금맥 창고'],
  ['등반가 율','서리꽃','빙벽 약탈대','설산','고드름','첫눈 감옥','주변 적 2초 속박','눈보라에 묻힌 원정대의 발자취를 찾아 줘.','온천','눈꽃 사당','설산 보물'],
  ['대상인 미라','일광석','모래사냥꾼','사금','태양','한낮의 질주','기사와 군단 3초 가속','사막을 건널 상단에 호위병과 물이 필요해.','신기루 샘','해시계','왕가 금고'],
  ['화산지기 휘','불씨','재의 기사단','흑요','홍련','화구 폭발','주변에 폭풍 위력 50% 추가타','재 속에서 꺼지지 않는 불씨를 구해 줘.','용암 분출구','잿빛 제단','불꽃 금고'],
  ['등대지기 린','혼백석','그믐 사냥단','장송','그믐','혼불 수확','주변 적 1명당 천검 +4%p, 최대 24','돌아오지 못한 영혼에게 등불을 밝혀 줘.','영혼의 샘','망자 성소','봉인된 관'],
  ['별잡이 아라','혜성핵','공허 추격대','은하','혜성','별빛 낙인','주변 적 4초간 받는 피해 +18%','흩어진 별을 이어 마지막 항로를 그리자.','운석 호수','무너진 천문대','성운 금고']
 ].map(([npc,mat,gang,prefix,set,spell,effect,story,...places])=>({npc,mat,gang,prefix,set,spell,effect,story,places})),
 // Population, exploration, hidden hunts, contracts and summed equipment ranks.
 grounds:[
  '솔잎 굴|밀밭 고개|참나무 성벽|민들레 늪','달개울|여우 절벽|사슴 관문|연무 웅덩이','벌집 구덩이|꽃꿀 언덕|가시 성채|화분 온실','수풀 미로|폭포 전망대|덩굴 탑|포자 소굴',
  '버들 둑|소금 바위|갈대 요새|악어 수렁','산호 동굴|진주 첨탑|고래 묘지|거품 소용돌이','밧줄 골목|돛대 초소|닻 창고|화약 밀실','해구 입구|용골 절벽|조개 성문|빛 없는 소',
  '곡괭이 굴|경비 초소|깡통 요새|감전 작업장','낙석 지대|기중기 탑|황동 장벽|녹슨 수로','금화 통로|통풍구|황금 금고|저주 전시장','철길 끝|연기 굴뚝|강철 수문|폐기 보일러',
  '갈라진 얼음|빙산 초소|난파선 잔해|얼음 동굴','눈토끼 길|설인 감시탑|고대 빙문|유황 온천','눈사태 길|매 둥지|서리 방벽|눈보라 터','얼음 여울|북극성 대|맘모스 뼈성|수정 심연',
  '유사 터널|모래 망루|건조한 성벽|미라 굴','야자 숲|첨탑 난간|상단 금고|전갈 신전','화석 동굴|발톱 등성이|골판 성채|뼈의 샘','도마뱀 길|사암 협로|용병 주둔지|소금 분지',
  '숯가마|철판 다리|모루 성벽|불똥 풀무','잿더미 고개|열기 분출구|흑요 장벽|유독 수증기','화염 틈새|용암 초소|갑충 성채|불씨 동굴','용아 터널|비늘 봉우리|뿔의 관문|용혈 제단',
  '비석 골목|종탑 지붕|영묘 정문|혼불 습지','박쥐 회랑|장미 발코니|검은 대문|핏빛 서재','뿔길|고문탑|사슬 요새|심연 우물','그늘진 균열|그믐 망대|마왕성 외벽|어둠 심장',
  '불새 둥지|햇살 정자|구름 궁궐|여명 온실','무지개 다리|천마 마구간|은빛 결계|낙뢰 제단','혜성 꼬리|위성 망루|성운 갑문|빈 별자리','별무덤|하늘끝 관측소|히드라 외성|검은 별핵'
 ].map(row=>row.split('|')),
 styles:['협공','저격','중갑','주술'],
 tactics:['양쪽에서 포위해요. 한쪽부터 돌파하세요.','후방 궁수가 노려요. 사선 밖으로 피하세요.','중갑병은 돌진에 4초간 방어가 깨져요.','대장의 부채꼴 주술을 돌진으로 끊으세요.'],
 triggers:['돌진','폭풍','집결','출격'],
 powers:['군단 체력 5% 회복','군단 2초 보호막','집결 대기 2초 감소','주변 적 1.4초 속박','군단 2초 가속','화염파 추가타','천검 충전 +12%p','주변 적 3초 낙인'],
 seals:['송곳니','깃털','비늘','달조각'],
 attr:['기사 공격','군단 공격','군단 보호','기사 보호'],
 needs:[[260,4,3,5,3],[360,5,4,7,4],[440,5,4,8,5],[520,6,5,9,6],[600,6,5,10,6],[700,7,6,11,7],[800,7,6,12,8],[920,8,7,14,9]],
 fees:[24,48,88,144,240],reward:[24,24,32,40,30,48],
 titles:['길목 소탕','유적 발굴','은둔종 추적','현상 수배','지역 장비 제작','보스 토벌'],
 empty(){return {stock:0,ranks:[0,0,0],paid:0,contracts:0,down:0,pity:0,drops:0,clears:Array(16).fill(0),masks:Array(16).fill(0)}},
 record(w){return G.gates?.guild?.areas[w]||this.empty()},
 ensure(w){return G.gates.guild.areas[w]??=this.empty()},
 migrate(g){
  if(g.guild)return
  // v2 unlocked worlds by bosses alone. Honour both those and earlier exceptions.
  for(let w=0;w<8;w++)if(this.bossDone(w))g.frontier=max(g.frontier||0,w+1)
  g.guild={areas:{},wear:[-1,-1,-1],seal:-1}
 },
 valid(g){
  const num=(x,m=Number.MAX_SAFE_INTEGER)=>Number.isInteger(x)&&x>=0&&x<=m
  const arr=(x,test)=>Array.isArray(x)&&x.length===3&&x.every(test)
  return g?.areas&&(g.next==null||Number.isFinite(g.next)&&g.next>=0)&&typeof g.areas==='object'&&!Array.isArray(g.areas)&&
   Object.entries(g.areas).every(([w,a])=>/^[0-7]$/.test(w)&&a&&num(a.stock)&&num(a.paid,63)&&num(a.contracts)&&num(a.down,2046)&&
    num(a.pity,3)&&num(a.drops)&&(a.pick==null||num(a.pick,15))&&
    Array.isArray(a.clears)&&a.clears.length===16&&a.clears.every(x=>num(x))&&
    Array.isArray(a.masks)&&a.masks.length===16&&a.masks.every(x=>num(x,2046))&&a.contracts===a.clears.reduce((v,n)=>v+n,0)&&arr(a.ranks,x=>num(x,5)))&&
   (g.seal===-1||num(g.seal,127)&&g.areas[g.seal>>4]?.clears[g.seal%16]>0)&&
   arr(g.wear,(w,i)=>w===-1||num(w,7)&&g.areas[w]?.ranks[i]>0)
 },
 bossDone(w){return Realm.cleared(w)+Realm.credit(w)>=Realm.quotas[w]},
 tally(w){
  const a=this.record(w)
  let kills=0,relics=0,hidden=0
  for(let n=w*4;n<w*4+4;n++){
   const log=Realm.progress(n)
   kills+=log.kills
   for(let i=0;i<3;i++){
    if(G.gates?.relics?.[n*3+i])relics++
    if(log.seen&1<<(10+i))hidden++
   }
  }
  return [kills,relics,hidden,a.clears.filter(n=>n>0).length,a.ranks[0]+a.ranks[1]+a.ranks[2],Realm.cleared(w)+Realm.credit(w)]
 },
 report(w){
  const got=this.tally(w),need=[...this.needs[w],Realm.quotas[w]]
  const done=got.map((v,i)=>v>=need[i]),count=done.filter(Boolean).length
  const royal=!!G.gates?.dens?.[w]?.won
  return {got,need,done,count,royal,pass:count===6||royal&&count===5&&done[0]&&done[5]}
 },
 claim(w,i){
  if(!G.gates?.guild||!Realm.open(w)||!Number.isInteger(i)||!this.report(w).done[i])return false
  const a=this.ensure(w)
  if(a.paid&1<<i)return false
  a.paid|=1<<i;a.stock+=this.reward[i]
  save();sound('win');return true
 },
 gear(w,i){return this.regions[w].prefix+[' 칼집',' 망토',' 군기'][i]},
 craft(w,i){
  const a=this.record(w),rank=a.ranks[i],cost=this.fees[rank]
  if(!Number.isInteger(i)||!cost||a.stock<cost||!Realm.open(w)||!G.gates?.guild)return false
  a.stock-=cost;a.ranks[i]++
  if(G.gates.guild.wear[i]===-1)G.gates.guild.wear[i]=w
  save();sound('up');return true
 },
 equip(w,i){
  if(!Number.isInteger(i)||!this.record(w).ranks[i])return false
  const wear=G.gates.guild.wear
  wear[i]=wear[i]===w?-1:w
  save();sound('guard');return true
 },
 rank(i){
  const g=G.gates?.guild,w=g?.wear[i]
  return w>=0?g.areas[w].ranks[i]:0
 },
 boost(i,rank=this.rank(i)){return rank?[3,2,3][i]+rank*[2,1,2][i]:0},
 set(){
  const v=G.gates?.guild?.wear
  return v&&v[0]>=0&&v[0]===v[1]&&v[1]===v[2]?v[0]:-1
 },
 // One trigger per paid storm, independent of the number of actors hit.
 storm(en,power){
  const w=this.set()
  if(w<0)return
  const team=[H,...marching()],near=en.filter(v=>v.hp>0&&dist(H,v)<314)
  if(w===0)for(const v of team)heal(v,.09*v.max,true)
  if(w===1)for(const v of team){status(v,'수막',3);v.shield=max(v.shield||0,16+G.level)}
  if(w===2)for(const i of [1,3])G.cd[i]=max(0,G.cd[i]-2)
  if(w===3)for(const v of near)status(v,'속박',2)
  if(w===4)for(const v of team)status(v,'가속',3)
  if(w===5)for(const v of near)hurt(v,power*.5,H,90)
  if(w===6)G.charge=min(100,G.charge+4*min(6,near.length))
  if(w===7)for(const v of near)v.starlit=G.time+4
  const co=Realm.worlds[w].tone
  fx('nova',H.x,H.y,co,.56,314);pop(H,this.regions[w].spell,co,22)
 },
 beginner(){
  return !!G.gates?.guild&&!G.gates.guild.first&&this.tally(0)[0]>=8
 },
 starter(){
  if(!this.beginner())return false
  G.gates.guild.first=true
  this.ensure(0).stock+=24;save();sound('win');return true
 },
 sealRank(id){return id<0?0:min(5,this.record(id>>4).clears[id%16])},
 sealName(id){return this.grounds[id>>2][id%4]+'의 '+this.seals[id%4]},
 wearSeal(id){
  if(!Number.isInteger(id)||id<0||id>=128||!this.sealRank(id))return false
  const g=G.gates.guild
  g.seal=g.seal===id?-1:id;save();sound('guard');return true
 },
 sealBoost(kind){
  const id=G.gates?.guild?.seal
  return id>=0&&id%4===kind ? .01*(1+this.sealRank(id)):0
 },
 invoke(j){
  const g=G.gates?.guild,id=g?.seal
  if(!(id>=0)||((id>>2)%4)!==j||g.next>G.time)return
  const w=id>>4,party=marching(),en=G.units.filter(v=>!v.good&&v.hp>0&&dist(H,v)<318)
  g.next=G.time+10
  if(w===0)for(const v of party)heal(v,.05*v.max,true)
  if(w===1)for(const v of party){status(v,'수막',2);v.shield=max(v.shield||0,10+G.level)}
  if(w===2)G.cd[3]=max(0,G.cd[3]-2)
  if(w===3)for(const v of en)status(v,'속박',1.4)
  if(w===4)for(const v of party)status(v,'가속',2)
  if(w===5)for(const v of en)hurt(v,34+3*G.level,H,65)
  if(w===6)G.charge=min(100,G.charge+12)
  if(w===7)for(const v of en)v.starlit=max(v.starlit||0,G.time+3)
  fx('ring',H.x,H.y,Realm.worlds[w].tone,.49,216)
  pop(H,this.seals[id%4]+' 발동',cyan,20)
 },
 pick(w){
  const a=this.record(w)
  if(a.pick!=null)return a.pick
  for(let i=0;i<16;i++){
   const pos=i%4*4+floor(i/4)
   if(!a.clears[pos])return pos
  }
  return a.contracts%16
 },
 // Contracts rotate between districts and four off-road camps. The mask
 // stores confirmed kills, so re-entering never pays twice for a wave.
 warrant(w,pick=this.pick(w)){
  const a=this.record(w),serial=a.contracts,n=4*w+floor(pick/4),s=Realm.sites[n]
  const style=pick%4,v=s.outposts[style],k=s.pool[(style*3+w+s.j+4)%10]
  const start=(a.down&15)!==15?0:(a.down&255)!==255?4:8
  return {...v,n,w,k,serial,pick,style,start,end:start===8?11:start+4}
 },
 enemy(u){return !!u.contract&&!u.good&&u.hp>0},
 refresh(pos,busy){
  const w=G.realm.w,q=this.warrant(w),s=Realm.sites[q.n],a=this.record(w)
  if(dist(pos,q)>535||!a.active&&dist(pos,q)>234)return
  this.ensure(w).active=true
  const tier=min(4,a.clears[q.pick]),phase=q.start/4
  for(let i=q.start;i<q.end;i++){
   const slot='guild'+w+'_'+q.serial+'_'+i
   if(a.down&1<<i||busy.has(slot))continue
   const boss=i===10,k=boss?q.k:s.pool[(q.serial+3*i+w)%10]
   const theta=q.style===0?PI*(i%2)+.36*(i-q.start):TAU*(i-q.start)/(q.end-q.start)+w*.53+phase
   const size=boss?0:q.style===1?263:phase===1?218:156
   const u=spawn(k,q.x+cos(theta)*size,q.y+sin(theta)*size)
   Object.assign(u,{slot,habitatId:s.n,contract:i+1,lv:s.lv+phase+1,instinct:1.8,cd:.82,elite:i===5||boss})
   const v=Realm.stats(q.n)
   u.hp=u.max=round((boss?v.max*(1.86+tier*.42):stats[k][0]*(1+s.lv*.35+s.lv**2*.012)*(u.elite?3:1.35)))
   u.dmg=round(v.dmg*(boss?1.54:.97)*(1+tier*.095));u.speed*=1.28
   u.campStyle=q.style
   if(!boss&&q.style===0){u.speed*=1.62;u.role=1}
   if(!boss&&q.style===1){u.range=295;u.role=2;u.cd=.49}
   if(!boss&&q.style===2){u.max=u.hp=round(u.max*2.4);u.role=4}
   if(!boss&&q.style===3)u.role=5
   if(boss)Object.assign(u,{regent:q.n+1,outlaw:true,markRite:q.style===3?3:(s.rite+[0,2,14][q.style])%16,pulse:.55,grade:min(2,tier+1),speed:137,range:114,rate:1.18})
   busy.add(slot)
  }
 },
 aim(){
  const v=nearest(H,G.units.filter(u=>this.enemy(u)),1560)
  return v||this.warrant(G.realm.w)
 },
 prize(w,a){
  // No combat RNG consumed. The first contract and every fourth dry
  // contract guarantee a useful piece. Maxed sets return spare material.
  let item=''
  if(a.contracts===1||a.pity>=3||this.chance()<.21){
   a.pity=0
   const low=min(...a.ranks)
   if(low<5){
    const options=[0,1,2].filter(i=>a.ranks[i]===low),i=options[floor(this.chance()*options.length)]
    a.ranks[i]++;a.drops++
    item=this.gear(w,i)+' +'+a.ranks[i]
    if(G.gates.guild.wear[i]===-1)G.gates.guild.wear[i]=w
   }else a.stock+=40
  }else a.pity++
  return item
 },
 chance(){
  if(G.rolls&&G.rolls.guild==null)G.rolls.guild=G.rolls.hunt^0x731306de
  return roll('guild')
 },
 addKill(u,s,log){
  const w=s.w,a=this.ensure(w)
  const gain=u.denKind?7:u.regent&&!u.contract?u.officer?4:14:u.elite?2:this.chance()<.26?1:0
  a.stock+=gain
  if(!u.regent||u.contract){
   if((log.kills+1)%50===0){
    a.stock+=8;pop(u,'소탕 50  ·  '+this.regions[w].mat+' +8',cyan,21);G.hunt.checkpoint=true
   }
  }
  if(!u.contract)return
  log.kills++
  a.down|=1<<(u.contract-1)
  if(u.outlaw)G.mines=G.mines.filter(m=>m.source!==u.id)
  G.hunt.checkpoint=true;G.realm.next=0
  if(a.down!==2047)return
  const p=this.pick(w),id=w*16+p
  a.clears[p]++
  a.down=0;a.active=false;delete a.pick;a.contracts++
  if(G.gates.guild.seal===-1&&!G.gates.guild.sealFound){
   G.gates.guild.seal=id;G.gates.guild.sealFound=true
  }
  a.stock+=14
  const ranks=a.ranks.slice(),item=this.prize(w,a),part=a.ranks.findIndex((n,i)=>n!==ranks[i])
  G.realm.spoil={at:G.time,item,k:this.warrant(w,p).k,id,part,amount:!item&&a.pity===0?54:14}
  if(G.march?.warrant)G.march=null
  pop(u,item||this.regions[w].mat+' +'+G.realm.spoil.amount,gold,24)
  fx('pact',u.x,u.y,cyan,.83,142);sound('win')
 },
 // Resolve a concrete goal from the board. Transfers share the normal
 // pending-soul and combat checks. Ordinary movement cancels navigation.
 next(w,i,pick){
  const a=this.record(w),base=4*w
  if(i===3)return this.warrant(w,pick)
  if(i===0)return {n:G.realm?.w===w&&!G.realm.nest?Realm.zone():base+(a.contracts%4)}
  if(i===5){
   const s=Realm.sites.slice(base,base+4).find(v=>!Realm.progress(v.n).wins)
   if(s)return {n:s.n,k:s.k}
  }
  const list=[]
  for(let j=0;j<4;j++){
   const n=base+j,s=Realm.sites[n]
   for(let z=0;z<3;z++){
    if(i===1&&!G.gates?.relics?.[n*3+z])list.push({n,...s.relics[z]})
    if(i===2&&!(Realm.progress(n).seen&1<<(10+z)))list.push({n,k:s.pool[10+z],...s.hides[z]})
   }
  }
  const score=q=>G.realm?.site===q.n?dist(H,q):10000+dist(Realm.sites[q.n].gate,q)
  return list.sort((a,b)=>score(a)-score(b))[0]
 },
 go(w,i,pick){
  if(!Realm.open(w)||Realm.commitment())return false
  if(pick!=null&&(!Number.isInteger(pick)||pick<0||pick>=16))return false
  const q=this.next(w,i,pick)
  if(!q)return false
  if(G.realm?.trip==null&&G.realm?.site===q.n&&(i!==3||q.pick===this.pick(w))){this.begin(q.n,i,pick);return true}
  return Realm.request(q.n,{job:i,pick})
 },
 begin(n,i,pick){
  const w=floor(n/4)
  if(i===3&&pick!=null&&this.pick(w)!==pick){
   const a=this.ensure(w)
   a.masks[this.pick(w)]=a.down;a.pick=pick;a.down=a.masks[pick];a.masks[pick]=0
   a.active=false
  }
  const q=this.next(w,i,pick)
  if(!q||q.n!==n)return
  if(i===5||i===2)return Realm.track(n,q.k)
  if(i===1){marchTo(q);G.march.relic=q.id}
  if(i===3){marchTo(q);G.march.huntZone=n;G.march.warrant=true}
  if(i===0){marchTo(Realm.goal(n,true));G.march.huntZone=n;G.march.patrol=Realm.progress(n).kills+(!w&&!G.gates.guild.first&&this.tally(0)[0]<8?8-this.tally(0)[0]:50)}
  save()
 }
};
