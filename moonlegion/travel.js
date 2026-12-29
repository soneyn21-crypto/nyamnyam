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
  t.notice={at:G.time,key:a.key,ore,n}
  fx('ring',a.x,a.y,cyan,.72,156);sound('level')
  return true
 }
 return false
}
function travelBlock(){
 if(G.pending.length)return '영혼이 합류하는 중입니다'
 if(G.sky||G.swoop||G.reef||G.tide||G.eclipse||G.riders||G.ore||G.mirage||H.dash>0||G.drop||combat>0||G.mines.some(m=>m.rite!=null)||G.shots.length||G.blasts.length||G.siege.some(a=>dist(H,a)<a.r+125)||G.units.some(u=>!u.good&&u.hp>0&&dist(u,H)<395))return '전투에서 벗어나면 이동할 수 있어요'
 return ''
}
function regroupAt(a){
 ignoreScout();delete G.hunt.returnTo
 G.march=null;G.hunt.tracking=false;G.travel.notice=null
 delete G.bastion
 H.x=a.x;H.y=a.y;H.atk=H.dash=0;bound(H)
 friends().forEach((u,i)=>{
  let q=i*2.4,r=min(284,65+18*sqrt(i))
  u.x=H.x+r*cos(q);u.y=H.y+r*sin(q)*.72;u.vx=u.vy=0;bound(u)
 })
 clearInput();effects=[];arrivals=[];shake=hitstop=0;mode='play';armed=true
 cam.x=H.x;cam.y=H.y
 fx('ring',H.x,H.y,cyan,.62,154);sound('magic')
 refreshBonds(friends());msg(a.name||regions[chapter],cyan);save()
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
