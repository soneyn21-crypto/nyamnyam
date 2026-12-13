# 냠냠디펜스 출시 마스터 백로그 · 플레이스토어 계획 (살아있는 문서)

- 처음 작성: 2026-12-13 23:40 KST (Claude, 프로젝트 스레드 "이번 주 플레이스토어 출시 계획 세우기")
- 규칙: 항목을 끝내면 상태만 바꾸고 날짜를 적는다. 새 결정은 맨 아래 "결정 기록"에 한 줄. 지우지 않는다.
- 상태 표기: ⬜ 안 함 · 🔄 진행 중 · ✅ 끝남 · ⛔ 막힘 · 👤 대표 본인만 할 수 있음

---

## 0. 한 줄 결론

**이번 주(12/14~12/20)에 할 수 있는 최선은 "비공개 테스트 트랙에 앱을 올리고 테스터 12명 이상이 14일 연속 쓰기 시작하는 것"이다.**
개인 개발자 계정은 비공개 테스트 12명·14일을 채워야 프로덕션(일반 판매) 신청이 열린다. 따라서 일반 사용자에게 실제로 팔리는 날은 빨라야 **12/30 신청 → 심사(수일~7일) → 2027년 1월 초**다. 이번 주에 테스트를 시작하지 못하면 그만큼 뒤로 밀린다.
(근거: [Play Console 도움말: 새 개인 계정 테스트 요건](https://support.google.com/googleplay/android-developer/answer/14151465))

출시 대상 게임은 **play/ 의 "냠냠! 포커 디펜스"**(턴제 요리 포커 디펜스)다. 루트 공개판(v106 과일 합성 신수 디펜스)과 exp/v104(v105e 실험판)는 예전 게임이고, 앱 시작 주소 app/ 에는 아직 12/09 빌드(v65)가 들어 있다.

---

## 1. 현재 위치 (2026-12-13 밤 기준, 확인한 사실)

| 무엇 | 상태 | 근거 |
|---|---|---|
| Play 개발자 계정·등록비 | ✅ 대표 완료 | nyam-ops decisions/대표지시_통합_20261213_0859.md A-1 |
| Play 등록·업로드, 실결제·광고, 서버·개인정보 | ✅ 진행 승인(N41~N43). 로그인·결제수단·최종 "제출" 클릭은 대표 본인 | decisions/대표결재_N41-N43_진행승인_20261213.md |
| 패키지 이름 | kr.nyamnyam.defense | nyamnyam AGENTS.md |
| assetlinks.json (TWA 주소 인증) | ✅ 게시됨, 업로드 키 지문 1개(6F:62:E6…:3E). Play 앱 서명 키 지문은 첫 업로드 후 추가해야 함 | https://soneyn21-crypto.github.io/.well-known/assetlinks.json |
| 개인정보처리방침 | ✅ 게시됨(한/영, "수집 없음·광고·분석·결제 없음"). 결제·광고·서버를 넣으면 고쳐야 함 | https://soneyn21-crypto.github.io/privacy.html |
| TWA 빌드 절차 | ✅ 12/09 한 번 해봄(PWABuilder → AAB·APK·서명키 zip) | nyam-ops library/30_출시/플레이스토어_TWA_출시절차_실전기록.md |
| 서명키(keystore) | ❓ 12/09 PWABuilder zip 안에 있었음. 대표 PC에 남아 있는지 확인 필요(잃으면 같은 앱 업데이트 불가) | 같은 문서 5번 |
| app/ (TWA 시작 주소) | ⛔ 12/09 v65(Claude 아티팩트 빌드) 그대로. 대표가 "폰에서 변화가 안 보인다" | app/sw.js 캐시 nyamapp-recipe-1, 통합지시 A-3 |
| play/ (최신 게임) | 🔄 매일 수십 커밋. 서비스 워커 없음, 저장 앞글자 nyamnyam.play.* | main 최근 커밋 |
| 베타 재화 무제한 | 켜져 있음. 출시 전 play/beta.js BETA_UNLIMITED 끄기 | play/beta.js 1~8줄 |
| Codex 작업 가지 10개 | ⛔ main에 안 합쳐짐(12/13 22:09~23:23 작업) | 아래 3-A |
| 실제 결제·광고 SDK | ❌ 없음(모의 상점만) | 필수요소 체크리스트 5장 |
| 권리 장부 | ⛔ 예전 공개판 기준 권리 미확인 657건(이미지 598·효과음 38·BGM 8·글꼴 1·실행 파일 12). play/ 빌드 기준 장부는 아직 없음. Pixabay 27+10곡만 기록 있음 | exp/v104 handoff/냠냠디펜스_통합보고서_v105e_최종.md 3장, play/s/px/LICENSES.md |

---

## 2. 이번 주 일정 (대표 시간 기준 KST)

| 날 | 목표 | 누가 |
|---|---|---|
| 12/14 월 | ① Codex 가지 10개 정리·합치기 + 전체 회귀 ② **출시 후보 동결 기준 정하기**(아래 4장 P0만) ③ 가격 모델 결정(5장) ④ 서명키 위치 확인 | Claude / 👤 ③④ |
| 12/15 화 | ⑤ play/ → app/ 출시 빌드로 옮기기(저장 앞글자 fbqa·SW 범위 /nyamnyam/app/ 유지, 기존 저장 보존) ⑥ 베타 무제한 끄기 ⑦ 권리 장부(출시 빌드에 실제 들어가는 파일만) | Claude |
| 12/16 수 | ⑧ AAB 만들기(같은 서명키) ⑨ 스토어 등록정보 초안(제목·설명·스크린샷 8장·그래픽 이미지·아이콘) ⑩ 콘텐츠 등급 설문 답안·데이터 보안 답안 초안 | Claude 초안 / 👤 확인 |
| 12/17 목 | ⑪ Play Console 앱 만들기·등록정보 입력·비공개 테스트 트랙에 AAB 올리기·심사 제출 ⑫ Play 앱 서명 키 지문을 assetlinks.json에 추가 | 👤 클릭 / Claude 지문 반영 |
| 12/17~18 | ⑬ **테스터 15~20명 모집**(12명 미만으로 떨어지면 14일 다시 시작) — 구글 그룹 또는 이메일 목록, 참여 링크 배포 | 👤 |
| 12/18~20 | ⑭ 실기기 확인(설치·주소창 안 보임·소리·회전·저장 유지) ⑮ 테스트 중 버그 수정은 웹 반영만으로 앱에 즉시 들어감 | Claude + 👤 폰 |
| 12/21~12/30 | 14일 테스트 진행 중: 결제(5장 B안이면)·P1 다듬기·테스터 의견 반영 | 전체 |
| 12/31 전후 | 프로덕션 신청(테스트 질문지 답변) → 심사 → 출시 | 👤 |

> TWA는 웹을 띄우는 껍데기라서 **게임 수정은 앱 재업로드 없이** play→app 동기화만으로 반영된다. 다시 올려야 하는 것은 앱 이름·아이콘·패키지·서명·결제 기능 추가처럼 껍데기가 바뀔 때뿐이다.

---

## 3. 마스터 백로그

### 3-A. 출시를 막는 것 (P0, 이번 주)

| ID | 할 일 | 상태 | 담당 | 메모 |
|---|---|---|---|---|
| R01 | ✅ 출시 스레드 몫 4개(all-recipes·trailer-fullscreen·auto-merge·board-drag) main 844c482(12/14 00:0x). 회귀: 새 실패 0, main 에서도 원래 실패하던 4개(test_play_dialogs·pantry_goals·unit_lock·save_recovery)는 R06 에서 처리. (12/13 분담: ui-art·card-fit·reveal-fx·joker-feel·meeting-fixes → UI 스레드, sound-match → 소리 스레드, all-recipes·auto-merge·board-drag·trailer-fullscreen → 출시 스레드) Codex 가지 10개 검토·합치기(reveal-fx·trailer-fullscreen 은 index.html 긴 script 줄에서 main 과 이미 충돌 — 합칠 때 juice.js 태그 유지): all-recipes, auto-merge, board-drag, card-fit(17파일), joker-feel, meeting-fixes, reveal-fx, sound-match(47파일), trailer-fullscreen, ui-art | ⬜ | Claude(UI·사운드 스레드와 겹침 확인) | auto-merge·card-fit·board-drag는 같은 "자동 합성" 영역이라 충돌 가능 |
| R02 | app/ 를 최신 play 로 교체(fbqa·SW 범위·기존 저장 보존, 가로 고정→매니페스트 orientation 재확인) | ⬜ | Claude | 12/13 08:59 대표 지시 A-3. play 는 nyamnyam.play.* 저장, app 은 fbqa — 기존 app 사용자 저장 이전 방법 결정 필요 |
| R03 | 출시 빌드에서 BETA_UNLIMITED 끄기, 모의 결제 버튼은 "준비 중" 또는 숨김 | ⬜ | Claude | 결제 없이 올리면 가짜 구매 버튼이 정책 위반 소지 |
| R04 | 권리 장부(출시 빌드에 실제 실리는 파일만): GPT·Gemini·Arena 생성 그림, Pixabay, 루트 s/ 예전 사운드팩(play 가 ../s/ 4개 참조), ../b/ms_ 그림, 글꼴(Kitchen 등), 영상 6개 | ⬜ | Claude 정리 / 👤 모르는 출처 답변 | 출처 모르는 파일은 빼거나 교체. 예전 657건 전체를 풀 필요는 없음(출시 빌드에 들어가는 것만) |
| R04a | 소리: 루트 ../s/ 예전 소리 12곳을 OpenGameArt CC0·CC-BY(play/audio/cc0/)로 교체, 출처 play/CREDITS-audio.md. CC-BY 3곡(Matthew Pablo)은 게임 안 크레딧 화면 필요 → 크레딧 화면 만들거나 CC0 후보로 교체 | ✅ 12/14 main ec7d45f, 기본값 전부 CC0(CC-BY는 sound-pick.html 후보만) | 소리 스레드 | sound-match 합치기 진행 중 |
| R04b | 연출: play/juice.js + play/art/fx/kn/ 7개(Kenney CC0·Brackeys VFX CC0, 출처 play/CREDITS-art.md) | ✅ 12/13 main 6cd2b96 | 연출 스레드 | 콘솔 오류 0. Python 회귀(Playwright)는 그 환경에서 못 돌림 → R06 에서 다시 |
| R05 | 1-1 기본 봇 승률 60% 이상(N14), 첫 가이드 1-1 끝까지 재접속 체크포인트(N28) | 🔄 | 게임 스레드 | meeting-fixes 가지가 일부 다룸 |
| R06 | 🔄 12/14: sound-match 합침(main 9dc3d1b). main 2bc674a 이후 새로 실패: test_battle_css·test_first_strategy·test_pantry_battle(원인 미조사). 18개 중 13개 해결(베타 무제한 영향 10개는 시험에 원래 규칙 켜기, 표시 단위 ★·G·×10 반영, 중복 닫기 숨김 반영), 교환 부족 금액 표시 버그 수정(300G 중 2 부족 → 200G 부족). test_combat_catalog 는 인자 필요한 스크립트라 실패 아님. 남은 것: play_dialogs 568×320·shop_layout 탭 넘침·commerce_catalog 상품 수 → UI 스레드, slot_faces → R13. 원래 실패하는 회귀 고치기 — 전체 85개 중 16개가 12/13 main 에서 이미 실패(소리 스레드 집계). 확인된 것(test_play_dialogs 568×320, test_pantry_goals, test_unit_lock, test_save_recovery) + 저장 안전(N29 로컬 복구·마이그레이션), 콘솔 오류 0, 568~1280 화면 깨짐 0 | ⬜ | Claude | 연쇄 점검표 회귀 7종 |
| R13 | ✅ 12/13: 남은 4종(딸기·한라봉·포도·허브)을 Arena gpt-image-2.6 로 만들어 시트 72~75칸에 추가(tools/pantry_icons_add.py, test_pantry_icons 통과). ⚠️ Arena 약관 §5(i) 상업 이용은 허락 필요 → R14. 이전 기록: 12/14: 40종은 기존 승인 시트 pantry-icons.webp 를 일반 모드에도 연결(play/pantry-stamp.js)해 해결. **남은 4종: 30 딸기·71 한라봉·72 포도·73 허브** → 그림 주문 필요. 원래 문제: 새 재료 44종(30 딸기~73 허브, codex/all-recipes 지역 재료)이 카드에서 그림 없이 이모지로 나옴 → 보유 중인 Gemini 재료 104종 시트(Downloads zip) 연결 또는 주문. tools/test_slot_faces 가 이것 때문에 실패(일부러 완화하지 않음) | ⬜ | 스프라이트 스레드 / 👤 zip 위치 | 출시 전 필수(이모지 카드는 품질 미달) |
| R14 | ⛔ **Arena AI 그림 상업 이용 금지**(약관 2026-12-10 개정: 1조 개인·내부 업무용만, 5(i) 결과물 상업 이용 금지, 3.5(G) 상업 활동은 사전 서면 동의). 현재 게임 그림 다수가 Arena 산. 목록: docs/ARENA-ASSETS.md (확실 59장 + 추정 56장). 선택지: ① Arena 에 서면 허락 요청 ② OpenAI(ChatGPT)·Google(Gemini) 공식 서비스로 다시 생성(두 회사 약관은 결과물 상업 이용 허용) ③ 출시 빌드에서 Arena 그림 빼고 이전 그림으로 되돌림 | ⬜ | 👤 결정 + 그림 스레드 | 추천: 이번 주 테스트 빌드는 ③, 14일 테스트 중 ②로 교체, ①은 병행 문의. 앞으로 새 그림은 Arena 금지 |
| R07 | 서명키 백업 확인(12/13 대표: "있을 거야, 모르겠어" — PWABuilder zip 찾는 중), 없으면 새로 만들고 assetlinks 지문 교체(아직 업로드 전이라 가능) | ⬜ | 👤 + Claude | 키는 절대 저장소·대화창에 올리지 않음 |
| R08 | AAB 생성(PWABuilder 또는 Bubblewrap), targetSdk 최신 요구치 확인 | ⬜ | Claude 준비 / 👤 다운로드 | |
| R09 | 스토어 등록정보(초안 docs/STORE-LISTING.md, 12/13): 앱 이름(30자)·짧은 설명(80자)·긴 설명(4000자) 한/영, 아이콘 512, 그래픽 이미지 1024×500, 휴대폰 스크린샷 2~8장(실제 게임 화면만) | ⬜ | Claude 초안 / 👤 확정 | 엄격검수표·홍보 규칙: 실제 인게임과 일치 |
| R10 | 콘텐츠 등급(IARC) 설문 답안 — 초안 docs/STORE-LISTING.md 5~7장. 카지노 맵 스킨 이름 정리 필요. 설문 답안, 데이터 보안 양식 답안, 대상 연령(13세 이상 권장 — 아동 대상으로 고르면 가족 정책 추가 심사), 광고 포함 여부, 앱 액세스(로그인 없음) | ⬜ | Claude 초안 / 👤 입력 | |
| R11 | 비공개 테스트 트랙 생성, 테스터 15~20명 모집·링크 배포, 14일 유지 | ⬜ | 👤 | 가장 긴 경로. 하루 늦으면 출시 하루 늦음 |
| R12 | 실기기 확인: 설치, 주소창 안 뜸(assetlinks 통과), 소리, 회전, 뒤로가기, 저장 유지 | ⬜ | 👤 폰 + Claude 점검표 | 12/08 Android 기기검사에서 뒤로가기 정책 충돌 기록 있음 |

### 3-B. 판매에 필요한 것 (테스트 14일 동안)

| ID | 할 일 | 상태 | 메모 |
|---|---|---|---|
| M01 | 가격 모델 확정(5장) | 👤 | |
| M02 | Play 결제 연결: TWA 에서는 Digital Goods API + Payment Request(Play Billing). PWABuilder/Bubblewrap 에서 Play Billing 켜고 다시 빌드·업로드 | ⬜ | [Chrome TWA Play Billing 안내](https://developer.chrome.com/docs/android/trusted-web-activity/receive-payments-play-billing) |
| M03 | 첫 상품 speed3_lifetime(3배속 영구권, 국내 7,900원, 최초 24시간 무료 체험, 비소모) — 12/12 대표 승인 | ⬜ | decisions/20261212-speed3-approved.md |
| M04 | 구매 검증 서버: Firebase Functions 는 종량제(Blaze) 요금제 필요 → 비용 승인 | 👤 | 서버 없이 기기만으로 처리하면 복원·환불 회수가 약함 |
| M05 | 광고(조커 새로고침 보상형): TWA 는 AdMob 앱 SDK 를 바로 못 씀 → 웹용 H5 게임 광고(AdSense)나 네이티브 껍데기 필요. **1차 출시에서는 빼는 것을 권장** | ⬜ | |
| M06 | 결제·서버 넣으면 개인정보처리방침·데이터 보안 양식 다시 고치기 | ⬜ | |
| M07 | 상점 실제 판매 상품 채우기(맵 스킨 10·데미지 스킨 6·신화 세트), 첫 구매 혜택 표시 | ⬜ | 필수요소 체크리스트 5장 |

### 3-C. 품질·재미 (P1, 계속) — 세 스레드 담당

| ID | 영역 | 할 일 | 담당 스레드 |
|---|---|---|---|
| Q01 | 소리 | 무료 에셋 교체 + sound-match 가지(무기·속성별 타격음, 지역·조커·보스 BGM) 합치기, 임시 14초 곡 → 정식 곡, 컷인 전용 효과음, 동시 발음 제한(N47), 권리 기록 | "무료 에셋으로 게임 소리 교체" |
| Q02 | 연출·모션 | 상위 패·상위 유닛 임팩트, 슬롯 순차 정지, 픽셀 FX 505~525 연결, 모션 동기화(N26·N27), 저사양 이펙트 끄기 측정 | "스프라이트와 모션 기법 모으기" |
| Q03 | UI | ui-art·card-fit·reveal-fx 가지 합치기, 설정 탭 분리·효과음 슬라이더, 도감 완성 보상, 영웅 선택 한 줄 힌트, 조커 광고 창(모의) | "게임 UI 전체 디자인 적용하기" |
| Q04 | 밸런스 | 조커 등급 체감(joker-feel), 영웅 등급 혜택, 피해 공식 공통 함수(N17), 4-10 전투 압력(meeting-fixes) | 게임 코드 |
| Q05 | 그림 | 그림은 GPT·Gemini 주문(Claude 는 그리지 않음, 12/13 11:25 대표). 픽셀 기본 그림체(12/12) — 카테고리 단위로 한 번에 교체 | 주문서 |
| Q06 | 미해결 목록 | nyam-ops handoff/T-20261207-008/r34/OPEN.md 의 P1 30건·P2 15건 | 전체 |

### 3-D. 출시 뒤로 미루는 것 (P2)

클라우드 저장·계정(Firebase, N29 서버편), 우편함, 푸시 알림, 실시간 PvP·대전(N36), 시즌 패스·이벤트, 다국어(영·일 우선), 지표 수집(동의형), 폭식 대작전 보조 모드, 후원신·덱 빌드 확장.

---

## 4. 출시 후보 동결 기준 (이 조건만 통과하면 테스트 트랙에 올린다)

1. 연쇄 점검표 회귀 7종 통과(test_play_battle·dialogs·guide15·ui_smoke·restaurant·joker_catalog·resume), 콘솔 오류 0
2. 1-1 처음부터 결과 화면까지 끊김 없이 진행, 새로고침해도 진행 유지
3. 가짜 결제 버튼 없음(실결제 전까지 "준비 중")
4. 출처 모르는 파일 0개
5. 휴대폰 가로·세로·작은 화면 깨짐 0
6. 엄격검수표 1~4장은 테스트 기간에 계속 다듬는다(동결을 막지 않음)

---

## 5. 대표 결정이 필요한 것

| # | 질문 | 추천 | 이유 |
|---|---|---|---|
| D1 | 1차 테스트 빌드에 결제를 넣을까? | ✅ **확정(12/13 23:36): 결제 빼고 먼저 올림**, 14일 동안 결제 붙여서 프로덕션 전에 갱신 | 결제를 기다리면 14일 시계가 늦게 시작함 |
| D2 | 가격 모델 | 무료 + 인앱(3배속 영구권 7,900원 먼저), 광고는 다음 업데이트 | 이미 승인된 상품, TWA 광고는 추가 작업 큼 |
| D3 | 결제 검증 서버 비용(Firebase 종량제) | 승인 시 무료 구간 안에서 시작 | 환불 회수·복원에 필요 |
| D4 | 예전 결정 대기 4건(배속 1.95/3.2, 조개→진주 5, 새 효과음 30종, 권리 657건) | **현재 play 게임에는 해당 없음으로 닫기**. 권리는 R04 로 대체 | 모두 v105e 과일 합성판(exp/v104) 기준 안건 |
| D5 | 대상 연령 | 13세 이상 | 아동 대상이면 가족 정책 심사·광고 제한 |
| D6 | 테스터 모집 방법 | 가족·지인 + 구글 그룹 하나 | 12명 밑으로 떨어지면 14일 다시 시작 |

---

## 6. 찾지 못한 자료 (대표가 붙여 넣어 주면 반영)

- 일반 claude.ai 대화들(web-claude 컨트롤타워): 이 저장소들에 요약된 것만 봄. 특히 **12/13 대표와 web-claude 대화 원문**(10:19 GPT 부서 해산, 11:46 체크리스트 지시, 12:31 이탈 공식 등은 요약만 있음)
- "레시피 포커"로 게임이 바뀐 결정 원문(nyam-ops decisions/레시피포커_기획종합_20261210.md·코어루프_투표_20261210.md 는 있음, 대표 원문 없음)
- 12/09 PWABuilder 서명키 zip 위치, Play Console 에 이미 앱을 만들었는지 여부
- Codex 쪽 대화(오늘 밤 codex/* 가지 10개를 만든 작업 지시 원문)
- GPT·Gemini 이미지 생성 대화의 이용 조건 기록(권리 장부용), Arena 생성 그림의 사용 모델 이름
- Dropbox /NyamPrivateOps01/ 의 비공개 원본 목록
- 대표 폰 기종·안드로이드 버전(실기기 검사용)

---

## 7. 읽은 자료 (출처)

- nyamnyam: main(AGENTS.md·CLAUDE.md·커밋 50개), exp/v104(handoff/ 이어받기_지침·통합보고서_v105e_최종·WORKLOG), director/codex-workspace(PRODUCT-DIRECTION·MASTER-CHECKLIST 등), codex/* 10개 가지 커밋, qa/* 가지
- nyam-ops: README·AGENTS·STATUS·HANDOFF(12/10, 12/13 10:19 GPT 해산 메모), library/00_스튜디오_운영(대표지시_전체정리, AI별_역할, 필수요소 체크리스트, 엄격검수표, 연쇄 점검표), library/30_출시/TWA 실전기록, decisions/ 12/12~12/13 결재·지시, handoff/T-20261207-008/r34/OPEN.md
- 게시 확인: assetlinks.json, privacy.html (2026-12-13)
- Claude Code 세션 기록 1건(12/08 "기존 작업물 표시 안 됨")

---

## 결정 기록

- 2026-12-13 23:38 대표: Play Console 앱은 아직 안 만듦 → 12/17 같이 생성. 테스터 15~20명 모집 안내함.
- 2026-12-14 00:15 Arena 약관 상업 이용 금지 확인 → R14 출시 차단 추가.
- 2026-12-13 23:36 대표 결정 D1: 결제 없이 이번 주 비공개 테스트 먼저 업로드, 결제는 테스트 14일 동안 붙임.
- 2026-12-13 23:45 소리 스레드: 예전 ../s/ 소리 12곳 교체 진행(R04a).
- 2026-12-13 23:40 문서 생성. 출시 대상 = play/ 포커 디펜스, 출시 경로 = app/ TWA, 이번 주 목표 = 비공개 테스트 시작.
