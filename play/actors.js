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
 friedEgg:["에그링", "백금익조", "골든에그 비조"],
 roastCarrot:["캐롯비", "캐롯레인저", "포레스트 캐롯로드"],
 steak:["스테이록", "스테이크 브루저", "화산 철권"],
 grilledFish:["피쉬링", "마린 피셔", "파도 지느러미"],
 riceBowl:["솥동이", "솥창수", "풍년 돌솥왕"],
 tomatoSoup:["토마팟", "홍갑귀", "용암 현무"],
 onionRoast:["어니링", "어니블레이드", "월영 구미호"]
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
 ex03:["치떡콩", "치즈화염창", "백열 불꽃장창"],
 ex04:["불꼬미", "불침어", "홍련 창가시어"],
 ex05:["토달몽", "토달두꺼비", "여명 화염두꺼비"],
 ex06:["캐롯팬", "메이플팬", "당근꿀 탑장"],
 ex07:["밀키퐁", "밀크카레", "밀크 카레왕"],
 ex08:["치주미", "치즈알밥", "황금 치즈밥"],
 ex09:["뿌리전콩", "루트디스크", "바삭 원반왕"],
 ex10:["비빔홍", "홍면투사", "불면발 대장"],
 ex11:["토마올", "토마보울", "홍탕 요리장"],
 ex12:["설모찌", "모찌곰", "우유 찹쌀곰"],
 ex13:["만두락", "만두방패", "강철 만두권"],
 ex14:["만두핀", "파도망치", "심해 철권왕"],
 ex15:["카레토", "토스트맨", "황금빵 권왕"],
 ex16:["치즈짝", "크래커듀오", "바삭 쌍봉군"],
 ex17:["토쌀미", "토마위자드", "선홍 침식자"],
 ex18:["루티아", "루트펀치", "뿌리권 대가"],
 ex19:["꼬치콩", "쌍떡탄", "불꼬치 형제"],
 ex20:["당토링", "샐러토끼", "당근꽃 바니"],
 ex21:["노리연", "연어김돌", "밤바다 김장군"],
 ex22:["연크밍", "연어크림손", "금빛 연어셰프"],
 ex23:["파이핀", "파이메이지", "산호불 마도사"],
 ex24:["연카롱", "연카철퇴", "사막 비늘왕"],
 ex25:["치연이", "연어치즈볼", "노릇살 대장"],
 ex26:["연알이", "스시펀치", "황금알 초밥왕"],
 ex27:["캐달이", "캐달백호", "별알 성호"],
 ex28:["캐뿌미", "흑진망치", "동토 파수꾼"],
 ex29:["펄리나", "펄리세이지", "은하 유성술사"],
 ex30:["롤리핀", "롤리마도사", "소용돌이 군주"],
 ex31:["송쌀이", "송로흑술사", "흑림 파계자"],
 ex32:["송오미", "송로오믈렛", "트러플 포근왕"],
 ex33:["송로비", "비프철권", "직화 송로왕"],
 ex34:["송크밍", "송로방울", "흑송로 마스터"],
 ex35:["송피찌", "송로피자", "화덕 치즈왕"],
 ex36:["송떡몽", "송로쌍검", "밤송이 떡장군"],
 ex37:["금비늘", "금린법사", "황금해 예언자"],
 ex38:["송캐비", "진주펀치", "흑진주 탑장"],
 ex39:["웰리온", "웰리기사", "적왕관 검성"],
 ex40:["로제핀", "로제술사", "홍해 대마법사"],
 ex41:["흑진링", "흑진검객", "심연 진주검"],
 ex42:["퐁치즈", "멜팅치즈", "황금 퐁듀왕"],
 ex43:["펄타니", "진주악사", "백야 성가대장"],
 ex44:["산솥몽", "산솥대장", "산해 가마왕"],
 ex45:["별연콩", "별초밥", "은하 연어왕"],
 ex46:["묵룡이", "묵염비룡", "흑야 멸룡왕"],
 ex47:["해태밍", "백옥해태", "서광 해태"],
 ex48:["오색링", "돌솥펀치", "오색 돌솥왕"],
 cheeseRamen:["치라미", "치라창병", "금실 섬광창"],
 kimchiRamen:["맵꼬리", "매운삼지창", "홍염 관통자"],
 kimchiCheeseRamen:["치라홍", "치라홍창", "용암 나선창"],
 eggRamen:["노른별", "노른창수", "새벽별 면창왕"],
 scallionRamen:["대파둥", "송송라멘", "대파향 면왕"],
 porkRamen:["돈코리", "돈코돌창", "강철 멧돼지"],
 shrimpRamen:["에비루", "에비작살", "홍각 해룡창"],
 abaloneRamen:["복라미", "자개창수", "전복 파도왕"],
 kimchiRice:["깍두리", "깍두철퇴", "홍련 솥전사"],
 eggKimchiRice:["알김몽", "알김망치", "여명 불도깨비"],
 porkKimchiRice:["돈치몽", "김치꿀꿀", "불판 돼지왕"],
 porkGukbap:["뚝배콩", "뚝배전사", "무쇠 탕검호"],
 kimchiStew:["돈탕링", "김치냄비", "홍탕 폭주왕"],
 garlicPork:["갈릭돈", "직화돈육", "불향 갈릭왕"],
 garlicChicken:["코코아", "갈릭권사", "불마늘 권황"],
 chickenRice:["꼬꼬미", "꼬꼬주걱", "오색 덮밥장"],
 chickenCurry:["카리꼬", "카리부리", "황사 강철추"],
 potatoCurry:["감카미", "감자카레볼", "황금 카레장"],
 chickenPotatoCurry:["포테꼬", "포테해머", "금빛 지진왕"],
 potatoSoup:["포타링", "포타보울", "햇살 수프왕"],
 cheesePotato:["치포니", "치포사제", "치즈별 천사"],
 mixedJuice:["주시팝", "시트러스", "과즙 팝스타"],
 fruitSmoothie:["밀키귤", "밀키술사", "귤빛 빙결사"],
 shrimpRice:["새우밥알", "웍돌이", "황금 웍대장"],
 shrimpSushi:["에비초", "초록술사", "산호 심판자"],
 abalonePorridge:["자개미", "자개바드", "자개죽 명인"],
 abaloneGarlic:["복마루", "빙갑마루", "북해 빙수왕"],
 mushroomSoup:["숲그릇", "버섯바게트", "고소한 숲셰프"],
 mushroomRisotto:["양송솥", "버섯쌀알", "향긋 솥셰프"],
 garlicShrimp:["갈릭핀", "갈릭선풍", "백염 해룡"],
 scallionPancake:["파라온", "파잎창수", "녹풍 대선인"],
 kimchiPancake:["김전이", "부침펀치", "불향 부침왕"],
 seafoodPancake:["해파찌", "해파가드", "해일 파쇄자"],
 garlicBread:["바게링", "바게봉술사", "마늘빵 해머"],
 mushroomPasta:["양송링", "버섯면돌", "황금송이 셰프"],
 shrimpPasta:["새토리", "토마토면", "새우면 권왕"],
 seafoodRisotto:["펄새미", "펄새법사", "대양 별지기"],
 strawberryMilk:["베리쥬", "딸기밀키", "딸기우유 선장"],
 strawberryCream:["딸기몽", "크림베리", "생크림 공주"],
 butterCookie:["쿠키루", "쿠키해머", "황금칩 번개왕"],
 butterPotato:["버감몽", "버터법사", "황금불 현자"],
 soyRice:["콩밥알", "새싹완두", "푸른콩 대장"],
 cornSoup:["옥수삐", "옥수도사", "황야 돌풍왕"],
 cornButter:["콘꾸미", "옥수포수", "버터콘 대장"],
 yamLatte:["구마롱", "구마마녀", "보랏빛 몽술사"],
 sweetFritter:["바삭마", "구마화술사", "자색 고구마왕"],
 braisedTofu:["두부콩", "두부방패", "백옥 절단검"],
 mapoTofu:["마파삐", "마파불씨", "홍룡 불정령"],
 cabbagePancake:["배추링", "배추가드", "겹잎 배추왕"],
 porkDumpling:["만두돈", "포동만두", "한입 만두왕"],
 cucumberRoll:["오롤이", "김롤펀치", "초록 김롤왕"],
 chiliEgg:["홍란이", "홍란펀치", "불맛 노른왕"],
 pepperRice:["파프삐", "파프철퇴", "오색 볶음대장"],
 eggplantRice:["가지링", "가지흑술사", "보라밤 마왕"],
 spinachEgg:["시금찌", "시금셰프", "초록 잎새장"],
 pumpkinSoup:["펌키", "통호박", "호박등 대장"],
 duckRice:["오리몽", "깃털법사", "비취 날개령"],
 lambOnion:["램꼬미", "램격투가", "산양 철각왕"],
 tunaSushi:["튜나비", "튜나쌍검", "남해 폭풍날개"],
 squidFry:["먹물링", "먹물소용돌이", "검은파도 해룡"],
 octopusRice:["문어볼", "문어다리", "여덟발 솥장"],
 crabSoup:["꽃게몽", "집게돌격대", "적갑 파성왕"],
 clamNoodles:["조개비", "조개창병", "바다별 성창"],
 lobsterButter:["랍비루", "랍비랜서", "홍각 용기병"],
 bananaMilk:["바나몽", "바나원숭", "바나나 풍차왕"],
 lemonFish:["레몬핀", "레몬피셔", "황금꼬리 왕"],
 peachCream:["복숭이", "복숭크림", "도화 크림요정"],
 mangoRice:["망고몽", "망고상인", "남국 태양령"],
 pineRice:["파인콩", "파인가드", "뇌우 가시령"],
 melonPunch:["수박잉", "멜론볼", "한여름 수박장"],
 berryMuffin:["블루팡", "베리래빗", "블루베리 궁수"],
 honeyRiceCake:["꿀떡곰", "꿀단지곰", "황금 꿀떡왕"],
 brownie:["브라몽", "카카오검사", "흑설 검귀"],
 coffeeLatte:["라테퐁", "라테덕", "카페 거품왕"],
 almondCookie:["아몬삐", "아몬철퇴", "강철껍질 거인"],
 peanutRice:["땅콩링", "땅콩상인", "땅콩 보물왕"],
 oliveBread:["올리찌", "올리해머", "은잎 파괴자"],
 hallabongMilk:["한라몽", "한라새", "귤빛 노을새"],
 grapePunch:["포도콩", "포도마녀", "자수정 빙마"],
 herbMushroom:["허브송", "버섯모자", "잎새 버섯장"],
 shrimpTempura:["새우삐", "새우검객", "바삭 새우왕"],
 cheeseKimchiRice:["치볶이", "치즈철판", "노릇 철판장"],
 seaRamen:["해면몽", "해면창병", "해일 삼지창"],
 lobsterSeaRamen:["랍면콩", "랍면기병", "심해 적룡창"],
 burger:["버거삐", "버거뒤집개", "강철번 철권왕"],
 cheeseBurger:["치버링", "치버권사", "황금 파쇄권"],
 truffleBurger:["트러번", "트러대검병", "흑향 버거왕"],
 creamCake:["크레미", "크림뭉게", "구름 크림왕"],
 strawberryCake:["베리슈", "베리뿔마", "딸기꽃 천마"],
 weddingCake:["웨딩벨", "웨딩사제", "순백 크림퀸"],
 thermidor:["랍스링", "랍스집게", "홍염 갑각제"],
 pekingDuck:["북경비", "붉은날개", "홍풍 비천왕"],
 blackRisotto:["흑송돈", "흑송돌격저", "흑립 대지저"],
 wagyu:["와규콩", "와규뿔소", "화산 우마왕"],
 blini:["펄리호", "백진주범", "흑진 유성호"],
 bouillabaisse:["부야링", "부야풍술사", "대해 용왕"],
 bisqueRamen:["비스룡", "비스화룡", "홍해 멸염룡"],
 imperialSoup:["도담불", "도담염룡", "천화 불룡왕"],
 lambCrown:["램크니", "왕관산양", "금관 돌진왕"],
 porcini:["포르랑", "포르독아", "황림 포자랑"],
 tunaRose:["로즈핀", "로즈쌍검", "장미 쌍검어"],
 goldCrab:["금집게", "금갑집게", "황금 패왕게"],
 abaloneMoon:["자개콩", "전복검사", "달빛 전복왕"],
 foieOpera:["오페그리", "황금익수", "밤하늘 익왕"],
 azureDragon:["청룡비", "청풍비룡", "창천 용제"],
 scarletPearl:["홍주링", "홍옥비룡", "홍옥 캐비룡"],
 eggRice:["알밥이", "알밥해머", "햇살 번개령"],
 omelet:["오므몽", "오므방패병", "황금 익갑병"],
 bibimbap:["비빔콩", "비빔주술사", "오색 천뢰술사"],
 curry:["카레삐", "카레철퇴", "황사 파갑왕"],
 bulgogi:["불고링", "불고망치", "홍련 철권"],
 tteok:["떡볶찌", "떡볶쌍검", "매운 떡장군"],
 kimbap:["노리룡", "노리해룡", "청해 김해룡"],
 sushi:["스시공", "스시쌍도", "대양 파도룡"],
 soup:["당구리", "당근수룡", "주홍 눈보라룡"],
 pizza:["피자링", "화덕도끼병", "홍염 화덕령"],
 pasta:["토면문", "토마촉수", "적광 면문어"],
 cheese:["치알몽", "치알망치", "황금알 철퇴수"],
 pancake:["팬케콩", "팬케상인", "꿀빛 팬케왕"],
 gratin:["그라팡", "그라곤봉", "백열 양파왕"],
 fish:["핀도리", "핀망치", "파도 폭풍왕"],
 onion:["어니수", "양파펀치", "황금 양파왕"],
 ricecake:["떡국사", "백설사자", "새해 백사왕"],
 risotto:["치쌀콩", "버섯주술사", "황금늪 포자술사"],
 salmonSushi:["연초상", "연어검상", "북해 비늘상어"],
 caviarToast:["진토링", "진주클레릭", "흑야 빛의사제"],
 trufflePasta:["송면문", "송로촉수", "검은숲 면크라켄"],
 salmonSteak:["연화핀", "연화창수", "홍련 연어창"],
 flatbread:["납작이", "납작구르기", "바삭 밀망치"],
 cheeseToast:["치즈룡", "치즈비룡", "황금 치즈룡"],
 spicyNoodles:["장비비", "고추곤봉", "매운불 화염병"],
 rootRoast:["뿌리몽", "뿌리세이지", "숲속 뿌리왕"],
 caviarCanape:["캐비삐", "캐비석궁수", "진주 천궁수"],
 truffleRoast:["송로링", "송로암흑병", "흑향 참철마"],
 pantry18:["면사리", "면봉술사", "꼬불면 대장"],
 pantry19:["김잎이", "김치칼잡이", "홍잎 김치장"],
 pantry20:["돼지콩", "삼겹포크", "불판 포크왕"],
 pantry21:["꼬꼬탄", "닭칼잡이", "불꽃 닭장군"],
 pantry22:["감자링", "포테뒤집개", "황금 감자셰프"],
 pantry23:["오렌찌", "오렌지검사", "감귤 검객"],
 pantry25:["전복콩", "전복돌풍", "심해 청룡"],
 pantry26:["사과삐", "사과국자", "홍옥 셰프"],
 pantry28:["대파찌", "대파봉술사", "푸른 대파왕"],
 pantry29:["마늘몽", "마늘해머", "은빛 마늘왕"],
 hiddenTteok:["즉떡콩", "즉떡마녀", "화산 대마도사"]
});
const foodNamesR10=Object.freeze({"abaloneMoon": ["자개콩", "전복검사", "달빛 전복왕"], "abalonePorridge": ["자개미", "자개바드", "자개죽 명인"], "bananaMilk": ["바나몽", "바나원숭", "바나나 풍차왕"], "berryMuffin": ["블루팡", "베리래빗", "블루베리 궁수"], "bibimbap": ["비빔콩", "비빔주술사", "오색 천뢰술사"], "bisqueRamen": ["비스룡", "비스화룡", "홍해 멸염룡"], "blackRisotto": ["흑송돈", "흑송돌격저", "흑립 대지저"], "blini": ["펄리호", "백진주범", "흑진 유성호"], "bouillabaisse": ["부야링", "부야풍술사", "대해 용왕"], "burger": ["버거삐", "버거뒤집개", "강철번 철권왕"], "cabbagePancake": ["배추링", "배추가드", "겹잎 배추왕"], "caviarCanape": ["캐비삐", "캐비석궁수", "진주 천궁수"], "cheese": ["치알몽", "치알망치", "황금알 철퇴수"], "cheeseKimchiRice": ["치볶이", "치즈철판", "노릇 철판장"], "cheeseToast": ["치즈룡", "치즈비룡", "황금 치즈룡"], "chickenRice": ["꼬꼬미", "꼬꼬주걱", "오색 덮밥장"], "chiliEgg": ["홍란이", "홍란펀치", "불맛 노른왕"], "coffeeLatte": ["라테퐁", "라테덕", "카페 거품왕"], "cornButter": ["콘꾸미", "옥수포수", "버터콘 대장"], "creamCake": ["크레미", "크림뭉게", "구름 크림왕"], "cucumberRoll": ["오롤이", "김롤펀치", "초록 김롤왕"], "curryStew": ["카리팟", "사막황금병", "황사 철갑병"], "eggRamen": ["노른별", "노른창수", "새벽별 면창왕"], "ex03": ["치떡콩", "치즈화염창", "백열 불꽃장창"], "ex04": ["불꼬미", "불침어", "홍련 창가시어"], "ex05": ["토달몽", "토달두꺼비", "여명 화염두꺼비"], "ex06": ["캐롯팬", "메이플팬", "당근꿀 탑장"], "ex07": ["밀키퐁", "밀크카레", "밀크 카레왕"], "ex08": ["치주미", "치즈알밥", "황금 치즈밥"], "ex09": ["뿌리전콩", "루트디스크", "바삭 원반왕"], "ex10": ["비빔홍", "홍면투사", "불면발 대장"], "ex11": ["토마올", "토마보울", "홍탕 요리장"], "ex12": ["설모찌", "모찌곰", "우유 찹쌀곰"], "ex15": ["카레토", "토스트맨", "황금빵 권왕"], "ex16": ["치즈짝", "크래커듀오", "바삭 쌍봉군"], "ex18": ["루티아", "루트펀치", "뿌리권 대가"], "ex19": ["꼬치콩", "쌍떡탄", "불꼬치 형제"], "ex20": ["당토링", "샐러토끼", "당근꽃 바니"], "ex21": ["노리연", "연어김돌", "밤바다 김장군"], "ex22": ["연크밍", "연어크림손", "금빛 연어셰프"], "ex25": ["치연이", "연어치즈볼", "노릇살 대장"], "ex26": ["연알이", "스시펀치", "황금알 초밥왕"], "ex27": ["캐달이", "캐달백호", "별알 성호"], "ex32": ["송오미", "송로오믈렛", "트러플 포근왕"], "ex33": ["송로비", "비프철권", "직화 송로왕"], "ex34": ["송크밍", "송로방울", "흑송로 마스터"], "ex35": ["송피찌", "송로피자", "화덕 치즈왕"], "ex36": ["송떡몽", "송로쌍검", "밤송이 떡장군"], "ex38": ["송캐비", "진주펀치", "흑진주 탑장"], "ex42": ["퐁치즈", "멜팅치즈", "황금 퐁듀왕"], "ex44": ["산솥몽", "산솥대장", "산해 가마왕"], "ex45": ["별연콩", "별초밥", "은하 연어왕"], "ex46": ["묵룡이", "묵염비룡", "흑야 멸룡왕"], "ex47": ["해태밍", "백옥해태", "서광 해태"], "ex48": ["오색링", "돌솥펀치", "오색 돌솥왕"], "flatbread": ["납작이", "납작구르기", "바삭 밀망치"], "foieOpera": ["오페그리", "황금익수", "밤하늘 익왕"], "friedEgg": ["에그링", "백금익조", "골든에그 비조"], "garlicBread": ["바게링", "바게봉술사", "마늘빵 해머"], "garlicPork": ["갈릭돈", "직화돈육", "불향 갈릭왕"], "grilledFish": ["피쉬링", "마린 피셔", "파도 지느러미"], "grilledTteok": ["떡보끼", "쌍검떡귀", "화염 떡도깨비"], "hallabongMilk": ["한라몽", "한라새", "귤빛 노을새"], "herbMushroom": ["허브송", "버섯모자", "잎새 버섯장"], "honeyRiceCake": ["꿀떡곰", "꿀단지곰", "황금 꿀떡왕"], "kimbap": ["노리룡", "노리해룡", "청해 김해룡"], "kimchiPancake": ["김전이", "부침펀치", "불향 부침왕"], "kimchiRice": ["깍두리", "깍두철퇴", "홍련 솥전사"], "kimchiStew": ["돈탕링", "김치냄비", "홍탕 폭주왕"], "lemonFish": ["레몬핀", "레몬피셔", "황금꼬리 왕"], "melonPunch": ["수박잉", "멜론볼", "한여름 수박장"], "mixedJuice": ["주시팝", "시트러스", "과즙 팝스타"], "mushroomPasta": ["양송링", "버섯면돌", "황금송이 셰프"], "mushroomRisotto": ["양송솥", "버섯쌀알", "향긋 솥셰프"], "mushroomSoup": ["숲그릇", "버섯바게트", "고소한 숲셰프"], "octopusRice": ["문어볼", "문어다리", "여덟발 솥장"], "omelet": ["오므몽", "오므방패병", "황금 익갑병"], "onion": ["어니수", "양파펀치", "황금 양파왕"], "pancake": ["팬케콩", "팬케상인", "꿀빛 팬케왕"], "pantry18": ["면사리", "면봉술사", "꼬불면 대장"], "pantry19": ["김잎이", "김치칼잡이", "홍잎 김치장"], "pantry20": ["돼지콩", "삼겹포크", "불판 포크왕"], "pantry21": ["꼬꼬탄", "닭칼잡이", "불꽃 닭장군"], "pantry22": ["감자링", "포테뒤집개", "황금 감자셰프"], "pantry23": ["오렌찌", "오렌지검사", "감귤 검객"], "pantry24": ["슈림피", "해류창수", "홍각 해왕"], "pantry26": ["사과삐", "사과국자", "홍옥 셰프"], "pantry28": ["대파찌", "대파봉술사", "푸른 대파왕"], "pantry29": ["마늘몽", "마늘해머", "은빛 마늘왕"], "pasta": ["토면문", "토마촉수", "적광 면문어"], "peachCream": ["복숭이", "복숭크림", "도화 크림요정"], "peanutRice": ["땅콩링", "땅콩상인", "땅콩 보물왕"], "pepperRice": ["파프삐", "파프철퇴", "오색 볶음대장"], "pizza": ["피자링", "화덕도끼병", "홍염 화덕령"], "porcini": ["포르랑", "포르독아", "황림 포자랑"], "porkDumpling": ["만두돈", "포동만두", "한입 만두왕"], "porkKimchiRice": ["돈치몽", "김치꿀꿀", "불판 돼지왕"], "potatoCurry": ["감카미", "감자카레볼", "황금 카레장"], "potatoSoup": ["포타링", "포타보울", "햇살 수프왕"], "pudding": ["푸딩사", "카라멜사자", "황금당 사자왕"], "pumpkinSoup": ["펌키", "통호박", "호박등 대장"], "ramen": ["라멘링", "면창병", "염면 대장군"], "riceBowl": ["솥동이", "솥창수", "풍년 돌솥왕"], "ricecake": ["떡국사", "백설사자", "새해 백사왕"], "risotto": ["치쌀콩", "버섯주술사", "황금늪 포자술사"], "rootRoast": ["뿌리몽", "뿌리세이지", "숲속 뿌리왕"], "salmonGrill": ["살모링", "빙해해마", "설빙 엄니해마"], "salmonSushi": ["연초상", "연어검상", "북해 비늘상어"], "scallionPancake": ["파라온", "파잎창수", "녹풍 대선인"], "scallionRamen": ["대파둥", "송송라멘", "대파향 면왕"], "scarletPearl": ["홍주링", "홍옥비룡", "홍옥 캐비룡"], "seaweedRoll": ["노리링", "녹명닌자", "흑해 풍마"], "shrimpPasta": ["새토리", "토마토면", "새우면 권왕"], "shrimpRice": ["새우밥알", "웍돌이", "황금 웍대장"], "shrimpTempura": ["새우삐", "새우검객", "바삭 새우왕"], "soup": ["당구리", "당근수룡", "주홍 눈보라룡"], "soyRice": ["콩밥알", "새싹완두", "푸른콩 대장"], "spicyNoodles": ["장비비", "고추곤봉", "매운불 화염병"], "spinachEgg": ["시금찌", "시금셰프", "초록 잎새장"], "strawberryCake": ["베리슈", "베리뿔마", "딸기꽃 천마"], "strawberryCream": ["딸기몽", "크림베리", "생크림 공주"], "strawberryMilk": ["베리쥬", "딸기밀키", "딸기우유 선장"], "sushi": ["스시공", "스시쌍도", "대양 파도룡"], "sweetFritter": ["바삭마", "구마화술사", "자색 고구마왕"], "truffleBurger": ["트러번", "트러대검병", "흑향 버거왕"], "trufflePasta": ["송면문", "송로촉수", "검은숲 면크라켄"], "truffleRoast": ["송로링", "송로암흑병", "흑향 참철마"], "tteok": ["떡볶찌", "떡볶쌍검", "매운 떡장군"], "tunaRose": ["로즈핀", "로즈쌍검", "장미 쌍검어"], "weddingCake": ["웨딩벨", "웨딩사제", "순백 크림퀸"]});// 12/14 그림-이름 대조(Gemini) 교체
function foodMonsterName(id,grade=1){
 const names=foodNamesR10[id]||foodNamesR05[id]||foodMonsterNames[id]||unitNameForms[id];
 return names?names[grade>=6?2:grade>=3?1:0]:dish(id).name;
}
function cardUnitName(id,form=1){
 return foodMonsterName(id,Math.max(dish(id).highGrade||1,form||1));
}
// R05: eight individually packed 3-form atlases; visuals only.
const foodEvolutionR05=Object.freeze({"ramen":"ramen","pantry24":"shrimp","pantry27":"mushroom","pudding":"pudding","seaweedRoll":"seaweed","grilledTteok":"mochi","curryStew":"curry","salmonGrill":"salmon"});
const foodNamesR05=Object.freeze({"ramen":["라멘링","면무사","염면 대장군"],"pantry24":["슈림피","해류 창병","홍각 해왕"],"pantry27":["머쉬링","포자술사","균림 현자"],"pudding":["푸딩링","카라멜 메이지","황금당 군주"],"seaweedRoll":["노리링","녹영 닌자","흑해 풍마"],"grilledTteok":["떡보끼","쌍검 떡무사","화염 떡도깨비"],"curryStew":["카리팟","사막 검령","황사 성기사"],"salmonGrill":["살모링","빙해 사냥꾼","설빙 해왕"]});
// HQ R07: re-extracted approved original designs, 256x256 transparent frames.
const foodEvolutionHQ07=Object.assign(Object.create(null),{"ex01": "evo-hq-r08-ex01.webp", "ex02": "evo-hq-r08-ex02.webp", "ex03": "evo-hq-r08-ex03.webp", "ex04": "evo-hq-r08-ex04.webp", "ex05": "evo-hq-r08-ex05.webp", "ex27": "evo-hq-r08-ex27.webp", "ex29": "evo-hq-r08-ex29.webp", "ex30": "evo-hq-r08-ex30.webp", "ex31": "evo-hq-r08-ex31.webp", "ramen": "evo-hq-r07-ramen.webp", "kimchiRamen": "evo-hq-r08-kimchiRamen.webp", "kimchiRice": "evo-hq-r08-kimchiRice.webp", "scallionPancake": "evo-hq-r08-scallionPancake.webp", "burger": "evo-hq-r08-burger.webp", "cheeseBurger": "evo-hq-r08-cheeseBurger.webp", "truffleBurger": "evo-hq-r08-truffleBurger.webp", "strawberryCake": "evo-hq-r08-strawberryCake.webp", "thermidor": "evo-hq-r08-thermidor.webp", "pekingDuck": "evo-hq-r08-pekingDuck.webp", "blackRisotto": "evo-hq-r08-blackRisotto.webp", "wagyu": "evo-hq-r08-wagyu.webp", "blini": "evo-hq-r08-blini.webp", "bouillabaisse": "evo-hq-r08-bouillabaisse.webp", "bisqueRamen": "evo-hq-r08-bisqueRamen.webp", "imperialSoup": "evo-hq-r08-imperialSoup.webp", "lambCrown": "evo-hq-r08-lambCrown.webp", "porcini": "evo-hq-r08-porcini.webp", "tunaRose": "evo-hq-r08-tunaRose.webp", "goldCrab": "evo-hq-r08-goldCrab.webp", "foieOpera": "evo-hq-r08-foieOpera.webp", "azureDragon": "evo-hq-r08-azureDragon.webp", "eggRice": "evo-hq-r08-eggRice.webp", "omelet": "evo-hq-r08-omelet.webp", "bibimbap": "evo-hq-r08-bibimbap.webp", "curry": "evo-hq-r08-curry.webp", "bulgogi": "evo-hq-r08-bulgogi.webp", "tteok": "evo-hq-r08-tteok.webp", "kimbap": "evo-hq-r08-kimbap.webp", "sushi": "evo-hq-r08-sushi.webp", "soup": "evo-hq-r08-soup.webp", "pizza": "evo-hq-r08-pizza.webp", "pasta": "evo-hq-r08-pasta.webp", "cheese": "evo-hq-r08-cheese.webp", "pancake": "evo-hq-r08-pancake.webp", "gratin": "evo-hq-r08-gratin.webp", "fish": "evo-hq-r08-fish.webp", "ricecake": "evo-hq-r08-ricecake.webp", "risotto": "evo-hq-r08-risotto.webp", "salmonSushi": "evo-hq-r08-salmonSushi.webp", "caviarToast": "evo-hq-r08-caviarToast.webp", "trufflePasta": "evo-hq-r08-trufflePasta.webp", "salmonSteak": "evo-hq-r08-salmonSteak.webp", "riceBowl": "evo-hq-r08-riceBowl.webp", "friedEgg": "evo-hq-r08-friedEgg.webp", "steak": "evo-hq-r08-steak.webp", "roastCarrot": "evo-hq-r08-roastCarrot.webp", "onionRoast": "evo-hq-r07-onionRoast.webp", "tomatoSoup": "evo-hq-r07-tomatoSoup.webp", "flatbread": "evo-hq-r08-flatbread.webp", "pudding": "evo-hq-r08-pudding.webp", "cheeseToast": "evo-hq-r08-cheeseToast.webp", "grilledFish": "evo-hq-r08-grilledFish.webp", "seaweedRoll": "evo-hq-r08-seaweedRoll.webp", "grilledTteok": "evo-hq-r08-grilledTteok.webp", "spicyNoodles": "evo-hq-r08-spicyNoodles.webp", "curryStew": "evo-hq-r08-curryStew.webp", "rootRoast": "evo-hq-r08-rootRoast.webp", "salmonGrill": "evo-hq-r07-salmonGrill.webp", "caviarCanape": "evo-hq-r08-caviarCanape.webp", "truffleRoast": "evo-hq-r08-truffleRoast.webp", "pantry24": "evo-hq-r07-pantry24.webp", "pantry27": "evo-hq-r07-pantry27.webp", "hiddenTteok": "evo-hq-r08-hiddenTteok.webp", "scarletPearl": "evo-hq-r08-scarletPearl.webp"});
// Reviewed cells only. Numbers refer to the 4x3 ingredient atlas, arrays to
// original, unmodified images. A single pose keeps its identity at every tier.
const reusedFoodArt=Object.freeze({
 ex06:["art/reuse/actor-d2-06.webp", "art/reuse/actor-d3-06.webp"],
 ex07:["art/reuse/actor-c2-04.webp", "art/reuse/actor-c3-04.webp"],
 ex09:["art/reuse/actor-b2-13.webp", "art/reuse/actor-b3-13.webp"],
 ex10:["art/reuse/actor-c2-03.webp", "art/reuse/actor-c3-03.webp"],
 ex11:["art/reuse/actor-b2-12.webp", "art/reuse/actor-b3-12.webp"],
 ex15:["art/reuse/actor-b2-15.webp", "art/reuse/actor-b3-15.webp"],
 ex18:["art/reuse/actor-c2-05.webp", "art/reuse/actor-c3-05.webp"],
 ex19:["art/reuse/actor-c2-10.webp", "art/reuse/actor-c3-10.webp"],
 ex20:["art/reuse/ms_rabbit-01.webp"],
 ex21:["art/reuse/actor-c2-01.webp", "art/reuse/actor-c3-01.webp"],
 ex22:["art/reuse/actor-b2-06.webp", "art/reuse/actor-b3-06.webp"],
 ex26:["art/reuse/actor-b2-03.webp", "art/reuse/actor-b3-03.webp"],
 ex32:["art/reuse/actor-c2-14.webp", "art/reuse/actor-c3-14.webp"],
 ex33:["art/reuse/actor-b2-09.webp", "art/reuse/actor-b3-09.webp"],
 ex34:["art/reuse/actor-c2-08.webp", "art/reuse/actor-c3-08.webp"],
 ex35:["art/reuse/actor-d2-03.webp", "art/reuse/actor-d3-03.webp"],
 ex42:["art/reuse/actor-d2-05.webp", "art/reuse/actor-d3-05.webp"],
 ex44:["art/reuse/actor-b2-07.webp", "art/reuse/actor-b3-07.webp"],
 ex45:["art/reuse/actor-d2-01.webp", "art/reuse/actor-d3-01.webp"],
 ex48:["art/reuse/actor-c2-12.webp", "art/reuse/actor-c3-12.webp"],
 potatoSoup:["art/reuse/actor-d2-02.webp", "art/reuse/actor-d3-02.webp"],
 chiliEgg:["art/reuse/actor-b2-08.webp", "art/reuse/actor-b3-08.webp"],
 porkKimchiRice:["art/reuse/boar-01.webp"],
 soyRice:["art/reuse/bean-01.webp"],
 cornButter:["art/reuse/us_u12-01.webp"],
 mushroomPasta:["art/reuse/actor-b2-05.webp", "art/reuse/actor-b3-05.webp"],
 strawberryMilk:["art/reuse/us_u01-01.webp"],
 strawberryCream:["art/reuse/cupcake-01.webp"],
 peachCream:["art/reuse/icecream-01.webp"],
 creamCake:["art/reuse/us_u48-01.webp"],
 berryMuffin:["art/reuse/us_u03-01.webp"],
 coffeeLatte:["art/reuse/us_u17-01.webp"],
 melonPunch:["art/reuse/ms_wmole-01.webp"],
 bananaMilk:["art/reuse/us_u21-01.webp"],
 mixedJuice:["art/reuse/us_u49-01.webp"],
 hallabongMilk:["art/reuse/us_u52-01.webp"],
 mushroomRisotto:["art/reuse/actor-b2-02.webp", "art/reuse/actor-b3-02.webp"],
 herbMushroom:["art/reuse/ms_tmush-01.webp"],
 mushroomSoup:["art/reuse/actor-d2-09.webp", "art/reuse/actor-d3-09.webp"],
 kimchiPancake:["art/reuse/actor-d2-08.webp", "art/reuse/actor-d3-08.webp"],
 shrimpRice:["art/reuse/actor-c2-15.webp", "art/reuse/actor-c3-15.webp"],
 cheeseKimchiRice:["art/reuse/actor-d2-07.webp", "art/reuse/actor-d3-07.webp"],
 garlicPork:["art/reuse/actor-c2-11.webp", "art/reuse/actor-c3-11.webp"],
 cucumberRoll:["art/reuse/actor-c2-16.webp", "art/reuse/actor-c3-16.webp"],
 honeyRiceCake:["art/reuse/hbear-01.webp"],
 octopusRice:["art/reuse/moct-01.webp"],
 pumpkinSoup:["art/reuse/ms_pcat-01.webp"],
 spinachEgg:["art/reuse/us_u20-01.webp"],
 onion:["art/reuse/actor-b2-11.webp", "art/reuse/actor-b3-11.webp"],
 abaloneMoon:25,
 pantry18:18,
 pantry19:19,
 pantry20:20,
 pantry21:21,
 pantry22:22,
 pantry23:23,
 pantry26:26,
 pantry28:28,
 pantry29:29,
 ex08:["art/reuse/actor-c2-07.webp", "art/reuse/actor-c3-07.webp"],
 ex16:["art/reuse/actor-c2-02.webp", "art/reuse/actor-c3-02.webp"],
 ex25:["art/reuse/actor-c2-06.webp", "art/reuse/actor-c3-06.webp"],
 ex38:["art/reuse/actor-b2-04.webp", "art/reuse/actor-b3-04.webp"],
 ex46:["art/reuse/us_u43-01.webp"],
 ex47:["art/reuse/us_u53-01.webp"],
 scallionRamen:["art/reuse/actor-b2-01.webp", "art/reuse/actor-b3-01.webp"],
 shrimpPasta:["art/reuse/actor-d2-04.webp", "art/reuse/actor-d3-04.webp"],
 lemonFish:["art/reuse/actor-b2-16.webp", "art/reuse/actor-b3-16.webp"],
 kimchiStew:["art/reuse/actor-c2-09.webp", "art/reuse/actor-c3-09.webp"],
 potatoCurry:["art/reuse/actor-c2-13.webp", "art/reuse/actor-c3-13.webp"],
 shrimpTempura:24,
 chickenRice:["art/reuse/us_u09-01.webp"],
 ex12:["art/reuse/mbear-01.webp"],
 porkDumpling:["art/reuse/ms_pboar-01.webp"],
});
const assignedIngredients=new Set(Object.values(reusedFoodArt).filter(Number.isInteger));
globalThis.foodArtUsesIngredient=id=>assignedIngredients.has(id);
// Temporary hold only. Install art/arena/<id>.webp (1 x 3) and
// change that ID to false. No save migration or pool edits are needed.
const artHold=Object.freeze({
 abaloneGarlic:true,
 abalonePorridge:true,
 abaloneRamen:true,
 almondCookie:true,
 braisedTofu:true,
 brownie:true,
 butterCookie:true,
 butterPotato:true,
 cabbagePancake:true,
 cheesePotato:true,
 cheeseRamen:true,
 chickenCurry:true,
 chickenPotatoCurry:true,
 clamNoodles:true,
 cornSoup:true,
 crabSoup:true,
 duckRice:true,
 eggKimchiRice:true,
 eggRamen:true,
 eggplantRice:true,
 ex13:true,
 ex14:true,
 ex17:true,
 ex23:true,
 ex24:true,
 ex28:true,
 ex36:true,
 ex37:true,
 ex39:true,
 ex40:true,
 ex41:true,
 ex43:true,
 fruitSmoothie:true,
 garlicBread:true,
 garlicChicken:true,
 garlicShrimp:true,
 grapePunch:true,
 kimchiCheeseRamen:true,
 lambOnion:true,
 lobsterButter:true,
 lobsterSeaRamen:true,
 mangoRice:true,
 mapoTofu:true,
 oliveBread:true,
 pantry25:true,
 peanutRice:true,
 pepperRice:true,
 pineRice:true,
 porkGukbap:true,
 porkRamen:true,
 seaRamen:true,
 seafoodPancake:true,
 seafoodRisotto:true,
 shrimpRamen:true,
 shrimpSushi:true,
 squidFry:true,
 sweetFritter:true,
 tunaSushi:true,
 weddingCake:true,
 yamLatte:true,
});
globalThis.foodArtPending=id=>artHold[id]===true;
for(const [id,pending] of Object.entries(artHold)){
 if(!pending)foodEvolutionHQ07[id]='art/arena/'+id+'.webp';
}
function reusedPortrait(id,grade){
 const frames=reusedFoodArt[id];
 const row=grade>=6?2:grade>=3?1:0;
 const bg=typeof frames==='number'?ingredientAtlasStyle(frames):
  'background-image:url('+frames[Math.min(row,frames.length-1)]+');background-position:center;background-size:contain;';
 return '<span class="piece dishArt cookedActor evoActor form'+(row?3:2)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;image-rendering:auto;'+bg+'background-repeat:no-repeat"></span>';
}
// Pixel atlases are opt-in per verified species; preserve original art for future cosmetic skins.
const foodPixelAtlases=Object.freeze({});
function foodEvolutionArt(id,grade,appearance='default'){
 if(Object.hasOwn(reusedFoodArt,id))return reusedPortrait(id,grade);
 const secret=!foodEvolutionHQ07[id]&&globalThis.highKitchen?.portrait(id);if(secret)return secret;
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
 if(Object.hasOwn(reusedFoodArt,r.id))return '<div class="summonPreview"><span>'+summonedArt(r,grade)+'<small>★'+grade+' '+foodMonsterName(r.id,grade)+'</small></span></div>';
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
