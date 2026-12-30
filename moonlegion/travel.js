// Coordinates are local to each province. The last entry is revealed by collecting three stamps.
const waypoints=[
 [
  [-252,-466,0,'민들레 풍차','들쥐들이 밤새 밀가루로 길에 흰 줄을 그었다.'],
  [-200,1420,1,'오리배 나루','작은 선장의 일지엔 물살 대신 별자리가 그려져 있다.'],
  [1767,-2224,2,'산새의 종탑','종을 울리면 산새들이 길 잃은 여행자의 이름을 부른다.'],
  [3140,209,3,'사과꽃 여관','군단이 묵어도 사과 한 알이면 된다는 오래된 여관.'],
  [-3172,432,4,'세잎 돌무덤','풀잎 셋을 겹치면 돌 속에서 잠든 봄이 깨어난다.'],
  [-840,2300,5,'숲의 심장','나무의 나이테 속에 초록 왕관의 옛 지도가 숨었다.']
 ],[
  [495,215,1,'조개껍질 포구','잠수부들이 물 밑에서 주워 온 달빛을 말리는 곳.'],
  [-925,-1983,2,'청새치 등대','한밤에도 길을 잃지 않는 푸른 불씨가 타오른다.'],
  [1425,-1861,4,'잠든 고래뼈','거대한 고래가 떠난 자리에 하얀 돌만 남았다.'],
  [2536,2065,0,'해풍 제분소','바닷바람으로 소금을 빻아 배에 싣는다.'],
  [-3110,1247,3,'산호 장터','매달 보름에는 인어 상인들이 진주를 들고 찾아온다.'],
  [-3338,-1240,5,'해저의 눈','물이 빠지자 바다 밑을 거꾸로 비추는 문이 열렸다.']
 ],[
  [338,483,3,'호박불 역참','손님보다 먼저 도착하는 그림자에게도 차를 대접한다.'],
  [-1670,2047,2,'붉은 봉화','산맥 너머에서 답신이 올 때까지 불이 꺼지지 않았다.'],
  [2021,-611,1,'잉어 나루','해 질 무렵 금빛 잉어가 구름 위로 뛰어오른다.'],
  [-3061,-2080,0,'낙엽 풍차','마지막 날개에 가을을 묶어 두었다고 한다.'],
  [3097,1394,4,'잿빛 왕릉','부러진 검들 사이로 작은 들꽃이 피었다.'],
  [193,2356,5,'저녁별 균열','붉은 하늘의 틈에서 첫 번째 별이 쏟아졌다.']
 ],[
  [-484,13,4,'별똥별 제단','은하를 건넌 이들이 고향의 이름을 새겨 두었다.'],
  [1440,-2218,3,'은하 여인숙','손님이 잠든 동안 방마다 다른 별이 떠오른다.'],
  [-2005,-619,1,'초승달 선착장','달의 뒷면까지 가는 마지막 배가 막 떠났다.'],
  [-3201,1997,2,'오로라 첨탑','하늘에 번진 빛은 오래전 떠난 배들의 항로다.'],
  [857,2315,0,'성운 방앗간','별을 갈아 만든 가루가 하늘에 흩날린다.'],
  [3292,-75,5,'태초의 문','문 너머에는 먼 길을 함께 걸었던 이들의 발자국이 있다.']
 ]
].map((row,n)=>row.map(([x,y,kind,name,note],i)=>({x,y,kind,name,note,i,key:n*6+i})))
function initTravel(){
 G.travel??={seen:{},far:G.region}
 G.travel.far=max(G.region,G.travel.far)
}
function touring(){return !!G.travel?.peace}
function stampCount(n=chapter){return waypoints[n].filter(a=>G.travel.seen[a.key]).length}
function openSites(){return waypoints[chapter].slice(0,stampCount()>=3?6:5)}
function discover(){
 let t=G.travel
 for(let a of waypoints[chapter]){
  if(abs(a.x-H.x)>128||abs(a.y-H.y)>128||t.seen[a.key]||dist(H,a)>128||a.i===5&&stampCount()<3)continue
  t.seen[a.key]=true
  let n=stampCount(),ore=a.i===5?6:2
  legacy.stamps??={}
  if(legacy.stamps[a.key])ore=0
  else{legacy.stamps[a.key]=true;legacy.ore+=ore;persist()}
  collectGifts()
  t.notice={at:G.time,key:a.key,ore,n}
  fx('ring',a.x,a.y,cyan,.72,156);sound('level')
  return true
 }
 return false
}
function travelBlock(){
 if(G.realm)return '포탈에서 원정으로 복귀하세요'
 if(G.hunt?.pursuit)return '환수 사냥을 마치거나 중단하세요'
 if(G.flank)return "기습을 먼저 막으세요"
 if(G.raid)return "토벌 중에는 이동할 수 없어요"
 if(G.pending.length)return '영혼이 합류하는 중입니다'
 if(G.sky||G.swoop||G.reef||G.tide||G.eclipse||G.riders||G.ore||G.mirage||H.dash>0||G.drop||combat>0||G.mines.some(m=>m.rite!=null)||G.shots.length||G.blasts.length||G.siege.some(a=>dist(H,a)<a.r+125)||G.units.some(u=>!u.good&&u.hp>0&&dist(u,H)<395))return '전투에서 벗어나면 이동할 수 있어요'
 return ''
}
function regroupAt(a){
 ignoreScout();delete G.hunt.returnTo
 G.march=null;G.hunt.tracking=false;G.travel.notice=null
 delete G.bastion
 delete H.strike
 H.x=a.x;H.y=a.y;H.atk=H.dash=0;bound(H)
 friends().forEach((u,i)=>{
  let q=i*2.4,r=min(284,65+18*sqrt(i))
  u.x=H.x+r*cos(q);u.y=H.y+r*sin(q)*.72;u.vx=u.vy=0;bound(u)
 })
 clearInput();effects=[];arrivals=[];shake=hitstop=0;mode='play';armed=true
 cam.x=H.x;cam.y=H.y
 fx('ring',H.x,H.y,cyan,.62,154);sound('magic')
 reassemble();msg(a.name||regions[chapter],cyan);save()
}
function waygate(a){
 if(!waypoints[chapter].includes(a)||!G.travel.seen[a.key]||travelBlock())return false
 regroupAt(a);return true
}
// Only one battlefield can be active. Liberated provinces are peaceful and
// transient. Troops and their identities always live in G.units, never in the snapshot.
const frontKeys=['camps','posts','bands','wave','nextWave','siege','hunt','fields','mines','shots','blasts']
function changeProvince(n,ending=false){
 let t=G.travel
 if(!Number.isInteger(n)||n<0||n>t.far)return false
 if(ending){
  if(mode!=='victory'||chapter!==3||!G.camps[3].won)return false
  t.complete=true
 }else if(n===chapter||travelBlock())return false
 if(!touring()&&!ending){
  t.frontier={x:H.x,y:H.y,foes:G.units.filter(u=>!u.good&&u.hp>0)}
  for(let k of frontKeys)t.frontier[k]=G[k]
 }
 G.units=friends();G.region=G.front=n;configure(n)
 t.peace=t.complete||n!==t.far
 let place={x:0,y:0}
 if(t.peace){
  G.camps=camps.map(()=>({won:true,awake:false,phase:0}))
  G.posts=[];G.bands=[];G.siege=[];G.shots=[];G.blasts=[];G.mines=[];G.drop=null
  G.hunt=null;startHunt()
  G.hunt.tier=3;G.hunt.visits=[0,1,2,3]
  if(ending)place={x:H.x,y:H.y}
 }else{
  let front=t.frontier
  G.units.push(...front.foes)
  for(let k of frontKeys)G[k]=front[k]
  place={x:front.x,y:front.y};delete t.frontier
 }
 regroupAt(place);return true
}

const waySpirits=[
 ['잎새 요정','집결 시 최대 체력의 8% 추가 회복'],
 ['파도 요정','물 위에서도 이동 속도 유지'],
 ['노을 요정','돌진 피해 25% 증가'],
 ['별빛 요정','영혼 폭풍 재사용 시간 1초 감소']
]
function hasSpirit(i){return !!legacy.stamps?.[6*i+5]}
// Steer along the circle when the last fortress is still under its ward.
function aroundWard(x,y){
 const a=camps[3],d=dist(H,a),length=hypot(x,y)
 if(d>535||targetCamp()===3)return {x,y}
 let ux=(a.x-H.x)/d,uy=(a.y-H.y)/d,dot=ux*x+uy*y,cross=ux*y-uy*x
 if(dot<=0||abs(cross)*d>435*length)return {x,y}
 if(dist(a,G.march)<428){
  msg('성채의 결계를 먼저 해제하세요',gold)
  G.march=null
  return {x:0,y:0}
 }
 let side=cross<0?-1:1
 return {x:-uy*side,y:ux*side}
}

// The second campaign takes place at landmarks of liberated provinces.
// Only living recruits leave a trial. No snapshot of the army is rolled back.
const trials=[
 ['꽃가루 파수꾼','녹슨 닻','우레의 둥지','여우불 행렬','바위 이빨','이끼 왕좌'],
 ['바다의 창','유리 등대','고래의 메아리','거품 폭풍','침몰한 금고','해구의 군왕'],
 ['호박불 추격','재의 파수병','비늘 장군','적월의 짐승','화산의 심장','불사조의 관'],
 ['조각난 유성','거울 유령','꿈의 사냥꾼','극광의 나선','시간의 틈','밤하늘의 끝']
].flat().concat('별을 삼킨 군주')
const trialSpecies=[7,142,175,15,23,135,39,47,151,55,63,159,71,79,87,199,95,215,103,111,119,223,239,127,255]
const trialRules=['불꽃 추격','십자 포격','쌍둥이 결계','안전 지대','돌진 돌파','왕관 쟁탈']
const trialHints=['발밑 연속 폭발을 피하세요','십자 모양 포격 사이로 이동','두 수정 사이를 오가세요','포위망 안쪽으로 피하세요','돌진으로 금색 봉인 파괴','왕관 아래에서 버티세요']
const cleared=k=>G.atlasWins?.[k]||0
function keysWon(){return [5,11,17,23].filter(k=>cleared(k)).length}
function sealsWon(n){return trials.slice(n*6,n*6+5).filter((_,i)=>cleared(n*6+i)).length}
// Each family shares an engraving. Clearing the same site twice never buys
// a second rank. A better result on any matching site improves the item.
const sigils=[
 ['불씨','강공격 적중 시 충격파 피해',40,'%'],
 ['파도','집결 시 폭풍 대기 시간 감소',1.5,'초'],
 ['쌍성','동료가 수호자와 족장에게 주는 피해',18,'%'],
 ['성채','군단이 포격에 받는 피해 감소',20,'%'],
 ['혜성','돌진 시 천검 충전',4,'%'],
 ['왕관','집결 시 기사와 군단에 보호막',20,''],
 ['여명','천검 사용 후 집결 대기 시간 감소',3,'초']
]
const sigilOf=k=>k===24?6:k%6
function sigilRank(i){
 if(i===6)return cleared(24)
 return max(cleared(i),cleared(i+6),cleared(i+12),cleared(i+18))
}
function sigilBonus(i){return G.sigil===i?sigilRank(i)*sigils[i][2]:0}
function equipSigil(i){
 if(!Number.isInteger(i)||i<0||i>6||!sigilRank(i)||G.raid)return
 G.sigil=i;save();sound('guard')
}
function trialLock(k){
 if(G.raid)return '현재 토벌 진행 중'
 if(!touring())return '해방한 지역으로 여행하세요'
 if(k===24)return keysWon()<4?'수호자 4명 필요':''
 if(floor(k/6)!==chapter)return '해당 지역으로 여행하세요'
 if(!G.travel.seen[k])return '명소를 먼저 발견하세요'
 if(k%6===5&&sealsWon(chapter)<3)return '이 지역 일반 토벌 3곳 필요'
 return ''
}
function startTrial(k,rank){
 if(!Number.isInteger(k)||k<0||k>24||trialLock(k)||travelBlock())return false
 if(!Number.isInteger(rank)||rank<1||rank>min(3,cleared(k)+1))return false
 const p=k===24?{x:0,y:0}:waypoints[chapter][k%6]
 const x=clamp(p.x,-2830,2830),y=clamp(p.y,-1910,1910)
 regroupAt({x,y,name:trials[k]})
 G.raid={k,rank,x,y,wave:0,remaining:0,
  rule:k===24?5:k%6,entered:G.time,fall:G.lost,stage:0}
 startWave();save();return true
}
function startWave(){
 const q=G.raid
 q.wave++;q.state='battle';q.clock=0;q.shot=1.8
 const final=q.k===24,major=q.k%6===5||final
 q.total=final?6:major?5:4
 const last=q.wave===q.total
 const kin=trialSpecies[q.k],count=last?1:6+q.wave*2+q.rank*2
 const power=1+(q.rank-1)*.78+(major?.28:0)+(final?.6:0)
 for(let i=0;i<count;i++){
  const turn=q.wave*1.25+(i%2?-1:1)*(.18+i*.22)
  const k=last?kin:i%3===0?(q.k*13+i+q.wave)%256:(kin&~7)+(q.wave+i)%8
  const d=last?215:310+55*(i%3)
  const u=spawn(k,q.x+cos(turn)*d,q.y+sin(turn)*d*.82)
  u.trial=true;u.elder=last;u.vanguard=last
  u.hp=u.max=round((last?12500:200+44*q.wave)*power)
  u.dmg=(last?40:12)*power;u.speed=last?108:145;u.cd=1.15
  if(last){q.boss=u.id;q.maximum=u.max;u.t=3;u.oathRank=final?5:major?4:3}
  bound(u)
 }
 q.remaining=count
 if(last){fx('ring',q.x,q.y,gold,.7,320);sound('war')}
 else sound('warn')
 G.hunt.checkpoint=true
}
// Guard pairs bind the elder until both flanks have fallen. Their living
// identities follow the ordinary recruitment / permanent loss rules.
function bindElder(q){
 q.guards=0
 const major=q.k%6===5||q.k===24
 if(!major&&q.rank===1){placeSeal(q);return}
 const count=(major?2:1)+(q.k===24?1:0)+q.rank-1
 for(let i=0;i<count;i++){
  const angle=q.stage*1.47+TAU*i/count
  const k=trialSpecies[(chapter*6+(i+2*q.stage)%5)]
  const u=spawn(k,q.x+405*cos(angle),q.y+385*sin(angle))
  bound(u)
  u.trial=true;u.keeper=true;u.vanguard=true;u.t=2
  u.hp=u.max=(1450+chapter*360)*q.rank
  u.dmg=33+12*q.rank;u.cd=1;u.oathRank=2
  q.guards++;q.remaining++
  fx('ring',u.x,u.y,gold,.5,130)
 }
 sound('warn')
}
function trialKill(u){
 const q=G.raid
 if(!q)return
 q.remaining--
 if(u.keeper&&--q.guards===0){placeSeal(q);G.hunt.checkpoint=true}
 if(q.remaining>0)return
 q.state=u.elder?'claim':'seal';q.clock=0
 if(!u.elder)placeSeal(q)
 G.hunt.checkpoint=true
}
function placeSeal(q){
 let a=q.wave*2.38+q.k*.75+q.stage*2.1
 const d=q.rule===4?205:168
 // Keep a reachable approach even when a landmark stands behind the altar.
 Terrain.ensure()
 for(let i=0;i<32;i++){
  const theta=a+(i%2?1:-1)*Math.ceil(i/2)*TAU/32
  const dx=d*cos(theta),dy=d*sin(theta),x=q.x+dx,y=q.y+dy
  if(Terrain.crosses(x,y,0,0,21))continue
  if(q.rule===2&&Terrain.crosses(x,y,-2*dx,-2*dy,18))continue
  q.beacon={x,y}
  if(!Terrain.crosses(H.x,H.y,x-H.x,y-H.y,17))break
 }
 q.beacon??={x:q.x+d*cos(a),y:q.y+d*sin(a)}
 q.progress=0;q.shot=1.35
}
function clearTrial(){
 clearFlank()
 G.units=G.units.filter(u=>!u.trial&&u.hp>0&&(!u.raider||u.good))
 G.shots=[];G.mines=[];G.blasts=[];G.march=null
 G.drop=null;delete G.riders;delete G.swoop;delete H.strike;H.atk=H.dash=0
 delete G.raid
}
function retreatTrial(){
 if(!G.raid)return
 const {x,y}=G.raid
 clearTrial();regroupAt({x,y,name:'토벌 철수'})
}
function claimTrial(q){
 const first=cleared(q.k)<q.rank
 G.atlasWins??={}
 G.atlasWins[q.k]=max(cleared(q.k),q.rank)
 if(G.sigil==null)G.sigil=sigilOf(q.k)
 G.stars=Object.values(G.atlasWins).reduce((a,b)=>a+b,0)
 const ore=first?10+5*q.rank:3
 legacy.ore+=ore
 G.trialReport={k:q.k,rank:q.rank,ore,lost:G.lost-q.fall,duration:floor(G.time-q.entered),first}
 if(q.k===24)G.legendEnd=true
 clearTrial();collectGifts();persist();sound('win')
 clearInput();mode='report';armed=false;uiTime=0;save()
}
function trialTick(dt){
 const q=G.raid
 if(q.state==='claim'){
  if(!G.pending.length)claimTrial(q)
  return
 }
 q.clock+=dt;q.shot-=dt
 const boss=q.boss&&G.units.find(v=>v.id===q.boss&&v.hp>0)
 if(boss&&!q.lock&&q.stage<2&&boss.hp<=boss.max*(2-q.stage)/3+.01){
  q.stage++;q.lock=true
  if(q.k===24)q.rule=q.stage===1?4:2
  bindElder(q);G.hunt.checkpoint=true
 }
 if(q.beacon){
  const close=dist(H,q.beacon)<(q.rule===4?86:78)
  if(close&&(q.rule!==4||H.dash>0)){
   q.progress+=q.rule===4?1:dt/(q.rule===5?2.5:.7)
  }else if(!close)q.progress=max(0,q.progress-dt*.26)
  if(q.progress>=1){
   fx('ring',H.x,H.y,cyan,.54,210);sound('heal')
   heal(H,H.max*.15,true)
   if(q.rule===2&&!q.second){q.second=true;q.progress=0;q.beacon={x:2*q.x-q.beacon.x,y:2*q.y-q.beacon.y}}
   else{
    delete q.beacon;delete q.second
    if(q.lock){q.lock=false;G.hunt.checkpoint=true}
    else startWave()
   }
  }
 }
 if(q.shot<=0){
  const a=ang(q,H),count=[3,5,2,6,3,4][q.rule]
  q.shot=max(1.35,3.3-q.rank*.34-q.stage*.24)
  for(let i=0;i<count;i++){
   const b=i*TAU/(q.rule===1?4:count),r=q.rule===1?(i===4?0:138):q.rule===3?186:q.rule===0||q.rule===4?i*91:121
   const angle=q.rule===0||q.rule===4?a:b
   const target=q.rule===5&&q.beacon?q.beacon:H
   warn({id:q.boss||-1},target.x+r*cos(angle),target.y+r*sin(angle),q.rule===5?86:106,26+q.rank*10,.99+i*.105)
   G.blasts.at(-1).trial=true
  }
 }
 if(dist(H,q)>735){
  let a=ang(q,H);H.x=q.x+cos(a)*725;H.y=q.y+sin(a)*725
 }
}
