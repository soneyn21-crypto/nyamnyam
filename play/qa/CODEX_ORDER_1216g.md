# CODEX 주문 1216g — 잔렉·버벅임 최적화 (play/ 만, 루트·app·beta 금지)

대표 지적: 전투가 뚝뚝 끊기고, 버튼이 가끔 안 먹힘, 전반적으로 잔렉. 1216e(렉·탭·맵 겹침)와 묶어서 처리.
최신 main에서 작업, 결과는 codex_out 폴더에 patch + README + 측정 기록 zip.

## 1. 먼저 측정 (고치기 전·후 같은 방법으로)
- Chrome 성능 기록, CPU 4배 느리게(저가 폰 가정), 915x412 가로, 1-1 / 5-20 스테이지, 적 80마리 이상 구간.
- 기록할 것: 평균 FPS, 1% 저점 FPS, 50ms 넘는 긴 작업 수, 버튼 누른 뒤 반응까지 시간, 메모리.
- 원인 상위 10개를 함수·파일 이름으로 표에 적기.

## 2. 의심 지점 (확인 후 고칠 것)
- portrait1216.js 등에 500ms마다 도는 setInterval 여러 개(Claude가 넣은 것) → 이벤트·MutationObserver·ResizeObserver로 바꾸거나 하나로 합치고, 전투 중엔 멈춤.
- noticestack1216.js, taprescue1216.js 의 반복 타이머.
- 매 프레임 getBoundingClientRect·getComputedStyle 등 레이아웃 강제 계산.
- 피해 숫자·투사체·이펙트 DOM 요소를 매번 새로 만들고 지움 → 미리 만들어 재사용(풀링), 화면 동시 개수 상한.
- 큰 이미지 디코딩이 전투 중에 일어남 → 전투 시작 전에 미리 디코딩.
- 그림자·blur·filter 같은 비싼 CSS가 전투 화면에 있음 → 전투 중 끄기.
- #stageTerrain ::before/::after 반투명 겹침 레이어(1216e) 제거.

## 3. 목표 (통과해야 완료)
- CPU 4배 느리게 + 적 80마리에서 평균 55FPS 이상, 1% 저점 40FPS 이상.
- 50ms 넘는 긴 작업: 전투 1분에 3개 이하.
- 버튼 반응 100ms 이내, 탭 무시 0건 (아무 버튼 50번 연타 테스트).
- 기존 테스트(play_ui_smoke, test_play_battle, test_auto_merge, skill_sequence, test_ui_yorimon_1216, test_card_shop) 전부 통과.
- 화면 모습·연출이 바뀌면 안 됨 (전후 스크린샷 비교 첨부).
- 저사양에서 자동으로 이펙트 양을 줄이는 기능이 있으면 그대로 쓰고, 없으면 FPS가 45 밑으로 떨어질 때만 자동으로 줄이게.
