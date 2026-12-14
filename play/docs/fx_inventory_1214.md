# 전투 스킬·타격·광역 이펙트 전수 목록 · 2026-12-14

[공용 외형 판정](unit_fx_audit_1214.md) · [Arena 발주서 10종](fx_arena_1214.md) · [브라우저 검사](../qa/check_fx_1214.py)

![유닛 12종 발사·명중 비교](fx_samples_1214.webp)

915×412에서 7등급 유닛 12종의 발사와 일반 또는 스킬 타격을 같은 표적에 직접 호출했다. 투사체 이동 약 71%, 타격 애니메이션 39% 지점을 함께 보이도록 잘라낸 검수용 화면이다. 실제 발동 확률과 시간차는 재현하지 않았다.

## 무엇이 겹쳤나

- main에서 광역은 같은 바퀴 모양이었고 보스 특효는 두 장을 한 점에 겹쳤다. PR #28에서는 발사 위치와 무기 분류가 개선됐지만 같은 표적 위에 속성 시트, 무기 복제, 둔기 테두리까지 생길 수 있었다. 270종 중 246종이 적어도 한 등급에서 C급 시트에 연결돼 있었다.
- 이번 적용은 **명중 그림 21개, 실루엣 18그룹**이다. 입자 파열·회오리·파편 다발만 두 장이고 나머지는 한 장씩이다. 투사체 전용 7개를 더하면 총 28파일이다. 피격점과 발사 양쪽에서 쓰는 그림은 한 번만 센다.
- 동일 적은 한 번에 한 장만 점유한다. 스킬은 일반 타격보다 우선하며, 가까운 두 적의 같은 형태는 중심 거리와 두 그림의 크기로 중복을 막는다. 광역은 원점에서 한 번만 터지고 관통·연쇄만 실제 추가 피해 순서대로 최대 3명을 잇는다. 피해 수치, 판정, 치명타, 음량, 타격 정지와 처치 타이밍은 유지했다.
- [PR #28](https://github.com/soneyn21-crypto/nyamnyam/pull/28)의 `unitFx.profile`을 그대로 사용한다. 초코 흑룡과 흑룡 트러플 만찬은 입에서 시작하는 열선, 백호는 발톱, 해태는 돌진, 몽젤은 정령 파열로 구분한다. 열선은 기존 `sk-pierce` 원화이며 입 벌림·연기 분리형 전용 브레스는 발주 대상이다.

## 집계 기준

일반 솔로 `dishIndex`의 초기 요리몬 4, 요리 192, 재료 74를 G1~7에 대입했다. 동일 ID는 파일별로 한 번만 센다. 이는 코드에 배정된 ID 수이며 실제 발동 횟수나 획득 가능한 등급 수와 다르다. 세 등급 구간은 G1~2, G3~5, G6~7이다. 고유 스킬, 역할의 광역·감속·방깎 및 솔로 서명을 포함한다. 같은 ID가 여러 역할을 겸할 수 있다. 임의 합성 태그·초과 피해·특수 웨이브 파생은 고정 배정 수에서 제외한다.

- **main**은 `943b5ca`의 `shoot / slashAt / skillFx` 경로, **#28**은 `ae8a6ff`의 `shoot / impact` 경로다. **적용**은 이 PR에서 `battlefx.js`가 발사하거나 명중 시 그리는 그림이다. 마스크로 쓰는 파일도 포함했다.
- **동작**은 PR #28의 `motion-bank.js → unitFx.profile().art` 등록 수다. 포즈 원화가 우선이므로 모든 등록이 재생되는 것은 아니다. 동작 전용 파일과 전투 외 공용 파일을 삭제하지 않는다. 미사용 파일도 0으로 남겨 이름만 등록된 그림과 구분했다.
- **A**는 32~48px에서 재질·방향과 실루엣이 읽히는 원화 또는 변화가 뚜렷한 시트, **B**는 작은 크기에서만 선명하거나 단일 동작에 적합한 보조 원화다. **C**는 단순 도형 확대, 얇은 선 소실, 낮은 세부 해상도가 두드러지는 그림으로 전투 선택에서 제외했다. 시트는 전체 폭 대신 한 칸을 기준으로 보고 DPR에 따라 확대를 제한한다. 품질은 원화 검수 판단이다.

## 효과별 배정

일반 타격은 전 유닛이 공통으로 가질 수 있다. 표의 G7 분포는 발동 조건을 충족했을 때의 후보를 집계했다.

|코드 · 연출|ID 수|G7 대표 그림별 ID 수|
|---|---:|---|
|impact · 기본|270|sl-smash-gold 55 · sheet-grape-hit 50 · hit-shock 35 · sl-rise-fire 33 · sl-sweep-cyan 32 · sheet-water-hit 23 · sl-holy-cross 19 · sl-thrust-orange 12 · shot-ice 6 · sl-claw-red 5|
|area · 광역|37|sk-area 14 · hit-shock 10 · sk-burst 6 · sheet-grape-skill 5 · sheet-water-skill 2|
|zone · 감속·빙결|27|hit-shock 11 · sheet-water-skill 9 · shot-ice 5 · sheet-grape-skill 2|
|chain · 연쇄|17|sk-chain 9 · sheet-water-hit 4 · sl-arc-bolt 3 · sheet-grape-hit 1|
|pierce · 관통|15|shot-spear 7 · sl-thrust-orange 7 · sl-cross-gold 1|
|burst · 강타|19|sk-burst 11 · hit-shock 5 · sk-area 3|
|boss · 보스 특효|15|sk-boss 10 · hit-shock 4 · shot-spear 1|
|mark · 약화|27|sk-mark 13 · hit-shock 8 · sl-cross-gold 6|
|burn · 화상|14|sk-burn 7 · sl-rise-fire 6 · sk-area 1|

지원·수급은 공격으로 위장하지 않는다. `support` 17종과 `income` 4종, 솔로 `rally` 2종·`haste` 2종·`mint` 1종은 별도 공격 시트가 없다. 솔로 `echo/burst`는 강타, `peel/mark`는 약화, `hunt`는 보스 특효, `chill/frost`는 감속이다. `spread`와 `pierce`의 내부 연쇄 이벤트는 각각 광역과 관통으로 표시한다.

## 파일별 전수 목록

파일은 `play/art/fx/` 기준이다. 크기는 원본 전체 픽셀이다. `sheet-` 시트는 8칸이고 물·포도 스킬 시트는 12칸이다. 사용이 끝난 항목의 원본은 다른 화면의 참조와 과거 검수 기록을 위해 보존한다.

|파일|픽셀|유사 그룹|등급|main|#28|적용|동작|적용 경로|
|---|---|---|:---:|---:|---:|---:|---:|---|
|[hit-cross.webp](../art/fx/hit-cross.webp)|160×160|X 교차|B|0|9|0|10|동작 전용|
|[sl-cross-gold.webp](../art/fx/sl-cross-gold.webp)|256×200|X 교차|B|2|25|16|27|impact|
|[sheet-boss-warning-border.webp](../art/fx/sheet-boss-warning-border.webp)|1536×192|경고 테두리|B|0|0|0|0|제외|
|[hit-shock.webp](../art/fx/hit-shock.webp)|160×160|고리 파동|B|0|67|112|72|impact|
|[sheet-berry-shot.webp](../art/fx/sheet-berry-shot.webp)|1536×192|과일 꼬리탄|A|0|0|0|0|제외|
|[sheet-grape-shot.webp](../art/fx/sheet-grape-shot.webp)|1536×192|과일 꼬리탄|A|1|0|0|0|제외|
|[wp-laser.webp](../art/fx/wp-laser.webp)|256×155|광선|A|28|0|0|0|제외|
|[sheet-hit-earth.webp](../art/fx/sheet-hit-earth.webp)|1024×128|기하 원판 · 단순 확대|C|3|107|0|0|폐기|
|[sheet-hit-holy.webp](../art/fx/sheet-hit-holy.webp)|1024×128|기하 원판 · 단순 확대|C|36|41|0|0|폐기|
|[sheet-hit-space.webp](../art/fx/sheet-hit-space.webp)|1024×128|기하 원판 · 단순 확대|C|0|14|0|0|폐기|
|[sheet-hit-water.webp](../art/fx/sheet-hit-water.webp)|1024×128|기하 원판 · 단순 확대|C|0|0|0|0|폐기|
|[sheet-manual-aoe.webp](../art/fx/sheet-manual-aoe.webp)|1536×192|기하 원판 · 단순 확대|C|50|42|0|0|폐기|
|[sheet-hit-fire.webp](../art/fx/sheet-hit-fire.webp)|1024×128|기하 파편 · 단색|C|60|65|0|0|폐기|
|[sheet-hit-ice.webp](../art/fx/sheet-hit-ice.webp)|1024×128|기하 파편 · 단색|C|23|38|0|0|폐기|
|[sheet-hit-nature.webp](../art/fx/sheet-hit-nature.webp)|1024×128|기하 파편 · 단색|C|99|41|0|0|폐기|
|[wp-leafspiral.webp](../art/fx/wp-leafspiral.webp)|256×115|나뭇잎 나선|A|97|0|8|0|shoot|
|[sk-mark.webp](../art/fx/sk-mark.webp)|256×256|나선 봉인|A|0|0|28|0|impact|
|[sk-chain.webp](../art/fx/sk-chain.webp)|224×224|낙뢰 기둥|A|0|0|9|0|impact|
|[hit-slash.webp](../art/fx/hit-slash.webp)|160×160|다중 궤적|B|0|0|0|0|제외|
|[shot-spear.webp](../art/fx/shot-spear.webp)|160×160|파편 다발 · 관통|B|0|2|11|2|shoot, impact|
|[wp-dagger.webp](../art/fx/wp-dagger.webp)|256×63|단검|A|26|0|0|0|제외|
|[shot-star.webp](../art/fx/shot-star.webp)|96×64|단순 별 아이콘|C|0|0|0|0|폐기|
|[sheet-kill-coin-pop.webp](../art/fx/sheet-kill-coin-pop.webp)|1024×128|동전 팝|B|0|0|0|0|제외|
|[wp-rocket.webp](../art/fx/wp-rocket.webp)|256×148|로켓|A|23|0|0|0|제외|
|[wp-arcane.webp](../art/fx/wp-arcane.webp)|256×121|마력탄|A|21|94|71|94|shoot|
|[wp-hammer.webp](../art/fx/wp-hammer.webp)|256×170|망치|A|36|0|0|0|제외|
|[shot-water.webp](../art/fx/shot-water.webp)|128×128|물방울|B|0|0|0|0|제외|
|[sheet-grape-hit.webp](../art/fx/sheet-grape-hit.webp)|1536×192|물보라 · 입자 파열|A|26|24|53|0|impact|
|[sheet-water-hit.webp](../art/fx/sheet-water-hit.webp)|1536×192|물보라 · 입자 파열|A|7|22|38|0|impact|
|[sl-whirl-green.webp](../art/fx/sl-whirl-green.webp)|256×191|바람 고리|B|98|18|18|18|shoot|
|[hit-flash.webp](../art/fx/hit-flash.webp)|160×160|별빛|B|0|0|0|0|제외|
|[hit-ice.webp](../art/fx/hit-ice.webp)|128×128|별빛|B|0|0|0|0|제외|
|[shot-holy.webp](../art/fx/shot-holy.webp)|128×128|별빛|B|1|0|0|0|제외|
|[shot-leaf.webp](../art/fx/shot-leaf.webp)|128×128|별빛|B|0|0|0|0|제외|
|[sl-holy-cross.webp](../art/fx/sl-holy-cross.webp)|231×256|별빛|B|36|0|30|0|impact|
|[sheet-hit-lightning.webp](../art/fx/sheet-hit-lightning.webp)|1024×128|분기선 · 낙뢰 동작 없음|C|38|30|0|0|폐기|
|[sk-area.webp](../art/fx/sk-area.webp)|288×288|분화 기둥|A|0|0|21|0|impact|
|[sk-burn.webp](../art/fx/sk-burn.webp)|224×224|불덩이|A|0|0|8|0|impact|
|[wp-holylance.webp](../art/fx/wp-holylance.webp)|256×131|빛의 창|A|35|0|10|0|shoot|
|[sl-rise-fire.webp](../art/fx/sl-rise-fire.webp)|255×256|상승 화염|A|55|0|72|0|impact|
|[sl-claw-red.webp](../art/fx/sl-claw-red.webp)|256×221|세 갈래 발톱|A|25|12|5|5|impact|
|[sk-burst.webp](../art/fx/sk-burst.webp)|256×256|쇄도하는 파도|A|0|0|31|0|impact|
|[shot-ice.webp](../art/fx/shot-ice.webp)|128×128|파편 다발 · 냉기|B|0|0|16|0|impact|
|[sk-pierce.webp](../art/fx/sk-pierce.webp)|560×264|수평 열선|A|0|0|7|0|shoot|
|[sk-boss.webp](../art/fx/sk-boss.webp)|256×256|심판 낙하|B|0|0|15|0|impact|
|[wp-boulder.webp](../art/fx/wp-boulder.webp)|256×122|암석탄|A|3|0|0|0|제외|
|[wp-slingrock.webp](../art/fx/wp-slingrock.webp)|256×103|암석탄|A|3|0|0|0|제외|
|[wp-iceshard.webp](../art/fx/wp-iceshard.webp)|256×100|얼음 송곳|A|23|2|10|2|shoot|
|[kn/smoke-08.webp](../art/fx/kn/smoke-08.webp)|128×128|연기 마스크|B|0|7|0|0|제외|
|[sl-arc-bolt.webp](../art/fx/sl-arc-bolt.webp)|256×232|전기 호|A|21|0|8|0|impact|
|[sl-smash-gold.webp](../art/fx/sl-smash-gold.webp)|256×255|지면 분쇄|A|3|0|72|0|impact|
|[chain.webp](../art/fx/chain.webp)|192×192|직선 섬광 · 축소 전용|B|20|0|0|0|제외|
|[shot-orange.webp](../art/fx/shot-orange.webp)|128×128|직선 섬광 · 축소 전용|B|0|265|0|265|동작 전용|
|[shot-red.webp](../art/fx/shot-red.webp)|160×160|직선 섬광 · 축소 전용|B|0|0|0|0|제외|
|[shot-white.webp](../art/fx/shot-white.webp)|128×128|직선 섬광 · 축소 전용|B|0|0|0|0|제외|
|[shot-yellow.webp](../art/fx/shot-yellow.webp)|128×128|직선 섬광 · 축소 전용|B|12|0|0|0|제외|
|[sl-thrust-orange.webp](../art/fx/sl-thrust-orange.webp)|256×194|찌르기 쐐기|B|1|12|21|12|impact|
|[shot-blade.webp](../art/fx/shot-blade.webp)|128×128|초승달|B|0|0|0|0|제외|
|[sl-crescent-ice.webp](../art/fx/sl-crescent-ice.webp)|256×236|초승달|B|23|0|0|0|제외|
|[sl-crescent-pink.webp](../art/fx/sl-crescent-pink.webp)|256×249|초승달|B|0|0|0|0|제외|
|[sl-shadow-purple.webp](../art/fx/sl-shadow-purple.webp)|256×239|초승달|B|24|0|0|0|제외|
|[sl-sweep-cyan.webp](../art/fx/sl-sweep-cyan.webp)|256×171|초승달|B|7|0|52|0|impact|
|[wp-cannon.webp](../art/fx/wp-cannon.webp)|256×167|포탄|A|37|0|0|0|제외|
|[wp-musket.webp](../art/fx/wp-musket.webp)|256×163|포탄|A|21|0|0|0|제외|
|[sk-support.webp](../art/fx/sk-support.webp)|224×224|하트 리본|B|0|0|0|0|제외|
|[wp-arrowfire.webp](../art/fx/wp-arrowfire.webp)|256×88|화살|A|56|2|2|9|shoot|
|[wp-bolt.webp](../art/fx/wp-bolt.webp)|256×62|화살|A|1|0|0|0|제외|
|[sk-zone.webp](../art/fx/sk-zone.webp)|256×256|회오리 · 상승|A|0|0|0|0|제외|
|[sheet-grape-skill.webp](../art/fx/sheet-grape-skill.webp)|2304×192|회오리 · 상승 후 분해|A|25|51|7|0|impact|
|[sheet-water-skill.webp](../art/fx/sheet-water-skill.webp)|2304×192|회오리 · 상승 후 분해|A|26|33|12|0|impact|
|[shot-bomb.webp](../art/fx/shot-bomb.webp)|128×128|회전 구체|B|0|0|0|0|제외|
|[shot-rock.webp](../art/fx/shot-rock.webp)|128×128|회전 구체|B|0|0|0|0|제외|
|[wp-axe.webp](../art/fx/wp-axe.webp)|256×119|회전 도끼|A|98|0|0|0|제외|
|[wp-shuriken.webp](../art/fx/wp-shuriken.webp)|256×117|회전 수리검|A|9|0|0|0|제외|

## 그 밖의 표시 경로

|파일 · 코드|대상 ID 수|외형 그룹|등급·처리|
|---|---:|---|---|
|dishes.js · syncFoodFlights, pieces.webp, ingredients-r02.webp, pantry-icons.webp|270 후보|재료 그림 곡사|A · G1~2 재료탄은 기존 경로에 맡김|
|dishes.js · showContacts, contactBurst, impacts.webp|270 후보|일반·속사·강타·냉기·광역·연쇄·파편|B · 강화 연출을 끈 경우의 대체 경로|
|dishes.js · chefImpactAssets.fire / ice 내장 WebP|영웅 각 1|화염·빙결 8칸, 동작 줄이기 4칸|A · 레시피 대체 표시에도 사용|
|dishes.js · strategyContact / contactBurst|영웅 7|loki·midas·chronos·pandora·anansi와 storm·anubis|B · 영웅 전용 피격 우선권 보존|
|motion-bank.js · attack / accent|270 후보|전방 궤적·전용 포즈|동작 등록 수는 위 표 참조. ASSET_MANIFEST에는 body 8개, 독립 projectile·impact·persistent 0개|
|juice.js · puff, kn/smoke-07·08, star-06·07, circle-05, sheet-big-hit|270 공통|처치 연기·별·보스 파열|B · 처치 전용 유지|
|hitfeel.js · kills, coinfx.js · burst|270 공통|적 실루엣·파편·콤보·동전|A · [처치 시점](kill_timing_1214.md) 유지|

## 유닛별 판정과 적용 그림

왼쪽부터 G1~2 / G3~5 / G6~7이며 동일한 값은 첫 등장만 쓴다. 재료는 기존 재료탄 소유 경로를 뜻한다. 고유 스킬 칸이 비어도 일반 타격은 있다. 파일명에서 공통 확장자 `.webp`는 생략했다.

|유닛 · ID|#28 외형|발사 → 기본 타격|역할·고유 스킬 타격|
|---|---|---|---|
|몽젤 `gJelly`|spirit|wp-arcane → sheet-grape-hit|area sheet-grape-skill|
|고글 백호 `gTiger`|claw|근접 → sl-claw-red|mark sl-cross-gold|
|초코 흑룡 `gDragon`|breath|sk-pierce → sl-rise-fire|—|
|크림 해태 `gCloud`|charge|근접 → sl-smash-gold|area hit-shock|
|소고기 덮밥 `ex01`|food / sword|재료 → hit-shock / 근접 → sl-sweep-cyan|burst sk-burst|
|달걀 김밥 `ex02`|food / magic|재료 → sl-sweep-cyan / wp-leafspiral → sl-sweep-cyan|—|
|치즈 떡볶이 `ex03`|food / spear|재료 → sl-rise-fire / 근접 → sl-thrust-orange|area sk-area|
|매운 생선구이 `ex04`|food / dart|재료 → shot-ice / shot-spear → sl-thrust-orange|burn sl-rise-fire, mark sk-mark|
|토마토 달걀볶음 `ex05`|food / blunt|재료 → sl-rise-fire / 근접 → sl-smash-gold|pierce shot-spear|
|당근 팬케이크 `ex06`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|—|
|우유 카레 `ex07`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|zone sheet-water-skill|
|치즈 주먹밥 `ex08`|food / magic / spirit|재료 → sl-holy-cross / wp-holylance → sl-holy-cross / wp-arcane → sheet-grape-hit|—|
|뿌리 채소전 `ex09`|food / blunt|재료 → sl-sweep-cyan / 근접 → sl-smash-gold|area sk-burst / area hit-shock|
|매콤 비빔면 `ex10`|food / spirit|재료 → sl-rise-fire / wp-arcane → sheet-grape-hit|burn sk-burn|
|토마토 생선 스튜 `ex11`|food / charge|재료 → sl-rise-fire / 근접 → sl-smash-gold|area sk-area / area hit-shock|
|우유 찹쌀떡 `ex12`|food / magic|재료 → sl-holy-cross / wp-holylance → sl-holy-cross|zone sheet-water-skill|
|고기 만두 `ex13`|food / blunt / fist|재료 → hit-shock / 근접 → sl-smash-gold|burst sk-burst / burst hit-shock|
|생선 만두 `ex14`|food / blunt / fist|재료 → sl-holy-cross / 근접 → sl-smash-gold|boss sk-boss / boss hit-shock|
|카레 빵 `ex15`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|burn sl-rise-fire|
|김 치즈 크래커 `ex16`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|pierce shot-spear|
|토마토 리소토 `ex17`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|mark sk-mark|
|뿌리 수프 `ex18`|food / magic / gust|재료 → sl-sweep-cyan / wp-leafspiral → sl-sweep-cyan / sl-whirl-green → sheet-water-hit|zone hit-shock|
|떡 꼬치 `ex19`|food / twin / spirit|재료 → sl-rise-fire / 근접 → sl-cross-gold / wp-arcane → sheet-grape-hit|area sk-area, chain sk-chain|
|당근 달걀 샐러드 `ex20`|food / blunt / charge|재료 → sl-rise-fire / 근접 → sl-smash-gold|—|
|연어 김말이 `ex21`|food / sword|재료 → sheet-water-hit / 근접 → sl-sweep-cyan|chain sl-arc-bolt / chain sheet-water-hit|
|연어 크림수프 `ex22`|food / magic / gust|재료 → sheet-water-hit / wp-iceshard → sheet-water-hit / sl-whirl-green → sheet-water-hit|zone sheet-water-skill|
|연어 파이 `ex23`|food / magic|재료 → sheet-water-hit / wp-iceshard → sheet-water-hit|burst sk-burst|
|연어 카레 `ex24`|food / blunt|재료 → sheet-water-hit / 근접 → sl-smash-gold|mark sk-mark / mark hit-shock|
|연어 치즈구이 `ex25`|food / spear|재료 → sheet-water-hit / 근접 → sl-thrust-orange|area sheet-water-skill|
|연어 달걀 초밥 `ex26`|food / magic|재료 → sheet-water-hit / wp-iceshard → sheet-water-hit|boss sk-boss|
|캐비어 달걀 카나페 `ex27`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|—|
|캐비어 감자풍 뿌리전 `ex28`|food / blunt|재료 → sl-rise-fire / 근접 → sl-smash-gold|zone hit-shock|
|캐비어 크림 파스타 `ex29`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|chain sl-arc-bolt|
|캐비어 연어롤 `ex30`|food / magic|재료 → sl-holy-cross / wp-holylance → sl-holy-cross|chain sk-chain|
|트러플 리소토 `ex31`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|mark sk-mark|
|트러플 오믈렛 `ex32`|food / blunt / spirit|재료 → hit-shock / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|burn sl-rise-fire|
|트러플 스테이크 `ex33`|food / sword|재료 → sl-rise-fire / 근접 → sl-sweep-cyan|boss sk-boss|
|트러플 크림수프 `ex34`|food / magic / gust|재료 → sl-rise-fire / wp-arcane → sl-rise-fire / sl-whirl-green → sheet-water-hit|zone hit-shock|
|트러플 피자 `ex35`|food / blunt / spirit|재료 → sl-rise-fire / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|area sk-area|
|트러플 떡구이 `ex36`|food / twin / spirit|재료 → sl-rise-fire / 근접 → sl-cross-gold / wp-arcane → sheet-grape-hit|burst sk-area|
|황금 연어 캐비어 초밥 `ex37`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|chain sk-chain|
|트러플 캐비어 카나페 `ex38`|food / bow|재료 → sheet-water-hit / wp-arrowfire → sheet-water-hit|—|
|왕실 비프 웰링턴 `ex39`|food / sword|재료 → hit-shock / 근접 → sl-sweep-cyan|burst sk-burst|
|왕실 연어 파이 `ex40`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|area sk-burst|
|흑진주 해산물 정식 `ex41`|food / sword|재료 → sl-rise-fire / 근접 → sl-sweep-cyan|boss sk-boss|
|트러플 치즈 퐁뒤 `ex42`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|area sk-burst / area hit-shock|
|캐비어 연어 크림 타르트 `ex43`|food / magic|재료 → sheet-water-hit / wp-iceshard → sheet-water-hit|—|
|산해진미 솥밥 `ex44`|food / magic / spirit|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|mark sk-mark|
|별빛 궁전 연어 정찬 `ex45`|food / sword|재료 → sheet-water-hit / 근접 → sl-sweep-cyan|chain sl-arc-bolt / chain sheet-water-hit|
|흑룡 트러플 만찬 `ex46`|food / breath|재료 → sl-rise-fire / sk-pierce → sl-rise-fire|burn sk-burn / burn sk-area|
|해태 진주 크림 코스 `ex47`|food / charge|재료 → sl-holy-cross / 근접 → sl-smash-gold|—|
|천상 오색 궁중상 `ex48`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|area sk-burst|
|라면 `ramen`|food / sword / fist|재료 → sl-rise-fire / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|pierce sl-thrust-orange / pierce sl-cross-gold|
|치즈라면 `cheeseRamen`|food / sword / fist|재료 → hit-shock / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|pierce sl-thrust-orange / pierce sl-cross-gold|
|김치라면 `kimchiRamen`|food / spear / spirit|재료 → sl-rise-fire / 근접 → sl-thrust-orange / wp-arcane → sheet-grape-hit|burn sk-burn, mark sk-mark|
|김치치즈라면 `kimchiCheeseRamen`|food / sword / fist|재료 → sl-rise-fire / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|area sk-area|
|달걀라면 `eggRamen`|food / sword / fist|재료 → hit-shock / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|burst sk-burst / burst hit-shock|
|대파라면 `scallionRamen`|food / sword / fist|재료 → sl-sweep-cyan / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|zone hit-shock|
|돼지고기 라면 `porkRamen`|food / sword / fist|재료 → hit-shock / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|burst sk-burst / burst hit-shock|
|새우라면 `shrimpRamen`|food / sword / fist|재료 → sheet-water-hit / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|chain sl-arc-bolt / chain sheet-water-hit|
|전복라면 `abaloneRamen`|food / sword / fist|재료 → hit-shock / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|boss sk-boss / boss hit-shock|
|김치볶음밥 `kimchiRice`|food / blunt / magic|재료 → sl-rise-fire / 근접 → sl-smash-gold / wp-arcane → sl-rise-fire|area sk-area|
|달걀 김치볶음밥 `eggKimchiRice`|food / blunt / spirit|재료 → hit-shock / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|area sk-burst / area hit-shock / area sheet-grape-skill|
|돼지고기 김치볶음밥 `porkKimchiRice`|food / blunt / spirit|재료 → hit-shock / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|burst sk-burst / burst hit-shock|
|돼지국밥 `porkGukbap`|food / blunt / sword|재료 → sl-holy-cross / 근접 → sl-smash-gold / 근접 → sl-sweep-cyan|burst sk-burst / burst hit-shock|
|돼지고기 김치찌개 `kimchiStew`|food / charge|재료 → sl-rise-fire / 근접 → sl-smash-gold|area sk-area, burn sk-burn / area hit-shock, burn sk-burn|
|마늘 돼지고기구이 `garlicPork`|food / blunt / fist|재료 → hit-shock / 근접 → sl-smash-gold|mark sk-mark / mark hit-shock|
|마늘 닭구이 `garlicChicken`|food / fist|재료 → hit-shock / 근접 → sl-smash-gold|burst sk-burst / burst hit-shock|
|닭고기 덮밥 `chickenRice`|food / magic / spirit|재료 → hit-shock / wp-arcane → hit-shock / wp-arcane → sheet-grape-hit|boss sk-boss|
|치킨 카레 `chickenCurry`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|mark sk-mark / mark hit-shock|
|감자 카레 `potatoCurry`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|zone sk-mark / zone hit-shock|
|치킨 감자 카레 `chickenPotatoCurry`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|area sk-burst / area hit-shock|
|감자수프 `potatoSoup`|food / magic / gust|재료 → sl-holy-cross / wp-holylance → sl-holy-cross / sl-whirl-green → sheet-water-hit|zone hit-shock|
|치즈 감자구이 `cheesePotato`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|—|
|사과 오렌지주스 `mixedJuice`|food / magic|재료 → sl-rise-fire / wp-arcane → sl-rise-fire|—|
|사과 오렌지 우유 스무디 `fruitSmoothie`|food / magic|재료 → sl-rise-fire / wp-arcane → sl-rise-fire|zone shot-ice|
|새우볶음밥 `shrimpRice`|food / blunt / spirit|재료 → sheet-water-hit / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|pierce sl-thrust-orange|
|새우초밥 `shrimpSushi`|food / magic|재료 → sheet-water-hit / wp-iceshard → sheet-water-hit|boss sk-boss|
|전복죽 `abalonePorridge`|food / magic / gust|재료 → hit-shock / wp-arcane → hit-shock / sl-whirl-green → sheet-water-hit|—|
|전복 마늘구이 `abaloneGarlic`|food / frost|재료 → sl-holy-cross / wp-iceshard → shot-ice|boss sk-boss|
|버섯수프 `mushroomSoup`|food / magic / gust|재료 → sl-sweep-cyan / wp-leafspiral → sl-sweep-cyan / sl-whirl-green → sheet-water-hit|zone hit-shock|
|버섯 리소토 `mushroomRisotto`|food / magic|재료 → sl-sweep-cyan / wp-leafspiral → sl-sweep-cyan|mark sk-mark|
|마늘 새우구이 `garlicShrimp`|food / gust / breath|재료 → sheet-water-hit / sl-whirl-green → sheet-water-hit / sk-pierce → sl-rise-fire|pierce sl-thrust-orange|
|파전 `scallionPancake`|food / magic|재료 → sl-rise-fire / wp-arcane → sl-rise-fire|area sk-area|
|김치전 `kimchiPancake`|food / blunt|재료 → sl-rise-fire / 근접 → sl-smash-gold|area sk-area, burn sk-burn|
|해물파전 `seafoodPancake`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|area sk-burst, chain sk-chain / area hit-shock, chain sk-chain|
|마늘빵 `garlicBread`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|pierce shot-spear|
|버섯 크림 파스타 `mushroomPasta`|food / spear|재료 → sl-holy-cross / 근접 → sl-thrust-orange|zone hit-shock|
|새우 토마토 파스타 `shrimpPasta`|food / spear|재료 → sl-rise-fire / 근접 → sl-thrust-orange|area sk-area, chain sk-chain|
|새우 전복 리소토 `seafoodRisotto`|food / magic|재료 → sheet-water-hit / wp-iceshard → sheet-water-hit|boss sk-boss|
|딸기우유 `strawberryMilk`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|—|
|딸기 크림컵 `strawberryCream`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|zone sheet-grape-skill|
|버터 쿠키 `butterCookie`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|pierce shot-spear|
|버터 감자구이 `butterPotato`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|burst sk-burst|
|콩밥 `soyRice`|food / magic / spirit|재료 → sl-holy-cross / wp-holylance → sl-holy-cross / wp-arcane → sheet-grape-hit|—|
|옥수수 수프 `cornSoup`|food / magic / gust|재료 → hit-shock / wp-arcane → hit-shock / sl-whirl-green → sheet-water-hit|area sk-burst|
|버터 옥수수 `cornButter`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|chain sk-chain|
|고구마 라테 `yamLatte`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|zone sheet-grape-skill|
|고구마튀김 `sweetFritter`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|burst sk-burst|
|두부조림 `braisedTofu`|food / blunt / sword|재료 → hit-shock / 근접 → sl-smash-gold / 근접 → sl-sweep-cyan|mark sk-mark / mark hit-shock / mark sl-cross-gold|
|마파두부 `mapoTofu`|food / spirit|재료 → sl-rise-fire / wp-arcane → sheet-grape-hit|area sk-area, burn sk-burn|
|배추전 `cabbagePancake`|food / blunt|재료 → sl-sweep-cyan / 근접 → sl-smash-gold|area sk-burst / area hit-shock|
|돼지고기 양배추 만두 `porkDumpling`|food / blunt / fist|재료 → sl-sweep-cyan / 근접 → sl-smash-gold|boss sk-boss / boss hit-shock|
|오이 김초밥 `cucumberRoll`|food / sword|재료 → sl-sweep-cyan / 근접 → sl-sweep-cyan|pierce sl-thrust-orange / pierce sl-cross-gold|
|고추 달걀볶음 `chiliEgg`|food / blunt / charge|재료 → sl-rise-fire / 근접 → sl-smash-gold|burn sk-burn|
|파프리카 볶음밥 `pepperRice`|food / blunt / spirit|재료 → hit-shock / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|area sk-burst, chain sk-chain / area hit-shock, chain sk-chain / area sheet-grape-skill, chain sk-chain|
|가지덮밥 `eggplantRice`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|mark sk-mark|
|시금치 달걀말이 `spinachEgg`|food / blunt / spirit|재료 → sl-sweep-cyan / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|—|
|호박 수프 `pumpkinSoup`|food / magic / gust|재료 → hit-shock / wp-arcane → hit-shock / sl-whirl-green → sheet-water-hit|zone sheet-water-skill|
|오리덮밥 `duckRice`|food / magic / spirit|재료 → hit-shock / wp-arcane → hit-shock / wp-arcane → sheet-grape-hit|burst sk-burst|
|양고기 양파꼬치 `lambOnion`|food / fist|재료 → hit-shock / 근접 → sl-smash-gold|pierce shot-spear|
|참치초밥 `tunaSushi`|food / twin / gust|재료 → sl-rise-fire / 근접 → sl-cross-gold / sl-whirl-green → sheet-water-hit|pierce sl-thrust-orange / pierce sl-sweep-cyan|
|오징어튀김 `squidFry`|food / gust / breath|재료 → sheet-grape-hit / sl-whirl-green → sheet-water-hit / sk-pierce → sl-rise-fire|zone shot-ice|
|문어솥밥 `octopusRice`|food / magic / spirit|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|area sheet-grape-skill, chain sl-arc-bolt|
|꽃게탕 `crabSoup`|food / charge|재료 → sheet-water-hit / 근접 → sl-smash-gold|burn sl-rise-fire, mark sk-mark / burn sl-rise-fire, mark hit-shock|
|바지락 칼국수 `clamNoodles`|food / sword / fist|재료 → hit-shock / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|—|
|랍스터 버터구이 `lobsterButter`|food / spear|재료 → hit-shock / 근접 → sl-thrust-orange|boss sk-boss / boss shot-spear|
|바나나우유 `bananaMilk`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|zone sheet-water-skill|
|레몬 생선구이 `lemonFish`|food / gust / breath|재료 → hit-shock / sl-whirl-green → sheet-water-hit / sk-pierce → sl-rise-fire|mark sk-mark|
|복숭아 크림 `peachCream`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|—|
|망고 코코넛밥 `mangoRice`|food / magic / spirit|재료 → hit-shock / wp-arcane → hit-shock / wp-arcane → sheet-grape-hit|—|
|파인애플 볶음밥 `pineRice`|food / blunt / spirit|재료 → hit-shock / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|area sk-burst / area hit-shock / area sheet-grape-skill|
|수박화채 `melonPunch`|food / magic|재료 → sl-rise-fire / wp-arcane → sl-rise-fire|zone shot-ice|
|블루베리 머핀 `berryMuffin`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|chain sl-arc-bolt|
|꿀떡 `honeyRiceCake`|food / magic|재료 → sl-holy-cross / wp-holylance → sl-holy-cross|zone sheet-water-skill|
|브라우니 `brownie`|food / sword|재료 → sl-rise-fire / 근접 → sl-sweep-cyan|burst sk-area|
|카페라테 `coffeeLatte`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|pierce sl-thrust-orange|
|아몬드 쿠키 `almondCookie`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|mark sk-mark / mark hit-shock|
|땅콩밥 `peanutRice`|food / magic / spirit|재료 → hit-shock / wp-arcane → hit-shock / wp-arcane → sheet-grape-hit|—|
|올리브 빵 `oliveBread`|food / blunt|재료 → sl-sweep-cyan / 근접 → sl-smash-gold|mark sk-mark, pierce shot-spear / mark hit-shock, pierce shot-spear|
|한라봉 셰이크 `hallabongMilk`|food / magic|재료 → sl-rise-fire / wp-arcane → sl-rise-fire|area sk-area, chain sk-chain|
|수박 포도화채 `grapePunch`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|zone shot-ice|
|허브 버섯구이 `herbMushroom`|food / magic|재료 → sl-sweep-cyan / wp-leafspiral → sl-sweep-cyan|—|
|새우튀김 `shrimpTempura`|food / spear|재료 → sheet-water-hit / 근접 → sl-thrust-orange|pierce sl-thrust-orange / pierce shot-spear|
|치즈 김치볶음밥 `cheeseKimchiRice`|food / blunt / spirit|재료 → sl-rise-fire / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|area sk-area, burn sk-burn|
|해물라면 `seaRamen`|food / sword / fist|재료 → sheet-water-hit / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|area sheet-water-skill, chain sl-arc-bolt / area sheet-water-skill, chain sheet-water-hit|
|랍스터 해물라면 `lobsterSeaRamen`|food / sword / fist|재료 → sheet-water-hit / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|boss sk-boss / boss hit-shock|
|햄버거 `burger`|food / fist|재료 → hit-shock / 근접 → sl-smash-gold|burst sk-burst / burst hit-shock|
|치즈버거 `cheeseBurger`|food / fist|재료 → hit-shock / 근접 → sl-smash-gold|mark sk-mark / mark hit-shock|
|트러플 치즈버거 `truffleBurger`|food / magic|재료 → sl-rise-fire / wp-arcane → sl-rise-fire|boss sk-boss|
|생크림 케이크 `creamCake`|food / magic|재료 → sl-holy-cross / wp-holylance → sl-holy-cross|—|
|딸기 케이크 `strawberryCake`|food / dart|재료 → sheet-grape-hit / shot-spear → sl-thrust-orange|chain sl-arc-bolt / chain sheet-grape-hit|
|프리미엄 웨딩케이크 `weddingCake`|food / magic|재료 → sheet-grape-hit / wp-arcane → sheet-grape-hit|—|
|달걀볶음밥 `eggRice`|food / blunt / spirit|재료 → hit-shock / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|burst sk-burst / burst hit-shock|
|오므라이스 `omelet`|food / blunt / spirit|재료 → hit-shock / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|burst sk-burst / burst hit-shock|
|비빔밥 `bibimbap`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|area sk-burst, chain sk-chain|
|카레라이스 `curry`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|mark sk-mark / mark hit-shock|
|불고기 `bulgogi`|food / blunt / fist|재료 → hit-shock / 근접 → sl-smash-gold|burn sl-rise-fire|
|떡볶이 `tteok`|food / twin / gust|재료 → sl-rise-fire / 근접 → sl-cross-gold / sl-whirl-green → sheet-water-hit|area sk-area|
|김밥 `kimbap`|food / sword|재료 → sl-sweep-cyan / 근접 → sl-sweep-cyan|—|
|초밥 `sushi`|food / twin / gust|재료 → shot-ice / 근접 → sl-cross-gold / sl-whirl-green → sheet-water-hit|boss sk-boss|
|당근수프 `soup`|food / magic / gust|재료 → sl-rise-fire / wp-arcane → sl-rise-fire / sl-whirl-green → sheet-water-hit|zone sheet-water-skill|
|마르게리타 피자 `pizza`|food / blunt / spirit|재료 → sl-rise-fire / 근접 → sl-smash-gold / wp-arcane → sheet-grape-hit|area sk-area|
|토마토 파스타 `pasta`|food / spear / spirit|재료 → sl-rise-fire / 근접 → sl-thrust-orange / wp-arcane → sheet-grape-hit|pierce sl-thrust-orange / pierce shot-spear|
|치즈오믈렛 `cheese`|food / blunt / charge|재료 → hit-shock / 근접 → sl-smash-gold|—|
|팬케이크 `pancake`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|—|
|양파 치즈 그라탱 `gratin`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|area sk-burst, burn sl-rise-fire / area hit-shock, burn sl-rise-fire|
|생선전 `fish`|food / blunt / gust|재료 → shot-ice / 근접 → sl-smash-gold / sl-whirl-green → sheet-water-hit|zone sheet-water-skill / zone shot-ice|
|양파수프 `onion`|food / twin / claw|재료 → sl-holy-cross / 근접 → sl-cross-gold / 근접 → sl-claw-red|mark sk-mark, zone sheet-water-skill / mark sl-cross-gold, zone sheet-water-skill|
|떡국 `ricecake`|food / magic|재료 → sl-holy-cross / wp-holylance → sl-holy-cross|—|
|치즈 리소토 `risotto`|food / magic|재료 → hit-shock / wp-arcane → hit-shock|mark sk-mark|
|연어초밥 `salmonSushi`|food / magic|재료 → sheet-water-hit / wp-iceshard → sheet-water-hit|boss sk-boss|
|캐비어 토스트 `caviarToast`|food / magic|재료 → sl-rise-fire / wp-arcane → sl-rise-fire|burst sk-area|
|트러플 파스타 `trufflePasta`|food / spear|재료 → hit-shock / 근접 → sl-thrust-orange|area sk-burst, mark sk-mark|
|연어 스테이크 `salmonSteak`|food / spear|재료 → shot-ice / 근접 → sl-thrust-orange|burst sk-burst|
|솥밥 `riceBowl`|food / magic / spirit|재료 → sl-holy-cross / wp-holylance → sl-holy-cross / wp-arcane → sheet-grape-hit|—|
|달걀프라이 `friedEgg`|food / blunt / charge|재료 → hit-shock / 근접 → sl-smash-gold|—|
|소고기 스테이크 `steak`|food / fist|재료 → hit-shock / 근접 → sl-smash-gold|—|
|당근구이 `roastCarrot`|food / spear|재료 → sl-rise-fire / 근접 → sl-thrust-orange|zone sheet-water-skill|
|구운 양파 `onionRoast`|food / twin / claw|재료 → sheet-grape-hit / 근접 → sl-cross-gold / 근접 → sl-claw-red|mark sk-mark / mark sl-cross-gold|
|토마토 수프 `tomatoSoup`|food / charge|재료 → sl-rise-fire / 근접 → sl-smash-gold|area sk-area / area hit-shock|
|플랫브레드 `flatbread`|food / blunt|재료 → hit-shock / 근접 → sl-smash-gold|—|
|우유 푸딩 `pudding`|food / magic|재료 → sl-holy-cross / wp-holylance → sl-holy-cross|—|
|치즈 토스트 `cheeseToast`|food / sword|재료 → hit-shock / 근접 → sl-sweep-cyan|—|
|생선구이 `grilledFish`|food / gust / breath|재료 → shot-ice / sl-whirl-green → sheet-water-hit / sk-pierce → sl-rise-fire|—|
|김주먹밥 `seaweedRoll`|food / sword|재료 → sl-sweep-cyan / 근접 → sl-sweep-cyan|—|
|떡구이 `grilledTteok`|food / twin / spirit|재료 → sl-rise-fire / 근접 → sl-cross-gold / wp-arcane → sheet-grape-hit|area sk-area|
|고추장 비빔국수 `spicyNoodles`|food / spirit|재료 → sl-rise-fire / wp-arcane → sheet-grape-hit|mark sk-mark|
|카레 스튜 `curryStew`|food / blunt / sword|재료 → hit-shock / 근접 → sl-smash-gold / 근접 → sl-sweep-cyan|—|
|판타지 뿌리구이 `rootRoast`|food / magic|재료 → sl-sweep-cyan / wp-leafspiral → sl-sweep-cyan|zone hit-shock|
|구운 연어 `salmonGrill`|food / frost|재료 → shot-ice / wp-iceshard → shot-ice|—|
|캐비어 카나페 `caviarCanape`|food / bow|재료 → sl-rise-fire / wp-arrowfire → sl-rise-fire|—|
|트러플구이 `truffleRoast`|food / sword|재료 → sl-rise-fire / 근접 → sl-sweep-cyan|mark sk-mark / mark sl-cross-gold|
|라면사리 `pantry18`|food / sword / fist|재료 → sl-holy-cross / 근접 → sl-sweep-cyan / 근접 → sl-smash-gold|—|
|볶음김치 `pantry19`|food / spirit|재료 → sl-rise-fire / wp-arcane → sheet-grape-hit|mark sk-mark|
|돼지고기구이 `pantry20`|food / blunt / fist|재료 → hit-shock / 근접 → sl-smash-gold|—|
|닭구이 `pantry21`|food / fist|재료 → hit-shock / 근접 → sl-smash-gold|—|
|감자구이 `pantry22`|food / magic|재료 → sl-rise-fire / wp-arcane → sl-rise-fire|zone hit-shock|
|오렌지주스 `pantry23`|food / magic|재료 → sheet-water-hit / wp-iceshard → sheet-water-hit|—|
|새우구이 `pantry24`|food / spear|재료 → shot-ice / 근접 → sl-thrust-orange|—|
|전복구이 `pantry25`|food / gust / breath|재료 → sl-rise-fire / sl-whirl-green → sheet-water-hit / sk-pierce → sl-rise-fire|—|
|사과주스 `pantry26`|food / magic|재료 → sl-sweep-cyan / wp-leafspiral → sl-sweep-cyan|—|
|버섯구이 `pantry27`|food / magic|재료 → sl-sweep-cyan / wp-leafspiral → sl-sweep-cyan|mark sk-mark|
|대파구이 `pantry28`|food / twin / claw|재료 → hit-shock / 근접 → sl-cross-gold / 근접 → sl-claw-red|zone sk-mark / zone hit-shock|
|마늘구이 `pantry29`|food / twin / claw|재료 → hit-shock / 근접 → sl-cross-gold / 근접 → sl-claw-red|mark sk-mark / mark sl-cross-gold|
|즉석떡볶이 `hiddenTteok`|magic|wp-arcane → hit-shock|area sk-burst|
|쌀 `raw0`|food|재료 → sl-holy-cross|—|
|달걀 `raw1`|food|재료 → hit-shock|—|
|소고기 `raw2`|food|재료 → hit-shock|—|
|당근 `raw3`|food|재료 → sl-rise-fire|—|
|양파 `raw4`|food|재료 → sheet-grape-hit|—|
|토마토 `raw5`|food|재료 → sl-rise-fire|—|
|밀가루 `raw6`|food|재료 → sl-holy-cross|—|
|우유 `raw7`|food|재료 → sl-holy-cross|—|
|치즈 `raw8`|food|재료 → hit-shock|—|
|생선 `raw9`|food|재료 → shot-ice|—|
|김 `raw10`|food|재료 → sl-sweep-cyan|—|
|떡 `raw11`|food|재료 → sl-holy-cross|—|
|고추장 `raw12`|food|재료 → sl-rise-fire|—|
|카레가루 `raw13`|food|재료 → hit-shock|—|
|판타지 뿌리 `raw14`|food|재료 → sl-sweep-cyan|—|
|연어 `raw15`|food|재료 → shot-ice|—|
|캐비어 `raw16`|food|재료 → sl-rise-fire|—|
|트러플 `raw17`|food|재료 → sl-rise-fire|—|
|라면 면 `raw18`|food|재료 → sl-holy-cross|—|
|김치 `raw19`|food|재료 → sl-rise-fire|—|
|돼지고기 `raw20`|food|재료 → hit-shock|—|
|닭고기 `raw21`|food|재료 → sl-holy-cross|—|
|감자 `raw22`|food|재료 → hit-shock|—|
|오렌지 `raw23`|food|재료 → sl-rise-fire|—|
|새우 `raw24`|food|재료 → sheet-water-hit|—|
|전복 `raw25`|food|재료 → sl-rise-fire|—|
|사과 `raw26`|food|재료 → sl-rise-fire|—|
|버섯 `raw27`|food|재료 → sl-sweep-cyan|—|
|대파 `raw28`|food|재료 → sl-sweep-cyan|—|
|마늘 `raw29`|food|재료 → sl-holy-cross|—|
|딸기 `raw30`|food|재료 → sheet-grape-hit|—|
|버터 `raw31`|food|재료 → hit-shock|—|
|설탕 `raw32`|food|재료 → sl-holy-cross|—|
|소금 `raw33`|food|재료 → sl-holy-cross|—|
|식용유 `raw34`|food|재료 → hit-shock|—|
|콩 `raw35`|food|재료 → sl-sweep-cyan|—|
|옥수수 `raw36`|food|재료 → hit-shock|—|
|고구마 `raw37`|food|재료 → sheet-grape-hit|—|
|두부 `raw38`|food|재료 → sl-holy-cross|—|
|배추 `raw39`|food|재료 → sl-sweep-cyan|—|
|양배추 `raw40`|food|재료 → sl-sweep-cyan|—|
|오이 `raw41`|food|재료 → sl-sweep-cyan|—|
|고추 `raw42`|food|재료 → sl-rise-fire|—|
|파프리카 `raw43`|food|재료 → sl-rise-fire|—|
|가지 `raw44`|food|재료 → sheet-grape-hit|—|
|시금치 `raw45`|food|재료 → sl-sweep-cyan|—|
|호박 `raw46`|food|재료 → sl-rise-fire|—|
|오리고기 `raw47`|food|재료 → hit-shock|—|
|양고기 `raw48`|food|재료 → hit-shock|—|
|참치 `raw49`|food|재료 → shot-ice|—|
|오징어 `raw50`|food|재료 → sl-holy-cross|—|
|문어 `raw51`|food|재료 → shot-ice|—|
|꽃게 `raw52`|food|재료 → sheet-water-hit|—|
|바지락 `raw53`|food|재료 → hit-shock|—|
|랍스터 `raw54`|food|재료 → sl-rise-fire|—|
|바나나 `raw55`|food|재료 → hit-shock|—|
|레몬 `raw56`|food|재료 → hit-shock|—|
|복숭아 `raw57`|food|재료 → sheet-grape-hit|—|
|망고 `raw58`|food|재료 → hit-shock|—|
|파인애플 `raw59`|food|재료 → hit-shock|—|
|수박 `raw60`|food|재료 → sl-rise-fire|—|
|블루베리 `raw61`|food|재료 → sheet-grape-hit|—|
|코코넛 `raw62`|food|재료 → sl-holy-cross|—|
|꿀 `raw63`|food|재료 → hit-shock|—|
|카카오 `raw64`|food|재료 → sl-rise-fire|—|
|커피콩 `raw65`|food|재료 → hit-shock|—|
|아몬드 `raw66`|food|재료 → hit-shock|—|
|땅콩 `raw67`|food|재료 → hit-shock|—|
|생크림 `raw68`|food|재료 → sl-holy-cross|—|
|간장 `raw69`|food|재료 → hit-shock|—|
|올리브 `raw70`|food|재료 → sl-sweep-cyan|—|
|한라봉 `raw71`|food|재료 → sl-rise-fire|—|
|포도 `raw72`|food|재료 → sheet-grape-hit|—|
|허브 `raw73`|food|재료 → sl-sweep-cyan|—|
