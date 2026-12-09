# nyamnyam 저장소 = 냠냠디펜스 (아내용 퍼즐 디펜스, PWA)

주소: https://soneyn21-crypto.github.io/nyamnyam/
- 솔이 게임(soneyn 저장소)과 앱 범위·설치·소리·캐시가 겹치지 않도록 따로 분리한 저장소.
- 작업 원본: /home/claude/fruit → 이 저장소 루트로 복사 (sw.js 경로만 /nyamnyam/ 로 유지).
- 서비스 워커 캐시 앞글자 nyamdef-, localStorage 앞글자 fd (같은 사이트라 예전 저장 기록 그대로 이어짐).
- 그림 a/, 소리 s/ (보내준 사운드팩).

## 올리는 법
git fetch origin && git rebase origin/main → git push origin main && git push origin main:gh-pages (-f 금지)

## 테스트 게임 play/ (2026-12-07 사용자 지시: 최신 통합본을 직접 플레이, 이후 에셋·기능 누적 반영)
주소: https://soneyn21-crypto.github.io/nyamnyam/play/
- 빌드: python3 /home/claude/diag/tools/mkplay.py /home/claude/fruit /home/claude/nyamnyam "<빌드표시>" → play/ 만 커밋해 올림(루트 공개판·beta/는 별도 승인 없이 건드리지 않음)
- 저장 앞글자 fdp(공개판 fd·실험판 fdb와 분리), 서비스 워커 등록 없음, 첫 진입 시 공개판 기록 읽기 전용 복사 제안(play.js)
- 올리기 전 전체 회귀(/tmp/reg_all.sh 상당)와 diag/play_test.py 통과 확인

## 플레이스토어 앱판 app/ (2026-12-09 대표 승인: "1." = nyamnyam 저장소에 최신판 업로드)
주소: https://soneyn21-crypto.github.io/nyamnyam/app/ (TWA 시작 주소, 패키지 kr.nyamnyam.defense, 인증은 soneyn21-crypto.github.io/.well-known)
- 원본: Claude 아티팩트 빌드(/home/claude/cNS) 그대로 복사 + manifest.webmanifest·아이콘·sw.js 추가
- 서비스 워커 범위 /nyamnyam/app/ 만, 캐시 앞글자 nyamapp-, 저장 앞글자 fbqa(공개판 fd·play fdp와 분리)
- 루트 공개판·play/·beta/는 건드리지 않음
