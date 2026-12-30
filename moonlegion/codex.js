// Each people fills the eight combat roles once. Lineage, role and habitat are independent.
const regions=['초록 왕관','물결 군도','황혼 변경','별의 끝']
const roles=[
 ['검사','세 번째 공격이 두 배 피해를 줍니다.',48,10,54,105,1.18],
 ['추격자','체력이 절반 이하인 적을 먼저 노립니다.',35,7,47,160,.89],
 ['궁수','먼 거리에서 빠른 화살을 쏩니다.',40,11,246,112,1.59],
 ['치유사','주변에서 가장 위급한 동료를 치료합니다.',41,6,167,108,1.93],
 ['수호자','근처 동료가 받는 피해를 줄입니다.',94,12,64,78,1.65],
 ['술사','적중 지점 주위에 마법 피해를 줍니다.',42,14,193,98,2.05],
 ['결박자','타격한 적의 움직임을 둔화시킵니다.',39,9,166,102,1.72],
 ['창병','찌르기로 뒤쪽의 적도 공격합니다.',56,12,91,112,1.43]
]
// kin, settlement, innate biology, army-wide resonance per rank, role order, species
const lineages=[
 ['숲숨','붉은갓 부락','뿌리 재생 · 매초 체력 2% 회복','기사 체력 매초 1 회복','01236475','붉은갓 방울슬라임 도토리새싹 꽃정령 뿌리맨드라 나무거인 가시선인장 연꽃도깨비'],
 ['달짐승','달여우 숲','무리 사냥 · 같은 계통이 곁에 있으면 피해 +18%','동료 이동 속도 +8%','23104765','달여우 설토끼 꼬마박쥐 잿빛늑대 멧돼지 뿔사슴 줄무늬냥 구름다람쥐'],
 ['광맥','돌뿔 요새','결정 피부 · 피해 18% 감소','동료 받는 피해 5% 감소','47520316','바위골렘 수정뿔 철광거인 흑요석눈 황금갑주 비취옥령 자갈두더지 자철석'],
 ['망자','그믐 성채','영혼 흡수 · 입힌 직접 피해의 25% 회복','처치 시 기사 체력 +1','56307412','그믐술사 수의망령 등불혼 해골병 저주기사 미라 흡혈귀 해골궁수'],
 ['늪비늘','연잎 수로','습지 위장 · 호수 근처에서 피해 절반','집결 회복량 +6%p','47132056','이끼거북 강턱악어 청개구리 우파루파 카멜레온 꼬마도마뱀 불도롱뇽 코브라'],
 ['심해','산호 궁전','파도 갑옷 · 첫 피격 피해 80% 감소','집결 대기 시간 -0.6초','01635472','백상어 날개가오리 왕문어 진주조개 빛해파리 집게게 일각고래 심해아귀'],
 ['깃털','하늘 둥지','상승 기류 · 근접 피해 25% 감소','기사 이동 속도 +5%','25103647','송골매 올빼미 참새 검은까마귀 백조 공작새 황제펭귄 붉은학'],
 ['군체','호박 벌집','겹눈 · 세 번째 공격마다 재사용 시간 절반','동료 공격 속도 +6%','42106753','장수풍뎅이 꿀벌 붉은개미 사마귀 거미 전갈 반딧불이 비단나비'],
 ['왕국','은빛 연맹','숙련 · 전투 10초 후 피해 +25%','기사 검격 피해 +8%','02471536','인간기사 엘프명궁 드워프 오크 고블린 검은표범수인 하플링 눈트롤'],
 ['설화','환상 정원','축복 · 받은 회복량 50% 증가','군단 회복량 +12%','73561204','유니콘 숲의요정 구미호 드리아드 바람켄타우로스 사티로스 불사조 미노타우로스'],
 ['인공생명','태엽 공방','태엽 · 4회마다 1.8배 피해','돌진 대기 시간 -8%','42065317','증기기관 자동포탑 태엽인형 상자괴물 주전자령 도자기인형 톱니바퀴 시계지기'],
 ['용혈','비룡 산성','역린 · 체력이 낮을수록 피해 증가','족장에게 주는 피해 +10%','52167043','적룡 청룡 와이번 히드라 삼각뿔룡 검치공룡 산맥용 깃털뱀'],
 ['원소','소용돌이 탑','마력장 · 원거리 피해 30% 감소','영혼 폭풍 대기 시간 -7%','53621704','불꽃정령 샘물정령 서리정령 번개정령 회오리 바람창 화산령 바위정령'],
 ['천계','새벽 신전','광휘 · 체력 80% 이상일 때 피해 +25%','치유사 재사용 시간 -10%','70326451','빛의발키리 사자천사 나팔천사 아기천사 고리천사 수호천사 태양신관 천마'],
 ['심연','잿불 지옥','잔혹 · 약해진 적에게 피해 +28%','동료 공격력 +6%','41620573','외눈거인 꼬마악마 촉수괴물 날개마귀 지옥개 꿈마귀 불뿔악마 가면주술사'],
 ['천체','일식 왕좌','공간 왜곡 · 넉백과 둔화에 면역','영혼 폭풍 피해 +10%','56327104','일식군주 초승달 별아이 비행접시 혜성창 유성체 우주방랑자 고리행성']
]
for(let [i,[kin,place,trait,bonus,order]] of ranges.entries()){
 lineages.push([kin,place,trait,bonus,order,wildlife.slice(i*8,i*8+8).map(r=>r[0]).join(' ')])
}
const atlas=lineages.flatMap(([kin,place,trait,bonus,order,names],f)=>names.split(' ').map((name,i)=>{
 let role=+order[i],r=roles[role],k=f*8+i
 let hp=round(r[2]*(1+(i%4-1.5)*.075)),dmg=r[3]+(i%3-1)*.5
 return {name,k,f,role,kin,place,trait,bonus,stats:[hp,dmg,r[4],r[5]+(i%3-1)*6,r[6]]}
}))
const types=atlas.map(a=>a.name),stats=atlas.map(a=>a.stats)
const colorSets=[
 ['#90d769','#309f6f68','#e6ff706e','#36cbd1','#31bbce'],
 ['#77d8ac','#23aeb272','#fff19e85','#32badd','#348edd'],
 ['#ecb568','#cf7d596a','#ffeb8786','#7a98cb','#596997'],
 ['#9886ce','#49418593','#e8a0fa6e','#5284dc','#3959a7']
]
let bonds=Array(lineages.length).fill(0),album={},chapter=0
try{
 const old=JSON.parse(localStorage.getItem('ml-moon-album')||'{}')
 if(old&&typeof old==='object'&&!Array.isArray(old))album=old
}catch{}
function record(k){
 if(album[k])return
 album[k]=true
 try{localStorage.setItem('ml-moon-album',JSON.stringify(album))}catch{}
}
function muster(list){
 let bands=Array.from({length:lineages.length},()=>new Set())
 for(let u of list)if(u.hp>0&&!u.reserve)bands[u.k>>3].add(u.k)
 return bands
}
// Every lineage has exactly eight species. Reserve the Set-based muster for
// menus that list those species. The battle loop only needs one byte per family.
const familyMask=new Uint8Array(lineages.length)
const bondRank=Uint8Array.from({length:256},(_,bits)=>{
 let count=0
 while(bits){bits&=bits-1;count++}
 return floor(count/3)
})
function refreshBonds(list){
 familyMask.fill(0)
 for(let j=0;j<list.length;j++){
  const u=list[j]
  if(u.hp>0&&!u.reserve)familyMask[u.k>>3]|=1<<(u.k&7)
 }
 let first=-1
 for(let j=0;j<familyMask.length;j++){
  const rank=bondRank[familyMask[j]]
  if(first<0&&rank>bonds[j])first=j
  bonds[j]=rank
 }
 if(first>=0&&(!toast||toast.t<=0))msg(lineages[first][0]+' 결속 '+bonds[first]+'단계  ·  '+lineages[first][3],cyan,2)
}
function configure(region){
 let flipX=(chapter^region)&1?-1:1,flipY=(chapter^region)&2?-1:1
 for(let o of [...camps,...objects]){o.x*=flipX;o.y*=flipY}
 objects.sort((a,b)=>a.y-b.y)
 for(let a of [...lakes,...pathLines]){a[0]*=flipX;a[1]*=flipY}
 chapter=region
 for(let tile of tiles.values())tile.close?.()
 tiles.clear()
 for(let [key,image] of cache)if(/^(scene|mob|den|rear|map)/.test(key)){
  image.close?.();cache.delete(key)
 }
 for(let i=0;i<4;i++){
  let f=4*region+i,a=camps[i]
  a.name=lineages[f][1];a.boss=8*f;a.army=Array.from({length:8},(_,j)=>8*f+j)
 }
 bonds.fill(0)
}
function settle(){
 configure(G.region)
 for(let [j,[k,x,y]] of [[0,185,-39],[2,268,56],[1,350,-112],[4,455,54],[1,-222,185],[6,-369,238],[10,376,240],[3,258,207],[1,-102,-193]].entries())spawn(k+chapter*32,x*(chapter%2?-1:1),y*(chapter>1?-1:1))
 let r=rng(20129*G.cycle+chapter*19)
 for(let i=0;i<69;i++){
  let x=r()*6760-3380,y=r()*4800-2400
  if(hypot(x,y)<715||camps.some(a=>hypot(x-a.x,y-a.y)<510)||lakeAt(x,y))continue
  let id=camps.map((a,j)=>[hypot(a.x-x,a.y-y),j]).sort((a,b)=>a[0]-b[0])[0][1]
  for(let j=0;j<3;j++)spawn(camps[id].army[floor(r()*8)],x+66*cos(j*2),y+57*sin(j*2))
 }
 for(let [i,a] of camps.entries()){
  spawn(a.boss,a.x,a.y+1,i,false,true)
  for(let j=0;j<a.size;j++){
   let u=j*2.4+.63,b=108+134*sqrt(j/a.size)
   spawn(a.army[j%8],a.x+b*cos(u),a.y+b*sin(u)*.68+35,i)
  }
 }
}
function voyage(){
 if(mode!=='pass'||uiTime<.38)return
 delete H.strike
 arrivals=[];G.region++;initTravel();cleanMagic(H);for(let a of friends())cleanMagic(a);H.x=H.y=H.dash=H.atk=0;H.hp=H.max;H.inv=1
 delete G.skyResult;delete G.swoop
 delete G.waveGuard;delete G.reefResult
 delete G.footpath;delete G.tideResult
 delete G.bastion;delete G.riders;delete G.duskResult;delete G.pact
 G.units=friends();G.shots=[];G.blasts=[];effects=[];G.cd.fill(0)
 G.camps=camps.map(()=>({won:false,awake:false,phase:0}))
 G.units.forEach((u,i)=>{let r=86+27*sqrt(i);u.x=-30+r*cos(i*2.4);u.y=r*sin(i*2.4)*.75;u.hp=u.max})
 settle();initWar();reassemble();cam.x=cam.y=0;mode='play';armed=false
 msg((chapter+1)+'장  ·  '+regions[chapter],gold);save()
}
function impact(u,v,d,side,force=0){
 let role=u.role
 hurt(v,d,u,force)
 if(role===6&&(v===H||v.k>>3!==15))v.slow=1.04
 if(role===5){
  fx('ring',v.x,v.y,u.good?cyan:'#ff986d',.25,65)
  for(let a of side)if(a!==v&&dist(a,v)<65)hurt(a,d*.4,u)
 }
 if(role===7)for(let a of side)if(a!==v&&dist(a,u)<145&&cos(ang(u,v)-ang(u,a))>.86)hurt(a,d*.62,u)
}
