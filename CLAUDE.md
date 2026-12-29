# 냠냠디펜스 · Claude Code 작업 시작점

## 현재 웹판

- 공개 주소는 https://soneyn21-crypto.github.io/nyamnyam/play/ 이다. 루트 index.html은 쿼리와 해시를 보존해 play/로 이동한다. 예전 지침에서 play/를 테스트판으로 부르는 부분은 2026-12-19 현재와 다르다.
- 새 작업은 원격 main의 최신 play/ 트리에서 시작한다. 과거 작업 PC의 fruit, diag, mkplay.py 또는 루트 game.js로 play/ 전체를 다시 만들면 최근 작업이 사라질 수 있다. 원격에 없는 개인 작업 폴더는 실행에 필요 없다.
- 이 저장소는 GitHub Pages 로 그대로 공개된다. 실행에 필요한 파일만 둔다. 문서, 검사 도구, 서버 코드, 주문서는 비공개 운영 저장소에 둔다(2026-12-30 대표 지시). 옛 판 app/, beta/, play-old/, test/ 와 docs/, tools/, play/qa, play/docs, play/tests, play/tools 는 그날 지웠다. 필요하면 커밋 79273e73 에서 꺼낸다.
- 루트의 옛 PWA 자원(a/, b/, s/, *.js, sw.js)은 play/ 가 소리와 그림 일부를 쓰므로 지우지 않는다. 저장 키, 서비스 워커 범위와 결제 설정을 보존한다. 강제 푸시를 하지 않는다. moonlegion/ 은 다른 작업의 폴더다.
- 비공개 운영 저장소에 접근할 수 있으면 nyam-ops/HANDOFF.md 맨 위와 최신 handoff 폴더의 README.md를 먼저 읽는다. 현재 UI 검수 도구는 handoff/20261219-buttons27/run_qa.py에 있다. 개인 자료, 토큰, 서명 파일은 이 공개 저장소에 올리지 않는다.

## 냠냠 키우기 (grow/)

`grow/`는 설치되는 키우기 앱이다. 원본은 키우기 작업 폴더이고, 운영 저장소의 `tools/grow/publish.py`가 옮긴다. 이 안을 손으로 고치지 않는다. 서비스 워커 범위는 `grow/`, 캐시 이름은 `nyamgrow-`로 시작한다.

## 로컬 실행과 변경 확인

저장소 루트에서 아래 명령을 실행하고 http://127.0.0.1:8827/play/ 를 연다. 새 브라우저 프로필과 게스트로 확인한다.

```sh
git status --short --branch
git fetch origin
git log -1 --oneline origin/main -- play/
git diff --stat origin/main origin/gh-pages -- play/
python3 -m http.server 8827 --bind 127.0.0.1
```

웹판은 HTML과 JS, CSS 및 에셋을 그대로 서빙한다. 2026-12-19 버튼 변경 기준은 fa0ae10이고 빌드 표시는 20261219.1435다. 이후 커밋이 있으면 그 위에서 작업한다. play/index.html 앞부분의 buttons27, layout26은 중요한 선언의 우선순위가 높은 레이어다. 기존 규칙과 함께 계산된 높이와 부모 그리드를 확인한다. 앱과 테스트판에 같은 파일을 복사하지 않는다.

- 로비에서 영웅 정보, 레시피북, 패스, 상점과 100장 뽑기 결과를 확인한다. 영웅 선택과 출전, 힌트 전환, 카드 강화 및 페이지 이동을 살핀다.
- 전투 진입 후 설정에서 계속하기, 교환 추천에서 직접 고르기, 유닛 선택과 전투 시작을 확인한다. 640×320, 915×412, 1280×591과 세로 진입을 비교한다. 짧은 화면에서 끝 버튼이 가려지거나 고정 하단과 겹치지 않는지 본다.
- 큰 그림이 있는 카드와 목록은 배경 프레임, 스크롤 영역, 실제 터치 영역을 구별한다. 기존 그림체와 전투 모션, 타격감, 저사양 성능을 함께 보존한다.

## 시작 파일 묶음 (pack.js)

시작할 때 읽는 js 90여 개는 `play/pack.js` 하나로 묶여 나간다. `play/`의 js 나 `index.html`의 스크립트 목록을 고쳤으면 올리기 전에 운영 저장소의 `node tools/precheck/pack.mjs`를 돌린다. `pack.js`는 만들어지는 파일이라 손으로 고치지 않는다. 묶는 것을 잊어도 `?v=`를 올린 파일은 따로 받아 바르게 돈다. `?v=`까지 잊으면 옛 코드가 나간다.

## 기기에 두는 파일 (sw.js)

그림, 글꼴, js, css 는 서비스 워커가 기기에 저장해 두고 쓴다. **파일을 바꿨으면 부르는 곳의 `?v=`를 반드시 올린다.** 올리지 않으면 이미 해 본 사람에게는 하루까지 옛 파일이 보인다. 첫 화면(index.html)은 늘 새로 받는다. 캐시 이름은 `nyamplay-`로 시작하는 것만 만들고 지운다.

## 튜토리얼

`sys-tutorial.js`의 LESSON 이 실제 1-1 전투 위에서 도는 하나뿐인 튜토리얼이다. index.html 의 옛 연습판(tutorialActive, PRACTICE_GUIDE)은 더 열리지 않는다. 거기에 새 안내를 붙이지 않는다.

## 게시 및 인계

승인된 대상만 커밋한다. main과 gh-pages가 갈라져 있으면 이력을 먼저 확인한다. 공개 배포는 main을 원격 main과 동기화한 뒤 같은 커밋을 main에서 gh-pages로 fast-forward한다. gh-pages에 따로 커밋하지 않는다. 공개 주소의 파일이 바뀌었는지, 게스트 동작이 정상인지 확인한다. 작업을 마칠 때 변경 SHA, 검수 방법, 실패하거나 확인하지 못한 항목, 남은 과제를 운영 저장소 HANDOFF.md 상단에 기록한다.
