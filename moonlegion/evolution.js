// Each line is authored in atlas order: element, skill, targeting, base effect,
// then two named evolution branches with one technique and two capstones each.
const techniques=`
땅 독포자 무리 중독 맹독갓 침식 폭파 전염 약초갓 치유 정화 재생
물 물방울감옥 근접 속박 파도껍질 밀침 파쇄 감전 샘물새싹 수막 재생 회수
땅 도토리산탄 부채 연타 참나무궁수 관통 표적 폭파 겨울저장고 급양 방벽 가속
땅 꽃가루비 무리 치유 꿀샘여왕 정화 재생 축복 장미술사 가시 수면 흡수
땅 땅속비명 근접 침묵 울음뿌리 공포 침식 봉인 뿌리감옥 포획 둔화 가시
땅 숲의성벽 전열 방벽 보루수호목 가시 수막 도발 생명의고목 재생 급양 정화
땅 사막가시 관통 가시 독침군락 중독 전염 약점 바늘요새 밀침 방벽 연타
물 연못거울 후열 수면 꿈연꽃 봉인 흡수 침식 맑은연꽃 정화 회수 치유

불 여우불 후열 점화 도깨비불 전염 폭파 추격 달빛여우 현혹 약점 봉인
물 눈송이기도 약자 정화 설원무녀 치유 재생 회수 눈보라사제 냉각 속박 수막
번개 초음파 부채 감전 천둥날개 연쇄 파쇄 추격 밤흡혈박쥐 흡수 공포 연타
땅 늑대울음 강자 표적 무리대장 고무 가속 추격 이빨사냥꾼 출혈 처형 약점
땅 멧돼지돌진 돌입 밀침 강철어금니 파쇄 기절 관통 무쇠등판 도발 가시 방벽
번개 사슴뿔벼락 관통 감전 번개왕관 연쇄 침묵 폭파 천둥지기 급양 가속 수막
불 발톱덫 약자 출혈 불발톱 처형 연타 점화 사냥길잡이 표적 속박 고무
번개 솔방울낙뢰 낙하 감전 뇌운비행사 폭파 침식 연쇄 솜구름방패 수막 회수 급양

땅 지반붕괴 근접 기절 지진거인 파쇄 폭파 포획 성벽거인 도발 가시 방벽
번개 프리즘창 관통 약점 분광수정 연쇄 감전 표적 수정갑주 반사 수막 치유
불 용광로주먹 강자 점화 제련군주 파쇄 침식 처형 화로장인 고무 가시 재생
번개 검은시선 후열 봉인 심판의눈 침묵 표적 추격 흑요거울 반사 정화 수막
불 금빛반격 전열 반사 황금근위 도발 가시 방벽 태양기사 점화 폭파 연타
물 옥빛치유 연쇄 치유 생명의옥 재생 축복 정화 서리옥령 냉각 속박 전염
땅 굴착기습 돌입 파쇄 파고드는발톱 출혈 약점 처형 땅굴기술자 포획 수면 가속
번개 자석폭풍 무리 포획 극점자석 감전 침묵 폭파 반발자석 밀침 반사 방벽

불 그믐불꽃 무리 침식 잔월마귀 흡수 전염 봉인 검은화염 점화 폭파 처형
물 수의올가미 강자 속박 수의재봉사 침묵 수면 흡수 장송인도자 현혹 포획 침식
불 혼불인도 약자 치유 길잡이등불 재생 회수 정화 혼불지기 점화 전염 공포
땅 뼈칼난무 전열 연타 골편검사 출혈 파쇄 관통 뼈방패병 가시 반사 도발
불 파멸의창 관통 침식 역병기사 중독 전염 봉인 망령기사 흡수 공포 처형
땅 붕대소용돌이 근접 포획 석관지기 수면 침식 기절 사막장례사 중독 속박 전염
물 붉은입맞춤 약자 흡수 진홍백작 출혈 처형 추격 밤의귀족 현혹 재생 연쇄
번개 유령화살 후열 관통 저승저격수 처형 표적 봉인 영혼사수 공포 침식 전염

땅 등딱지결계 근접 방벽 늪지보루 반사 가시 도발 이끼정원 재생 정화 수막
물 악어물기 전열 포획 강물포식자 출혈 처형 파쇄 죽음의회전 연타 밀침 기절
물 혀낚시 후열 포획 독개구리 중독 전염 침식 장대개구리 기절 가속 감전
물 아가미숨결 부채 재생 산호아가미 수막 치유 급양 샘물아가미 정화 축복 회수
땅 위장독침 후열 중독 밀림저격수 약점 처형 전염 환영사냥꾼 현혹 수면 표적
불 꼬리자르기 전열 회수 불꼬리검사 점화 연타 관통 유인도마뱀 도발 가속 반사
불 화염샘 낙하 점화 용암도롱뇽 폭파 파쇄 전염 화로도롱뇽 급양 고무 가시
땅 코브라최면 부채 수면 독니왕 중독 침식 처형 뱀술사 현혹 포획 봉인

물 핏빛추적 돌입 출혈 혈해백상어 추격 처형 흡수 파도절단자 관통 파쇄 밀침
번개 전기활공 돌입 감전 폭풍가오리 연쇄 폭파 침묵 유영가오리 가속 회수 수막
물 먹물장막 부채 침묵 심연촉수 포획 속박 흡수 흑해도사 봉인 공포 정화
물 진주보호막 약자 수막 오색진주 반사 재생 정화 보물진주 급양 회수 축복
번개 해파리전류 연쇄 감전 뇌전해파리 기절 침식 폭파 독해파리 중독 전염 둔화
땅 집게방패 강자 파쇄 강철집게 도발 반사 가시 쌍집게 연타 출혈 속박
물 고래작살 관통 밀침 해빙의뿔 냉각 속박 기절 해류의뿔 추격 연쇄 약점
불 심해유인 후열 현혹 발광아귀 표적 봉인 점화 포식아귀 포획 흡수 처형

번개 매의급강하 후열 추격 번개사냥매 기절 약점 연타 하늘정찰매 표적 고무 가속
물 밤의눈 강자 수면 밤샘파수꾼 봉인 정화 급양 꿈의현자 현혹 냉각 침묵
번개 참새떼 무리 연타 참새왕 고무 연쇄 가속 들판전령 급양 회수 재생
불 까마귀저주 약자 침식 먹빛부리 흡수 처형 출혈 흉조의날개 공포 전염 봉인
물 백조의노래 전열 정화 호수여왕 재생 치유 축복 겨울백조 냉각 수막 반사
땅 무지개깃 부채 현혹 공작군주 도발 반사 포획 무지개술사 수면 중독 봉인
물 빙판활주 돌입 냉각 빙벽황제 방벽 가시 수막 빙산황제 밀침 기절 파쇄
불 붉은날갯짓 관통 점화 태양학 폭파 추격 연타 불사학 재생 회수 급양

땅 뿔받기 돌입 도발 거대장수풍뎅이 파쇄 밀침 기절 갑각사령관 방벽 가시 반사
번개 꿀침사격 약자 중독 독꿀벌 전염 침식 처형 여왕벌 급양 고무 치유
불 행군신호 전열 고무 불개미 점화 관통 폭파 병정개미 가속 추격 표적
땅 낫교차 강자 연타 숲의참수자 처형 출혈 약점 외날사마귀 관통 가시 흡수
땅 거미줄 무리 속박 독거미 중독 침식 전염 실잣는여왕 포획 수면 가시
불 독꼬리찌르기 관통 중독 사막전갈 약점 출혈 처형 화산전갈 점화 폭파 침식
번개 반딧불탄 연쇄 표적 별빛반딧불 감전 기절 추격 등불반딧불 치유 회수 정화
땅 비단날갯가루 무리 재생 비단요정 수막 축복 방벽 꿈비늘나비 수면 현혹 중독

불 왕실검무 근접 연타 왕실결투가 추격 표적 처형 기사단장 고무 방벽 가속
땅 숲의관통시 관통 표적 별숲사수 연타 추격 약점 수풀저격수 속박 중독 전염
땅 대장장이망치 전열 파쇄 룬대장장이 반사 가시 방벽 공성대장 기절 폭파 관통
불 광란찌르기 돌입 연타 피의광전사 출혈 흡수 처형 전쟁군주 고무 공포 도발
땅 발목절단 약자 둔화 함정고블린 속박 전염 중독 비수고블린 추격 출혈 약점
번개 그림자도약 후열 기절 흑표암살자 처형 흡수 침묵 환영흑표 감전 연쇄 가속
땅 도시락투척 낙하 급양 왕실요리사 치유 재생 축복 약초농부 정화 수막 고무
물 눈사태 무리 냉각 지옥빙하 기절 파쇄 밀침 설산현자 수면 침묵 봉인

번개 정화의뿔 관통 정화 성역유니콘 축복 재생 수막 번개유니콘 감전 연쇄 추격
땅 요정의인사 연쇄 재생 빛이끼요정 정화 축복 급양 가시요정 가시 속박 전염
불 아홉꼬리불 부채 점화 백면여우 현혹 침묵 수면 구염여우 연타 폭파 흡수
땅 수액사슬 연쇄 속박 고목여신 포획 가시 침식 샘의여신 치유 정화 재생
번개 질풍화살 관통 가속 질풍기수 추격 연타 표적 초원선봉대 고무 방벽 회수
땅 목신의피리 근접 수면 피리악사 현혹 급양 가속 산양투사 밀침 기절 도발
불 잿불날개 무리 점화 잿더미불새 전염 폭파 침식 여명불새 재생 치유 정화
땅 미궁포효 근접 공포 성난투우 도발 반사 흡수 미궁파괴자 밀침 파쇄 기절

불 증기분출 근접 밀침 고압증기 폭파 점화 파쇄 안전밸브 수막 정화 방벽
번개 정밀포격 후열 연타 공성포대 관통 폭파 표적 요격포대 봉인 침묵 가속
번개 태엽베기 전열 감전 쌍날인형 연타 약점 관통 지휘인형 가속 급양 고무
땅 함정상자 약자 포획 황금미끼 현혹 흡수 침식 강철아가리 속박 출혈 처형
물 끓는물줄기 부채 밀침 증기주전자 폭파 감전 기절 허브주전자 급양 치유 재생
물 금이음 전열 치유 청자정령 정화 재생 수막 금빛인형 반사 방벽 가시
땅 톱날굴리기 돌입 관통 절삭톱날 출혈 추격 처형 기어기관 파쇄 기절 연쇄
번개 시간정지 무리 기절 역행시계 회수 재생 정화 회중시계 둔화 침묵 봉인

불 적룡숨결 부채 침식 지옥화룡 점화 폭파 전염 용광군주 공포 약점 파쇄
물 청룡폭우 낙하 냉각 폭우청룡 감전 연쇄 기절 비구름용 정화 수막 축복
번개 비룡습격 돌입 추격 폭풍비룡 감전 연타 관통 절벽비룡 포획 밀침 출혈
땅 아홉머리독 연쇄 중독 독혈히드라 전염 침식 처형 늪의수문장 속박 도발 재생
땅 삼각뿔격 관통 파쇄 원시돌격대 밀침 도발 기절 뿔갑전사 방벽 가시 반사
불 검치분쇄 약자 처형 칼날포식자 출혈 흡수 추격 사냥우두머리 표적 공포 고무
땅 산맥방패 전열 가시 대륙거룡 방벽 도발 반사 지맥거룡 포획 기절 폭파
번개 깃털뱀축복 연쇄 정화 무지개신룡 급양 치유 재생 번개신룡 가속 감전 고무

불 불씨도약 연쇄 점화 불길의왕 전염 침식 폭파 재의왕 흡수 처형 봉인
물 맑은물결 근접 치유 샘의주인 재생 급양 정화 강의주인 수막 밀침 반사
물 고드름사슬 연쇄 냉각 서리여왕 속박 기절 침묵 빙정여왕 파쇄 약점 가시
번개 번개벼락 강자 감전 벼락술사 연쇄 폭파 기절 천둥눈 표적 관통 봉인
번개 회오리흡입 부채 포획 폭풍핵 기절 감전 침묵 순풍핵 가속 회수 고무
번개 풍압찌르기 부채 둔화 태풍창병 연타 약점 추격 돌풍창병 밀침 속박 파쇄
불 분화구폭발 낙하 폭파 화산군주 점화 전염 침식 잿빛거인 파쇄 도발 공포
땅 석화장벽 강자 방벽 검은현무암 가시 반사 도발 흰대리석 정화 치유 수막

번개 성창투척 관통 봉인 심판발키리 추격 처형 약점 구원발키리 회수 방벽 정화
불 사자심장 근접 고무 황금사자 공포 도발 가시 성화사자 점화 폭파 흡수
번개 전진나팔 무리 가속 승전악사 고무 급양 연타 종말악사 침묵 공포 감전
물 자비의손 강자 치유 치유천사 재생 축복 정화 은총천사 수막 회수 반사
번개 광륜포박 후열 속박 질서의고리 포획 침묵 약점 단죄의고리 감전 연쇄 폭파
땅 천상의날개 근접 수막 수호대천사 방벽 반사 정화 전쟁대천사 도발 고무 가시
불 일광심판 강자 폭파 일출신관 점화 침식 전염 대낮신관 봉인 기절 급양
번개 구름발굽 돌입 가속 질주천마 밀침 기절 추격 성역천마 회수 수막 재생

땅 외눈석화 강자 기절 마안거인 봉인 침식 공포 거석거인 파쇄 도발 밀침
불 악마의불씨 약자 점화 도약악마 전염 추격 폭파 갈취악마 흡수 약점 처형
물 심연휘감기 연쇄 포획 심해괴수 속박 둔화 침식 포식괴수 흡수 출혈 공포
번개 밤날개독화살 후열 출혈 월식사냥꾼 표적 추격 처형 악몽사냥꾼 수면 봉인 현혹
불 지옥울음 전열 공포 불지옥파수꾼 점화 폭파 전염 저승추적견 추격 흡수 연타
물 악몽전이 연쇄 수면 악몽군주 현혹 침식 전염 깊은꿈 봉인 급양 치유
불 뿔꿰뚫기 관통 출혈 붉은악마 흡수 처형 연타 잿불악마 점화 기절 밀침
땅 가면의춤 근접 정화 가면의사 재생 급양 수막 가면저주사 현혹 중독 침묵

불 개기일식 무리 봉인 칠흑태양 침식 폭파 흡수 백야의왕 점화 연쇄 전염
물 달의인력 강자 포획 차오른달 수면 냉각 봉인 기우는달 파쇄 약점 출혈
번개 별가루축복 낙하 치유 길잡이별 정화 급양 고무 새벽별 재생 회수 축복
번개 견인광선 후열 흡수 심우주함선 포획 감전 침묵 은하구조선 회수 수막 정화
불 꼬리별낙창 관통 폭파 유성창기사 파쇄 추격 점화 적색혜성 연타 출혈 관통
땅 운석강타 낙하 기절 소행성왕 밀침 파쇄 가시 중력운석 포획 침식 속박
번개 차원베기 약자 추격 차원약탈자 연타 봉인 흡수 시간여행자 회수 가속 정화
물 행성고리 근접 반사 궤도수호자 수막 방벽 가시 인력의왕 포획 냉각 둔화
`.trim().split(/\n+/).map((text,k)=>{
 const [element,name,shape,base,a,x,x1,x2,b,y,y1,y2]=text.split(' ')
 return {k,element,name,shape,base,branches:[{name:a,effect:x,ends:[x1,x2]},{name:b,effect:y,ends:[y1,y2]}]}
})
const elements=['불','땅','번개','물']
const tint={불:'#ff9760',땅:'#b1f46a',번개:'#ffe65a',물:'#60eaff'}
const recipes=[
 ['물','번개','연쇄 감전','주변 3명에게 번개가 튕깁니다.'],
 ['불','땅','용암 분출','주변 적을 불태우며 폭발합니다.'],
 ['물','땅','덩굴 감옥','주변 적을 묶고 동료를 회복합니다.'],
 ['불','번개','과부하','대상을 기절시키고 강타합니다.'],
 ['땅','번개','자력 폭풍','주변 적을 한곳으로 끌어당깁니다.'],
 ['불','물','증기 장막','적 탄환을 지우고 적의 공격력을 낮춥니다.']
]
const reachText={근접:'자신 주변 4명',무리:'대상 주변 4명',전열:'가까운 2명',부채:'전방 부채꼴 4명',관통:'직선상의 4명',연쇄:'근처로 튕겨 3명',돌입:'돌진 후 2명',강자:'체력이 가장 높은 적',약자:'체력 비율이 가장 낮은 적',후열:'가장 먼 적',낙하:'가장 밀집한 곳의 3명'}
const traits={
 중독:'3초간 독 피해',침식:'3초간 방어 약화',폭파:'주변 추가 폭발',전염:'기본 효과 2명 전파',
 치유:'부상자 2명 치료',정화:'동료 3명 해로운 효과 제거',재생:'동료 3명 지속 회복',속박:'1.5초 이동 봉쇄',밀침:'멀리 밀어내기',파쇄:'보호막 파괴 후 일격',감전:'공격 준비 지연',수막:'동료 2명 보호막',회수:'위기의 동료를 후방으로',연타:'두 번 더 베기',관통:'뒤쪽 두 명 추가 타격',표적:'3초간 집중 공격 유도',급양:'다른 종족·기사 최대 3팀 충전 단축',방벽:'동료 3명 피해 감소',가속:'동료 3명 공격·이동 가속',축복:'동료 3명 회복 효율 증가',가시:'근접 타격자에게 보복',수면:'피격 전까지 행동 불가',흡수:'자신의 체력 흡수 회복',침묵:'3초간 기술 차단',공포:'시전자로부터 도주',봉인:'회복과 보호막 차단',포획:'시전자 쪽으로 당김',둔화:'3초간 이동 둔화',도발:'시전자를 강제로 공격',약점:'다음 피격 피해 증가',점화:'짧고 강한 화상',추격:'대상 뒤로 이동 후 타격',현혹:'잠시 동료를 공격',냉각:'공격 속도 감소',연쇄:'세 대상에게 추가 전격',고무:'동료 3명 공격력 증가',출혈:'이동 시 두 배 출혈',처형:'체력이 낮을수록 강타',기절:'0.8초간 행동 차단',반사:'원거리 피해 반사'
}
wildSkills()
const counters=(a,b)=>(elements.indexOf(a)-elements.indexOf(b)+4)%4
const affinity=(a,b)=>[1,.81,1,1.32][counters(a,b)]
const reaction=(a,b)=>a===b?-1:recipes.findIndex(r=>r[0]===a&&r[1]===b||r[1]===a&&r[0]===b)
const elementOf=u=>techniques[u.k]?.element
const active=(u,key)=>u?.status?.[key]>G.time
function status(u,key,time){
 if(!u.status)u.status={}
 u.status[key]=G.time+time
}
const firstEvolution=12,finalEvolution=60
function tierOf(k){
 const n=G.mastery[k]||0
 return n>=finalEvolution?2:n>=firstEvolution?1:0
}
function routeOf(k){
 let s=techniques[k],choice=G.paths[k]||0,b=s.branches[choice>>1]
 return [b,b.ends[choice%2]]
}
let scrolls=[],lastChain=null
function loadMagic(){
 G.mastery??={};G.paths??={};G.chain??=-1;G.chains??=Array(6).fill(0)
 G.casts??={};G.spellTime??={};G.newEvo??=[];G.uses??=0
 // Preserve each branch and the fraction to the next evolution on old saves.
 if(!G.trainingCurve){
  for(const [k,v] of Object.entries(G.mastery)){
   G.mastery[k]=v<3?Math.ceil(v*firstEvolution/3):
    firstEvolution+Math.ceil((min(10,v)-3)*(finalEvolution-firstEvolution)/7)
  }
  // Port banked levels as well as the visible part of the XP bar.
  if(G.level<33&&G.xp>0){
   let xp=G.xp,bank=0,i=G.level
   for(;i<33;i++){
    const old=4+floor(2.55*i)
    if(xp<old){bank+=floor(need(i)*xp/old);xp=0;break}
    xp-=old;bank+=need(i)
   }
   G.xp=bank+xp
  }
  if(G.level>=3)G.legacyTier=G.level>=7?3:G.level>=5?2:1
  G.trainingCurve=1
 }
 lastChain=null;scrolls=[]
}
function gainMastery(v,points=1){
 const k=v.k,before=tierOf(k)
 if(!v.good||before===2)return
 G.mastery[k]=min(finalEvolution,(G.mastery[k]||0)+points)
 if(tierOf(k)===before)return
 if(!G.newEvo.includes(k))G.newEvo.push(k)
 const [b,end]=routeOf(k)
 if(!scrolls.length||G.time-scrolls[0].at>.9)scrolls.unshift({s:types[k]+'  →  '+(before===0?b.name:end),at:G.time})
 scrolls.length=min(2,scrolls.length)
 fx('ring',v.x,v.y,gold,.58,62);burst(v.x,v.y-23,gold,5)
}
function cleanMagic(u){
 u.status={};u.dots={};u.shield=0;u.mark=null;u.markLock=0;u.slow=0;u.taunt=null;u.wounded=0
}
// Species never change elements. Share the four attacker rows between all
// fighters; keep double precision because close scores can change target order.
const targetRows=elements.map(el=>Float64Array.from(techniques,t=>affinity(el,t.element)))
const targetAffinity=techniques.map(t=>targetRows[elements.indexOf(t.element)])
function targeting(u,list,r){
 let best=null,score=1e6,el=elementOf(u),focus=G.chain
 const weights=targetAffinity[u.k],taunted=active(u,'도발'),combo=u.good&&focus>=0
 for(let v of list){
  if(v.hp<=0)continue
  let d=dist(u,v)
  if(d>r)continue
  if(taunted&&u.taunt===v.id)return v
  if(active(v,'표적'))d-=97
  if(v.alpha&&G.hunt.tracking)d-=240
  if(v.mark&&v.mark.end>G.time&&v.mark.el!==el){
   d-=combo?(reaction(v.mark.el,el)===focus?140:-32):48
  }
  if(v!==H)d/=(weights?.[v.k]??affinity(el,elementOf(v)))
  if(d<score){score=d;best=v}
 }
 return best
}
function shieldHit(u,d,from){
 if(from.k!==undefined&&u!==H)d*=affinity(elementOf(from),elementOf(u))
 if(from.dot&&from.good)d*=1+.12*bonds[23]
 if(active(from,'고무'))d*=1.28
 if(active(from,'안개'))d*=.64
 if(active(u,'침식'))d*=1.23
 if(active(u,'방벽'))d*=.68
 if(active(u,'약점')){d*=1.63;u.status.약점=0}
 if(active(u,'수면')&&u.status.수면<G.time+2.08)u.status.수면=0
 if(!from.echo){
  let attacker=from.projectile?(active(u,'반사')&&G.units.find(v=>v.id===from.owner)):from
  if(attacker&&attacker!==H&&attacker.hp>0&&attacker.k!=null&&
   (from.projectile?active(u,'반사'):active(u,'가시')&&dist(u,attacker)<128)){
    hurt(attacker,min(27,d*.48),{x:u.x,y:u.y,k:u.k,echo:true,returned:u.good,owner:u.id})
  }
 }
 if(active(u,'수막')&&u.shield>0){
  let block=min(d,u.shield);d-=block;u.shield-=block
  if(u.shield<1)burst(u.x,u.y-22,cyan,5)
 }
 return d
}
function magicTick(u,dt){
 if(active(u,'재생'))heal(u,dt*u.max*.055)
 if(u.dots)for(let key in u.dots){
  let b=u.dots[key]
  if(b.next<=G.time){
   b.next+=.65
   if(--b.n===0)delete u.dots[key]
   hurt(u,b.d*(key==='출혈'&&(u===H?moving:u.moving)?2:1),b.by)
  }
 }
}
function castTargets(u,v,list,shape){
 let pool=list.filter(o=>o.hp>0&&dist(o,u)<325)
 if(!pool.includes(v))pool.push(v)
 let by=(a,n,filter=()=>true)=>pool.filter(filter).sort((i,j)=>dist(i,a)-dist(j,a)).slice(0,n)
 let dir=ang(u,v)
 switch(shape){
  case '약자':return [pool.sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]]
  case '강자':return [pool.sort((a,b)=>b.hp-a.hp)[0]]
  case '후열':return [pool.sort((a,b)=>dist(u,b)-dist(u,a))[0]]
  case '근접':return by(u,4,a=>dist(u,a)<max(128,dist(u,v)+1))
  case '전열':return by(u,2)
  case '무리':return by(v,4,a=>dist(v,a)<112)
  case '낙하':{
   let center=v,n=0
   for(let a of pool.slice(0,18)){
    let count=pool.filter(b=>dist(a,b)<76).length
    if(count>n){center=a;n=count}
   }
   return by(center,3,a=>dist(a,center)<76)
  }
  case '부채':return by(v,4,a=>cos(ang(u,a)-dir)>.59)
  case '관통':return by(v,4,a=>abs(sin(ang(u,a)-dir))*dist(u,a)<38&&cos(ang(u,a)-dir)>.1)
  case '연쇄':{
   let chain=[v]
   for(let i=0;i<2;i++){let a=nearest(chain.at(-1),pool.filter(o=>!chain.includes(o)),151);if(a)chain.push(a)}
   return chain
  }
  case '돌입':blink(u,v,-35);return by(v,2,a=>dist(v,a)<90)
  default:return wildTargets(u,v,pool,shape,by,dir)
 }
}
function blink(u,v,offset){
 let dir=ang(u,v)
 fx('beam',u.x,u.y-19,cyan,.18,3,{to:v})
 u.x=v.x+offset*cos(dir);u.y=v.y+offset*sin(dir);bound(u)
}
function nudge(o,x,y,amount){
 if(o===H||o.k>>3===15||o.boss||o.alpha)return
 let a=atan2(o.y-y,o.x-x)
 o.vx+=cos(a)*amount;o.vy+=sin(a)*amount
}
function strikeArt(u,v,col){
 fx('beam',u.x,u.y-20,col,.21,3,{to:v})
 fx('ring',v.x,v.y,col,.3,33)
}
function affect(key,u,v,foes,team,power,primary,spread=false){
 if(!v||v.hp<=0)return
 const friendly=u.good,control=v!==H&&!v.boss&&!v.alpha
 const hit=(o,amount)=>hurt(o,power*amount,u)
 const area=(r,n,center=v)=>foes.filter(a=>a!==v&&a.hp>0&&dist(a,center)<r).slice(0,n)
 const assist=(num,fn)=>{
  if(!primary)return
  let targets=team.filter(a=>a.hp>0&&dist(a,u)<216).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,num)
  for(let a of targets){fn(a);if(a!==u)fx('beam',u.x,u.y-20,'#9fffcc',.2,3,{to:a})}
 }
 switch(key){
  case '중독':case '점화':case '출혈':{
   v.dots??={}
   v.dots[key]={n:key==='중독'?5:key==='점화'?2:3,next:G.time+.34,d:power*(key==='점화'?.63:.29),by:{x:u.x,y:u.y,k:u.k,echo:true,dot:true,good:u.good,owner:u.id}}
   break
  }
  case '침식':case '약점':case '표적':case '냉각':case '봉인':case '침묵':
   status(v,key,v===H?1:3);if(key==='봉인')v.shield=0;break
  case '속박':case '수면':case '기절':case '공포':case '현혹':
   if(control)status(v,key,({속박:1.5,수면:2.1,기절:.8,공포:1.1,현혹:1.7})[key])
   else hit(v,.48)
   break
  case '도발':if(control){status(v,key,2.6);v.taunt=u.id}else status(u,'방벽',2);break
  case '밀침':nudge(v,u.x,u.y,730);break
  case '둔화':if(v===H||v.k>>3!==15)v.slow=3;break
  case '포획':nudge(v,u.x,u.y,-min(930,dist(u,v)*6));break
  case '감전':if(v===H)hit(v,.46);else v.cd=min(v.rate+1,v.cd+.62);break
  case '연타':for(let i=0;i<2;i++){hit(v,.61);fx('swipe',v.x,v.y-18,gold,.18+i*.15,44,{dir:ang(u,v)+i*PI})}break
  case '파쇄':v.shield=0;hit(v,1.18);break
  case '추격':if(primary)blink(u,v,36);hit(v,1.05);break
  case '처형':hit(v,.46+1.98*(1-v.hp/v.max));break
  case '흡수':heal(u,min(v.hp,power)*.81,true);hit(v,.69);break
  case '폭파':if(primary){fx('ring',v.x,v.y,'#ffbb57',.36,101);for(let a of [v,...area(101,5)])hit(a,.82)}break
  case '전염':if(primary&&!spread)for(let a of area(156,2))affect(techniques[u.k].base,u,a,foes,team,power,true,true);break
  case '연쇄':if(primary)for(let a of area(178,3)){strikeArt(v,a,gold);hit(a,.93)}break
  case '관통':if(primary)for(let a of area(226,20).filter(a=>cos(ang(u,v)-ang(v,a))>.63).slice(0,2)){strikeArt(v,a,light);hit(a,1.17)}break
  case '가시':case '반사':status(u,key,3.6);break
  case '치유':assist(2,a=>heal(a,power*1.25,true));break
  case '회수':assist(1,a=>{
   let home=friendly?H:u
   if(a!==H&&!a.boss){a.x=home.x-50*home.face;a.y=home.y+16;bound(a)}
   status(a,'방벽',2.5)
  });break
  case '정화':assist(3,a=>{
   for(let s of ['속박','수면','기절','공포','현혹','냉각','약점','침묵','표적','도발','침식','안개','봉인'])if(a.status)delete a.status[s]
   a.dots={};a.mark=null;a.slow=0;a.wounded=0
  });break
  case '수막':assist(2,a=>{if(!active(a,'봉인')){status(a,key,4);a.shield=round(power*1.9)}});break
  case '급양':{
   if(!primary)break
   // Cooldowns belong to species, not to individual bodies. Supply each once.
   const helped=new Set([u.k])
   for(const a of team.filter(a=>a.hp>0&&dist(a,u)<216).sort((a,b)=>a.hp/a.max-b.hp/b.max)){
    const k=a===H?-1:a.k
    if(helped.has(k))continue
    helped.add(k)
    if(a===H)G.cd[2]=max(0,G.cd[2]-.6)
    else{
     const id=(a.good?'a':'e')+k,ready=G.spellTime[id]
     if(ready>G.time){
      const cast=G.castAt?.[id]??ready-(a.good?4.2:6)
      G.spellTime[id]=min(ready,max(G.time,cast+2,ready-1.6))
     }
     if(Number.isFinite(a.special))a.special=max(0,a.special-1)
    }
    fx('beam',u.x,u.y-20,'#9fffcc',.2,3,{to:a})
    if(helped.size===4)break
   }
   break
  }
  case '가속':case '방벽':case '재생':case '축복':case '고무':assist(3,a=>status(a,key,3.3));break
 }
}
function weave(u,v,foes,team,d){
 const el=elementOf(u)
 if(v.hp<=0||v.markLock>G.time)return
 let other=v.mark
 if(!other||other.end<=G.time||other.el===el){
  if(u.good&&G.chain>=0&&!recipes[G.chain].slice(0,2).includes(el))return
  v.mark={end:G.time+4,el};return
 }
 let i=reaction(el,other.el)
 if(u.good&&G.chain>=0&&i!==G.chain)return
 v.mark=null;v.markLock=G.time+1.8
 let nearby=foes.filter(o=>o.hp>0&&dist(v,o)<144).slice(0,7)
 if(i===0)affect('연쇄',u,v,foes,team,d*1.8,true)
 if(i===1)for(let o of nearby){affect('점화',u,o,foes,team,d,true);hurt(o,d*.8,u)}
 if(i===2){for(let o of nearby)affect('속박',u,o,foes,team,d,true);affect('치유',u,v,foes,team,d,true)}
 if(i===3){affect('기절',u,v,foes,team,d,true);hurt(v,d*2.6,u)}
 if(i===4)for(let o of nearby)if(o!==v)nudge(o,v.x,v.y,-dist(o,v)*6.5)
 if(i===5){
  for(let o of nearby)status(o,'안개',2.8)
  G.shots=G.shots.filter(b=>b.good===u.good||dist(v,b)>202)
 }
 if(u.good){
  G.chains[i]++;if(worn(8))G.cd[2]=max(0,G.cd[2]-gearPower(8))
  if(!lastChain||lastChain.t<G.time-.48){
   lastChain={i,t:G.time,k:u.k}
   pop(v,recipes[i][2],tint[el],23)
   if(typeof punch==='function')punch(.37,u,v,tint[el])
  }
 }
 fx('nova',v.x,v.y-16,tint[el],.43,108,{other:tint[other.el]})
}
function spell(u,v,foes,team){
 const id=(u.good?'a':'e')+u.k
 if(G.spellTime[id]>G.time||active(u,'침묵')||v.hp<=0||!v.good&&v.boss&&ward(v))return
 const t=techniques[u.k],lv=u.good?tierOf(u.k):0
 const [b,end]=routeOf(u.k)
 let victims=castTargets(u,v,foes,t.shape)
 let d=(u.good?(8+G.level*.81)*(1+.05*bonds[31]):4+chapter*2.1)*(u.boss?1.32:1)
 G.castAt??={};G.castAt[id]=G.time
 G.spellTime[id]=G.time+(u.good?4.2:6)
 G.casts[id]=(G.casts[id]||0)+1
 if(u.good)G.uses++
 let progress=false
 for(let j=0;j<victims.length;j++){
  let a=victims[j]
  if(a.hp<=0||a===H&&H.inv>0||a.boss&&!a.good&&ward(a))continue
  if(u.good&&!progress){gainMastery(u);progress=true}
  strikeArt(t.shape==='연쇄'&&j?victims[j-1]:u,a,tint[t.element])
  for(let key of [t.base,b.effect,end].slice(0,1+lv))affect(key,u,a,foes,team,d,j===0)
  weave(u,a,foes,team,d)
  if(a.hp>0)hurt(a,d*(victims.length===1?1.35:.84),u)
 }
 if(u.good&&!(G.caption>G.time)){
  pop(u,lv?b.name:t.name,tint[t.element],16);G.caption=G.time+1.15
 }
}
