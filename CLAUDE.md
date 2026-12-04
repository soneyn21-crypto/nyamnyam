# nyamnyam 저장소 = 냠냠디펜스 (아내용 퍼즐 디펜스, PWA)

주소: https://soneyn21-crypto.github.io/nyamnyam/
- 솔이 게임(soneyn 저장소)과 앱 범위·설치·소리·캐시가 겹치지 않도록 따로 분리한 저장소.
- 작업 원본: /home/claude/fruit → 이 저장소 루트로 복사 (sw.js 경로만 /nyamnyam/ 로 유지).
- 서비스 워커 캐시 앞글자 nyamdef-, localStorage 앞글자 fd (같은 사이트라 예전 저장 기록 그대로 이어짐).
- 그림 a/, 소리 s/ (보내준 사운드팩).

## 올리는 법
git fetch origin && git rebase origin/main → git push origin main && git push origin main:gh-pages (-f 금지)
