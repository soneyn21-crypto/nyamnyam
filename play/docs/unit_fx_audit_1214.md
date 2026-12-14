# 요리몬 외형과 전투 효과 전수 검토

초기 요리몬 4종, 요리 192종, 재료 74종을 ID별로 대조했다. 화살표는 G4에서 G7로 바뀌는 모습이다. 외형은 공용 진화 그림의 실루엣과 장비를 기준으로 묶었다. 재료색은 연출에 쓸 대표색이다. 수정 전 열은 e7b6004의 motionBank.family와 stdBattleFx.element 기본값으로, 실제 전용 포즈나 스킬이 덮어쓰는 색과 다를 수 있다. 예를 들어 초코 흑룡은 기본 불 속성과 별개로 공용 효과에서 푸른빛이 섞였다. OK는 두 등급의 동작과 색 계열이 모두 맞는 경우다.

G1~2 일반 요리는 재료탄을 쓴다. 재료의 가상 무기 등급은 표에서 제외했다. 히든떡·카레·당근의 전용 그림을 우선한다. 쌍검을 든 어니언과 구운 떡은 마지막 그림에서 각각 발톱과 정령 효과로 전환한다. 동작 곡선은 여섯 계열을 공유해도 실제 소품과 타격은 분리한다. 예를 들어 발톱의 교차 동작은 쌍검 곡선을 쓰되 검을 붙이지 않는다.

|등급|쌍검 계열|한손검|둔기 계열|창|사격|마법 계열|전용 포즈|기타|
|---|---:|---:|---:|---:|---:|---:|---:|---:|
|G4|8|23|57|11|4|77|2|10|
|G7|4|15|53|9|4|104|3|0|

## 상위 10종 비교

915×412, G7 고정 표적과 발사·명중을 재현한 검수 장면. [검사 스크립트](../tests/unit_fx.py)

|유닛|수정 전|수정 후|
|---|---|---|
|초코 흑룡|![gDragon before](../tests/screens/unit-fx/gDragon-before.jpg)|![gDragon after](../tests/screens/unit-fx/gDragon-after.jpg)|
|고글 백호|![gTiger before](../tests/screens/unit-fx/gTiger-before.jpg)|![gTiger after](../tests/screens/unit-fx/gTiger-after.jpg)|
|크림 해태|![gCloud before](../tests/screens/unit-fx/gCloud-before.jpg)|![gCloud after](../tests/screens/unit-fx/gCloud-after.jpg)|
|몽젤|![gJelly before](../tests/screens/unit-fx/gJelly-before.jpg)|![gJelly after](../tests/screens/unit-fx/gJelly-after.jpg)|
|흑룡 트러플 만찬|![ex46 before](../tests/screens/unit-fx/ex46-before.jpg)|![ex46 after](../tests/screens/unit-fx/ex46-after.jpg)|
|토마토 수프|![tomatoSoup before](../tests/screens/unit-fx/tomatoSoup-before.jpg)|![tomatoSoup after](../tests/screens/unit-fx/tomatoSoup-after.jpg)|
|소고기 스테이크|![steak before](../tests/screens/unit-fx/steak-before.jpg)|![steak after](../tests/screens/unit-fx/steak-after.jpg)|
|생선구이|![grilledFish before](../tests/screens/unit-fx/grilledFish-before.jpg)|![grilledFish after](../tests/screens/unit-fx/grilledFish-after.jpg)|
|구운 연어|![salmonGrill before](../tests/screens/unit-fx/salmonGrill-before.jpg)|![salmonGrill after](../tests/screens/unit-fx/salmonGrill-after.jpg)|
|구운 양파|![onionRoast before](../tests/screens/unit-fx/onionRoast-before.jpg)|![onionRoast after](../tests/screens/unit-fx/onionRoast-after.jpg)|

## Arena 추가 원화 요청

- ex46과 ex47은 공용 기사 그림을 빌려 쓴다. 각각 용의 입과 돌격 자세가 보이는 전용 원화가 필요하다. 지금은 설정에 맞는 브레스와 돌진을 쓴다.
- 초코 흑룡의 입 벌림, 흑갈색 연기와 붉은 불씨가 이어지는 전용 시트가 필요하다. 현재는 기존 효과의 알파 마스크를 쓴다.
- 양팔과 칼이 한 장인 쌍검 원화에는 양손 분리 레이어와 검끝 좌표가 필요하다. 현재 몸체 회전과 전방 궤적으로 표현한다.

## 전체 판정

|유닛명|외형·그림 키|주재료색|기존 무기·모션|기존 색·종류|판정|적용안|
|---|---|---|---|---|---|---|
|몽젤 `gJelly`|정령 · gJelly|베리 분홍|sword → bow|보라 마법탄|불일치|원소 폭발 #a21f61 / #ff85af|
|고글 백호 `gTiger`|짐승 · gTiger|얼음 청색|bow → magic|노랑 번개|불일치|발톱 교차 #146093 / #73eaff|
|초코 흑룡 `gDragon`|용 · gDragon|흑갈·자주|bow|적색 불꽃|불일치|열기 브레스 #58213e / #ff532d|
|크림 해태 `gCloud`|돌격형 · gCloud|크림색|blunt → bow|금빛 성광|불일치|돌진 충격파 #b77242 / #fff0bc|
|소고기 덮밥 `ex01`|검사 · ex01|갈색|bow|적색 불꽃|불일치|사선 베기·찌르기 #6d301e / #e79040|
|달걀 김밥 `ex02`|술사 · ex02|잎 녹색|sword → magic|녹색 잎|불일치|마법진 #28753d / #a3e853|
|치즈 떡볶이 `ex03`|창병 · ex03|불꽃 적색|bow|적색 불꽃|불일치|직선 관통 #b92824 / #ff692b|
|매운 생선구이 `ex04`|침 발사형 · ex04|얼음 청색|sword → magic|보라 마법탄|불일치|침 #146093 / #73eaff|
|토마토 달걀볶음 `ex05`|중무장형 · ex05|불꽃 적색|bow → magic|노랑 번개|불일치|내려찍기·충격파 #b92824 / #ff692b|
|당근 팬케이크 `ex06`|술사 · pancake|황금색|blunt → spear|금빛 성광|불일치|마법진 #ab560e / #ffca3b|
|우유 카레 `ex07`|중무장형 · curry|황금색|spear|하늘색 얼음|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|치즈 주먹밥 `ex08`|술사 → 정령 · riceBowl|크림색|sword → magic|녹색 잎|불일치|마법진 → 원소 폭발 #b77242 / #fff0bc|
|뿌리 채소전 `ex09`|중무장형 · flatbread|잎 녹색|bow|적색 불꽃|불일치|내려찍기·충격파 #28753d / #a3e853|
|매콤 비빔면 `ex10`|정령 · spicyNoodles|불꽃 적색|bow → magic|노랑 번개|불일치|원소 폭발 #b92824 / #ff692b|
|토마토 생선 스튜 `ex11`|돌격형 · tomatoSoup|불꽃 적색|bow|적색 불꽃|불일치|돌진 충격파 #b92824 / #ff692b|
|우유 찹쌀떡 `ex12`|술사 · ricecake|크림색|spear|하늘색 얼음|불일치|마법진 #b77242 / #fff0bc|
|고기 만두 `ex13`|중무장형 → 격투형 · bulgogi|갈색|bow|적색 불꽃|불일치|내려찍기·충격파 → 주먹 충격파 #6d301e / #e79040|
|생선 만두 `ex14`|중무장형 → 격투형 · bulgogi|크림색|blunt → spear|금빛 성광|불일치|내려찍기·충격파 → 주먹 충격파 #b77242 / #fff0bc|
|카레 빵 `ex15`|중무장형 · curry|황금색|bow|적색 불꽃|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|김 치즈 크래커 `ex16`|중무장형 · flatbread|황금색|bow → magic|노랑 번개|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|토마토 리소토 `ex17`|술사 · risotto|황금색|sword → magic|보라 마법탄|불일치|마법진 #ab560e / #ffca3b|
|뿌리 수프 `ex18`|술사 → 날개·수생형 · soup|잎 녹색|spear|하늘색 얼음|불일치|마법진 → 회오리 #28753d / #a3e853|
|떡 꼬치 `ex19`|쌍검사 → 정령 · grilledTteok|불꽃 적색|bow|적색 불꽃|불일치|교차 베기 → 원소 폭발 #b92824 / #ff692b|
|당근 달걀 샐러드 `ex20`|중무장형 → 돌격형 · friedEgg|주황|sword → magic|녹색 잎|불일치|내려찍기·충격파 → 돌진 충격파 #c64d13 / #ff942f|
|연어 김말이 `ex21`|검사 · seaweedRoll|연어 코랄|blunt → spear|금빛 성광|불일치|사선 베기·찌르기 #cf4534 / #ff9974|
|연어 크림수프 `ex22`|술사 → 날개·수생형 · soup|연어 코랄|spear|하늘색 얼음|불일치|마법진 → 회오리 #cf4534 / #ff9974|
|연어 파이 `ex23`|술사 · pancake|연어 코랄|bow|적색 불꽃|불일치|마법진 #cf4534 / #ff9974|
|연어 카레 `ex24`|중무장형 · curry|연어 코랄|sword → magic|보라 마법탄|불일치|내려찍기·충격파 #cf4534 / #ff9974|
|연어 치즈구이 `ex25`|창병 · salmonSteak|연어 코랄|bow|적색 불꽃|불일치|직선 관통 #cf4534 / #ff9974|
|연어 달걀 초밥 `ex26`|술사 · salmonSushi|연어 코랄|blunt → spear|금빛 성광|불일치|마법진 #cf4534 / #ff9974|
|캐비어 달걀 카나페 `ex27`|술사 · ex27|보라|sword → magic|녹색 잎|불일치|마법진 #512069 / #c979ec|
|캐비어 감자풍 뿌리전 `ex28`|중무장형 · flatbread|흑갈·자주|sword|하늘색 얼음|불일치|내려찍기·충격파 #58213e / #ff532d|
|캐비어 크림 파스타 `ex29`|술사 · ex29|보라|bow → magic|노랑 번개|불일치|마법진 #512069 / #c979ec|
|캐비어 연어롤 `ex30`|술사 · ex30|크림색|blunt → spear|금빛 성광|불일치|마법진 #b77242 / #fff0bc|
|트러플 리소토 `ex31`|술사 · ex31|보라|sword → magic|보라 마법탄|불일치|마법진 #512069 / #c979ec|
|트러플 오믈렛 `ex32`|중무장형 → 정령 · omelet|갈색|bow|적색 불꽃|불일치|내려찍기·충격파 → 원소 폭발 #6d301e / #e79040|
|트러플 스테이크 `ex33`|검사 · truffleRoast|흑갈·자주|sword|금빛 성광|불일치|사선 베기·찌르기 #58213e / #ff532d|
|트러플 크림수프 `ex34`|술사 → 날개·수생형 · soup|흑갈·자주|spear|하늘색 얼음|불일치|마법진 → 회오리 #58213e / #ff532d|
|트러플 피자 `ex35`|중무장형 → 정령 · pizza|흑갈·자주|bow|적색 불꽃|불일치|내려찍기·충격파 → 원소 폭발 #58213e / #ff532d|
|트러플 떡구이 `ex36`|쌍검사 → 정령 · grilledTteok|흑갈·자주|sword|적색 불꽃|불일치|교차 베기 → 원소 폭발 #58213e / #ff532d|
|황금 연어 캐비어 초밥 `ex37`|술사 · salmonSushi|황금색|blunt → spear|금빛 성광|불일치|마법진 #ab560e / #ffca3b|
|트러플 캐비어 카나페 `ex38`|사수 · caviarCanape|연어 코랄|sword → magic|녹색 잎|불일치|사격 #cf4534 / #ff9974|
|왕실 비프 웰링턴 `ex39`|검사 · truffleRoast|황금색|bow|적색 불꽃|불일치|사선 베기·찌르기 #ab560e / #ffca3b|
|왕실 연어 파이 `ex40`|술사 · pancake|황금색|bow|적색 불꽃|불일치|마법진 #ab560e / #ffca3b|
|흑진주 해산물 정식 `ex41`|검사 · truffleRoast|흑갈·자주|blunt → spear|금빛 성광|불일치|사선 베기·찌르기 #58213e / #ff532d|
|트러플 치즈 퐁뒤 `ex42`|중무장형 · gratin|황금색|bow|적색 불꽃|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|캐비어 연어 크림 타르트 `ex43`|술사 · pancake|연어 코랄|sword → magic|녹색 잎|불일치|마법진 #cf4534 / #ff9974|
|산해진미 솥밥 `ex44`|술사 → 정령 · riceBowl|보라|sword → magic|보라 마법탄|불일치|마법진 → 원소 폭발 #512069 / #c979ec|
|별빛 궁전 연어 정찬 `ex45`|검사 · truffleRoast|연어 코랄|blunt → spear|금빛 성광|불일치|사선 베기·찌르기 #cf4534 / #ff9974|
|흑룡 트러플 만찬 `ex46`|기사 공용 · truffleRoast|흑갈·자주|bow|적색 불꽃|불일치|열기 브레스 #58213e / #ff532d|
|해태 진주 크림 코스 `ex47`|기사 공용 · truffleRoast|크림색|sword → magic|녹색 잎|불일치|돌진 충격파 #b77242 / #fff0bc|
|천상 오색 궁중상 `ex48`|술사 · bibimbap|황금색|bow|적색 불꽃|불일치|마법진 #ab560e / #ffca3b|
|라면 `ramen`|검사 → 격투형 · ramen|불꽃 적색|sword|노랑 번개|불일치|사선 베기·찌르기 → 주먹 충격파 #b92824 / #ff692b|
|치즈라면 `cheeseRamen`|검사 → 격투형 · ramen|황금색|bow → magic|노랑 번개|불일치|사선 베기·찌르기 → 주먹 충격파 #ab560e / #ffca3b|
|김치라면 `kimchiRamen`|창병 → 정령 · kimchiRamen|불꽃 적색|sword → magic|보라 마법탄|불일치|직선 관통 → 원소 폭발 #b92824 / #ff692b|
|김치치즈라면 `kimchiCheeseRamen`|검사 → 격투형 · ramen|불꽃 적색|bow|적색 불꽃|불일치|사선 베기·찌르기 → 주먹 충격파 #b92824 / #ff692b|
|달걀라면 `eggRamen`|검사 → 격투형 · ramen|황금색|bow → magic|노랑 번개|불일치|사선 베기·찌르기 → 주먹 충격파 #ab560e / #ffca3b|
|대파라면 `scallionRamen`|검사 → 격투형 · ramen|잎 녹색|spear|하늘색 얼음|불일치|사선 베기·찌르기 → 주먹 충격파 #28753d / #a3e853|
|돼지고기 라면 `porkRamen`|검사 → 격투형 · ramen|갈색|bow|적색 불꽃|불일치|사선 베기·찌르기 → 주먹 충격파 #6d301e / #e79040|
|새우라면 `shrimpRamen`|검사 → 격투형 · ramen|연어 코랄|blunt → spear|금빛 성광|불일치|사선 베기·찌르기 → 주먹 충격파 #cf4534 / #ff9974|
|전복라면 `abaloneRamen`|검사 → 격투형 · ramen|갈색|blunt → spear|금빛 성광|불일치|사선 베기·찌르기 → 주먹 충격파 #6d301e / #e79040|
|김치볶음밥 `kimchiRice`|중무장형 → 술사 · kimchiRice|불꽃 적색|bow|적색 불꽃|불일치|내려찍기·충격파 → 마법진 #b92824 / #ff692b|
|달걀 김치볶음밥 `eggKimchiRice`|중무장형 → 정령 · eggRice|황금색|bow|적색 불꽃|불일치|내려찍기·충격파 → 원소 폭발 #ab560e / #ffca3b|
|돼지고기 김치볶음밥 `porkKimchiRice`|중무장형 → 정령 · eggRice|갈색|bow|적색 불꽃|불일치|내려찍기·충격파 → 원소 폭발 #6d301e / #e79040|
|돼지국밥 `porkGukbap`|중무장형 → 검사 · curryStew|크림색|bow|적색 불꽃|불일치|내려찍기·충격파 → 사선 베기·찌르기 #b77242 / #fff0bc|
|돼지고기 김치찌개 `kimchiStew`|돌격형 · tomatoSoup|불꽃 적색|bow|적색 불꽃|불일치|돌진 충격파 #b92824 / #ff692b|
|마늘 돼지고기구이 `garlicPork`|중무장형 → 격투형 · bulgogi|갈색|sword → magic|보라 마법탄|불일치|내려찍기·충격파 → 주먹 충격파 #6d301e / #e79040|
|마늘 닭구이 `garlicChicken`|격투형 · steak|갈색|bow|적색 불꽃|불일치|주먹 충격파 #6d301e / #e79040|
|닭고기 덮밥 `chickenRice`|술사 → 정령 · riceBowl|황금색|blunt → spear|금빛 성광|불일치|마법진 → 원소 폭발 #ab560e / #ffca3b|
|치킨 카레 `chickenCurry`|중무장형 · curry|황금색|sword → magic|보라 마법탄|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|감자 카레 `potatoCurry`|중무장형 · curry|황금색|spear|하늘색 얼음|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|치킨 감자 카레 `chickenPotatoCurry`|중무장형 · curry|황금색|bow|적색 불꽃|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|감자수프 `potatoSoup`|술사 → 날개·수생형 · soup|크림색|spear|하늘색 얼음|불일치|마법진 → 회오리 #b77242 / #fff0bc|
|치즈 감자구이 `cheesePotato`|술사 · rootRoast|황금색|sword → magic|녹색 잎|불일치|마법진 #ab560e / #ffca3b|
|사과 오렌지주스 `mixedJuice`|술사 · pudding|주황|sword → magic|녹색 잎|불일치|마법진 #c64d13 / #ff942f|
|사과 오렌지 우유 스무디 `fruitSmoothie`|술사 · pudding|주황|spear|하늘색 얼음|불일치|마법진 #c64d13 / #ff942f|
|새우볶음밥 `shrimpRice`|중무장형 → 정령 · eggRice|연어 코랄|bow → magic|노랑 번개|불일치|내려찍기·충격파 → 원소 폭발 #cf4534 / #ff9974|
|새우초밥 `shrimpSushi`|술사 · salmonSushi|연어 코랄|blunt → spear|금빛 성광|불일치|마법진 #cf4534 / #ff9974|
|전복죽 `abalonePorridge`|술사 → 날개·수생형 · soup|황금색|sword → magic|녹색 잎|불일치|마법진 → 회오리 #ab560e / #ffca3b|
|전복 마늘구이 `abaloneGarlic`|바다짐승 · salmonGrill|크림색|blunt → spear|금빛 성광|불일치|빙편 #b77242 / #fff0bc|
|버섯수프 `mushroomSoup`|술사 → 날개·수생형 · soup|잎 녹색|spear|하늘색 얼음|불일치|마법진 → 회오리 #28753d / #a3e853|
|버섯 리소토 `mushroomRisotto`|술사 · risotto|잎 녹색|sword → magic|보라 마법탄|불일치|마법진 #28753d / #a3e853|
|마늘 새우구이 `garlicShrimp`|날개·수생형 → 용 · grilledFish|연어 코랄|bow → magic|노랑 번개|불일치|회오리 → 열기 브레스 #cf4534 / #ff9974|
|파전 `scallionPancake`|술사 · scallionPancake|불꽃 적색|bow|적색 불꽃|불일치|마법진 #b92824 / #ff692b|
|김치전 `kimchiPancake`|중무장형 · flatbread|불꽃 적색|bow|적색 불꽃|불일치|내려찍기·충격파 #b92824 / #ff692b|
|해물파전 `seafoodPancake`|중무장형 · flatbread|갈색|bow|적색 불꽃|불일치|내려찍기·충격파 #6d301e / #e79040|
|마늘빵 `garlicBread`|중무장형 · flatbread|황금색|bow → magic|노랑 번개|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|버섯 크림 파스타 `mushroomPasta`|창병 · trufflePasta|크림색|spear|하늘색 얼음|불일치|직선 관통 #b77242 / #fff0bc|
|새우 토마토 파스타 `shrimpPasta`|창병 · trufflePasta|불꽃 적색|bow|적색 불꽃|불일치|직선 관통 #b92824 / #ff692b|
|새우 전복 리소토 `seafoodRisotto`|술사 · risotto|연어 코랄|blunt → spear|금빛 성광|불일치|마법진 #cf4534 / #ff9974|
|딸기우유 `strawberryMilk`|술사 · pudding|베리 분홍|sword → magic|녹색 잎|불일치|마법진 #a21f61 / #ff85af|
|딸기 크림컵 `strawberryCream`|술사 · pancake|베리 분홍|spear|하늘색 얼음|불일치|마법진 #a21f61 / #ff85af|
|버터 쿠키 `butterCookie`|중무장형 · flatbread|황금색|bow → magic|노랑 번개|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|버터 감자구이 `butterPotato`|술사 · rootRoast|황금색|bow|적색 불꽃|불일치|마법진 #ab560e / #ffca3b|
|콩밥 `soyRice`|술사 → 정령 · riceBowl|크림색|blunt → spear|금빛 성광|불일치|마법진 → 원소 폭발 #b77242 / #fff0bc|
|옥수수 수프 `cornSoup`|술사 → 날개·수생형 · soup|황금색|bow|적색 불꽃|불일치|마법진 → 회오리 #ab560e / #ffca3b|
|버터 옥수수 `cornButter`|술사 · rootRoast|황금색|bow → magic|노랑 번개|불일치|마법진 #ab560e / #ffca3b|
|고구마 라테 `yamLatte`|술사 · pudding|보라|spear|하늘색 얼음|불일치|마법진 #512069 / #c979ec|
|고구마튀김 `sweetFritter`|술사 · rootRoast|보라|blunt|적색 불꽃|불일치|마법진 #512069 / #c979ec|
|두부조림 `braisedTofu`|중무장형 → 검사 · curryStew|갈색|blunt|보라 마법탄|불일치|내려찍기·충격파 → 사선 베기·찌르기 #6d301e / #e79040|
|마파두부 `mapoTofu`|정령 · spicyNoodles|불꽃 적색|bow|적색 불꽃|불일치|원소 폭발 #b92824 / #ff692b|
|배추전 `cabbagePancake`|중무장형 · flatbread|잎 녹색|bow|적색 불꽃|불일치|내려찍기·충격파 #28753d / #a3e853|
|돼지고기 양배추 만두 `porkDumpling`|중무장형 → 격투형 · bulgogi|잎 녹색|blunt|금빛 성광|불일치|내려찍기·충격파 → 주먹 충격파 #28753d / #a3e853|
|오이 김초밥 `cucumberRoll`|검사 · kimbap|잎 녹색|spear|노랑 번개|불일치|사선 베기·찌르기 #28753d / #a3e853|
|고추 달걀볶음 `chiliEgg`|중무장형 → 돌격형 · friedEgg|불꽃 적색|bow → magic|노랑 번개|불일치|내려찍기·충격파 → 돌진 충격파 #b92824 / #ff692b|
|파프리카 볶음밥 `pepperRice`|중무장형 → 정령 · eggRice|황금색|bow|적색 불꽃|불일치|내려찍기·충격파 → 원소 폭발 #ab560e / #ffca3b|
|가지덮밥 `eggplantRice`|술사 · bibimbap|보라|sword → magic|보라 마법탄|불일치|마법진 #512069 / #c979ec|
|시금치 달걀말이 `spinachEgg`|중무장형 → 정령 · omelet|잎 녹색|sword → magic|녹색 잎|불일치|내려찍기·충격파 → 원소 폭발 #28753d / #a3e853|
|호박 수프 `pumpkinSoup`|술사 → 날개·수생형 · soup|황금색|spear|하늘색 얼음|불일치|마법진 → 회오리 #ab560e / #ffca3b|
|오리덮밥 `duckRice`|술사 → 정령 · riceBowl|갈색|blunt|노랑 번개|불일치|마법진 → 원소 폭발 #6d301e / #e79040|
|양고기 양파꼬치 `lambOnion`|격투형 · steak|갈색|spear|금빛 성광|불일치|주먹 충격파 #6d301e / #e79040|
|참치초밥 `tunaSushi`|쌍검사 → 날개·수생형 · sushi|주황|spear|노랑 번개|불일치|교차 베기 → 회오리 #c64d13 / #ff942f|
|오징어튀김 `squidFry`|날개·수생형 → 용 · grilledFish|보라|spear|하늘색 얼음|불일치|회오리 → 열기 브레스 #512069 / #c979ec|
|문어솥밥 `octopusRice`|술사 → 정령 · riceBowl|보라|bow|적색 불꽃|불일치|마법진 → 원소 폭발 #512069 / #c979ec|
|꽃게탕 `crabSoup`|돌격형 · tomatoSoup|연어 코랄|sword → magic|보라 마법탄|불일치|돌진 충격파 #cf4534 / #ff9974|
|바지락 칼국수 `clamNoodles`|검사 → 격투형 · ramen|갈색|sword|녹색 잎|불일치|사선 베기·찌르기 → 주먹 충격파 #6d301e / #e79040|
|랍스터 버터구이 `lobsterButter`|창병 · salmonSteak|갈색|blunt|금빛 성광|불일치|직선 관통 #6d301e / #e79040|
|바나나우유 `bananaMilk`|술사 · pudding|황금색|spear|하늘색 얼음|불일치|마법진 #ab560e / #ffca3b|
|레몬 생선구이 `lemonFish`|날개·수생형 → 용 · grilledFish|갈색|sword → magic|보라 마법탄|불일치|회오리 → 열기 브레스 #6d301e / #e79040|
|복숭아 크림 `peachCream`|술사 · pancake|베리 분홍|sword → magic|녹색 잎|불일치|마법진 #a21f61 / #ff85af|
|망고 코코넛밥 `mangoRice`|술사 → 정령 · riceBowl|황금색|blunt → spear|금빛 성광|불일치|마법진 → 원소 폭발 #ab560e / #ffca3b|
|파인애플 볶음밥 `pineRice`|중무장형 → 정령 · eggRice|황금색|bow|적색 불꽃|불일치|내려찍기·충격파 → 원소 폭발 #ab560e / #ffca3b|
|수박화채 `melonPunch`|술사 · pudding|불꽃 적색|spear|하늘색 얼음|불일치|마법진 #b92824 / #ff692b|
|블루베리 머핀 `berryMuffin`|술사 · pancake|보라|bow → magic|노랑 번개|불일치|마법진 #512069 / #c979ec|
|꿀떡 `honeyRiceCake`|술사 · ricecake|크림색|spear|하늘색 얼음|불일치|마법진 #b77242 / #fff0bc|
|브라우니 `brownie`|검사 · cheeseToast|흑갈·자주|blunt|적색 불꽃|불일치|사선 베기·찌르기 #58213e / #ff532d|
|카페라테 `coffeeLatte`|술사 · pudding|갈색|spear|노랑 번개|불일치|마법진 #6d301e / #e79040|
|아몬드 쿠키 `almondCookie`|중무장형 · flatbread|갈색|sword → magic|보라 마법탄|불일치|내려찍기·충격파 #6d301e / #e79040|
|땅콩밥 `peanutRice`|술사 → 정령 · riceBowl|갈색|blunt → spear|금빛 성광|불일치|마법진 → 원소 폭발 #6d301e / #e79040|
|올리브 빵 `oliveBread`|중무장형 · flatbread|잎 녹색|sword → magic|보라 마법탄|불일치|내려찍기·충격파 #28753d / #a3e853|
|한라봉 셰이크 `hallabongMilk`|술사 · pudding|주황|bow|적색 불꽃|불일치|마법진 #c64d13 / #ff942f|
|수박 포도화채 `grapePunch`|술사 · pudding|보라|spear|하늘색 얼음|불일치|마법진 #512069 / #c979ec|
|허브 버섯구이 `herbMushroom`|술사 · pantry27|잎 녹색|sword → magic|녹색 잎|불일치|마법진 #28753d / #a3e853|
|새우튀김 `shrimpTempura`|창병 · pantry24|연어 코랄|spear|노랑 번개|불일치|직선 관통 #cf4534 / #ff9974|
|치즈 김치볶음밥 `cheeseKimchiRice`|중무장형 → 정령 · eggRice|불꽃 적색|bow|적색 불꽃|불일치|내려찍기·충격파 → 원소 폭발 #b92824 / #ff692b|
|해물라면 `seaRamen`|검사 → 격투형 · ramen|연어 코랄|bow|적색 불꽃|불일치|사선 베기·찌르기 → 주먹 충격파 #cf4534 / #ff9974|
|랍스터 해물라면 `lobsterSeaRamen`|검사 → 격투형 · ramen|연어 코랄|blunt → spear|금빛 성광|불일치|사선 베기·찌르기 → 주먹 충격파 #cf4534 / #ff9974|
|햄버거 `burger`|격투형 · burger|황금색|blunt|적색 불꽃|불일치|주먹 충격파 #ab560e / #ffca3b|
|치즈버거 `cheeseBurger`|격투형 · cheeseBurger|황금색|spear|보라 마법탄|불일치|주먹 충격파 #ab560e / #ffca3b|
|트러플 치즈버거 `truffleBurger`|술사 · truffleBurger|흑갈·자주|blunt|금빛 성광|불일치|마법진 #58213e / #ff532d|
|생크림 케이크 `creamCake`|술사 · pancake|크림색|sword → magic|녹색 잎|불일치|마법진 #b77242 / #fff0bc|
|딸기 케이크 `strawberryCake`|침 발사형 · strawberryCake|베리 분홍|sword → magic|녹색 잎|불일치|침 #a21f61 / #ff85af|
|프리미엄 웨딩케이크 `weddingCake`|술사 · pancake|베리 분홍|sword → magic|녹색 잎|불일치|마법진 #a21f61 / #ff85af|
|달걀볶음밥 `eggRice`|중무장형 → 정령 · eggRice|황금색|blunt → spear|금빛 성광|불일치|내려찍기·충격파 → 원소 폭발 #ab560e / #ffca3b|
|오므라이스 `omelet`|중무장형 → 정령 · omelet|황금색|blunt → spear|금빛 성광|불일치|내려찍기·충격파 → 원소 폭발 #ab560e / #ffca3b|
|비빔밥 `bibimbap`|술사 · bibimbap|황금색|sword → bow|녹색 잎|불일치|마법진 #ab560e / #ffca3b|
|카레라이스 `curry`|중무장형 · curry|황금색|bow|적색 불꽃|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|불고기 `bulgogi`|중무장형 → 격투형 · bulgogi|갈색|bow|적색 불꽃|불일치|내려찍기·충격파 → 주먹 충격파 #6d301e / #e79040|
|떡볶이 `tteok`|쌍검사 → 날개·수생형 · tteok|불꽃 적색|bow|적색 불꽃|불일치|교차 베기 → 회오리 #b92824 / #ff692b|
|김밥 `kimbap`|검사 · kimbap|잎 녹색|sword → magic|녹색 잎|불일치|사선 베기·찌르기 #28753d / #a3e853|
|초밥 `sushi`|쌍검사 → 날개·수생형 · sushi|얼음 청색|sword → magic|청색 물결|불일치|교차 베기 → 회오리 #146093 / #73eaff|
|당근수프 `soup`|술사 → 날개·수생형 · soup|주황|sword → magic|녹색 잎|불일치|마법진 → 회오리 #c64d13 / #ff942f|
|마르게리타 피자 `pizza`|중무장형 → 정령 · pizza|불꽃 적색|bow|적색 불꽃|불일치|내려찍기·충격파 → 원소 폭발 #b92824 / #ff692b|
|토마토 파스타 `pasta`|창병 → 정령 · pasta|주황|bow|적색 불꽃|불일치|직선 관통 → 원소 폭발 #c64d13 / #ff942f|
|치즈오믈렛 `cheese`|중무장형 → 돌격형 · cheese|황금색|blunt → spear|금빛 성광|불일치|내려찍기·충격파 → 돌진 충격파 #ab560e / #ffca3b|
|팬케이크 `pancake`|술사 · pancake|황금색|blunt → spear|금빛 성광|불일치|마법진 #ab560e / #ffca3b|
|양파 치즈 그라탱 `gratin`|중무장형 · gratin|황금색|sword → bow|보라 마법탄|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|생선전 `fish`|중무장형 → 날개·수생형 · fish|얼음 청색|sword → magic|청색 물결|불일치|내려찍기·충격파 → 회오리 #146093 / #73eaff|
|양파수프 `onion`|쌍검사 → 짐승 · onionRoast|크림색|blunt|갈색 바위|불일치|교차 베기 → 발톱 교차 #b77242 / #fff0bc|
|떡국 `ricecake`|술사 · ricecake|크림색|blunt → spear|금빛 성광|불일치|마법진 #b77242 / #fff0bc|
|치즈 리소토 `risotto`|술사 · risotto|황금색|sword → magic|보라 마법탄|불일치|마법진 #ab560e / #ffca3b|
|연어초밥 `salmonSushi`|술사 · salmonSushi|연어 코랄|sword → magic|청색 물결|불일치|마법진 #cf4534 / #ff9974|
|캐비어 토스트 `caviarToast`|술사 · caviarToast|흑갈·자주|sword → magic|청색 물결|불일치|마법진 #58213e / #ff532d|
|트러플 파스타 `trufflePasta`|창병 · trufflePasta|갈색|sword → bow|보라 마법탄|불일치|직선 관통 #6d301e / #e79040|
|연어 스테이크 `salmonSteak`|창병 · salmonSteak|얼음 청색|sword → magic|청색 물결|불일치|직선 관통 #146093 / #73eaff|
|솥밥 `riceBowl`|술사 → 정령 · riceBowl|크림색|blunt|녹색 잎|불일치|마법진 → 원소 폭발 #b77242 / #fff0bc|
|달걀프라이 `friedEgg`|중무장형 → 돌격형 · friedEgg|황금색|blunt|금빛 성광|불일치|내려찍기·충격파 → 돌진 충격파 #ab560e / #ffca3b|
|소고기 스테이크 `steak`|격투형 · steak|갈색|blunt|갈색 바위|불일치|주먹 충격파 #6d301e / #e79040|
|당근구이 `roastCarrot`|창병 · roastCarrot|주황|spear|녹색 창|불일치|직선 관통 #c64d13 / #ff942f|
|구운 양파 `onionRoast`|쌍검사 → 짐승 · onionRoast|보라|twin|보라 회전날|불일치|교차 베기 → 발톱 교차 #512069 / #c979ec|
|토마토 수프 `tomatoSoup`|돌격형 · tomatoSoup|불꽃 적색|bow|적색 불꽃|불일치|돌진 충격파 #b92824 / #ff692b|
|플랫브레드 `flatbread`|중무장형 · flatbread|황금색|blunt → spear|금빛 성광|불일치|내려찍기·충격파 #ab560e / #ffca3b|
|우유 푸딩 `pudding`|술사 · pudding|크림색|magic|금빛 성광|불일치|마법진 #b77242 / #fff0bc|
|치즈 토스트 `cheeseToast`|검사 · cheeseToast|황금색|blunt → spear|금빛 성광|불일치|사선 베기·찌르기 #ab560e / #ffca3b|
|생선구이 `grilledFish`|날개·수생형 → 용 · grilledFish|얼음 청색|sword → magic|청색 물결|불일치|회오리 → 열기 브레스 #146093 / #73eaff|
|김주먹밥 `seaweedRoll`|검사 · seaweedRoll|잎 녹색|sword|보라 회전날|불일치|사선 베기·찌르기 #28753d / #a3e853|
|떡구이 `grilledTteok`|쌍검사 → 정령 · grilledTteok|불꽃 적색|twin|적색 불꽃|불일치|교차 베기 → 원소 폭발 #b92824 / #ff692b|
|고추장 비빔국수 `spicyNoodles`|정령 · spicyNoodles|불꽃 적색|bow|적색 불꽃|불일치|원소 폭발 #b92824 / #ff692b|
|카레 스튜 `curryStew`|중무장형 → 검사 · curryStew|황금색|blunt|갈색 바위|불일치|내려찍기·충격파 → 사선 베기·찌르기 #ab560e / #ffca3b|
|판타지 뿌리구이 `rootRoast`|술사 · rootRoast|잎 녹색|sword → magic|녹색 잎|불일치|마법진 #28753d / #a3e853|
|구운 연어 `salmonGrill`|바다짐승 · salmonGrill|얼음 청색|bow|하늘색 얼음|불일치|빙편 #146093 / #73eaff|
|캐비어 카나페 `caviarCanape`|사수 · caviarCanape|흑갈·자주|sword → magic|청색 물결|불일치|사격 #58213e / #ff532d|
|트러플구이 `truffleRoast`|검사 · truffleRoast|흑갈·자주|sword → magic|보라 마법탄|불일치|사선 베기·찌르기 #58213e / #ff532d|
|라면사리 `pantry18`|검사 → 격투형 · ramen|크림색|bow → magic|노랑 번개|불일치|사선 베기·찌르기 → 주먹 충격파 #b77242 / #fff0bc|
|볶음김치 `pantry19`|정령 · spicyNoodles|불꽃 적색|sword → magic|보라 마법탄|불일치|원소 폭발 #b92824 / #ff692b|
|돼지고기구이 `pantry20`|중무장형 → 격투형 · bulgogi|갈색|bow|적색 불꽃|불일치|내려찍기·충격파 → 주먹 충격파 #6d301e / #e79040|
|닭구이 `pantry21`|격투형 · steak|황금색|bow|적색 불꽃|불일치|주먹 충격파 #ab560e / #ffca3b|
|감자구이 `pantry22`|술사 · rootRoast|주황|spear|하늘색 얼음|불일치|마법진 #c64d13 / #ff942f|
|오렌지주스 `pantry23`|술사 · pudding|연어 코랄|blunt → spear|금빛 성광|불일치|마법진 #cf4534 / #ff9974|
|새우구이 `pantry24`|창병 · pantry24|얼음 청색|spear|금빛 성광|불일치|직선 관통 #146093 / #73eaff|
|전복구이 `pantry25`|날개·수생형 → 용 · grilledFish|주황|blunt → spear|금빛 성광|불일치|회오리 → 열기 브레스 #c64d13 / #ff942f|
|사과주스 `pantry26`|술사 · pudding|잎 녹색|sword → magic|녹색 잎|불일치|마법진 #28753d / #a3e853|
|버섯구이 `pantry27`|술사 · pantry27|잎 녹색|sword → magic|보라 마법탄|불일치|마법진 #28753d / #a3e853|
|대파구이 `pantry28`|쌍검사 → 짐승 · onionRoast|황금색|spear|하늘색 얼음|불일치|교차 베기 → 발톱 교차 #ab560e / #ffca3b|
|마늘구이 `pantry29`|쌍검사 → 짐승 · onionRoast|황금색|sword → magic|보라 마법탄|불일치|교차 베기 → 발톱 교차 #ab560e / #ffca3b|
|즉석떡볶이 `hiddenTteok`|술사 · hiddenTteok|황금색|bow|적색 불꽃|불일치|마법진 #ab560e / #ffca3b|
|쌀 `raw0`|재료 · raw0|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|달걀 `raw1`|재료 · raw1|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|소고기 `raw2`|재료 · raw2|갈색|food|녹색 잎|불일치|재료탄 #6d301e / #e79040|
|당근 `raw3`|재료 · raw3|주황|food|녹색 잎|불일치|재료탄 #c64d13 / #ff942f|
|양파 `raw4`|재료 · raw4|보라|food|녹색 잎|불일치|재료탄 #512069 / #c979ec|
|토마토 `raw5`|재료 · raw5|불꽃 적색|food|녹색 잎|불일치|재료탄 #b92824 / #ff692b|
|밀가루 `raw6`|재료 · raw6|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|우유 `raw7`|재료 · raw7|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|치즈 `raw8`|재료 · raw8|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|생선 `raw9`|재료 · raw9|얼음 청색|food|녹색 잎|불일치|재료탄 #146093 / #73eaff|
|김 `raw10`|재료 · raw10|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
|떡 `raw11`|재료 · raw11|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|고추장 `raw12`|재료 · raw12|불꽃 적색|food|녹색 잎|불일치|재료탄 #b92824 / #ff692b|
|카레가루 `raw13`|재료 · raw13|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|판타지 뿌리 `raw14`|재료 · raw14|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
|연어 `raw15`|재료 · raw15|얼음 청색|food|녹색 잎|불일치|재료탄 #146093 / #73eaff|
|캐비어 `raw16`|재료 · raw16|흑갈·자주|food|녹색 잎|불일치|재료탄 #58213e / #ff532d|
|트러플 `raw17`|재료 · raw17|흑갈·자주|food|녹색 잎|불일치|재료탄 #58213e / #ff532d|
|라면 면 `raw18`|재료 · raw18|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|김치 `raw19`|재료 · raw19|불꽃 적색|food|녹색 잎|불일치|재료탄 #b92824 / #ff692b|
|돼지고기 `raw20`|재료 · raw20|갈색|food|녹색 잎|불일치|재료탄 #6d301e / #e79040|
|닭고기 `raw21`|재료 · raw21|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|감자 `raw22`|재료 · raw22|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|오렌지 `raw23`|재료 · raw23|주황|food|녹색 잎|불일치|재료탄 #c64d13 / #ff942f|
|새우 `raw24`|재료 · raw24|연어 코랄|food|녹색 잎|불일치|재료탄 #cf4534 / #ff9974|
|전복 `raw25`|재료 · raw25|주황|food|녹색 잎|불일치|재료탄 #c64d13 / #ff942f|
|사과 `raw26`|재료 · raw26|주황|food|녹색 잎|불일치|재료탄 #c64d13 / #ff942f|
|버섯 `raw27`|재료 · raw27|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
|대파 `raw28`|재료 · raw28|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
|마늘 `raw29`|재료 · raw29|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|딸기 `raw30`|재료 · raw30|베리 분홍|food|녹색 잎|불일치|재료탄 #a21f61 / #ff85af|
|버터 `raw31`|재료 · raw31|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|설탕 `raw32`|재료 · raw32|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|소금 `raw33`|재료 · raw33|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|식용유 `raw34`|재료 · raw34|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|콩 `raw35`|재료 · raw35|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
|옥수수 `raw36`|재료 · raw36|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|고구마 `raw37`|재료 · raw37|보라|food|녹색 잎|불일치|재료탄 #512069 / #c979ec|
|두부 `raw38`|재료 · raw38|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|배추 `raw39`|재료 · raw39|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
|양배추 `raw40`|재료 · raw40|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
|오이 `raw41`|재료 · raw41|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
|고추 `raw42`|재료 · raw42|불꽃 적색|food|녹색 잎|불일치|재료탄 #b92824 / #ff692b|
|파프리카 `raw43`|재료 · raw43|주황|food|녹색 잎|불일치|재료탄 #c64d13 / #ff942f|
|가지 `raw44`|재료 · raw44|보라|food|녹색 잎|불일치|재료탄 #512069 / #c979ec|
|시금치 `raw45`|재료 · raw45|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
|호박 `raw46`|재료 · raw46|주황|food|녹색 잎|불일치|재료탄 #c64d13 / #ff942f|
|오리고기 `raw47`|재료 · raw47|갈색|food|녹색 잎|불일치|재료탄 #6d301e / #e79040|
|양고기 `raw48`|재료 · raw48|갈색|food|녹색 잎|불일치|재료탄 #6d301e / #e79040|
|참치 `raw49`|재료 · raw49|얼음 청색|food|녹색 잎|불일치|재료탄 #146093 / #73eaff|
|오징어 `raw50`|재료 · raw50|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|문어 `raw51`|재료 · raw51|얼음 청색|food|녹색 잎|불일치|재료탄 #146093 / #73eaff|
|꽃게 `raw52`|재료 · raw52|연어 코랄|food|녹색 잎|불일치|재료탄 #cf4534 / #ff9974|
|바지락 `raw53`|재료 · raw53|갈색|food|녹색 잎|불일치|재료탄 #6d301e / #e79040|
|랍스터 `raw54`|재료 · raw54|불꽃 적색|food|녹색 잎|불일치|재료탄 #b92824 / #ff692b|
|바나나 `raw55`|재료 · raw55|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|레몬 `raw56`|재료 · raw56|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|복숭아 `raw57`|재료 · raw57|베리 분홍|food|녹색 잎|불일치|재료탄 #a21f61 / #ff85af|
|망고 `raw58`|재료 · raw58|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|파인애플 `raw59`|재료 · raw59|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|수박 `raw60`|재료 · raw60|불꽃 적색|food|녹색 잎|불일치|재료탄 #b92824 / #ff692b|
|블루베리 `raw61`|재료 · raw61|보라|food|녹색 잎|불일치|재료탄 #512069 / #c979ec|
|코코넛 `raw62`|재료 · raw62|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|꿀 `raw63`|재료 · raw63|황금색|food|녹색 잎|불일치|재료탄 #ab560e / #ffca3b|
|카카오 `raw64`|재료 · raw64|흑갈·자주|food|녹색 잎|불일치|재료탄 #58213e / #ff532d|
|커피콩 `raw65`|재료 · raw65|갈색|food|녹색 잎|불일치|재료탄 #6d301e / #e79040|
|아몬드 `raw66`|재료 · raw66|갈색|food|녹색 잎|불일치|재료탄 #6d301e / #e79040|
|땅콩 `raw67`|재료 · raw67|갈색|food|녹색 잎|불일치|재료탄 #6d301e / #e79040|
|생크림 `raw68`|재료 · raw68|크림색|food|녹색 잎|불일치|재료탄 #b77242 / #fff0bc|
|간장 `raw69`|재료 · raw69|갈색|food|녹색 잎|불일치|재료탄 #6d301e / #e79040|
|올리브 `raw70`|재료 · raw70|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
|한라봉 `raw71`|재료 · raw71|주황|food|녹색 잎|불일치|재료탄 #c64d13 / #ff942f|
|포도 `raw72`|재료 · raw72|보라|food|녹색 잎|불일치|재료탄 #512069 / #c979ec|
|허브 `raw73`|재료 · raw73|잎 녹색|food|녹색 잎|OK|재료탄 #28753d / #a3e853|
