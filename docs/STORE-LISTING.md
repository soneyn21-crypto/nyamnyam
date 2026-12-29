# 냠냠디펜스 Play 스토어 등록 준비물 (초안 v1, 2026-12-13)

대표가 Play Console에 그대로 붙여 넣을 수 있게 만든 초안. 확정되면 ✅ 표시. 게임 화면이 바뀌면 설명도 같이 고친다(실제 게임과 다른 설명·그림 금지).

---

## 1. 기본 정보

| 칸 | 값 |
|---|---|
| 앱 이름(30자) | 냠냠! 포커 디펜스 |
| 패키지 | kr.nyamnyam.defense |
| 기본 언어 | 한국어(ko-KR), 추가: 영어(en-US) |
| 앱/게임 | 게임 |
| 카테고리 | 전략 (대안: 카드) |
| 무료/유료 | 무료 (한 번 무료로 올리면 유료로 바꿀 수 없음. 인앱 상품은 나중에 추가 가능) |
| 연락처 이메일 | 👤 대표가 Play Console에서 입력(공개됨 — 개인 메일 대신 게임 전용 메일 권장) |
| 개인정보처리방침 | https://soneyn21-crypto.github.io/nyamnyam/play/privacy.html |

## 2. 짧은 설명 (80자)

- 한국어: `재료 카드로 포커 족보를 맞추고, 요리몬을 소환해 몰려오는 적을 막아내는 요리 디펜스!` (45자)
- 영어: `Match poker hands with ingredient cards, cook up monsters, and defend your kitchen!` (80자 이내)

## 3. 긴 설명 (4000자)

### 한국어

```
셰프님, 주방이 위험해요!
간식 도둑단이 길을 따라 몰려옵니다. 재료 카드로 족보를 맞추고, 요리를 완성해 요리몬을 불러내세요.

■ 포커처럼 맞추는 재료 카드
코인으로 재료 카드 5장을 받고, 같은 재료를 모아 원페어·트리플·풀하우스… 더 좋은 족보일수록 더 강한 요리가 완성돼요. 스테이지를 깰 때마다 새 족보가 열립니다.

■ 요리하면 요리몬이 싸워요
완성한 요리는 요리몬이 되어 전장에 나가 알아서 적을 공격해요. 같은 요리몬을 합치면 공격이 3배! 특별한 조합을 찾으면 든든한 수호신이 나타납니다.

■ 준비하고, 막아내고, 뒤집기
준비 시간에 카드를 고르고 배치한 뒤 전투를 시작하세요. 조커 카드와 영웅의 기술로 위기를 역전하고, 8라운드 끝에 기다리는 보스를 쓰러뜨리면 승리!

■ 모으고 키우는 재미
요리몬 수집과 강화, 영웅 등급, 별 3개 도전, 출석 보상과 일일·주간 미션, 업적까지. 매일 조금씩 더 강해지는 주방을 만들어 보세요.

■ 이런 분께 추천해요
· 짧은 시간에 머리 쓰는 디펜스를 좋아하는 분
· 카드 조합과 수집을 좋아하는 분
· 귀엽지만 손맛 있는 전투를 원하는 분

※ 게임 진행 기록은 기기 안에만 저장됩니다. 앱 데이터를 지우면 기록도 지워져요.
```

### 영어

```
Chef, the kitchen is under attack!
A gang of snack thieves is marching down the road. Match hands with ingredient cards, finish your dishes, and summon cooking monsters to fight back.

■ Poker-style ingredient cards
Spend coins to draw five ingredient cards and collect matches: One Pair, Three of a Kind, Full House and more. Better hands cook stronger dishes, and every cleared stage unlocks a new hand.

■ Cook it, and it fights
Every finished dish becomes a monster that joins the battlefield and attacks on its own. Merge two of the same to triple their attack, and discover special combos to call a guardian.

■ Prepare, defend, turn the tables
Plan during the prep phase, then start the battle. Use Joker cards and hero skills to turn a crisis around, and defeat the boss waiting after round 8.

■ Collect and grow
Collect and upgrade monsters, rank up heroes, chase three stars, and enjoy daily check-in rewards, daily and weekly missions, and achievements.

※ Your progress is stored only on your device. Clearing app data removes it.
```

> 확인 필요: 출시 빌드에 실제로 있는 기능만 남긴다(출석·미션·업적·영웅 등급·별점은 12/13 필수요소 체크리스트 기준 반영됨). 영어 화면이 아직 없으므로 영어 등록정보는 "게임은 한국어" 문구를 넣거나 영어 출시를 미룬다 → **추천: 1차는 한국어만 등록**.

## 4. 그래픽 (실제 게임 화면만)

| 항목 | 규격 | 준비 |
|---|---|---|
| 앱 아이콘 | 512×512 PNG, 32비트, 1MB 이하 | app/icon-512.png 재사용 가능 여부 확인(포커 디펜스 그림인지) |
| 그래픽 이미지 | 1024×500 PNG/JPG, 글자 최소 | 보스 원화 + 요리몬 + 로고 조합 → GPT 주문 또는 기존 원화 합성(Claude 는 그림을 그리지 않음, 배치만) |
| 휴대폰 스크린샷 | 2~8장, 가로 게임이면 16:9 (예: 1920×1080) | 후보 6장: ① 첫 족보 완성 배너 ② 요리몬 전투 ③ 합성·수호신 ④ 조커 카드 고르기 ⑤ 보스 등장 ⑥ 결과 별 3개 |
| 홍보 영상(선택) | 유튜브 주소 | 시네마틱 극장 1편이 있으면 사용 |

주의: 포커 칩·베팅·카지노 느낌 화면은 스크린샷에서 빼기(등급 상승 위험, 아래 5장).
**발견(12/13): play/shop.js 맵 스킨 이름 `몬테카를로 골드 카지노`** — 카지노 테마 상품은 모의 도박 판정 근거가 될 수 있음 → 이름을 바꾸거나(예: 몬테카를로 골드 살롱) 출시 빌드에서 숨기기 권장(UI 스레드).

## 5. 콘텐츠 등급 설문(IARC) 답안 초안

| 질문 | 답 | 이유 |
|---|---|---|
| 카테고리 | 게임 | |
| 폭력 | 예 — 만화·판타지 폭력(귀여운 캐릭터가 몬스터를 공격, 피·신체 훼손 없음) | |
| 공포 | 아니요 | |
| 성적 내용·나체 | 아니요 | |
| 욕설·저속한 유머 | 아니요 | |
| 약물·술·담배 | 아니요 | play/ 코드 검색: 술 관련 재료 없음(12/13) |
| **도박 / 모의 도박** | **아니요(조건부)** — 포커 족보를 퍼즐 규칙으로만 쓰고, 베팅·칩·돈 걸기·카지노 게임이 없음 | 베팅·카지노 그림이 있으면 "예"로 바뀌고 등급이 크게 오를 수 있음 → 출시 빌드 점검 |
| 무작위 아이템(뽑기) 유료 구매 | 1차: 아니요(결제 없음). 결제 붙일 때 뽑기를 유료로 팔면 "예"로 다시 제출 | 12/13 D1 결정 |
| 사용자 간 소통·채팅 | 아니요 | 1차에 대전·채팅 없음 |
| 위치 공유 | 아니요 | |
| 디지털 상품 구매 | 1차: 아니요 → 결제 추가 시 "예"로 다시 제출 | |

예상 등급: 전체이용가~12세(한국 GRAC 는 IARC 결과를 따름).

## 6. 데이터 보안 양식 답안 초안 (1차: 결제·광고·서버 없음)

| 질문 | 답 |
|---|---|
| 사용자 데이터를 수집하거나 공유하나요? | 아니요 |
| 전송 중 암호화 | 해당 없음(수집 없음). 게임 파일은 HTTPS 로만 받음 |
| 데이터 삭제 요청 방법 | 기기 안 저장 — 앱 데이터 삭제 |

결제(Play 결제)·Firebase·광고를 붙이면 "구매 내역·앱 상호작용·기기 ID" 등을 다시 적고 개인정보처리방침도 고쳐야 함(백로그 M06).

## 7. 대상 연령·기타 선언

| 항목 | 답 | 이유 |
|---|---|---|
| 대상 연령 | 13~15, 16~17, 18세 이상 | 13세 미만을 고르면 가족 정책(Families) 추가 심사·광고 제한 |
| 아이들의 관심을 끌 수 있나요? | 아니요(만화풍이지만 대상은 13세 이상) — 심사에서 반려되면 13세 미만 포함으로 변경 검토 |
| 광고 포함 | 아니요 |
| 앱 액세스 | 모든 기능 제한 없음(로그인 없음) |
| 뉴스 앱 / 정부 앱 / 금융 기능 / 건강 | 아니요 |
| 코로나19 관련 | 아니요 |

## 8. 비공개 테스트 테스터 모집 안내문 (카톡용)

```
[부탁] 제가 만든 게임 '냠냠! 포커 디펜스'가 플레이스토어 출시 전 테스트 중이에요!
구글 정책상 테스터 12명이 14일 동안 앱을 깔아 두어야 정식 출시가 돼요.

1) 아래 링크에서 '테스터 되기' 누르기 (안드로이드 폰, 구글 계정 필요)
2) 플레이스토어에서 설치
3) 14일 동안 지우지만 말아 주세요! 가끔 한 판 해 주면 더 좋아요 🙏

참여 링크: (Play Console 에서 만든 뒤 붙여 넣기)
불편한 점은 바로 알려 주세요!
```

테스터 이메일을 받아 구글 그룹 하나로 묶으면 관리가 쉽다(그룹 주소를 테스터 목록에 등록).
