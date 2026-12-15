# 조합 검토

기본 조미료와 물은 공통이다. 합성은 앞 요리 중 같은 종류 두 장을 사용한다. 속성은 조리 열원 또는 캐릭터의 무기 테마다. [그림 검수표](../dedup_1214/mapping.csv)와 같은 ID를 쓴다. 재료 규칙은 요리명의 핵심 식재료와 찬 음료의 불 속성을 검사한다. 원화의 미적 적합성은 자동 판정하지 않는다.

|재료 또는 합성 원본|결과|★|조건|최종형 · 무기 · 속성 · 범위|판정|수정|
|---|---|---:|---|---|---|---|
|우유 푸딩 / 오므라이스 / 달걀프라이|몽젤 (gJelly)|1|★2 두 장 합성|꿈별 몽젤 · spirit P · magic · world|규칙 통과|—|
|생선구이 / 흰살 초밥 / 생선전|고글 백호 (gTiger)|3|★2 두 장 합성|월광 백호 · claw I · ice · world|규칙 통과|—|
|소고기 스테이크 / 불고기 / 카레라이스|철판 흑룡 (gDragon)|3|★2 두 장 합성|흑염 초코룡 · breath D · fire · world|규칙 통과|초코 흑룡 → 철판 흑룡|
|가래떡 구이 / 떡볶이 / 달걀볶음밥|찹쌀 해태 (gCloud)|2|★2 두 장 합성|천궁 해태 · charge W · holy · world|규칙 통과|크림 해태 → 찹쌀 해태|
|라면 면 + 고추장|라면 (ramen)|3|필수 재료 포함|염면 대장군 · spear R · fire · line|규칙 통과|—|
|쌀 + 김치|김치볶음밥 (kimchiRice)|5|필수 재료 포함|홍련 솥전사 · blunt/magic R · fire · blast|규칙 통과|—|
|콩 + 쌀|고소한 콩밥 (soyRice)|2|필수 재료 포함|흑콩 왕관술사 · magic/spirit W · nature · fan|규칙 통과|콩밥 → 고소한 콩밥|
|문어 + 쌀|문어솥밥 (octopusRice)|5|필수 재료 포함|가마솥 문어왕 · magic/spirit V · magic · cross|규칙 통과|—|
|꿀 + 떡|꿀떡 (honeyRiceCake)|3|필수 재료 포함|황금 꿀떡룡 · magic W · holy · zone|규칙 통과|—|
|밀가루 + 소고기|햄버거 (burger)|5|필수 재료 포함|강철번 철권왕 · fist Y · earth · strike|규칙 통과|—|
|랍스터×4 + 치즈|랍스터 테르미도르 (thermidor)|8|포카드|홍염 갑각제 · claw R · fire · strike|규칙 통과|—|
|오리고기×4 + 양파|북경오리 (pekingDuck)|6|포카드|홍풍 비천왕 · gust G · nature · fan|규칙 통과|—|
|트러플×3 + 쌀×2|흑송로 솥 리소토 (blackRisotto)|7|풀하우스|흑립 대지저 · charge G · nature · zone|규칙 통과|흑트러플 리소토 → 흑송로 솥 리소토|
|소고기×3 + 버섯×2|와규 스테이크 (wagyu)|7|풀하우스|화산 우마왕 · charge R · fire · line|규칙 통과|—|
|캐비어×3 + 밀가루×2|캐비어 블리니 (blini)|6|풀하우스|흑진 유성호 · dart D · water · strike|규칙 통과|fire → water|
|랍스터×4 + 라면 면|랍스터 비스크 라멘 (bisqueRamen)|8|포카드|홍해 멸염룡 · breath Y · earth · line|규칙 통과|—|
|전복×4 + 닭고기|불도장 (imperialSoup)|6|포카드|천화 불룡왕 · breath O · fire · blast|규칙 통과|—|
|양고기×5|램 크라운 (lambCrown)|7|파이브카드|금관 돌진왕 · charge G · nature · strike|규칙 통과|허브 램 크라운 → 램 크라운|
|참치×5|참치 장미 사시미 (tunaRose)|6|파이브카드|장미 쌍검어 · twin R · water · cross|규칙 통과|fire → water|
|꽃게×5|황금 게찜 (goldCrab)|6|파이브카드|황금 패왕게 · claw Y · holy · world|규칙 통과|—|
|전복×5|달빛 전복 (abaloneMoon)|6|파이브카드|달빛 자개여우 · spirit P · water · world|규칙 통과|—|
|캐비어×5|홍옥 캐비어 연회 (scarletPearl)|8|파이브카드|홍옥 캐비룡 · magic R · fire · world|규칙 통과|—|
|쌀 + 달걀|달걀볶음밥 (eggRice)|5|필수 재료 포함|햇살 번개령 · blunt/spirit Y · earth · ring|규칙 통과|—|
|소고기 + 양파|불고기 (bulgogi)|5|필수 재료 포함|홍련 철권 · blunt/fist B · earth · ring|규칙 통과|—|
|떡 + 고추장|떡볶이 (tteok)|3|필수 재료 포함|매운 떡장군 · twin/gust R · fire · fan|규칙 통과|—|
|쌀 + 생선|흰살 초밥 (sushi)|5|필수 재료 포함|대양 파도룡 · twin/gust I · ice · fan|규칙 통과|초밥 → 흰살 초밥|
|당근 + 우유|당근수프 (soup)|3|필수 재료 포함|주홍 눈보라룡 · magic/gust O · fire · zone|규칙 통과|—|
|밀가루 + 토마토|토마토 파스타 (pasta)|5|필수 재료 포함|적광 면문어 · spear O · fire · line|규칙 통과|—|
|달걀 + 치즈|치즈오믈렛 (cheese)|3|필수 재료 포함|황금알 철퇴수 · blunt/charge Y · earth · blast|규칙 통과|—|
|생선 + 달걀|생선전 (fish)|5|필수 재료 포함|파도 폭풍왕 · blunt/gust I · ice · fan|규칙 통과|—|
|떡 + 달걀|떡국 (ricecake)|5|필수 재료 포함|새해 백사왕 · magic W · holy · zone|규칙 통과|—|
|쌀 + 연어|연어초밥 (salmonSushi)|3|필수 재료 포함|북해 비늘상어 · magic S · water · strike|규칙 통과|—|
|연어 + 양파|연어 스테이크 (salmonSteak)|3|필수 재료 포함|홍련 연어창 · spear I · ice · line|규칙 통과|—|
|쌀×2|솥밥 (riceBowl)|3|페어 이상|풍년 돌솥왕 · magic/spirit W · holy · ring|규칙 통과|—|
|달걀×2|달걀프라이 (friedEgg)|5|페어 이상|골든에그 비조 · blunt/charge Y · earth · blast|규칙 통과|—|
|소고기×2|소고기 스테이크 (steak)|5|페어 이상|화산 철권 · fist B · earth · ring|규칙 통과|—|
|당근×2|당근구이 (roastCarrot)|3|페어 이상|포레스트 캐롯로드 · spear O · fire · line|규칙 통과|—|
|양파×2|구운 양파 (onionRoast)|3|페어 이상|월영 구미호 · twin/claw V · magic · fan|규칙 통과|—|
|토마토×2|토마토 수프 (tomatoSoup)|5|페어 이상|용암 현무 · charge R · fire · zone|규칙 통과|—|
|밀가루×2|플랫브레드 (flatbread)|4|페어 이상|바삭 밀망치 · blunt Y · earth · ring|규칙 통과|—|
|우유×2|우유 푸딩 (pudding)|5|페어 이상|황금당 사자왕 · magic W · holy · strike|규칙 통과|—|
|치즈×2|구운 치즈칩 (cheeseToast)|5|페어 이상|황금 치즈룡 · sword Y · earth · fan|규칙 통과|치즈 토스트 → 구운 치즈칩|
|생선×2|생선구이 (grilledFish)|4|페어 이상|파도 지느러미 · gust/breath I · ice · fan|규칙 통과|—|
|김×2|바삭 김부각 (seaweedRoll)|4|페어 이상|흑해 풍마 · sword G · nature · fan|규칙 통과|김주먹밥 → 바삭 김부각|
|떡×2|가래떡 구이 (grilledTteok)|5|페어 이상|화염 떡도깨비 · twin/spirit R · fire · blast|규칙 통과|떡구이 → 가래떡 구이|
|고추장×2|고추장 볶음소스 (spicyNoodles)|5|페어 이상|매운불 화염병 · spear R · fire · line|규칙 통과|고추장 비빔국수 → 고추장 볶음소스|
|카레가루×2|카레 스튜 (curryStew)|5|페어 이상|황사 철갑병 · blunt/sword Y · fire · zone|규칙 통과|—|
|판타지 뿌리×2|판타지 뿌리구이 (rootRoast)|5|페어 이상|숲속 뿌리왕 · magic G · nature · zone|규칙 통과|—|
|연어×2|구운 연어 (salmonGrill)|4|페어 이상|설빙 엄니해마 · frost/frost I · ice · strike|규칙 통과|—|
|캐비어×2|캐비어 한입 (caviarCanape)|5|페어 이상|진주 천궁수 · bow D · water · line|규칙 통과|캐비어 카나페 → 캐비어 한입 · fire → water|
|트러플×2|트러플구이 (truffleRoast)|7|페어 이상|흑향 참철마 · sword D · nature · fan|규칙 통과|—|
|감자×2|감자구이 (pantry22)|4|페어 이상|불가마 감자왕 · magic O · fire · zone|규칙 통과|—|
|새우×2|새우구이 (pantry24)|4|페어 이상|홍각 해왕 · spear I · ice · strike|규칙 통과|—|
|버섯×2|버섯구이 (pantry27)|4|페어 이상|균림 현자 · magic G · nature · strike|규칙 통과|—|
|쌀 + 소고기 + 양파|소고기 덮밥 (ex01)|6|필수 재료 포함|불갈기 검왕 · sword B · earth · strike|규칙 통과|—|
|쌀 + 달걀 + 김|달걀 김밥 (ex02)|6|필수 재료 포함|황금달 무녀 · magic G · nature · strike|규칙 통과|—|
|떡 + 고추장 + 치즈|치즈 떡볶이 (ex03)|7|필수 재료 포함|백열 불꽃장창 · spear R · fire · blast|규칙 통과|—|
|생선 + 고추장 + 양파|매운 생선구이 (ex04)|6|필수 재료 포함|홍련 창가시어 · dart I · fire · zone|규칙 통과|—|
|달걀 + 토마토 + 양파|토마토 달걀볶음 (ex05)|6|필수 재료 포함|여명 화염두꺼비 · blunt R · fire · line|규칙 통과|—|
|쌀 + 치즈 + 김|치즈 주먹밥 (ex08)|3|필수 재료 포함|황금 누룽기사 · magic/spirit W · holy · ring|규칙 통과|—|
|판타지 뿌리 + 우유 + 양파|뿌리 수프 (ex18)|4|필수 재료 포함|뿌리숲 현무 · magic/gust G · nature · zone|규칙 통과|—|
|연어 + 우유 + 양파|연어 크림수프 (ex22)|7|필수 재료 포함|연어빛 천익왕 · magic/gust S · water · zone|규칙 통과|—|
|캐비어 + 달걀 + 밀가루|캐비어 달걀 카나페 (ex27)|6|필수 재료 포함|별알 성호 · magic V · magic · strike|규칙 통과|—|
|캐비어 + 밀가루 + 우유|캐비어 크림 파스타 (ex29)|6|필수 재료 포함|은하 유성술사 · magic V · magic · line|규칙 통과|—|
|캐비어 + 연어 + 김|캐비어 연어롤 (ex30)|6|필수 재료 포함|소용돌이 군주 · magic W · holy · cross|규칙 통과|—|
|트러플 + 쌀 + 치즈|트러플 리소토 (ex31)|6|필수 재료 포함|흑림 파계자 · magic V · nature · strike|규칙 통과|—|
|트러플 + 소고기 + 양파|트러플 스테이크 (ex33)|6|필수 재료 포함|숯불 송로호 · sword D · nature · strike|규칙 통과|—|
|소고기 + 생선 + 트러플 + 쌀|산해진미 솥밥 (ex44)|5|필수 재료 포함|산해 가마왕 · magic/spirit V · magic · ring|규칙 통과|—|
|연어 + 캐비어 + 트러플 + 쌀 + 김|별빛 궁전 연어 정찬 (ex45)|6|로열|별연어 구미호 · sword S · holy · world|규칙 통과|—|
|소고기 + 트러플 + 캐비어 + 밀가루 + 치즈|흑룡 트러플 만찬 (ex46)|8|로열|흑야 멸룡왕 · breath D · fire · world|규칙 통과|—|
|캐비어 + 트러플 + 우유 + 달걀 + 치즈|해태 진주 크림 코스 (ex47)|6|로열|서광 해태 · charge W · holy · world|규칙 통과|—|
|쌀 + 소고기 + 연어 + 캐비어 + 트러플|천상 오색 궁중상 (ex48)|8|로열|오색 만찬룡 · magic/cannon Y · fire · world|규칙 통과|—|
|라면 면 + 고추장 + 김치|김치라면 (kimchiRamen)|6|필수 재료 포함|홍염 관통자 · spear R · fire · line|규칙 통과|—|
|닭고기 + 쌀 + 달걀|닭고기 달걀 덮밥 (chickenRice)|3|필수 재료 포함|숯불 닭밥대장 · magic/spirit Y · earth · blast|규칙 통과|닭고기 덮밥 → 닭고기 달걀 덮밥|
|쌀 + 카레가루 + 감자|감자 카레 (potatoCurry)|3|필수 재료 포함|황금 감자곰 · blunt Y · fire · zone|규칙 통과|—|
|대파 + 밀가루 + 달걀|파전 (scallionPancake)|6|필수 재료 포함|녹풍 대선인 · magic R · fire · blast|규칙 통과|—|
|밀가루 + 소고기 + 치즈|치즈버거 (cheeseBurger)|6|필수 재료 포함|황금 파쇄권 · fist Y · earth · ring|규칙 통과|—|
|밀가루 + 소고기 + 치즈 + 트러플|트러플 치즈버거 (truffleBurger)|7|필수 재료 포함|흑향 버거왕 · magic D · nature · strike|규칙 통과|—|
|밀가루 + 달걀 + 생크림 + 딸기|딸기 케이크 (strawberryCake)|6|필수 재료 포함|딸기꽃 천마 · dart P · magic · cross|규칙 통과|—|
|바지락 + 레몬 + 생선 + 김 + 캐비어|부야베스 (bouillabaisse)|7|스트레이트 플러시|대해 용왕 · gust B · water · fan|규칙 통과|earth → water|
|감자 + 양파 + 버섯 + 카레가루 + 트러플|포르치니 커리 (porcini)|6|스트레이트 플러시|황림 포자랑 · blunt Y · fire · zone|규칙 통과|earth → fire|
|생크림 + 버터 + 소고기 + 오리고기 + 치즈|오리 무스 오페라 (foieOpera)|8|스트레이트 플러시|밤하늘 익왕 · magic W · magic · world|규칙 통과|푸아그라 오페라 → 오리 무스 오페라|
|오징어 + 참치 + 새우 + 김 + 랍스터|청룡 해물연회 (azureDragon)|8|스트레이트 플러시|창천 용제 · breath B · water · world|규칙 통과|—|
|쌀 + 달걀 + 토마토|오므라이스 (omelet)|6|필수 재료 포함|황금 익갑병 · blunt/spirit Y · earth · ring|규칙 통과|—|
|쌀 + 당근 + 고추장|고추장 비빔밥 (bibimbap)|6|필수 재료 포함|오색 천뢰술사 · magic/cannon Y · earth · blast|규칙 통과|비빔밥 → 고추장 비빔밥|
|쌀 + 카레가루 + 양파|카레라이스 (curry)|6|필수 재료 포함|황사 파갑왕 · blunt Y · fire · ring|규칙 통과|—|
|쌀 + 김 + 당근|당근 김밥 (kimbap)|6|필수 재료 포함|청해 김해룡 · sword G · nature · fan|규칙 통과|김밥 → 당근 김밥|
|밀가루 + 토마토 + 치즈|마르게리타 피자 (pizza)|6|필수 재료 포함|홍염 화덕령 · blunt/spirit R · fire · blast|규칙 통과|—|
|밀가루 + 달걀 + 우유|팬케이크 (pancake)|4|필수 재료 포함|꿀빛 팬케왕 · magic Y · earth · strike|규칙 통과|—|
|우유 + 치즈 + 양파|양파 치즈 그라탱 (gratin)|6|필수 재료 포함|백열 양파왕 · blunt Y · earth · blast|규칙 통과|—|
|쌀 + 치즈 + 양파|치즈 리소토 (risotto)|4|필수 재료 포함|황금늪 포자술사 · magic Y · earth · strike|규칙 통과|—|
|밀가루 + 캐비어 + 치즈|캐비어 토스트 (caviarToast)|4|필수 재료 포함|흑야 빛의사제 · magic D · fire · strike|규칙 통과|—|
|밀가루 + 트러플 + 우유|트러플 파스타 (trufflePasta)|6|필수 재료 포함|검은숲 면크라켄 · spear B · nature · line|규칙 통과|—|
|떡 + 고추장 + 달걀|즉석떡볶이 (hiddenTteok)|6|떡볶이★2~8 + 달걀★1|화산 대마도사 · magic Y · fire · blast|규칙 통과|earth → fire|
|닭고기 + 마늘|마늘 닭구이 (garlicChicken)|5|필수 재료 포함|불마늘 흑봉 · fist B · earth · strike|규칙 통과|—|
|오리고기 + 쌀|오리덮밥 (duckRice)|2|필수 재료 포함|훈제 날개장군 · magic/spirit B · earth · strike|규칙 통과|—|
|포도 + 수박|수박 포도화채 (grapePunch)|5|필수 재료 포함|자줏빛 포도왕 · magic V · ice · zone|규칙 통과|—|
|연어 + 카레가루 + 쌀|연어 카레 (ex24)|4|필수 재료 포함|노을 카레룡 · spear/breath S · fire · ring|규칙 통과|—|
|트러플 + 떡 + 치즈|송로 향 떡구이 (ex36)|6|필수 재료 포함|먹구름 떡해태 · twin/spirit D · nature · strike|규칙 통과|트러플 떡구이 → 송로 향 떡구이|
|연어 + 트러플 + 밀가루 + 우유|왕실 연어 파이 (ex40)|6|필수 재료 포함|황금결 연어봉 · magic Y · earth · blast|규칙 통과|—|
|라면 면 + 고추장 + 치즈 + 김치|김치치즈라면 (kimchiCheeseRamen)|6|필수 재료 포함|용암 면룡왕 · spear R · fire · line|규칙 통과|—|
|쌀 + 카레가루 + 닭고기|치킨 카레 (chickenCurry)|3|필수 재료 포함|황금 카레봉황 · blunt Y · fire · ring|규칙 통과|—|
|쌀 + 카레가루 + 닭고기 + 감자|치킨 감자 카레 (chickenPotatoCurry)|5|필수 재료 포함|금빛 감자비룡 · blunt Y · fire · blast|규칙 통과|—|
|오렌지 + 사과 + 우유|사과 오렌지 우유 스무디 (fruitSmoothie)|4|필수 재료 포함|무지개 밀키린 · magic O · ice · zone|규칙 통과|—|
|라면 면 + 고추장 + 새우 + 오징어|해물라면 (seaRamen)|6|필수 재료 포함|푸른 면해룡 · spear S · water · line|규칙 통과|—|
|감자 + 밀가루|회오리감자 (swirlPotato)|2|필수 재료 포함|폭풍 회오리왕 · gust O · earth · ring|규칙 통과|—|
|감자 + 토마토|감자튀김 (frenchFries)|2|필수 재료 포함|황금 튀김장군 · dart R · fire · line|규칙 통과|—|
|옥수수 + 치즈|버터 옥수수구이 (butterCornGrill)|2|필수 재료 포함|버터콘 사령관 · cannon Y · holy · blast|규칙 통과|—|
|옥수수 + 쌀|팝콘 (popcorn)|2|필수 재료 포함|폭죽 팝콘왕 · cannon P · fire · blast|규칙 통과|—|
|고추장 + 밀가루|고추튀김 (chiliFry)|2|필수 재료 포함|홍염 고추무사 · fist R · fire · strike|규칙 통과|—|
|버섯 + 닭고기|버섯꼬치 (mushSkewer)|2|필수 재료 포함|숲의 꼬치대장 · spear G · earth · line|규칙 통과|—|
|토마토 + 치즈|토마토 카프레제 (caprese)|2|필수 재료 포함|카프레제 성기사 · spear W · holy · cross|규칙 통과|—|

## 원화 대기 레시피의 대체 결과

재료가 결정하는 메뉴 이름을 유지한다. 전투에서는 확정된 대체 캐릭터의 등급·무기·속성을 사용한다. 보류 ID로 새 카드를 지급하지 않는다.

|재료|완성 메뉴|대체 캐릭터|속성|판정|수정|
|---|---|---|---|---|---|
|돼지고기 + 마늘|마늘 돼지고기구이 (garlicPork)|홍련 철권 (bulgogi)|earth|재료 규칙 통과|메뉴명 보존|
|감자 + 우유|감자수프 (potatoSoup)|주홍 눈보라룡 (soup)|fire|재료 규칙 통과|메뉴명 보존|
|오렌지 + 사과|사과 오렌지주스 (mixedJuice)|무지개 밀키린 (fruitSmoothie)|ice|재료 규칙 통과|메뉴명 보존|
|버섯 + 우유|버섯수프 (mushroomSoup)|주홍 눈보라룡 (soup)|fire|재료 규칙 통과|메뉴명 보존|
|딸기 + 우유|딸기우유 (strawberryMilk)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|딸기 + 생크림|딸기 크림컵 (strawberryCream)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|옥수수 + 버터|버터 옥수수 (cornButter)|황금알 철퇴수 (cheese)|earth|재료 규칙 통과|메뉴명 보존|
|고추 + 달걀|고추 달걀볶음 (chiliEgg)|골든에그 비조 (friedEgg)|earth|재료 규칙 통과|메뉴명 보존|
|시금치 + 달걀|시금치 달걀말이 (spinachEgg)|황금 익갑병 (omelet)|earth|재료 규칙 통과|메뉴명 보존|
|호박 + 우유|호박 수프 (pumpkinSoup)|주홍 눈보라룡 (soup)|fire|재료 규칙 통과|메뉴명 보존|
|바나나 + 우유|바나나우유 (bananaMilk)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|레몬 + 생선|레몬 생선구이 (lemonFish)|파도 지느러미 (grilledFish)|ice|재료 규칙 통과|메뉴명 보존|
|복숭아 + 생크림|복숭아 크림 (peachCream)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|수박 + 우유|수박화채 (melonPunch)|자줏빛 포도왕 (grapePunch)|ice|재료 규칙 통과|메뉴명 보존|
|커피콩 + 우유|카페라테 (coffeeLatte)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|한라봉 + 우유|한라봉 셰이크 (hallabongMilk)|무지개 밀키린 (fruitSmoothie)|ice|재료 규칙 통과|메뉴명 보존|
|허브 + 버섯|허브 버섯구이 (herbMushroom)|숲속 뿌리왕 (rootRoast)|nature|재료 규칙 통과|메뉴명 보존|
|밀가루 + 새우|새우튀김 (shrimpTempura)|홍각 해왕 (pantry24)|ice|재료 규칙 통과|메뉴명 보존|
|양파 + 치즈|양파수프 (onion)|주홍 눈보라룡 (soup)|fire|재료 규칙 통과|메뉴명 보존|
|라면 면×2|라면사리 (pantry18)|염면 대장군 (ramen)|fire|재료 규칙 통과|메뉴명 보존|
|김치×2|볶음김치 (pantry19)|홍련 솥전사 (kimchiRice)|fire|재료 규칙 통과|메뉴명 보존|
|돼지고기×2|돼지고기구이 (pantry20)|홍련 철권 (bulgogi)|earth|재료 규칙 통과|메뉴명 보존|
|닭고기×2|닭구이 (pantry21)|화산 철권 (steak)|earth|재료 규칙 통과|메뉴명 보존|
|오렌지×2|오렌지주스 (pantry23)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|사과×2|사과주스 (pantry26)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|대파×2|대파구이 (pantry28)|월영 구미호 (onionRoast)|magic|재료 규칙 통과|메뉴명 보존|
|마늘×2|통마늘 오븐구이 (pantry29)|월영 구미호 (onionRoast)|magic|재료 규칙 통과|마늘 닭구이와 구별|
|당근 + 밀가루 + 달걀|당근 팬케이크 (ex06)|꿀빛 팬케왕 (pancake)|earth|재료 규칙 통과|메뉴명 보존|
|우유 + 카레가루 + 당근|우유 카레 (ex07)|황사 파갑왕 (curry)|fire|재료 규칙 통과|메뉴명 보존|
|판타지 뿌리 + 밀가루 + 달걀|뿌리 채소전 (ex09)|숲속 뿌리왕 (rootRoast)|nature|재료 규칙 통과|메뉴명 보존|
|밀가루 + 고추장 + 토마토|매콤 비빔면 (ex10)|매운불 화염병 (spicyNoodles)|fire|재료 규칙 통과|메뉴명 보존|
|토마토 + 생선 + 양파|토마토 생선 스튜 (ex11)|용암 현무 (tomatoSoup)|fire|재료 규칙 통과|메뉴명 보존|
|우유 + 떡 + 쌀|우유 찹쌀떡 (ex12)|새해 백사왕 (ricecake)|holy|재료 규칙 통과|메뉴명 보존|
|밀가루 + 카레가루 + 소고기|카레 빵 (ex15)|황사 파갑왕 (curry)|fire|재료 규칙 통과|메뉴명 보존|
|밀가루 + 김 + 치즈|김 치즈 크래커 (ex16)|황금알 철퇴수 (cheese)|earth|재료 규칙 통과|메뉴명 보존|
|떡 + 토마토 + 고추장|떡 꼬치 (ex19)|화염 떡도깨비 (grilledTteok)|fire|재료 규칙 통과|메뉴명 보존|
|당근 + 달걀 + 오이|당근 달걀 샐러드 (ex20)|포레스트 캐롯로드 (roastCarrot)|fire|재료 규칙 통과|우유 → 오이 (재료 30종 실험판은 토마토)|
|연어 + 쌀 + 김|연어 김말이 (ex21)|흑해 풍마 (seaweedRoll)|nature|재료 규칙 통과|메뉴명 보존|
|연어 + 치즈 + 토마토|연어 치즈구이 (ex25)|홍련 연어창 (salmonSteak)|ice|재료 규칙 통과|메뉴명 보존|
|연어 + 달걀 + 쌀|연어 달걀 초밥 (ex26)|북해 비늘상어 (salmonSushi)|water|재료 규칙 통과|메뉴명 보존|
|트러플 + 달걀 + 우유|트러플 오믈렛 (ex32)|황금 익갑병 (omelet)|earth|재료 규칙 통과|메뉴명 보존|
|트러플 + 우유 + 판타지 뿌리|트러플 크림수프 (ex34)|주홍 눈보라룡 (soup)|fire|재료 규칙 통과|메뉴명 보존|
|트러플 + 밀가루 + 치즈|트러플 피자 (ex35)|홍염 화덕령 (pizza)|fire|재료 규칙 통과|메뉴명 보존|
|트러플 + 캐비어 + 밀가루 + 치즈|트러플 캐비어 카나페 (ex38)|진주 천궁수 (caviarCanape)|water|재료 규칙 통과|메뉴명 보존|
|트러플 + 치즈 + 우유 + 밀가루|트러플 치즈 퐁뒤 (ex42)|황금알 철퇴수 (cheese)|earth|재료 규칙 통과|메뉴명 보존|
|라면 면 + 고추장 + 대파|대파라면 (scallionRamen)|염면 대장군 (ramen)|fire|재료 규칙 통과|메뉴명 보존|
|쌀 + 김치 + 돼지고기|돼지고기 김치볶음밥 (porkKimchiRice)|홍련 솥전사 (kimchiRice)|fire|재료 규칙 통과|메뉴명 보존|
|김치 + 돼지고기 + 대파|돼지고기 김치찌개 (kimchiStew)|황사 철갑병 (curryStew)|fire|재료 규칙 통과|메뉴명 보존|
|쌀 + 새우 + 달걀|새우볶음밥 (shrimpRice)|오색 천뢰술사 (bibimbap)|earth|재료 규칙 통과|메뉴명 보존|
|쌀 + 버섯 + 치즈|버섯 리소토 (mushroomRisotto)|황금늪 포자술사 (risotto)|earth|재료 규칙 통과|메뉴명 보존|
|김치 + 밀가루 + 달걀|김치전 (kimchiPancake)|녹풍 대선인 (scallionPancake)|fire|재료 규칙 통과|메뉴명 보존|
|밀가루 + 버섯 + 우유|버섯 크림 파스타 (mushroomPasta)|검은숲 면크라켄 (trufflePasta)|nature|재료 규칙 통과|메뉴명 보존|
|밀가루 + 새우 + 토마토|새우 토마토 파스타 (shrimpPasta)|적광 면문어 (pasta)|fire|재료 규칙 통과|메뉴명 보존|
|밀가루 + 돼지고기 + 양배추|돼지고기 양배추 만두 (porkDumpling)|홍련 철권 (bulgogi)|earth|재료 규칙 통과|메뉴명 보존|
|오이 + 쌀 + 김|오이 김초밥 (cucumberRoll)|흑해 풍마 (seaweedRoll)|nature|재료 규칙 통과|메뉴명 보존|
|블루베리 + 밀가루 + 달걀|블루베리 머핀 (berryMuffin)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|쌀 + 김치 + 달걀 + 치즈|치즈 김치볶음밥 (cheeseKimchiRice)|홍련 솥전사 (kimchiRice)|fire|재료 규칙 통과|메뉴명 보존|
|밀가루 + 달걀 + 생크림|생크림 케이크 (creamCake)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|감자 + 치즈|치즈 감자구이 (cheesePotato)|황금알 철퇴수 (cheese)|earth|재료 규칙 통과|메뉴명 보존|
|쌀 + 새우|새우초밥 (shrimpSushi)|대양 파도룡 (sushi)|ice|재료 규칙 통과|메뉴명 보존|
|전복 + 마늘|전복 마늘구이 (abaloneGarlic)|파도 지느러미 (grilledFish)|ice|재료 규칙 통과|메뉴명 보존|
|새우 + 마늘|마늘 새우구이 (garlicShrimp)|홍각 해왕 (pantry24)|ice|재료 규칙 통과|메뉴명 보존|
|밀가루 + 마늘|마늘빵 (garlicBread)|황금 치즈룡 (cheeseToast)|earth|재료 규칙 통과|메뉴명 보존|
|밀가루 + 버터|버터 쿠키 (butterCookie)|꿀빛 팬케왕 (pancake)|earth|재료 규칙 통과|메뉴명 보존|
|감자 + 버터|버터 감자구이 (butterPotato)|황금알 철퇴수 (cheese)|earth|재료 규칙 통과|메뉴명 보존|
|옥수수 + 우유|옥수수 수프 (cornSoup)|주홍 눈보라룡 (soup)|fire|재료 규칙 통과|메뉴명 보존|
|고구마 + 우유|고구마 라테 (yamLatte)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|고구마 + 밀가루|고구마튀김 (sweetFritter)|꿀빛 팬케왕 (pancake)|earth|재료 규칙 통과|메뉴명 보존|
|두부 + 양파|두부조림 (braisedTofu)|황사 철갑병 (curryStew)|fire|재료 규칙 통과|메뉴명 보존|
|배추 + 밀가루|배추전 (cabbagePancake)|녹풍 대선인 (scallionPancake)|fire|재료 규칙 통과|메뉴명 보존|
|가지 + 쌀|가지덮밥 (eggplantRice)|풍년 돌솥왕 (riceBowl)|holy|재료 규칙 통과|메뉴명 보존|
|양고기 + 양파|양고기 양파꼬치 (lambOnion)|화산 철권 (steak)|earth|재료 규칙 통과|메뉴명 보존|
|참치 + 쌀|참치초밥 (tunaSushi)|북해 비늘상어 (salmonSushi)|water|재료 규칙 통과|메뉴명 보존|
|오징어 + 밀가루|오징어튀김 (squidFry)|월영 구미호 (onionRoast)|magic|재료 규칙 통과|메뉴명 보존|
|바지락 + 밀가루|바지락 칼국수 (clamNoodles)|푸른 면해룡 (seaRamen)|water|재료 규칙 통과|메뉴명 보존|
|랍스터 + 버터|랍스터 버터구이 (lobsterButter)|홍각 해왕 (pantry24)|ice|재료 규칙 통과|메뉴명 보존|
|땅콩 + 쌀|땅콩밥 (peanutRice)|풍년 돌솥왕 (riceBowl)|holy|재료 규칙 통과|메뉴명 보존|
|올리브 + 밀가루|올리브 빵 (oliveBread)|바삭 밀망치 (flatbread)|earth|재료 규칙 통과|메뉴명 보존|
|전복×2|전복구이 (pantry25)|파도 지느러미 (grilledFish)|ice|재료 규칙 통과|메뉴명 보존|
|소고기 + 밀가루 + 양파|고기 만두 (ex13)|홍련 철권 (bulgogi)|earth|재료 규칙 통과|메뉴명 보존|
|생선 + 밀가루 + 당근|생선 만두 (ex14)|파도 폭풍왕 (fish)|ice|재료 규칙 통과|메뉴명 보존|
|쌀 + 토마토 + 치즈|토마토 리소토 (ex17)|황금늪 포자술사 (risotto)|earth|재료 규칙 통과|메뉴명 보존|
|연어 + 밀가루 + 달걀|연어 파이 (ex23)|홍련 연어창 (salmonSteak)|ice|재료 규칙 통과|메뉴명 보존|
|캐비어 + 판타지 뿌리 + 달걀|캐비어 뿌리전 (ex28)|진주 천궁수 (caviarCanape)|water|재료 규칙 통과|감자 없는 레시피에서 감자풍 표현 제거|
|연어 + 캐비어 + 쌀 + 김|황금 연어 캐비어 초밥 (ex37)|흑야 빛의사제 (caviarToast)|fire|재료 규칙 통과|메뉴명 보존|
|소고기 + 트러플 + 밀가루 + 달걀|왕실 비프 웰링턴 (ex39)|화산 철권 (steak)|earth|재료 규칙 통과|메뉴명 보존|
|생선 + 연어 + 캐비어 + 쌀|흑진주 해산물 정식 (ex41)|대양 파도룡 (sushi)|ice|재료 규칙 통과|메뉴명 보존|
|캐비어 + 연어 + 우유 + 밀가루|캐비어 연어 크림 타르트 (ex43)|흑야 빛의사제 (caviarToast)|fire|재료 규칙 통과|메뉴명 보존|
|라면 면 + 고추장 + 치즈|치즈라면 (cheeseRamen)|염면 대장군 (ramen)|fire|재료 규칙 통과|메뉴명 보존|
|라면 면 + 고추장 + 달걀|달걀라면 (eggRamen)|염면 대장군 (ramen)|fire|재료 규칙 통과|메뉴명 보존|
|라면 면 + 고추장 + 돼지고기|돼지고기 라면 (porkRamen)|매운불 화염병 (spicyNoodles)|fire|재료 규칙 통과|메뉴명 보존|
|라면 면 + 고추장 + 새우|새우라면 (shrimpRamen)|염면 대장군 (ramen)|fire|재료 규칙 통과|메뉴명 보존|
|라면 면 + 고추장 + 전복|전복라면 (abaloneRamen)|염면 대장군 (ramen)|fire|재료 규칙 통과|메뉴명 보존|
|쌀 + 김치 + 달걀|달걀 김치볶음밥 (eggKimchiRice)|홍련 솥전사 (kimchiRice)|fire|재료 규칙 통과|메뉴명 보존|
|쌀 + 돼지고기 + 대파|돼지국밥 (porkGukbap)|주홍 눈보라룡 (soup)|fire|재료 규칙 통과|메뉴명 보존|
|쌀 + 전복 + 마늘|전복죽 (abalonePorridge)|햇살 번개령 (eggRice)|earth|재료 규칙 통과|메뉴명 보존|
|대파 + 밀가루 + 달걀 + 새우|바삭 해물파전 (seafoodPancake)|녹풍 대선인 (scallionPancake)|fire|재료 규칙 통과|해물파전 → 바삭 해물파전|
|쌀 + 새우 + 전복 + 치즈|새우 전복 리소토 (seafoodRisotto)|황금늪 포자술사 (risotto)|earth|재료 규칙 통과|메뉴명 보존|
|두부 + 돼지고기 + 고추|마파두부 (mapoTofu)|황사 철갑병 (curryStew)|fire|재료 규칙 통과|메뉴명 보존|
|파프리카 + 쌀 + 양파|파프리카 볶음밥 (pepperRice)|풍년 돌솥왕 (riceBowl)|holy|재료 규칙 통과|메뉴명 보존|
|꽃게 + 양파 + 고추|꽃게탕 (crabSoup)|파도 폭풍왕 (fish)|ice|재료 규칙 통과|메뉴명 보존|
|망고 + 코코넛 + 쌀|망고 코코넛밥 (mangoRice)|풍년 돌솥왕 (riceBowl)|holy|재료 규칙 통과|메뉴명 보존|
|파인애플 + 쌀 + 달걀|파인애플 볶음밥 (pineRice)|풍년 돌솥왕 (riceBowl)|holy|재료 규칙 통과|메뉴명 보존|
|밀가루 + 카카오 + 달걀|브라우니 (brownie)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
|아몬드 + 밀가루 + 버터|아몬드 쿠키 (almondCookie)|꿀빛 팬케왕 (pancake)|earth|재료 규칙 통과|메뉴명 보존|
|라면 면 + 고추장 + 새우 + 오징어 + 랍스터|랍스터 해물라면 (lobsterSeaRamen)|푸른 면해룡 (seaRamen)|water|재료 규칙 통과|메뉴명 보존|
|밀가루 + 달걀 + 생크림 + 딸기 + 블루베리|프리미엄 웨딩케이크 (weddingCake)|황금당 사자왕 (pudding)|holy|재료 규칙 통과|메뉴명 보존|
