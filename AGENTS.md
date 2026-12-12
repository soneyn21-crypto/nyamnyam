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

## Codex·GPT 작업 공통 규칙 (Claude 부재 대비, 2026-12-10)
- 이 파일은 CLAUDE.md와 같은 내용 + 아래 규칙. Codex는 이 파일을 프로젝트 규칙으로 읽음.
- 운영 상황·우선순위·미해결 버그: nyam-ops 저장소 HANDOFF.md, library/00_스튜디오_운영/긴급인수인계_Claude부재시_20261210.md 를 먼저 읽을 것.
- 앱판 수정은 app/ 폴더에 직접 패치(Claude 빌드 경로 /home/claude/c11 은 Claude 전용).
- 금지: push -f, localStorage.clear(), caches 전체 삭제, 키스토어·서명 파일 커밋, AUDIT 키 노출, 유료 서비스·광고 SDK·실결제 무단 연결.
- 기존 공개판과 저장 데이터는 그대로 보존. 대표가 확정한 기존 Codex 스킬·모션·연출은 덮어쓰지 말 것. 과거 시안을 최종본으로 일괄 적용 금지.
- 합의: 안건별 1시간 마감·다수결·QA 통과 시 반영. 전설 g4+·그림체 등 큰 결정만 대표 확인.
- 글씨: 둥글고 통통한 게임용 폰트(각진 광고 고딕 금지). 생성 이미지에는 글자 넣지 않음.

## 배포 규칙 (2026-12-13 web-claude 정리, 필수)
- gh-pages에 따로 커밋하지 말 것. 반드시 main에 커밋 → `git push origin main:gh-pages`(fast-forward)로만 배포.
- 12/11~12/12 main과 gh-pages에 같은 수정을 각각 따로 커밋해 두 이력이 갈라졌고(각 260여 개), 이 때문에 push 거부·"구버전이라 덮어쓰지 않음" 같은 막힘이 반복됨. 12/13 07:2x에 합쳐 두 브랜치가 동일해짐.
- GitHub 웹/API로만 쓸 수 있는 도구는 main에만 쓰고, gh-pages 반영은 Codex·Claude가 main:gh-pages로 한 번에 밀 것.
