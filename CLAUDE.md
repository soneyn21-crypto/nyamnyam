# nyamnyam 저장소 = 냠냠디펜스 (아내용 퍼즐 디펜스, PWA)

주소: https://soneyn21-crypto.github.io/nyamnyam/ (실험판: /nyamnyam/beta/, 거대 신수 실험판: /nyamnyam/beta/giant/)
- 솔이 게임(soneyn 저장소)과 앱 범위·설치·소리·캐시가 겹치지 않도록 따로 분리한 저장소.
- 서비스 워커 캐시 앞글자 nyamdef-, localStorage 앞글자 fd(실험판 fdb).
- 그림 a/, 소리 s/.

## 이 브랜치(exp/v104) = 실험판 전체 소스 — Claude Code는 여기부터 읽고 이어서 작업
1. handoff/docs/WORKLOG.md — 버전별 작업 기록(맨 아래가 최신: v105b)
2. handoff/docs/냠냠디펜스_개선사항_구현현황.md — 전체 개선사항 추적표(적용·보류·결정 대기)
3. handoff/docs/냠냠디펜스_v105b_작업보고서.md — 가장 최근 작업과 "결정이 필요한 것"
4. handoff/docs/냠냠디펜스_개발철학.md — 모든 판단 기준
5. 나머지 공식 문서: 전체품질진단, 개선과제목록, 리마스터로드맵, 검증체크리스트(부록 A-1~A-10)

## 현재 상태 (2026-12-06)
- 공개판: v103 + 홈 몬스터 핫픽스 + 버그 핫픽스 3건 (main d332bb3, 캐시 nyamdef-v105)
- 실험판: v105b (main b86ee7c의 beta/ = 이 브랜치 소스)
- 결정 대기: 개천 카드 얻는 길(B 유지 / A 0.5% / B2), 배속 간식 보정 값, 거대 신수 본 게임 적용, 도감·등급 디자인 승인 시안

## 반드시 지킬 것 (사용자 지시)
- 공개판과 저장 데이터 보호. 실험은 beta/에서만. 공개판에는 검증된 독립 버그 수정만
- 강제 푸시(-f)·기존 기록 삭제 금지
- 유료 서비스·결제 연동 금지. Codex 에셋 제작 환경 수정 금지. 기존 에셋 임의 교체·삭제 금지(원본과 캐릭터 고유 ID 보존)
- localStorage.clear()·캐시 전체 삭제 금지(앞글자로 걸러서만)
- 도감 UI는 승인 시안 전까지 임의 디자인 금지. 정보 추가를 디자인 리마스터 완료로 보고하지 않음
- 미완료를 완료로 보고하지 않음. 추정값과 측정값 구분. 보고는 한국어
- 중간 승인 없이 진행하되, 데이터 손실 위험·중요한 설계 충돌은 멈추고 보고

## 올리는 법
- 실험판: python3 handoff/tools/mkbeta.py <이 브랜치 소스 폴더> <main 체크아웃 폴더> → main에서 beta/만 커밋 → 아래 올리기
- 이 브랜치: 소스 커밋 후 git push origin exp/v104
- 올리기(main): git fetch origin && git rebase origin/main → git push origin main && git push origin main:gh-pages (-f 금지)
- handoff/tools/deploy.sh 는 소스를 공개 루트로 내보냄 — 실험 기능까지 공개되므로 지시 없이 실행 금지

## 도구·검사 (handoff/tools, handoff/tests)
- 검사: save_test(저장 51), forge_test(연성 12), settle_test(정산 15), compat_test(호환 9), v105b_test(8), rng_same·speed_same(같은 시드 동일), giant_page_test(12), t41·stress·ovf·touch·perf
- 경제 시뮬레이션: sim3.py (run_final·run_speed·run_kc가 실행), 분석 an_final.py
- 스크립트 경로는 클라우드 작업 공간 기준(/home/claude/fruit = 이 브랜치 소스, /home/claude/nyamnyam = main, 로컬 서버 8765 = 소스, 8768 = main). PC 경로·포트에 맞게 바꿔 쓰기. Playwright(python) 필요
- 영웅 7종 최적화 에셋: beta_assets/(승인본·복구본·manifest), mkbeta가 해시 확인 후 적용
