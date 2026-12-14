# 12월 14일 2차 정리

main 90f8c9b 기준. 상위 폴더의 directives.csv에서 10개 지시만 재판정했다. issues.csv의 2차 행에는 세 해상도별 대표 캡처를 세미콜론으로 구분했다. 1차 자료는 당시 상태를 보존한다.

## 검증 범위

각 폴더에 35장씩 보관한다. Chromium 터치 모드에서 화면 크기를 바꿨고 실제 모바일 기기나 결제 서버는 사용하지 않았다.

| 항목 | 캡처 또는 근거 | 검사 방법 |
|---|---|---|
| 카드 팝업 | cards, album, history-empty, history, mail | 공통 제목 띠와 닫기 위치, 강화·도감 가로 넘침, 빈 기록 → 뽑기, 1회 뽑은 뒤 이름과 잔액 표시 |
| 초반 체력 | hp.csv | 전후 spawn 호출 결과 비교. 300단계 × 난이도 3 × 수입 2 × 8라운드 × 적 6종. 자연 출현하지 않는 조합도 생성해 비교 |
| 승급 | grade1~6, cost1~5 | 실제 영웅 패널에 레벨 10 등급별 테스트 블록을 넣고 문구 너비·높이와 중앙 터치 검사. 승급 결제는 하지 않음 |
| 결과창 | reward, reward-bottom, loss | 승·패 제목과 모든 결과 버튼의 터치 지점, 미션 알림, 토큰 지급 표시, 실제 웨이브 확인. 현행 창에는 별도 마스코트가 나타나지 않았음 |
| 만석 | full | 모든 칸에 합성 잠금 적용. 판매 없이 바로 전투로 넘어갈 수 있는 안내와 활성 버튼 확인 |
| 3배속 | speed-available, speed-expired | 베타 무제한을 끈 브라우저에서 최초 24시간, 체험 중, 만료, 영구권 상태 확인 |
| 설명 탭 | rank, alert, cost1 | 족보 본문과 안내창, 영웅 등급 혜택은 탭으로 닫힘. 선택 확인창은 본문을 눌러도 유지 |
| 상점 | shop-* | 추천·소비·재화·장비·패키지·무료의 가격과 출시 예정 필터 검사. 전용 뽑기 탭은 카드 상점 회귀 검사로 검증 |
| 화폐 | full, joker7, shop-money | 문장·숫자 버튼·별 등급을 같은 팝업에 넣어 변환 결과도 검사. 전투 코인만 기존 100배 표시 유지 |
| 재접속 | boss, restored, reward, rejoined | 첫 수집 안내가 남은 1-1의 시계를 145초로 옮겨 finalPack으로 보스를 생성. 일시정지 후 탭 새로고침 전후 시간·적 UID·HP·거리·전투 단계 비교. 종료부에서 적 HP를 0으로 설정하고 실제 정산을 두 번 호출. 추가 새로고침 두 번 뒤 토큰 +12 유지 및 첫 수집 안내 재개 확인 |
| 지속효과 칩 | joker1, joker7 | 효과 1개 및 스트레스 조건 7개. 지도·전투 통계·패·조작부와 사각형 교차, 화면 이탈, 빈 문구 검사 |

### 판정 기준

- 현행 1-1에 이미 적용된 보정과 방어형 추가 보정을 보존했다. 별도 목표 수치가 없어 일반 스테이지 턴 전투의 보스 외 적에 90%, 91%, 92%, 93%, 94%를 순차 적용했다. 5라운드는 내부 4웨이브의 첫 반복이다. 6~8라운드·보스는 전후 동일하다. 탑·대전·연습은 완화 대상에서 제외했다. 클리어율 실험은 포함하지 않았다.
- 글꼴은 네이티브 dialog, 전투 오버레이, role=dialog, 코치·도우미 공통 규칙으로 지정했다. 확인·결제·대상 선택·설정·조커·결과창은 설명 탭으로 동작을 대신 실행하지 않는다. 카드 개봉과 연출 전용 창은 기존 스킵 규칙을 유지한다. 공통 처리와 대표 화면 표본 검사이며 모든 동적 문장 조합을 캡처한 것은 아니다.
- 복원은 기존 Navigation API의 같은 탭 새로고침 범위다. 다른 기기·새 탭 간 전투 이전은 대상이 아니다. 테스트용 상태는 격리한 브라우저에만 기록한다.

## 재실행

저장소 루트에서 별도 터미널로 python -m http.server 8902를 실행한다. Chromium, Python Playwright 및 비교용 커밋 90f8c9b가 필요하다.

```sh
url=http://127.0.0.1:8902/play/
python -B docs/consolidate_1214/round2/hp.py "$url"
python -B docs/consolidate_1214/round2/check.py "$url"
python -B tools/test_battle_reload.py "$url"
python -B tools/test_turn.py "$url"
python -B play/qa/test_card_shop.py "$url" /tmp/nyam-check-cards
python -B play/qa/test_batch.py "$url" /tmp/nyam-check-batch
python -B -m unittest tools.test_release_assets
```
