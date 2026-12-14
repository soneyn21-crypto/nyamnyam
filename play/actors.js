function deWiggle(fs){try{return fs.map(f=>f&&f.transform?{...f,transform:String(f.transform).replace(/rotate\([^)]*\)/g,'').replace(/(^|\s)scale\([^)]*\)/g,' ').trim()||'none'}:f)}catch{return fs}}
// Cooked food art stays in the cookbook. Only the summoned form uses these sprites.
// Standard and advanced appearances share an identity; there is no new legendary design.
const actorFrames=new Map();
for(const [sheet,ids] of Object.entries({
 b:'ricecake risotto salmonSushi caviarToast trufflePasta salmonSteak riceBowl friedEgg steak roastCarrot onionRoast tomatoSoup flatbread pudding cheeseToast grilledFish',
 c:'seaweedRoll grilledTteok spicyNoodles curryStew rootRoast salmonGrill caviarCanape truffleRoast hiddenTteok tteok bulgogi bibimbap curry omelet eggRice kimbap',
 d:'sushi soup pizza pasta cheese pancake gratin fish onion'
})){
 const names=ids.split(' '),n=Math.sqrt(names.length);
 names.forEach((id,i)=>actorFrames.set(id,{sheet,n,x:i%n*100/(n-1),y:Math.floor(i/n)*100/(n-1)}));
}

/* 07 / 04: original 4-species evolution art, three individually drawn forms.
   The cookbook food, simulation, skill and unit IDs remain unchanged. */
const foodEvolutionFrames=Object.freeze({friedEgg:0,roastCarrot:1,steak:2,grilledFish:3});
const foodEvolutionSolo=Object.freeze({riceBowl:'rice',tomatoSoup:'tomato',onionRoast:'onion'});
const foodMonsterNames=Object.freeze({
 friedEgg:['에그링','에그나이트','골든에그 팔라딘'],
 roastCarrot:['캐롯비','캐롯레인저','포레스트 캐롯로드'],
 steak:['스테이록','스테이크 브루저','화산 철권'],
 grilledFish:['피쉬링','마린 피셔','청룡어신'],
 riceBowl:['솥동이','솥무사','풍작 거신'],
 tomatoSoup:['토마팟','홍갑귀','용암 현무'],
 onionRoast:['어니링','어니블레이드','월영 구미호']
});
// Synchronous mirror of unit-names.json for the first render and offline play.
// tests/unit_names.py checks every row against the installed catalog.
const unitNameForms=Object.freeze({
 gJelly:["젤몽이", "몽젤", "꿈별 몽젤"],
 gTiger:["호글이", "고글 백호", "월광 백호"],
 gDragon:["초코룡", "초코 흑룡", "흑염 초코룡"],
 gCloud:["크리태", "크림 해태", "천궁 해태"],
 ex01:["비프밍", "비프나이트", "불갈기 검왕"],
 ex02:["달김이", "달빛노리", "황금달 무녀"],
 ex03:["치떡콩", "치즈창병", "백열 장창룡"],
 ex04:["불꼬미", "불침핀", "홍련 독가시"],
 ex05:["토달몽", "토달해머", "여명 망치왕"],
 ex06:["당케키", "당케바드", "황금밭 요정"],
 ex07:["우카롱", "밀크가드", "백사막 거신"],
 ex08:["치주미", "치즈클레릭", "녹는별 수호령"],
 ex09:["뿌리쿵", "뿌리철퇴", "대지 분쇄자"],
 ex10:["비비린", "비비불꽃", "홍염 회오리"],
 ex11:["토리핀", "토리돌격대", "용암 갑주어"],
 ex12:["설모찌", "설화술사", "눈꽃 백토끼"],
 ex13:["만두락", "만두방패", "강철 만두권"],
 ex14:["만두핀", "파도망치", "심해 철권왕"],
 ex15:["카빵이", "카리워리어", "황사 파쇄왕"],
 ex16:["노리칩", "노리타격대", "암초 뇌격수"],
 ex17:["토쌀미", "토마위자드", "선홍 침식자"],
 ex18:["루티아", "뿌리주술사", "늪바람 현자"],
 ex19:["떡꼬비", "꼬비쌍검", "홍련 도깨비"],
 ex20:["당달이", "당달가드", "햇살 돌격대장"],
 ex21:["연김몽", "연김검객", "월하 흑파검"],
 ex22:["연크밍", "크림술사", "설풍 인도자"],
 ex23:["파이핀", "파이메이지", "산호불 마도사"],
 ex24:["연카롱", "연카철퇴", "사막 비늘왕"],
 ex25:["치즈핀", "황금작살", "황혼 산호창"],
 ex26:["연달콩", "연달점성가", "일식 심판관"],
 ex27:["캐달이", "캐달사제", "별알 성녀"],
 ex28:["캐뿌미", "흑진망치", "동토 파수꾼"],
 ex29:["펄리나", "펄리세이지", "은하 유성술사"],
 ex30:["롤리핀", "롤리마도사", "소용돌이 군주"],
 ex31:["송쌀이", "송로흑술사", "흑림 파계자"],
 ex32:["송달콩", "송달해머", "자정 불정령"],
 ex33:["송비밍", "송비검사", "흑송 검제"],
 ex34:["트루미", "안개술사", "밤안개 풍백"],
 ex35:["송피찌", "송피철퇴", "흑화산 수호령"],
 ex36:["송떡몽", "송로쌍검", "어둠 떡귀신"],
 ex37:["금비늘", "금린법사", "황금해 예언자"],
 ex38:["송캐비", "송로궁수", "흑진주 신궁"],
 ex39:["웰리온", "웰리기사", "적왕관 검성"],
 ex40:["로제핀", "로제술사", "홍해 대마법사"],
 ex41:["흑진링", "흑진검객", "심연 진주검"],
 ex42:["송퐁이", "퐁듀망치", "황금늪 거인"],
 ex43:["펄타니", "진주악사", "백야 성가대장"],
 ex44:["산솥몽", "산솥도사", "산해 지령왕"],
 ex45:["별연콩", "별빛검사", "성운 검황"],
 ex46:["묵룡이", "묵염비룡", "흑야 멸룡왕"],
 ex47:["해태밍", "백옥해태", "서광 수호신"],
 ex48:["오색링", "오색술사", "천궁 오뢰포"],
 cheeseRamen:["치라미", "치라창병", "금실 섬광창"],
 kimchiRamen:["맵꼬리", "매운삼지창", "홍염 관통자"],
 kimchiCheeseRamen:["치라홍", "치라홍창", "용암 나선창"],
 eggRamen:["노른별", "노른창수", "새벽별 신창"],
 scallionRamen:["파루엘", "대파창병", "푸른숲 빙창"],
 porkRamen:["돈코리", "돈코돌창", "강철 멧돼지"],
 shrimpRamen:["에비루", "에비작살", "홍각 해룡창"],
 abaloneRamen:["복라미", "자개창수", "전복 파도왕"],
 kimchiRice:["깍두리", "깍두철퇴", "홍련 도술사"],
 eggKimchiRice:["알김몽", "알김망치", "여명 불도깨비"],
 porkKimchiRice:["돈김이", "돈김가드", "불갈기 정령왕"],
 porkGukbap:["뚝배콩", "뚝배전사", "무쇠 탕검호"],
 kimchiStew:["돈탕링", "화염돌격대", "홍탕 폭주왕"],
 garlicPork:["알리돈", "마늘곤봉", "은빛 파갑권"],
 garlicChicken:["코코아", "갈릭권사", "불마늘 권황"],
 chickenRice:["꼬꼬미", "꼬꼬술사", "일출 봉황령"],
 chickenCurry:["카리꼬", "카리부리", "황사 강철추"],
 potatoCurry:["감카미", "감카방패", "모래늪 수문장"],
 chickenPotatoCurry:["포테꼬", "포테해머", "금빛 지진왕"],
 potatoSoup:["포타몽", "포타법사", "구름 눈보라"],
 cheesePotato:["치포니", "치포사제", "치즈별 천사"],
 mixedJuice:["사귤이", "사귤악사", "과수원 빛요정"],
 fruitSmoothie:["밀키귤", "밀키술사", "귤빛 빙결사"],
 shrimpRice:["새밥콩", "새우곤봉", "파도불 정령"],
 shrimpSushi:["에비초", "초록술사", "산호 심판자"],
 abalonePorridge:["자개미", "자개바드", "비취 바람신"],
 abaloneGarlic:["복마루", "빙갑마루", "북해 빙수왕"],
 mushroomSoup:["포자비", "포자마녀", "균사 안개령"],
 mushroomRisotto:["머쉬쌀", "머쉬술사", "지하숲 저주왕"],
 garlicShrimp:["갈릭핀", "갈릭선풍", "백염 해룡"],
 scallionPancake:["파라온", "파잎도사", "녹풍 대선인"],
 kimchiPancake:["홍전이", "홍전망치", "격화 철퇴왕"],
 seafoodPancake:["해파찌", "해파가드", "해일 파쇄자"],
 garlicBread:["바게링", "바게봉술사", "바삭 뇌신"],
 mushroomPasta:["버크몽", "버크장창", "백림 서리창"],
 shrimpPasta:["새토콩", "새토창병", "토마 불꽃창"],
 seafoodRisotto:["펄새미", "펄새법사", "대양 별지기"],
 strawberryMilk:["딸우링", "딸기클레릭", "새봄 치유사"],
 strawberryCream:["베리퐁", "베리마녀", "분홍눈 여왕"],
 butterCookie:["쿠키루", "쿠키해머", "황금칩 번개왕"],
 butterPotato:["버감몽", "버터법사", "황금불 현자"],
 soyRice:["콩콩이", "콩콩상인", "풍요 콩정령"],
 cornSoup:["옥수삐", "옥수도사", "황야 돌풍왕"],
 cornButter:["버콘링", "콘메이지", "황금탄 지휘자"],
 yamLatte:["구마롱", "구마마녀", "보랏빛 몽술사"],
 sweetFritter:["바삭마", "구마화술사", "자염 파괴신"],
 braisedTofu:["두부콩", "두부방패", "백옥 절단검"],
 mapoTofu:["마파삐", "마파불씨", "홍룡 불정령"],
 cabbagePancake:["배추링", "배추가드", "겹잎 거신"],
 porkDumpling:["양배찌", "양배망치", "강철잎 권왕"],
 cucumberRoll:["오이몽", "오이쾌검", "녹월 섬검"],
 chiliEgg:["칠리콩", "칠리곤봉", "화산 돌격왕"],
 pepperRice:["파프삐", "파프철퇴", "오색 화신"],
 eggplantRice:["가지링", "가지흑술사", "보라밤 마왕"],
 spinachEgg:["시금찌", "시금방패", "녹빛 수호령"],
 pumpkinSoup:["호박이", "호박술사", "가을 서리바람"],
 duckRice:["오리몽", "깃털법사", "비취 날개령"],
 lambOnion:["램꼬미", "램격투가", "산양 철각왕"],
 tunaSushi:["튜나비", "튜나쌍검", "남해 폭풍날개"],
 squidFry:["먹물링", "먹물소용돌이", "검은파도 해룡"],
 octopusRice:["팔랑묵", "팔랑주술사", "팔해 수령왕"],
 crabSoup:["꽃게몽", "집게돌격대", "적갑 파성왕"],
 clamNoodles:["조개비", "조개창병", "바다별 성창"],
 lobsterButter:["랍비루", "랍비랜서", "홍각 용기병"],
 bananaMilk:["바나링", "바나법사", "달빛 잠술사"],
 lemonFish:["레몬찌", "레몬돌풍", "뇌광 황룡"],
 peachCream:["복숭이", "복숭사제", "도화 신선"],
 mangoRice:["망고몽", "망고상인", "남국 태양령"],
 pineRice:["파인콩", "파인가드", "뇌우 가시령"],
 melonPunch:["수박삐", "수박빙술사", "한여름 빙후"],
 berryMuffin:["블루빈", "블루메이지", "남빛 별사수"],
 honeyRiceCake:["꿀떡찌", "꿀빛무녀", "금밀 봉인사"],
 brownie:["브라몽", "카카오검사", "흑설 검귀"],
 coffeeLatte:["커피콩", "모카법사", "흑향 유성왕"],
 almondCookie:["아몬삐", "아몬철퇴", "강철껍질 거인"],
 peanutRice:["땅콩링", "땅콩상인", "보물밭 지신"],
 oliveBread:["올리찌", "올리해머", "은잎 파괴자"],
 hallabongMilk:["한라몽", "한라술사", "귤빛 태양신"],
 grapePunch:["포도콩", "포도마녀", "자수정 빙마"],
 herbMushroom:["허브삐", "허브사제", "향기숲 대현자"],
 shrimpTempura:["튀새링", "튀새창수", "바삭 연격창"],
 cheeseKimchiRice:["치김이", "치김망치", "황홍 불꽃령"],
 seaRamen:["해면몽", "해면창병", "해일 삼지창"],
 lobsterSeaRamen:["랍면콩", "랍면기병", "심해 적룡창"],
 burger:["버거삐", "버거복서", "강철번 권왕"],
 cheeseBurger:["치버링", "치버권사", "황금 파쇄권"],
 truffleBurger:["트러번", "트러마도사", "흑향 군주"],
 creamCake:["크리밍", "크림바드", "구름 성가왕"],
 strawberryCake:["베리슈", "베리침술사", "딸기꽃 신의"],
 weddingCake:["웨딩벨", "웨딩사제", "순백 축복신"],
 thermidor:["랍스링", "랍스집게", "홍염 갑각제"],
 pekingDuck:["북경비", "붉은날개", "홍풍 비천왕"],
 blackRisotto:["흑송몽", "흑송돌격대", "흑림 대지신"],
 wagyu:["와규콩", "와규뿔소", "화산 우마왕"],
 blini:["펄리니", "펄리침사", "흑진 유성침"],
 bouillabaisse:["부야링", "부야풍술사", "대해 폭풍신"],
 bisqueRamen:["비스롱", "비스화룡", "홍해 멸염룡"],
 imperialSoup:["도담불", "도담염룡", "천화 불룡왕"],
 lambCrown:["램크니", "왕관산양", "금관 돌진왕"],
 porcini:["포르삐", "포르둔기사", "황림 거석왕"],
 tunaRose:["로즈핀", "로즈쌍검", "장미 쌍검후"],
 goldCrab:["금집게", "금갑집게", "황금 패왕게"],
 abaloneMoon:["월아비", "월아정령", "달무리 해신"],
 foieOpera:["오페콩", "오페악사", "밤하늘 지휘자"],
 azureDragon:["청룡비", "청풍비룡", "창천 용제"],
 scarletPearl:["홍주링", "홍주마도사", "진홍 별의여제"],
 eggRice:["알밥이", "알밥해머", "햇살 번개령"],
 omelet:["오므몽", "오므가드", "황금 화신"],
 bibimbap:["비빔콩", "비빔술사", "오색 천뢰포"],
 curry:["카레삐", "카레철퇴", "황사 파갑왕"],
 bulgogi:["불고링", "불고망치", "홍련 철권"],
 tteok:["떡볶찌", "떡볶쌍검", "매운바람 신장"],
 kimbap:["노리마", "노리검사", "청해 수호검"],
 sushi:["스시콩", "스시쌍도", "대양 칼바람"],
 soup:["당구리", "당근술사", "주홍 눈바람"],
 pizza:["피자링", "화덕전사", "홍염 태양령"],
 pasta:["토면찌", "토마창병", "적광 섬창"],
 cheese:["치알몽", "치알방패", "황금알 수호수"],
 pancake:["팬케콩", "팬케상인", "꿀빛 행운신"],
 gratin:["그라팡", "그라곤봉", "백열 양파왕"],
 fish:["핀도리", "핀망치", "파도 폭풍왕"],
 onion:["양파비", "양파쌍도", "서리 은여우"],
 ricecake:["떡국몽", "떡국도사", "새해 복신"],
 risotto:["치쌀콩", "치쌀마법사", "황금늪 마녀"],
 salmonSushi:["연초롱", "연어점술사", "북해 별의왕"],
 caviarToast:["진토링", "진주클레릭", "흑야 빛의사제"],
 trufflePasta:["송면찌", "송로창병", "검은숲 창신"],
 salmonSteak:["연화핀", "연화창수", "홍련 연어창"],
 flatbread:["납작이", "납작해머", "밀밭 뇌신"],
 cheeseToast:["치즈찌", "치즈나이트", "황금 수호검"],
 spicyNoodles:["장비비", "고추장창", "매운불 파갑창"],
 rootRoast:["뿌리몽", "뿌리세이지", "고대숲 봉인사"],
 caviarCanape:["캐비삐", "캐비레인저", "진주 천궁수"],
 truffleRoast:["송로링", "송로검객", "흑향 참철검"],
 pantry18:["꼬불이", "꼬불검사", "나선 연타왕"],
 pantry19:["볶김몽", "볶김불씨", "홍염 부식령"],
 pantry20:["돼지콩", "돈육해머", "불판 철권왕"],
 pantry21:["꼬꼬탄", "꼬꼬권사", "불꽃 닭장군"],
 pantry22:["감자링", "감자술사", "동토 봉인왕"],
 pantry23:["오렌찌", "오렌상인", "감귤 황금왕"],
 pantry25:["전복콩", "전복돌풍", "심해 청룡"],
 pantry26:["사과삐", "사과바드", "홍옥 치유신"],
 pantry28:["대파찌", "대파쌍도", "푸른 서리발톱"],
 pantry29:["마늘몽", "마늘쌍검", "은빛 늑대왕"],
 hiddenTteok:["즉떡콩", "즉떡마녀", "화산 대마도사"]
});
const foodNamesR10=Object.freeze({"blackRisotto": ["흑송돈", "흑송돌격저", "흑립 대지저"], "blini": ["펄리호", "백진주범", "흑진 유성호"], "bisqueRamen": ["비스룡", "비스화룡", "홍해 멸염룡"], "porcini": ["포르랑", "포르독아", "황림 포자랑"], "tunaRose": ["로즈핀", "로즈쌍검", "장미 쌍검어"], "foieOpera": ["오페그리", "황금익수", "밤하늘 익왕"], "abaloneMoon": ["월아토", "월아수호토", "달무리 해토신"], "riceBowl": ["솥동이", "솥창수", "풍작 솥거신"], "grilledTteok": ["떡보끼", "쌍검떡귀", "화염 떡도깨비"], "curryStew": ["카리팟", "사막황금병", "황사 철갑병"], "seaweedRoll": ["노리링", "녹명닌자", "흑해 풍마"], "friedEgg": ["에그링", "백금익조", "골든에그 비조"], "bibimbap": ["비빔콩", "비빔주술사", "오색 천뢰술사"], "cheese": ["치알몽", "치알망치", "황금알 철퇴수"], "ricecake": ["떡국사", "백설사자", "새해 백사왕"], "risotto": ["치쌀콩", "버섯주술사", "황금늪 포자술사"], "salmonSushi": ["연초상", "연어검상", "북해 비늘상어"], "trufflePasta": ["송면문", "송로촉수", "검은숲 면크라켄"], "flatbread": ["납작이", "납작구르기", "밀밭 뇌신"], "cheeseToast": ["치즈룡", "치즈비룡", "황금 치즈룡"], "omelet": ["오므몽", "오므방패병", "황금 익갑병"], "kimbap": ["노리룡", "노리해룡", "청해 김해룡"], "soup": ["당구리", "당근수룡", "주홍 눈보라룡"], "spicyNoodles": ["장비비", "고추곤봉", "매운불 화염병"], "rootRoast": ["뿌리몽", "뿌리세이지", "고대숲 수호목"], "caviarCanape": ["캐비삐", "캐비석궁수", "진주 천궁수"], "truffleRoast": ["송로링", "송로암흑병", "흑향 참철마"], "pizza": ["피자링", "화덕도끼병", "홍염 화덕령"], "pasta": ["토면문", "토마촉수", "적광 면문어"], "sushi": ["스시공", "스시쌍도", "대양 파도룡"], "salmonGrill": ["살모링", "빙해해마", "설빙 엄니해마"], "ramen": ["라멘링", "면창병", "염면 대장군"], "pantry24": ["슈림피", "해류창수", "홍각 해왕"], "pudding": ["푸딩사", "카라멜사자", "황금당 사자왕"], "burger": ["버거삐", "버거뒤집개", "강철번 철권왕"], "truffleBurger": ["트러번", "트러대검병", "흑향 암흑거신"], "strawberryCake": ["베리슈", "베리뿔마", "딸기꽃 천마"], "ex03": ["치떡콩", "치즈화염창", "백열 불꽃장창"], "kimchiRice": ["깍두리", "깍두철퇴", "홍련 솥전사"], "scallionPancake": ["파라온", "파잎창수", "녹풍 대선인"], "ex27": ["캐달이", "캐달백호", "별알 성호"], "ex04": ["불꼬미", "불침어", "홍련 창가시어"], "ex05": ["토달몽", "토달두꺼비", "여명 화염두꺼비"]});// 12/14 그림-이름 대조(Gemini) 교체
function foodMonsterName(id,grade=1){
 const names=foodNamesR10[id]||foodNamesR05[id]||foodMonsterNames[id]||unitNameForms[id];
 return names?names[grade>=6?2:grade>=3?1:0]:dish(id).name;
}
function cardUnitName(id,form=1){
 return foodMonsterName(id,Math.max(dish(id).highGrade||1,form||1));
}
// R05: eight individually packed 3-form atlases; visuals only.
const foodEvolutionR05=Object.freeze({"ramen":"ramen","pantry24":"shrimp","pantry27":"mushroom","pudding":"pudding","seaweedRoll":"seaweed","grilledTteok":"mochi","curryStew":"curry","salmonGrill":"salmon"});
const foodNamesR05=Object.freeze({"ramen":["라멘링","면무사","염면 대장군"],"pantry24":["슈림피","해류 창병","홍각 해왕"],"pantry27":["머쉬링","포자술사","균림 현자"],"pudding":["푸딩링","카라멜 메이지","황금당 군주"],"seaweedRoll":["노리링","녹영 닌자","흑해 풍마"],"grilledTteok":["떡보끼","쌍검 떡무사","화염 떡신"],"curryStew":["카리팟","사막 검령","황사 성기사"],"salmonGrill":["살모링","빙해 사냥꾼","설빙 해왕"]});
// HQ R07: re-extracted approved original designs, 256x256 transparent frames.
const foodEvolutionHQ07=Object.assign(Object.create(null),{"thermidor":"evo-hq-r08-thermidor.webp","pekingDuck":"evo-hq-r08-pekingDuck.webp","blackRisotto":"evo-hq-r08-blackRisotto.webp","wagyu":"evo-hq-r08-wagyu.webp","blini":"evo-hq-r08-blini.webp","bouillabaisse":"evo-hq-r08-bouillabaisse.webp","bisqueRamen":"evo-hq-r08-bisqueRamen.webp","imperialSoup":"evo-hq-r08-imperialSoup.webp","porcini":"evo-hq-r08-porcini.webp","tunaRose":"evo-hq-r08-tunaRose.webp","foieOpera":"evo-hq-r08-foieOpera.webp","abaloneMoon":"evo-hq-r08-abaloneMoon.webp","azureDragon":"evo-hq-r08-azureDragon.webp","lambCrown":"evo-hq-r08-lambCrown.webp","goldCrab":"evo-hq-r08-goldCrab.webp","riceBowl":"evo-hq-r08-riceBowl.webp","grilledTteok":"evo-hq-r08-grilledTteok.webp","curryStew":"evo-hq-r08-curryStew.webp","seaweedRoll":"evo-hq-r08-seaweedRoll.webp","friedEgg":"evo-hq-r08-friedEgg.webp","roastCarrot":"evo-hq-r08-roastCarrot.webp","steak":"evo-hq-r08-steak.webp","grilledFish":"evo-hq-r08-grilledFish.webp","tteok":"evo-hq-r08-tteok.webp","hiddenTteok":"evo-hq-r08-hiddenTteok.webp","bibimbap":"evo-hq-r08-bibimbap.webp","curry":"evo-hq-r08-curry.webp","cheese":"evo-hq-r08-cheese.webp","pancake":"evo-hq-r08-pancake.webp","gratin":"evo-hq-r08-gratin.webp","fish":"evo-hq-r08-fish.webp","ricecake":"evo-hq-r08-ricecake.webp","risotto":"evo-hq-r08-risotto.webp","salmonSushi":"evo-hq-r08-salmonSushi.webp","caviarToast":"evo-hq-r08-caviarToast.webp","trufflePasta":"evo-hq-r08-trufflePasta.webp","salmonSteak":"evo-hq-r08-salmonSteak.webp","flatbread":"evo-hq-r08-flatbread.webp","cheeseToast":"evo-hq-r08-cheeseToast.webp","omelet":"evo-hq-r08-omelet.webp","eggRice":"evo-hq-r08-eggRice.webp","kimbap":"evo-hq-r08-kimbap.webp","soup":"evo-hq-r08-soup.webp","onion":"evo-hq-r07-onionRoast.webp","spicyNoodles":"evo-hq-r08-spicyNoodles.webp","rootRoast":"evo-hq-r08-rootRoast.webp","caviarCanape":"evo-hq-r08-caviarCanape.webp","truffleRoast":"evo-hq-r08-truffleRoast.webp","pizza":"evo-hq-r08-pizza.webp","pasta":"evo-hq-r08-pasta.webp","sushi":"evo-hq-r08-sushi.webp","bulgogi":"evo-hq-r08-bulgogi.webp","onionRoast":"evo-hq-r07-onionRoast.webp","tomatoSoup":"evo-hq-r07-tomatoSoup.webp","salmonGrill":"evo-hq-r07-salmonGrill.webp","ramen":"evo-hq-r07-ramen.webp","pantry24":"evo-hq-r07-pantry24.webp","pantry27":"evo-hq-r07-pantry27.webp","pudding":"evo-hq-r08-pudding.webp","burger":"evo-hq-r08-burger.webp","cheeseBurger":"evo-hq-r08-cheeseBurger.webp","truffleBurger":"evo-hq-r08-truffleBurger.webp","strawberryCake":"evo-hq-r08-strawberryCake.webp","ex03":"evo-hq-r08-ex03.webp","kimchiRamen":"evo-hq-r08-kimchiRamen.webp","kimchiRice":"evo-hq-r08-kimchiRice.webp","scallionPancake":"evo-hq-r08-scallionPancake.webp","ex29":"evo-hq-r08-ex29.webp","ex30":"evo-hq-r08-ex30.webp","ex31":"evo-hq-r08-ex31.webp","ex27":"evo-hq-r08-ex27.webp","ex01":"evo-hq-r08-ex01.webp","ex02":"evo-hq-r08-ex02.webp","ex04":"evo-hq-r08-ex04.webp","ex05":"evo-hq-r08-ex05.webp"});
// A pantry dish keeps its own identity and grade while its dedicated atlas is pending.
const foodEvolutionPantryAlias={"strawberryMilk": "evo-hq-r08-pudding.webp", "strawberryCream": "evo-hq-r08-pancake.webp", "butterCookie": "evo-hq-r08-flatbread.webp", "butterPotato": "evo-hq-r08-rootRoast.webp", "soyRice": "evo-hq-r08-riceBowl.webp", "cornSoup": "evo-hq-r08-soup.webp", "cornButter": "evo-hq-r08-rootRoast.webp", "yamLatte": "evo-hq-r08-pudding.webp", "sweetFritter": "evo-hq-r08-rootRoast.webp", "braisedTofu": "evo-hq-r08-curryStew.webp", "mapoTofu": "evo-hq-r08-spicyNoodles.webp", "cabbagePancake": "evo-hq-r08-flatbread.webp", "porkDumpling": "evo-hq-r08-bulgogi.webp", "cucumberRoll": "evo-hq-r08-kimbap.webp", "chiliEgg": "evo-hq-r08-friedEgg.webp", "pepperRice": "evo-hq-r08-eggRice.webp", "eggplantRice": "evo-hq-r08-bibimbap.webp", "spinachEgg": "evo-hq-r08-omelet.webp", "pumpkinSoup": "evo-hq-r08-soup.webp", "duckRice": "evo-hq-r08-riceBowl.webp", "lambOnion": "evo-hq-r08-steak.webp", "tunaSushi": "evo-hq-r08-sushi.webp", "squidFry": "evo-hq-r08-grilledFish.webp", "octopusRice": "evo-hq-r08-riceBowl.webp", "crabSoup": "evo-hq-r07-tomatoSoup.webp", "clamNoodles": "evo-hq-r07-ramen.webp", "lobsterButter": "evo-hq-r08-salmonSteak.webp", "bananaMilk": "evo-hq-r08-pudding.webp", "lemonFish": "evo-hq-r08-grilledFish.webp", "peachCream": "evo-hq-r08-pancake.webp", "mangoRice": "evo-hq-r08-riceBowl.webp", "pineRice": "evo-hq-r08-eggRice.webp", "melonPunch": "evo-hq-r08-pudding.webp", "berryMuffin": "evo-hq-r08-pancake.webp", "honeyRiceCake": "evo-hq-r08-ricecake.webp", "brownie": "evo-hq-r08-cheeseToast.webp", "coffeeLatte": "evo-hq-r08-pudding.webp", "almondCookie": "evo-hq-r08-flatbread.webp", "peanutRice": "evo-hq-r08-riceBowl.webp", "oliveBread": "evo-hq-r08-flatbread.webp", "hallabongMilk": "evo-hq-r08-pudding.webp", "grapePunch": "evo-hq-r08-pudding.webp", "herbMushroom": "evo-hq-r07-pantry27.webp", "shrimpTempura": "evo-hq-r07-pantry24.webp", "cheeseKimchiRice": "evo-hq-r08-eggRice.webp", "seaRamen": "evo-hq-r07-ramen.webp", "lobsterSeaRamen": "evo-hq-r07-ramen.webp", "burger": "evo-hq-r08-steak.webp", "cheeseBurger": "evo-hq-r08-cheeseToast.webp", "truffleBurger": "evo-hq-r08-truffleRoast.webp", "creamCake": "evo-hq-r08-pancake.webp", "strawberryCake": "evo-hq-r08-pancake.webp", "weddingCake": "evo-hq-r08-pancake.webp"};
for(const [id,file] of Object.entries(foodEvolutionPantryAlias))foodEvolutionHQ07[id]??=file;
// 12/14 확장 레시피(전용 그림 제작 전): 이름이 가장 가까운 기존 요리몬 그림을 보드·상세창·컷인 공통으로 사용
const foodEvolutionNameAlias={"ex01": "evo-hq-r08-riceBowl.webp", "ex02": "evo-hq-r08-kimbap.webp", "ex03": "evo-hq-r08-tteok.webp", "ex04": "evo-hq-r08-grilledFish.webp", "ex05": "evo-hq-r08-friedEgg.webp", "ex06": "evo-hq-r08-pancake.webp", "ex07": "evo-hq-r08-curry.webp", "ex08": "evo-hq-r08-riceBowl.webp", "ex09": "evo-hq-r08-flatbread.webp", "ex10": "evo-hq-r08-spicyNoodles.webp", "ex11": "evo-hq-r07-tomatoSoup.webp", "ex12": "evo-hq-r08-ricecake.webp", "ex13": "evo-hq-r08-bulgogi.webp", "ex14": "evo-hq-r08-bulgogi.webp", "ex15": "evo-hq-r08-curry.webp", "ex16": "evo-hq-r08-flatbread.webp", "ex17": "evo-hq-r08-risotto.webp", "ex18": "evo-hq-r08-soup.webp", "ex19": "evo-hq-r08-grilledTteok.webp", "ex20": "evo-hq-r08-friedEgg.webp", "ex21": "evo-hq-r08-seaweedRoll.webp", "ex22": "evo-hq-r08-soup.webp", "ex23": "evo-hq-r08-pancake.webp", "ex24": "evo-hq-r08-curry.webp", "ex25": "evo-hq-r08-salmonSteak.webp", "ex26": "evo-hq-r08-salmonSushi.webp", "ex27": "evo-hq-r08-ex27.webp", "ex28": "evo-hq-r08-flatbread.webp", "ex29": "evo-hq-r08-trufflePasta.webp", "ex30": "evo-hq-r08-seaweedRoll.webp", "ex31": "evo-hq-r08-risotto.webp", "ex32": "evo-hq-r08-omelet.webp", "ex33": "evo-hq-r08-truffleRoast.webp", "ex34": "evo-hq-r08-soup.webp", "ex35": "evo-hq-r08-pizza.webp", "ex36": "evo-hq-r08-grilledTteok.webp", "ex37": "evo-hq-r08-salmonSushi.webp", "ex38": "evo-hq-r08-caviarCanape.webp", "ex39": "evo-hq-r08-truffleRoast.webp", "ex40": "evo-hq-r08-pancake.webp", "ex41": "evo-hq-r08-truffleRoast.webp", "ex42": "evo-hq-r08-gratin.webp", "ex43": "evo-hq-r08-pancake.webp", "ex44": "evo-hq-r08-riceBowl.webp", "ex45": "evo-hq-r08-truffleRoast.webp", "ex46": "evo-hq-r08-truffleRoast.webp", "ex47": "evo-hq-r08-truffleRoast.webp", "ex48": "evo-hq-r08-bibimbap.webp", "cheeseRamen": "evo-hq-r07-ramen.webp", "kimchiRamen": "evo-hq-r07-ramen.webp", "kimchiCheeseRamen": "evo-hq-r07-ramen.webp", "eggRamen": "evo-hq-r07-ramen.webp", "scallionRamen": "evo-hq-r07-ramen.webp", "porkRamen": "evo-hq-r07-ramen.webp", "shrimpRamen": "evo-hq-r07-ramen.webp", "abaloneRamen": "evo-hq-r07-ramen.webp", "kimchiRice": "evo-hq-r08-eggRice.webp", "eggKimchiRice": "evo-hq-r08-eggRice.webp", "porkKimchiRice": "evo-hq-r08-eggRice.webp", "porkGukbap": "evo-hq-r08-curryStew.webp", "kimchiStew": "evo-hq-r07-tomatoSoup.webp", "garlicPork": "evo-hq-r08-bulgogi.webp", "garlicChicken": "evo-hq-r08-steak.webp", "chickenRice": "evo-hq-r08-riceBowl.webp", "chickenCurry": "evo-hq-r08-curry.webp", "potatoCurry": "evo-hq-r08-curry.webp", "chickenPotatoCurry": "evo-hq-r08-curry.webp", "potatoSoup": "evo-hq-r08-soup.webp", "cheesePotato": "evo-hq-r08-rootRoast.webp", "mixedJuice": "evo-hq-r08-pudding.webp", "fruitSmoothie": "evo-hq-r08-pudding.webp", "shrimpRice": "evo-hq-r08-eggRice.webp", "shrimpSushi": "evo-hq-r08-salmonSushi.webp", "abalonePorridge": "evo-hq-r08-soup.webp", "abaloneGarlic": "evo-hq-r07-salmonGrill.webp", "mushroomSoup": "evo-hq-r08-soup.webp", "mushroomRisotto": "evo-hq-r08-risotto.webp", "garlicShrimp": "evo-hq-r08-grilledFish.webp", "scallionPancake": "evo-hq-r08-flatbread.webp", "kimchiPancake": "evo-hq-r08-flatbread.webp", "seafoodPancake": "evo-hq-r08-flatbread.webp", "garlicBread": "evo-hq-r08-flatbread.webp", "mushroomPasta": "evo-hq-r08-trufflePasta.webp", "shrimpPasta": "evo-hq-r08-trufflePasta.webp", "seafoodRisotto": "evo-hq-r08-risotto.webp"};
for(const [id,file] of Object.entries(foodEvolutionNameAlias))foodEvolutionHQ07[id]??=file;

// Pixel atlases are opt-in per verified species; preserve original art for future cosmetic skins.
const foodPixelAtlases=Object.freeze({});
function foodEvolutionArt(id,grade,appearance='default'){
 const secret=globalThis.highKitchen?.portrait(id);if(secret)return secret;
 const pixel=appearance==='illustration'?null:foodPixelAtlases[id];
 if(pixel){const row=grade>=6?2:grade>=3?1:0;return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;image-rendering:pixelated;background-image:url('+pixel+');background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}

 const hq=foodEvolutionHQ07[id]||globalThis.seasonArt?.[id];if(hq){const row=grade>=6?2:grade>=3?1:0;return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;image-rendering:auto;background-image:url('+hq+');background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}

 const newest=foodEvolutionR05[id];
 const atlas=newest==='curry'?'evo-r06-curry-hq.webp':'evo-r05-'+newest+'.webp';
 if(newest){const row=grade>=6?2:grade>=3?1:0;
 return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url('+atlas+');background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}

 const solo=foodEvolutionSolo[id];if(solo){const row=grade>=6?2:grade>=3?1:0;return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(evo-r03-'+solo+'.webp);background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}
 const col=foodEvolutionFrames[id];if(col===undefined)return null;
 const row=grade>=6?2:grade>=3?1:0;
 return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(evo-food-r02.webp);background-repeat:no-repeat;background-size:400% 300%;background-position:'+(col*100/3)+'% '+(row*50)+'%"></span>';
}
function strikeEvolutionActor(cell,dx,dy,id,grade){
 const sprite=cell.querySelector('.food .evoActor');if(!sprite?.animate)return null;
 const attack=globalThis.motionBank?.attack(cell,sprite,dx,dy,id,grade);if(attack)return attack;
 if(globalThis.summonCine?.eligible({id,grade}))return summonCine.strike(sprite,dx,dy,id,grade);
 const norm=Math.hypot(dx,dy)||1,x=dx/norm,y=dy/norm,side=dx<0?-1:1;
 const sign=id==='grilledFish'&&grade<3?-side:side;
 const frame=(offset,reach,lift,rotation,sx,sy)=>({offset,transformOrigin:'50% 70%',transform:'translate('+x*reach+'%,'+(y*reach-lift)+'%) scaleX('+sign+') rotate('+rotation*side+'deg) scale('+sx+','+sy+')'});
 let frames,duration;
 if(id==='friedEgg'){frames=[frame(0,-3,0,-7,.92,1.04),frame(.22,9,1,6,1.09,.92),frame(.46,9,0,3,1,.98),frame(.73,-2,0,-3,1.02,1),{offset:1,transform:'none'}];duration=135}
 else if(id==='roastCarrot'){frames=[frame(0,-5,2,-9,.92,1.04),frame(.25,17,7,10,1.10,.94),frame(.46,12,4,4,1.03,1),frame(.75,-3,1,-4,.98,1),{offset:1,transform:'none'}];duration=165}
 else if(Object.hasOwn(foodEvolutionR05,id)){
 // Different motion profiles by weapon/body. These are transform accents, not new frame-drawn attack art.
 const profiles={
 ramen:[-6,16,3,12,1.12,.9,145],
 pantry24:[-4,20,5,7,1.10,.94,165],
 pantry27:[-2,6,7,15,1.04,1.02,185],
 pudding:[-2,7,3,-12,1.17,.88,180],
 seaweedRoll:[-7,19,3,-14,1.08,.95,140],
 grilledTteok:[-4,13,10,18,1.20,.83,220],
 curryStew:[-5,15,8,16,1.06,.96,190],
 salmonGrill:[-5,12,2,5,1.15,.89,200]
 };
 const [back,reach,lift,tilt,sx,sy,d]=profiles[id],strength=grade>=6?1.15:grade>=3?1.06:1;
 frames=[frame(0,back,1,-tilt*.5,.98,1.02),frame(.13,back*.7,lift*.35,-tilt*.7,.96,1.04),frame(.29,reach*strength,lift,tilt,sx,sy),frame(.42,reach*.9,lift*.5,tilt*.6,1.04,.96),frame(.57,reach*.4,2,-tilt*.2,1,1),frame(.71,-2,1,-tilt*.25,.98,1.02),frame(.87,1,0,tilt*.1,1,1),{offset:1,transform:'none'}];duration=d;
 }
 else if(id==='onionRoast'){frames=[frame(0,-5,1,-8,.95,1.03),frame(.16,15,5,13,1.05,.98),frame(.32,9,2,-12,.98,1.03),frame(.47,17,7,12,1.07,.94),frame(.68,5,2,-4,1,1),frame(.85,-2,0,2,.99,1),{offset:1,transform:'none'}];duration=grade>=6?205:grade>=3?180:155}
 else if(id==='riceBowl'||id==='tomatoSoup'){frames=[frame(0,-3,0,-5,1.03,.97),frame(.24,7,5,6,.98,1.06),frame(.43,13,-1,2,1.12,.87),frame(.74,-2,0,-2,.99,1.03),{offset:1,transform:'none'}];duration=id==='riceBowl'?180:210}
 else if(id==='steak'){frames=[frame(0,-3,6,-4,1.08,.93),frame(.30,11,-2,5,1.17,.82),frame(.48,8,0,2,1.08,.94),frame(.76,-2,0,-2,.99,1.03),{offset:1,transform:'none'}];duration=210}
 else{frames=[frame(0,-4,3,-9,.98,1.03),frame(.25,13,10,13,1.07,.96),frame(.52,9,3,-6,1.02,1),frame(.78,-2,3,3,.99,1.01),{offset:1,transform:'none'}];duration=185}
 // Contact has already resolved in step()/queuePose(). Do not replay anticipation.
 const contactIndex=id==='onionRoast'?3:Object.hasOwn(foodEvolutionR05,id)||id==='riceBowl'||id==='tomatoSoup'?2:1;
 const impact=frames[contactIndex],hold=.18;
 const recovery=frames.slice(contactIndex+1).map(p=>({...p,offset:hold+(1-hold)*(p.offset-impact.offset)/(1-impact.offset)}));
 // Preserve mirrored handedness through recovery; fill:none restores the idle orientation after completion.
 if(sign<0)recovery[recovery.length-1]={...recovery.at(-1),transformOrigin:'50% 70%',transform:'translate(0%,0%) scaleX(-1) rotate(0deg) scale(1,1)'};
 return sprite.animate(deWiggle([{...impact,offset:0},{...impact,offset:hold},...recovery]),{duration,easing:'ease-out'});
}

function summonedArt(r,grade){
 const evo=foodEvolutionArt(r.id,grade);if(evo)return evo;
 const f=actorFrames.get(r.id);
 if(!f)return globalThis.summonCine?.fallbackArt(r.id,grade)||battleDishArt(r);
 const form=grade>=3?3:2;
 warmStrike(f.sheet+form);
 return '<span class="piece dishArt cookedActor form'+form+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(actor-'+f.sheet+form+'.webp);background-repeat:no-repeat;background-size:'+f.n*100+'% '+f.n*100+'%;background-position:'+f.x+'% '+f.y+'%"></span>';
}
function summonPreview(r,grade){
 if(!r.season&&dishArt(r).includes('recipeIngredientPreview'))return '<div class="summonPreview"><span>'+dishArt(r)+'<small>재료 미리보기</small></span></div>';
 if(!r.season&&!actorFrames.has(r.id)&&!Object.hasOwn(foodEvolutionR05,r.id)&&!Object.hasOwn(foodEvolutionHQ07,r.id)&&!Object.hasOwn(foodEvolutionSolo,r.id)&&!Object.hasOwn(foodEvolutionFrames,r.id)){
  const preview=dishArt(r);
  return preview.includes('recipeIngredientPreview')
   ? '<div class="summonPreview"><span>'+preview+'<small>재료 미리보기</small></span></div>'
   : '';
 }
 const cooked=r.season?foodEvolutionArt(r.id,1):dishArt(r),label=cooked.includes('recipeIngredientPreview')?'재료 미리보기':'완성 요리';
 return '<div class="summonPreview"><span>'+cooked+'<small>'+label+'</small></span><b>→</b><span>'+summonedArt(r,grade)+'<small>G'+grade+' '+foodMonsterName(r.id,grade)+'</small></span></div>';
}
function handLabel(hand){return rank(hand)[0].split(' · ')[0]}
function resultArt(recipe,grade){
 return summonedArt(recipe,grade);
}

// Decode on first preview or summon. Unavailable artwork falls back to
// the standard hit response. Animation cancellation restores the idle frame.
const strikeAtlas=new Map();
const strikeSheets=new Set(["b2","b3","c2","c3","d2","d3"]);
// Demand-driven recovery; six fixed atlas keys, no background timer.
const strikeLoads=new Map();
function warmStrike(key){
 if(!strikeSheets.has(key)||strikeAtlas.get(key)||typeof Image==='undefined')return;
 const old=strikeLoads.get(key),now=performance.now();
 // A stalled image request must not block attacks for the whole session.
 if(old?.pending){
  if(now-old.startedAt<8000)return;
  old.pending=false;
  old.retryAt=now+(old.attempt===1?1000:4000);
  return;
 }
 if(old&&(old.attempt>=3||now<old.retryAt))return;
 const state={attempt:(old?.attempt||0)+1,pending:true,retryAt:Infinity,startedAt:now};
 strikeLoads.set(key,state);
 strikeAtlas.set(key,null);
 let image;
 const finish=ok=>{
  if(strikeLoads.get(key)!==state||!state.pending)return;
  state.pending=false;
  if(ok&&image?.naturalWidth>0){strikeAtlas.set(key,image);return}
  state.retryAt=performance.now()+(state.attempt===1?1000:4000);
 };
 try{
  image=new Image();
  if(typeof image.decode==='function'){
   image.src='strike-'+key+'.webp';
   image.decode().then(()=>finish(true),()=>finish(false));
  }else{
   image.onload=()=>finish(true);
   image.onerror=()=>finish(false);
   image.src='strike-'+key+'.webp';
  }
 }catch{finish(false)}
}
function strikeActor(cell,dx,dy,role,id,grade){
 // 12/14: 새 r07/r08 진화 그림을 쓰는 요리몬은 예전 쿵푸 strike-*.webp 아틀라스로 바뀌면 안 된다 → 그림 교체 없이 진화 그림 그대로 돌진
 if(cell.querySelector('.food .evoActor'))return strikeEvolutionActor(cell,dx,dy,id,grade);
 if(Object.hasOwn(foodEvolutionHQ07,id))return strikeEvolutionActor(cell,dx,dy,id,grade);
 if(Object.hasOwn(foodEvolutionFrames,id)||Object.hasOwn(foodEvolutionSolo,id)||Object.hasOwn(foodEvolutionR05,id))return strikeEvolutionActor(cell,dx,dy,id,grade);
 const frame=actorFrames.get(id);
 if(!frame)return null;
 const key=frame.sheet+(grade>=3?3:2);
 const atlas=strikeAtlas.get(key);
 if(!atlas){warmStrike(key);return null;}
 const sprite=cell.querySelector('.food .cookedActor');
 if(!sprite?.animate)return null;
 const sign=dx<0?-1:1;
 const length=Math.hypot(dx,dy)||1;
 const x=dx/length,y=dy/length;
 // #20: contact hold, recoil arc and settling follow-through.
 // The hit has already resolved. Never hold the simulation or the attack queue.
 const fast=role==='속사',heavy=role==='광역'||role==='보스';
 // Scale the director's mixer to the small board cells. The fallback is
 // used only by isolated atlas checks without the combat script.
 const mix=typeof impactMix==='undefined'?{anti:100,squash:100,follow:100}:impactMix;
 const amount=fast ? .25 : heavy ? .5 : .375;
 const anti=amount*mix.anti/100,squash=amount*mix.squash/100,follow=amount*mix.follow/100;
 const reach=fast?8:heavy?14:11;
 const lift=fast?2:heavy?6:4;
 const pose=(offset,distance,height,tilt,stretch,easing='ease-out')=>({
  offset,easing,backgroundImage:'url("strike-'+key+'.webp")',
  transformOrigin:'50% 75%',
  transform:'translate('+x*distance+'%,'+(y*distance-height)+'%) scaleX('+sign+') rotate('+tilt+'deg) scale('+(1/stretch)+','+stretch+')'
 });
 return sprite.animate(deWiggle([
  // Damage has resolved: show contact first, then recoil rather than a late wind-up.
  pose(0,reach,lift*.45,8*follow,1-.28*squash),
  pose(fast ? .15 : heavy ? .26 : .20,reach,lift*.45,8*follow,1-.28*squash,'ease-in-out'),
  pose(.40,reach*.63,lift,1,1+.26*squash),
  pose(.56,-3*anti,0,-4*anti,1-.10*anti,'ease-out'),
  pose(.74,1,0,4*follow,1+.08*squash),
  pose(.89,-2*follow,2*follow,-4*follow,1-.04*squash),
  pose(1,0,0,0,1)
 ]),{duration:fast?105:heavy?185:165});
}

// Board only. Combat owns the sprite and its transform. The outer layers
// can be paused without cancelling an attack, pose sheet or weapon trail.
globalThis.unitIdle=(()=>{
 const cells=new Map(),reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const range=(a,b)=>a+Math.random()*(b-a);
 const next=now=>now+range(4000,9000);
 function mount(cell,u,i){
  cells.delete(cell);
  if(!u)return;
  const food=cell.querySelector('.food'),piece=food?.firstElementChild;
  if(!piece)return;
  const layer=(host,cls)=>{
   const el=document.createElement('span');
   el.className=cls;el.setAttribute('aria-hidden','true');host.append(el);return el;
  };
  const root=layer(food,'idleLife');
  root.style.setProperty('--breath',range(2.6,3.6).toFixed(3)+'s');
  root.style.setProperty('--shift',range(5.6,8.2).toFixed(3)+'s');
  root.style.setProperty('--phase',-range(0,8).toFixed(3)+'s');
  layer(root,'idleShadow');
  const aim=layer(root,'idleAim'),shift=layer(aim,'idleWeight'),body=layer(shift,'idleBody');
  while(food.firstChild!==root)body.append(food.firstChild);
  const finish=ev=>{
   const cls={lifeLook:'look',lifeBrace:'brace',lifeGlint:'glint'}[ev.animationName];
   if(cls)ev.target.classList.remove(cls);
  };
  root.addEventListener('animationend',finish);
  root.addEventListener('animationcancel',finish);
  const fx=u.id.startsWith('raw')?null:globalThis.unitFx?.profile(u.id,u.grade);
  let shine=null;
  if(u.grade>=3&&fx&&['sword','twin','spear','blunt','bow','cannon','magic'].includes(fx.kind)){
   const tip=globalThis.summonCine?.weaponTip?.(piece,u.id,u.grade);
   if(tip){
    shine=layer(body,'idleShine');
    shine.style.left=tip[0]+'%';shine.style.top=tip[1]+'%';
   }
  }
  if(u.grade>=6){
   root.style.setProperty('--aura',fx?.edge||'#ffe794');
   for(let j=0;j<(u.grade>=8?3:2);j++){
    const mote=layer(root,'idleMote');
    mote.style.left=[10,84,26][j]+'%';
    mote.style.animationDelay=-(j*1.23+range(.1,.7))+'s';
   }
  }
  cells.set(cell,{root,aim,i,shine,next:next(performance.now()),until:0,angle:0,side:i%2?1:-1});
 }
 function hold(cell,ms){
  const a=cells.get(cell);
  if(!a)return;
  a.until=Math.max(a.until,performance.now()+ms);
  a.root.classList.add('takingAction');
  a.aim.classList.remove('look','brace');
  a.shine?.classList.remove('glint');
 }
 let last=-Infinity;
 const points=[];
 function tick(s,now){
  if(!s||!cells.size||now-last<150||reduced?.matches||!$('homeScreen').hidden||modal||ended)return;
  last=now;
  const grid=$('grid');
  const fight=playing&&(!globalThis.stdTurn?.on()||!boardReady());
  const lite=s.enemies.length>=80;
  grid.classList.toggle('breathOnly',lite);
  if(grid.classList.contains('unitDragging'))return;
  // Project each living enemy once per sample. Never read layout or touch game RNG.
  let count=0;
  if(fight&&!lite){
   for(const e of s.enemies){
    if(e.hp<=0)continue;
    const [x,y]=pos(e.d),vertical=Math.floor(e.d%1*4)%2;
    const p=points[count++]??=[0,0],offset=(e.lane||0)*laneHeight;
    p[0]=x*laneWidth/100+(vertical?offset:0);
    p[1]=y*laneHeight/100+(vertical?0:offset);
   }
  }
  for(const [cell,a] of cells){
   const u=s.board[a.i];
   if(!u||!a.root.isConnected){cells.delete(cell);continue}
   const anim=activePoses.get(a.i)?.animation;
   const busy=now<a.until||anim?.playState==='running'||globalThis.motionBank?.posing?.(a.i);
   a.root.classList.toggle('takingAction',!!busy);
   if(busy||lite)continue;
   let angle=0;
   if(count){
    const [x,y]=unitCenter(a.i);
    let best=Infinity,dx=0;
    for(let j=0;j<count;j++){
     const xx=points[j][0]-x*laneWidth/100,yy=points[j][1]-y*laneHeight/100;
     const d=xx*xx+yy*yy;
     if(d<best){best=d;dx=xx}
    }
    if(Math.abs(dx)>1)a.side=Math.sign(dx);
    angle=a.side*(1+.8*Math.abs(dx)/Math.sqrt(best||1));
   }
   angle=Math.round(angle*5)/5;
   if(a.angle!==angle){
    a.angle=angle;
    a.aim.style.setProperty('--watch',angle+'deg');
   }
   if(now<a.next)continue;
   a.next=next(now);
   const action=Math.floor(Math.random()*(a.shine?3:2));
   a.aim.style.setProperty('--turn',a.side*2.3+'deg');
   const el=action===2?a.shine:a.aim,cls=['look','brace','glint'][action];
   el.classList.add(cls);
  }
 }
 return {mount,hold,tick};
})();
