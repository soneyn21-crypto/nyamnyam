// Card-only projection. Never add collectible IDs to the cooking or combat tables.
window.series53=(()=>{
 const packs={
  me:{code:'01',cover:'me',lead:1},mom:{code:'02',cover:'mom',lead:100},
  dad:{code:'03',cover:'dad',lead:83},visit:{code:'04',cover:'visit',lead:53}
 }
 const keys=Object.keys(packs)
 const members=NYAM_SYS_DATA.units.filter(u=>u.kind==='recipe')
 // Stable unit IDs connect the card, actor and codex. Keep the original
 // food term for search. The actual summon recipe can vary with the deck.
 const titles={
  r001:'황금창 당근이', // 당근구이
  r002:'양파꼬리 구미호', // 양파링
  r003:'그림자 김닌자', // 김부각
  r004:'삼지창 연어기사', // 연어 스테이크
  r005:'나선창 감돌이', // 회오리감자
  r006:'감튀트럭 대장', // 감자튀김
  r007:'돌격대장 콘뿔소', // 버터 옥수수구이
  r008:'팝콘갈기 냥왕', // 팝콘
  r009:'불고추 검객', // 고추튀김
  r010:'버섯꼬치 법사', // 버섯꼬치
  r011:'토마토 방패기사', // 마늘 카프레제
  r012:'프라이팬 노른자', // 달걀프라이
  r013:'치즈송곳니 레오', // 치즈스틱
  r014:'불꼬치 닭도사', // 닭꼬치
  r015:'망치왕 닭다리', // 닭다리 튀김
  r016:'문어 소시지 셰프', // 문어 소시지
  r017:'포크대왕 핫도그', // 핫도그
  r018:'새우비룡', // 새우튀김
  r019:'오징어링 술사', // 오징어링
  r020:'파도집게 제독', // 꽃게찜
  r021:'철권 주먹밥', // 김주먹밥
  r022:'갈릭 성기사', // 마늘빵
  r023:'꼬불머리 라면왕', // 라면땅
  r024:'연어투구 백호', // 연어초밥
  r025:'흑김 이무기', // 김말이 튀김
  r026:'불뿜이 고추룡', // 할라피뇨 파퍼
  r027:'사탕골렘 탕후', // 마늘 탕후루
  r028:'치즈갓 버섯거인', // 버섯 치즈구이
  r029:'불눈 육포귀', // 육포
  r030:'토스트 티라노', // 에그 토스트
  r031:'오색갈기 김밥룡', // 김밥
  r032:'금빛말이 해태', // 달걀말이
  r033:'태양갈기 사자', // 오므라이스
  r034:'새우꼬리 버거게', // 새우버거
  r035:'치즈주먹 버거봇', // 치즈버거
  r036:'옥수수 잎새룡', // 콘치즈
  r037:'치즈독침 전갈', // 감자 치즈볼
  r038:'강정 불새', // 닭강정
  r039:'소떡꼬치 장군', // 소떡소떡
  r040:'심연의 먹물왕', // 오징어 먹물 파스타
  r041:'꼬마게 기사', // 크랩 케이크
  r042:'파도창 연어', // 연어 롤
  r043:'갈릭새우 해룡', // 감바스
  r044:'버섯갈기 지룡', // 버섯 리조또
  r045:'미트볼 권왕', // 미트볼 스파게티
  r046:'당근뿔 왕토끼', // 당근 케이크
  r047:'양파깃 부엉이', // 어니언 그라탱 수프
  r048:'고로케 아르마딜로', // 감자 고로케
  r049:'콘도그 전차', // 콘도그
  r050:'고추꼬리 마수', // 칠리 콘 카르네
  r051:'보라날개 야키', // 야키소바
  r052:'홍련지네 떡귀', // 떡볶이
  r053:'황금날개 베니', // 에그 베네딕트
  r054:'분홍먹물 충무', // 충무김밥
  r055:'송이방패 전사', // 버섯 스테이크
  r056:'톱니눈 피자봇', // 피자
  r057:'붉은뿔 면룡', // 라면
  r058:'황금뿔 함박왕', // 함박스테이크
  r059:'뼈꼬리 숯불늑대', // 닭다리 바비큐
  r060:'연어꼬리 여우', // 연어 베이글
  r061:'연발포 텐동', // 텐동
  r062:'왕대포 오징어', // 오징어 순대
  r063:'간장게장군', // 간장게장
  r064:'포자포수 머쉬', // 스터프드 머쉬룸
  r065:'덩굴칼 토마토', // 마늘 파르시
  r066:'금물결 피시', // 피시 앤 칩스
  r067:'초록날개 타코', // 타코
  r068:'달꽃칼날 루나', // 블루밍 어니언
  r069:'장갑차 소시지', // 소시지 플래터
  r070:'노른자 철갑이', // 스카치 에그
  r071:'무쇠팔 무스비', // 무스비
  r072:'면발날개 말벌', // 미고랭
  r073:'퐁듀 마도사', // 치즈 퐁듀
  r074:'규카츠 황소장군', // 규카츠
  r075:'쌍포장군 칠리', // 칠리 크랩
  r076:'해일룡 빠에야', // 해물 빠에야
  r077:'초밥 쌍검무사', // 초밥 모둠
  r078:'겹방패 라자냐', // 라자냐
  r079:'버거산 거인', // 트리플 버거 타워
  r080:'심해술사 타코야', // 오징어 타코야키
  r081:'불가마 대왕게', // 시푸드 보일
  r082:'붉은날개 화조', // 치킨 바비큐 플래터
  r083:'철판등 황소왕', // 스테이크 정식
  r084:'해류창 웰링', // 연어 웰링턴
  r085:'별표창 텐푸라', // 튀김 모둠
  r086:'황야포수 부리토', // 부리또
  r087:'화산지기 돌솥', // 돌솥 비빔밥
  r088:'철판대장 오코', // 오코노미야키
  r089:'김밥말이 구렁이', // 대왕 김밥
  r090:'숲의 장로 라투', // 라따뚜이
  r091:'황금도끼 타우론', // 비프 웰링턴
  r092:'불멸조 단휘', // 궁중 신선로
  r093:'심해군주 크라켄', // 바다 연회 플래터
  r094:'붉은장미 폭룡', // 웨딩 케이크
  r095:'성창의 그리폰', // 로스트 치킨 연회
  r096:'구절천룡', // 구절판
  r097:'홍련전차 쿼트로', // 콰트로 대왕 피자
  r098:'마라귀왕 염호', // 마라 대연회
  r099:'태양신 재규어', // 피에스타 플래터
  r100:'해룡황 뇌진', // 황제 해물 짬뽕
  r101:'빙수산맥 빙하룡', // 팥빙수
  r102:'산나물 신록', // 산채 비빔밥
  r103:'오골 흑봉황', // 오골계 삼계탕
  r104:'숯불 뇌룡왕', // 장어 숯불구이
  r105:'고대빙하 매머드', // 물냉면
  r106:'갈비성채 현무', // 갈비찜
  r107:'깻잎낫 사마귀 황제', // 쌈밥
  r108:'벌꿀성채 불곰왕', // 허니브레드
  r109:'심해등불 아귀왕', // 아귀찜
  r110:'춘장갑옷 고릴라왕', // 짜장면
  r111:'삼두 카레 코브라', // 카레라이스
  r112:'철판화염 멧돼지왕', // 제육볶음
  r113:'굽은뿔 산양 군주', // 양갈비 구이
  r114:'진주갈기 해룡마', // 전복 버터구이
  r115:'캐러멜 물범', // 커스터드 푸딩
  r116:'천년삼 도사', // 인삼 꿀절임
  r117:'캐비어 창기사', // 캐비어 카나페
  r118:'화채 해파리', // 과일 화채
  r119:'대파검 오리 무사', // 대파 오리구이
  r120:'약탕 거북 승려', // 약선 버섯탕
  r121:'가면의 디바', // 초코 생크림 케이크
 }
 for(const u of members){
  if(!titles[u.id])continue
  u.foodName??=u.name
  u.name=titles[u.id]
 }
 const cards=new Map(),byUnit=new Map()
 for(const u of members){
  const key=keys.find(k=>packs[k].lead===u.no)||keys[(u.no-1)%keys.length]
  const id=u.art||u.id
  if(cards.has(id))throw Error('Duplicate card '+id)
  cards.set(id,{key,u});byUnit.set(u.id,id)
 }
 function list(recipes,ingredients){
  const original=new Map(recipes.map(r=>[r.id,r]))
  const projected=[]
  for(const [id,{u,key}] of cards){
   const need=u.need.map(x=>ingredients.findIndex(a=>a[0]===x)).filter(i=>i>=0)
   const r={id,series:key,unit:u.id,name:u.name,role:u.role,power:u.atk,need,
    star:u.star,signature:{title:u.skillName||u.element&&({light:"빛",water:"물",nature:"자연",fire:"불",bolt:"번개",dark:"어둠",sweet:"달콤",earth:"대지"})[u.element]||u.hero}}
   projected.push(r)
  }
  return projected.concat([...original.values()].filter(r=>!cards.has(r.id)))
 }
 const ready=id=>{const k=cards.get(id)?.u.id.slice(1);return !!(YORIMON_ART[k]||yori53[k]?.static)}
 // Each selected card can occupy at most one existing recipe. Exact keys win.
 // Snapshot on battle start so edits to a saved deck never mutate a running battle.
 // allowed: 이번 스테이지에서 만들 수 있는 레시피. 못 만드는 레시피에 묶이면 판에 안 나온다.
 function linkDeck(slots,allowed){
  const links=new Map(), loose=[]
  for(const id of slots){
   if(!id)continue
   const u=NYAM_SYS_DATA.units.find(u=>u.id===id)
   const own=u&&!u.art&&window.art53?.home(id)
   if(u?.art&&(!allowed||allowed.has(u.art)||!ready(id)))links.set(u.art,id)
   else if(own&&ready(id)&&(!allowed||allowed.has(own))&&!links.has(own))links.set(own,id)
   else if(u&&ready(id))loose.push(u)
  }
  const recipes=[...collectionLab.list.filter(r=>!r.series&&!r.hidden&&!r.season&&!cards.has(r.id)),...[...rosterById.values()].filter(r=>/^r\d{3}$/.test(r.id))]
   .filter(r=>!allowed||allowed.has(r.id))
   // 다른 요리몬의 집(자기 음식 레시피)은 빼앗지 않는다. 집이 아직 안 열린 덱 요리몬은 계열 얼굴을 빌려 쓰는 레시피에만 선다.
   .filter(r=>{const face=window.art53?.resolve(r.id,false);return !face||window.art53.home(face)!==r.id})
  // Some collectible ingredients have no matching combat recipe. Prefer
  // ingredient overlap, then the same combat role, then the closest strength.
  const choices=loose.map(u=>[u,recipes.map(r=>{
   const names=r.need.map(i=>M[i]?.[0])
   const common=u.need.filter(n=>names.includes(({빵:'밀가루',면:'라면 면',소시지:'돼지고기',고추:'고추장'})[n]||n)).length
   const fallback=(u.role===r.role?.trim()?.split(' · ')[0]?0.2:0.1)+.05/(1+Math.abs((r.highGrade||1)-u.star))
   return {r,common,score:common?common*10/(names.length+u.need.length)+Number(names.includes(u.need[0])):fallback}
  }).sort((a,b)=>b.score-a.score)])
  choices.sort((a,b)=>a[1].filter(x=>x.common).length-b[1].filter(x=>x.common).length)
  const assigned=new Set()
  // 재료가 통하는 레시피가 있을 때만 빌려 선다. 없으면 이번 스테이지에서는 쉰다(아무 데나 앉히지 않는다).
  for(const exact of [true])for(const [u,options] of choices){
   if(assigned.has(u.id))continue
   const hit=options.find(({r,common})=>!!common===exact&&!links.has(r.id))
   if(hit){links.set(hit.r.id,u.id);assigned.add(u.id)}
  }
  return links
 }
 return {packs,cards,byUnit,list,ready,linkDeck}
})()
