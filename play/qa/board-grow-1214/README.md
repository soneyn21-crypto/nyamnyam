# 5-12 전장과 출현 표시

화면 비교는 병합 복구 f6f9ebd에 그림·진동 변경 6a726cb까지 더한 상태가 기준이다. 전투 시뮬레이션은 그림·진동 변경 전 기준이다. 첫 열 두 번째 칸의 단거리 요리몬을 선택한 상태에서 비교했다. 자동 배치를 사지 않은 계정이다.

|화면|이전|변경|전장 크기 변화(px)|28칸 공통 한 변(px)|
|---|---|---|---|---:|
|568×320|[전](before-568.jpg)|[후](after-568.jpg)|286×239 → 292×247|27.94|
|844×390|[전](before-844.jpg)|[후](after-844.jpg)|539×309 → 545×317|51.42|
|915×412|[전](before-915.jpg)|[후](after-915.jpg)|586×331 → 592×339|55.08|
|1280×590|[전](before-1280.jpg)|[후](after-1280.jpg)|912×501 → 918×509|83.42|
|2400×1080|[전](before-2400.jpg)|[후](after-2400.jpg)|1918×991 → 1924×999|165.08|

투표 결과 미수신. 7열을 유지하면 이전 21개 좌표와 인접 관계가 그대로 남는다. 568 화면의 배치 영역 폭 201.6px에서 간격 1px를 빼면 8열은 24.3px, 7열은 27.9px다. 8열은 32칸까지 늘어나는 영향도 있다. 이번 변경은 7열 4행을 사용한다. 20칸·21칸 저장은 플레이어와 AI 모두 뒤에 빈칸만 채운다. 공개판 저장에 접근하지 않는다.

실제 버튼은 정사각형으로 가운데 정렬한다. 공격과 강조선은 같은 논리 칸을 사용한다. 기기별로 공격 대상이 바뀌지 않도록 좌표를 고정했으므로 좁은 화면에서는 강조선이 버튼 사이의 세로 여백도 포함한다. 경로 안쪽의 가로 여백은 양쪽 5%씩 사거리에서 제외했다. 안쪽 두 줄의 장거리는 세로 두 칸으로 가장 가까운 가로 경로에 닿는다.

## 보통 난이도

동일 시드 40회씩, 웨이브 1~8, 자동 합성·조커·자동 배치 사용. 아래 수치는 마지막 웨이브 통과 횟수다.

|스테이지|기존|변경|
|---|---:|---:|
|1-1|40|40|
|1-5|39|39|
|1-10|40|40|
|1-30|40|40|
|5-30|37|37|
|10-30|23|22|

양쪽 모두 240회 중 종료 시 전 칸이 찬 경우는 0회였다. 도중의 최대 점유를 기록한 값은 아니다. 상한은 28로 두고 보상·가격은 유지했다. 마지막 판의 장거리 유닛은 중간 줄에서 양쪽 가로 경로를 동시에 공격하기 어려워졌다. 변경 직후 19승, 중앙 배치 선호 완화 시 18승, 장거리 계수만 0.95에서 0.99로 변경 시 20승이었다. 두 실험은 원복했다. 2지역 이후 보스 체력 증가 계수만 2.4에서 2.1로 낮춰 마지막 판 22승(55%)을 얻었다. 최종 배율은 3.4에서 3.1로, 무한 탑도 동일하게 적용된다. 이번 비교에는 탑과 어려움·지옥을 포함하지 않았다.

## Arena 제작 요청

현재는 승인된 art/fx/sk-mark.webp, art/fx/hit-flash.webp, art/ui/icon-chefhat.webp를 사용한다. 순환 경로의 왼쪽 위 모서리에서 오른쪽으로 출격하고, 왼쪽 변을 따라 올라오는 마지막 구간에 주방을 표시한다. 주방에 닿아도 몬스터를 삭제하지 않는다. 전투 전환 시 문이 열리고 0.6초 이내에 빛이 사라진다. 절전 모드는 준비 중 반복 애니메이션을 생략한다.

- **출현 게이트** 512×512 RGBA, 닫힘·열림·빛/연무 3장, 동일 중심과 크기. 투명 WebP와 원본 PNG. 19~100px 표시용.

  “Create a tiny readable monster spawn portal for a landscape Korean food-defense game. Match the approved painted map and chibi UI. Three-quarter overhead view, squat dark stone arch with a violet spiral core, warm brass rim and two chunky chipped stones. Monsters exit toward screen right. Keep all details within a circular silhouette with 8% transparent padding. Supply three registered transparent layers on separate square canvases: sleeping sealed arch, open luminous arch, and isolated soft lavender mist with a small glint. Identical pivot at center. No ground, characters, lettering, arrows or frame.”

- **주방 표식** 256×256 RGBA, 1장, 투명 WebP와 원본 PNG. 12~65px 표시용.

  “Paint one iconic miniature kitchen door marker, three-quarter overhead view. Warm honey-lit doorway, dark toasted wood surround, oversized ivory chef hat as the roof and a single gold star. Incoming monsters approach from below. Match the portal’s chunky outline, simple values and light direction. Centered, isolated transparent square, 8% transparent margin, legible at 12 pixels. No text, arrows, scenery or characters.”

## 회귀 절차

저장 복원 시 21번째 칸까지 채운 플레이어와 20칸 AI를 두 번 불러와 순서와 빈칸을 확인한다. 준비 단계 자리 교환, 전투 중 마지막 칸까지 드래그, 튜토리얼 이동 대상, 게이트 전환을 확인한다. 사거리는 28칸 × 3단계 × 경로 512지점에서 실제 판정과 강조선을 비교한다.

저장소 루트에서 두 서버의 play/ 주소를 BEFORE와 AFTER에 지정한다.

```bash
python tools/test_play_battle.py
for t in board_grow board_geometry formation square_range wave_formation; do
  python "play/tests/$t.py" "$AFTER" || exit 1
done
for t in test_exchange_goal play_ui_smoke test_auto_merge; do
  python "tools/$t.py" "$AFTER" || exit 1
done
python play/tests/board_compare.py "$BEFORE" "$AFTER" 40 1 5 10 30 150 300
python play/tests/mobile_soak.py "$AFTER" low 1 30
```

별도 구형 tools/test_guide15.py는 기준판과 변경판 모두 자동 지급 직후 첫 소환 단계에서 수동 뽑기 단계 0을 기대해 중단된다. board_grow.py의 이동 안내 검사는 11단계로 직접 진입한다. 전체 튜토리얼 완주를 검증하지 않았다.

## 저사양 성능

Chromium 모바일 915×412, DPR 1, CPU 4배 감속, 저사양 모드, 적 300·G7 8명·3배속·조커·피해 표시 동시 부하. mobile_soak.py로 순차 측정했다.

|비교 조건|기존 평균 FPS / p95 ms|변경 평균 FPS / p95 ms|
|---|---:|---:|
|그림·진동 병합 전 12초|20.53 / 83.4|19.43 / 133.3|
|그림·진동 병합 전 30초|21.98 / 100.0|15.86 / 133.4|
|그림·진동 병합 후 30초 단독 측정|미측정|8.31 / 316.6|
|그림·진동 병합 후 동일 조건 18초|23.27 / 83.3|19.29 / 116.7|

평균 FPS 하락과 p95 증가가 관찰됐다. 30 FPS 미달이며 원인을 분리하지 못했다. 단기 에뮬레이션으로 실기기 발열은 판단할 수 없다.

6a726cb 병합 후 필수 5종 및 board_geometry, board_grow, test_auto_merge, wave_formation 통과. play_ui_smoke는 세로 포함 6개 화면에서 통과했다.
