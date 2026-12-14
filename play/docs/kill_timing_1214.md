# 처치 연출 타이밍과 근거

## 참고 범위

넥슨의 [일본 메이플스토리 전투 가이드](https://maplestory.nexon.co.jp/gameguide/basic/battle/)와 [멀티킬·콤보 가이드](https://maplestory.nexon.co.jp/gameguide/adventure/combokillsystem/)의 [멀티킬 화면](https://static.nexon.co.jp/maplestory_4th/support/info/gameguid/hunting/combokillsystem/multikill_1.png)을 참고했다. 한 스킬로 3마리 이상을 잡으면 화면 상부에 최대 10까지 표시하는 사례다. 냠냠디펜스는 주문에 맞춰 500ms 구간의 실제 처치 수를 세고 5·10·20에서 강조한다.

공식 정지 화면은 프레임 시간을 제공하지 않는다. 수치 비교에는 공개 **비공식** MapleStory-Client의 [고정 리비전](https://github.com/ryantpayton/MapleStory-Client/tree/cbb0fe27cf9683a12eca0a569121d8033cdc2a4d)을 사용했다. 공식 라이브 서버의 실측값으로 해석할 수 없다. 코드는 가져오지 않았으며 시간·속도 계산만 참고했다.

| 동작 | 자료의 계산 | 적용 |
|---|---|---|
| 경직 | [Constants.h L29](https://github.com/ryantpayton/MapleStory-Client/blob/cbb0fe27cf9683a12eca0a569121d8033cdc2a4d/Constants.h#L29)의 8ms 단위와 [Mob.cpp L570](https://github.com/ryantpayton/MapleStory-Client/blob/cbb0fe27cf9683a12eca0a569121d8033cdc2a4d/Gameplay/MapleMap/Mob.cpp#L570)의 170에서 [L249](https://github.com/ryantpayton/MapleStory-Client/blob/cbb0fe27cf9683a12eca0a569121d8033cdc2a4d/Gameplay/MapleMap/Mob.cpp#L249)의 200 초과까지 31회 | 살아 있는 적 반응 248ms. 실제 길 좌표는 유지 |
| 사망 | [Mob.cpp L156–166](https://github.com/ryantpayton/MapleStory-Client/blob/cbb0fe27cf9683a12eca0a569121d8033cdc2a4d/Gameplay/MapleMap/Mob.cpp#L156-L166)의 페이드 분기에서 매번 불투명도 0.025 감소. 40회 × 8ms | 제자리 320ms, 두 번 깜빡임. 강타 38ms·치명 56ms 정지, 240ms 이내 재발동 억제. 보스는 300ms 추가 |
| 피해 숫자 | [DamageNumber.cpp L76–79](https://github.com/ryantpayton/MapleStory-Client/blob/cbb0fe27cf9683a12eca0a569121d8033cdc2a4d/Gameplay/Combat/DamageNumber.cpp#L76-L79)에서 0.25px/틱, 초기 불투명도 1.5. [L177–184](https://github.com/ryantpayton/MapleStory-Client/blob/cbb0fe27cf9683a12eca0a569121d8033cdc2a4d/Gameplay/Combat/DamageNumber.cpp#L177-L184)와 [헤더 L53](https://github.com/ryantpayton/MapleStory-Client/blob/cbb0fe27cf9683a12eca0a569121d8033cdc2a4d/Gameplay/Combat/DamageNumber.h#L53)에서 500ms당 1 감소 | 초당 31.25px, 750ms 동안 23.44px 상승. game.woff2의 Jua 숫자와 단위를 이미지 글리프로 캐시 |
| 코인 | [Drop.cpp L40–93](https://github.com/ryantpayton/MapleStory-Client/blob/cbb0fe27cf9683a12eca0a569121d8033cdc2a4d/Gameplay/MapleMap/Drop.cpp#L40-L93)의 도약과 48틱 흡수 구간 약 384ms | 136ms 정점, 264ms 착지, 반짝임 뒤 425ms간 G로 이동. 실제 보상만 표시 |

## 게임에 맞춘 조정

ChatGPT의 처치음 묶음과 코인 풀 제안, Gemini의 40~60ms 정지·120~180ms 소리 묶음·25~40ms 드롭 간격 제안을 검토했다. 보통 처치음은 150ms 간격, 코인은 32ms 간격을 사용한다. 상승 음계 대신 등급별로 저음을 더한다. 48개 잔상, 파편 96개, 코인 12개를 넘기지 않는다. 적 본체에는 사망 시 위치 변화나 회전을 적용하지 않는다. 보스 처치 시 솔로만 0.32배속으로 전환하고 AI 대전의 시간은 바꾸지 않는다.

## 통합 탭 저사양 모드 연결

게임 스크립트 로드 후 설정 초기화와 변경 시점에 `window.stdCombatPerf.setLow(true)`로 축소하고, `false`로 일반 모드를 선택한다. `null`은 자동 판정으로 돌아간다. 현재 적용 여부는 `window.stdCombatPerf.low`에서 읽는다. 통합 탭에서 설정을 저장하며 전투 모듈은 저장 키를 추가하지 않는다.

자동 판정은 논리 프로세서 2개 이하, 브라우저가 보고한 메모리 2GB 이하, 또는 터치 기기에서 논리 프로세서 4개 이하일 때 작동한다. 축소 시 전투 효과 동시 2개, 처치 묶음당 일반 잔상 최대 8개, 코인 1개를 표시한다. 파편·보스 발먼지·화면 흔들림·장식 오라를 생략하고 몸 동작의 표본 수를 줄인다. 개별 모션 감소 설정과 대규모 전투 상한은 일반 모드에서도 유지한다. 기능 검사는 `python tests/combat_perf.py PLAY_URL`로 실행한다.
