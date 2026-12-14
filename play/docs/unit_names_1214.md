# 12월 14일 요리몬 이름과 전투 조작

## 휘두름이 사라진 경로

- `git log -S'dataset.sweep' -- play/motion-bank.js`에서 8328f5b에 추가된 부채꼴 표시 영역이 남아 있었다. c6d2611의 사거리 변경 뒤에도 타격과 대상 선택은 이뤄졌다. `props`의 무기군 검사는 동물이나 정령에 사람 무기를 붙이지 않도록 유지했다.
- `git log -S'!lite&&enhancedFeedback()' -- play/motion-bank.js`에서 cacb1f2의 생략 조건을 확인했다. 절전, 3배속, 적 48마리 이상 등에서 몸동작을 단순화할 때 궤적 생성까지 건너뛰었다.
- fc5cdb8에서 일부 한도를 80으로 올리고 CSS 숨김을 풀었지만, eaf3c4f에서 추가한 index.html의 syncPoses는 절전 24마리부터 대기열을 통째로 버렸다. 24마리 절전에서 3초간 공격 21회, 궤적 0회를 재현했다.
- 이제 자세를 다른 연출이 담당하거나 혼잡할 때도 공격자의 앞쪽에 한손검은 한 줄 베기와 3타 찌르기, 쌍검은 교차하는 두 줄, 창은 길쭉한 창끝, 둔기는 이중 충격선을 그린다. 절전에서는 잔상과 보조 무기, 키프레임 수와 동시에 재생하는 전신 동작 수를 줄인다. 사용자가 타격 연출을 끄거나 동작 줄이기를 요청한 경우는 존중한다.

| 조건 | 3초간 근접 공격 | 방향 검사 통과 | 화면 |
|---|---:|---:|---|
| 일반 4마리 | 21 | 21 | [GIF](../tests/screens/names/melee-normal.gif) |
| 절전 24마리 | 21 | 21 | [GIF](../tests/screens/names/melee-low.gif) |
| 일반 3배속 84마리 | 21 | 21 | |
| 절전 3배속 180마리 | 21 | 21 | |

표의 수치는 윗줄 배치 기준이다. GIF는 숫자가 궤적을 덜 가리도록 아랫줄에서 재촬영했고 네 조건 모두 17회 중 17회 통과했다.

915×412 Chromium에서 5-7 전투의 시뮬레이션을 100ms씩 진행했다. 공격자, 무기군, 시각과 실제 공격 대상 방향을 검사한다. GIF는 인코딩 지연을 제외하려고 유한 애니메이션 시간을 프레임마다 맞췄다. 이 검사는 실기기 FPS 측정과 별개다.

## 이름표

[unit-names.json](../unit-names.json)의 키는 게임 ID다. main의 dishIndex에서 원재료 74종을 제외하면 상급 16종을 포함해 212종이다. 세 단계는 ★1~2, ★3~5, ★6~9다. 공백을 제외한 636개 이름에 중복이 없다. 원재료와 레시피 판정에 쓰는 원래 이름, 저장 키는 유지했다.

- confirmed 15종은 기존 3단계 이름을 유지했다. guardian 4종은 기존 수호자 이름을 2단계에 유지했다.
- vote 193종의 기본 이름 후보와 성장 방향을 비교했다. ballot은 후보 번호, votes는 ChatGPT, Gemini, 편집자(Codex) 순서다. A는 재료와 역할을 드러내는 원안, B는 대안이다. A 192종과 B 1종이 선정됐다. 단계별 수식어는 외형과 무기군에 맞게 편집했다. 636개 표기를 각각 따로 투표한 것은 아니다.
- 기존 스크립트 순서와 첫 화면의 동기 조회를 유지하기 위해 actors.js에 단계별 문자열을 두고, 브라우저 테스트에서 JSON과 전체 등급을 대조한다. 레시피 목록과 교환 가능 목록에는 요리 이름을 작게 병기한다.

[소환](../tests/screens/names/summon.png) · [상세](../tests/screens/names/inspect.png) · [뽑기](../tests/screens/names/gacha.png)

## 전투 배치

일반 솔로 전투 중 8px 이상 끌면 [도착 칸의 사거리](../tests/screens/names/fight-range.png)를 표시한다. 빈칸에 놓으면 이동하고 다른 유닛 위에 놓으면 [자리를 바꾼다](../tests/screens/names/fight-swap.png). 다음 공격은 새 칸에서 판정하며 양쪽의 기존 공격 대기 시간이 0.3초보다 길면 그대로 유지한다. 도중에 전투 단계나 대상 유닛이 바뀌면 취소한다.

## 재검사

play 폴더에서 해당 폴더를 서비스하는 URL을 지정한다. GIF와 PNG를 다시 만들 때만 마지막 인자로 tests/screens/names 경로를 추가한다.

```sh
python tests/melee_sweeps.py "$URL"
BOTTOM_ROW=1 python tests/melee_sweeps.py "$URL" tests/screens/names
python tests/unit_names.py "$URL"
python tools/test_attack_fx_alignment.py "$URL"
python tests/power_mode.py "$URL"
python tests/square_range.py "$URL"
```

### 회귀 검사 메모

공격 이펙트 정렬 검사에서 기본 공격 6건과 스킬 8건의 중심 오차는 최대 0.01px, 공격자 영역과 겹친 비율은 최대 0.13%였다. 카드 교환에서는 내부 추천 결과의 레시피명을 유지하고 화면에서만 단계별 유닛명으로 변환한다. test_exchange_goal과 test_exchange_recipes를 통과했다.

선별 실행한 기존 검사 중 아래 8개는 실패했다. 변경 전 main의 코드에서도 각각 재현했다. 검사를 통과시키기 위해 현재 전투 규칙이나 테스트 기대값을 바꾸지 않았다.

| 검사 | 실패 지점 |
|---|---|
| test_guide15, test_guide15_reload | 튜토리얼 첫 소환 단계 |
| test_strategy | 안전한 합성 추천 |
| test_food_shots | 기대하는 고정 피해량 21과 실제 피해량 차이 |
| test_impact_settings | 진동 8ms 기록 누락 |
| test_trade_discovery | 자동 패 지급 이후 quickDraw 요소 없음 |
| test_trade_matrix | 상급 abaloneMoon 재료 조건 |
| test_card_shop | collectionBody 높이 초과 |
