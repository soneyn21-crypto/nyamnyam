# 진행 권한과 정상 새 판 종료: 독자 실행 참조

## 결과와 적용 범위

**구판 인정·실제 완료·시작 권한을 분리하고, 새 판 종료의 차액 지급과 최종 표식을 묶는 독자 참조를 작성했다. 8개 제한 그룹이 통과했다.** 이는 기존 게임 수정이나 마이그레이션 완료가 아니다. 순수 계획 함수는 저장하지 않으며, checker가 기존 `AtomicFixture`의 직렬 원자 메모리 거래 안에서 계획과 변경을 수행한다. 원자성과 전체 abort는 fixture가 제공하는 가정이다.

`progress_end_reference_results.json`이 여덟 그룹의 집계다. 별도 대형 원시 스냅샷은 만들지 않았다. 결과의 `sourcePins`에는 이 실행에서 사용한 참조 본체·checker·기존 atomic 참조의 바이트와 SHA256을 기록했다. 원본 게임 함수·자산·실제 사용자 저장은 불러오지 않았다.

## 1. 구판 인정과 실제 맵 완료

맵 목록은 버전이 고정된 R4 MAPS index 0~9를 사용한다. 내부 `schemaVersion=1`, `normal-reference`, `fixture-end-policy-v1`은 이 참조의 규격이며 실제 게임 저장 버전·모드 enum·보상 정책 버전이 아니다.

진행 상태는 `legacyCreditedMapIds`와 `verifiedCompletionClaims`를 분리한다. 구판 `M.maps=n`의 인정 범위 0~n−1은 과거 처치의 실증으로 바꾸지 않는다. 실제 완료의 보스 식별자는 profile/run/simulationEpoch/bossInstanceId에 묶는다. kind·catalog·mode·mapId·originRound를 확인하고, 선언된 도메인 검증이 같은 스냅샷과 해당 사건을 확인해야 새 완료 계획을 만든다.

- 인정 수와 탈것 조건용 count는 구판 인정과 실제 완료 mapId의 **합집합 크기**다.
- 시작 권한은 **기존 사용 grant와 실제 완료한 맵의 다음 유효 시작점의 합집합**이다. count를 연속 시작점으로 펼치지 않는다.
- 실제 완료가 `{0,2}`이면 count는 2, 시작점은 `{1,101,301}`이다. 201은 새로 열리지 않는다.
- 기존 시작 권한·소유 탈것·사용 가능 탈것·장착 능력·현재 장착은 그대로 보존한다. 새 조건으로 기존 사용 권한을 회수하지 않는다.
- 원본 레거시 `M.maps=n`이 주던 암묵적 시작 prefix도 권한이다. 준비 preview는 이 원본 prefix와 기존 명시 grant를 합친다. `n=3`, 명시 grant `{1}`이어도 `{1,101,201,301}`을 보존하며, 변환 뒤 projector는 이 필수 grant가 빠진 상태를 거부한다.
- 새 count를 레거시 원본으로 다시 넘기면 준비 classifier가 거부한다. 실제 전환 과정에서 원본 출처를 증명하는 코드는 이번 범위에 없다.

같은 맵의 서로 다른 보스는 새 보스 사건으로 분류되며, 고유 맵 완료 수만 중복 증가하지 않는다. 같은 보스의 동일 완료는 `alreadyRecorded`, 같은 보스 식별자에 다른 의미를 붙이면 거부한다. 결과의 `bossInstanceStatus`는 `new/recorded` 관찰이며, **양쪽 모두 `rewardDecision=requires-authoritative-reward-receipt`**다. 지급 허용/거부 boolean을 반환하지 않는다. 진행 기록만 있고 보상 미확정인 보스의 재관찰이 지급을 영구 차단해서는 안 된다. 실제 지급과 중복 지급 여부는 같은 원자 계정 거래의 보상 receipt가 결정한다. 실제 본편에서는 보상·완료 증거·완결 전투 checkpoint를 함께 검증·확정해야 하며, 이 참조의 진행 계획만 보상보다 먼저 별도 저장하는 통합은 허용하지 않는다.

### 마지막 맵의 반복 출처

총괄의 R4 실제 소스 정적 대조를 반영하여 출처를 `originRound >= 100`, 양의 100배수, `mapId = min(9, floor((originRound−1)/100))`로 확인한다. 1000라운드만 허용하는 상한을 새로 만들지 않았다. 따라서 서로 다른 1000R·1100R 보스가 모두 map9인 조건에서도 새 보스 사건은 2개, 고유 완료는 1개다. 두 보스의 지급 여부는 각각 별도 보상 receipt로 확인해야 한다. 시작점 목록에는 1001이 없다.

이 대조는 1100R 보스 출처의 참조 입력을 확인한 것이며 실제 전투나 1000R 종료 조건을 실행한 시험이 아니다. 정상 종료의 실제 발생 조건은 본편 도메인 검증 관문으로 남는다.

## 2. 새 판 종료의 원자 계획

`endPlan`은 저장소를 호출하지 않는다. 호출 측이 동일한 authoritative 거래 스냅샷에서 실행해야 하며, checker는 실제로 `AtomicFixture.transact` 안에서 계획과 staging을 수행한다. 실행 전 별도 시점에 만든 profile 전체 사본을 덮어쓰는 방식으로 사용하면 안 된다.

기존 동일 txId/의미 digest의 receipt를 revision·writer fence·active run·도메인 재검증보다 먼저 확인한다. 이미 확정된 명령은 `alreadyCommitted`다. 새 명령은 run·epoch·규칙·모드·catalog·checkpoint와 회계 사건 revision이 맞아야 하며, 미처리 계정 사건이나 불완전 capture가 없어야 한다. `validateDomain`이 같은 스냅샷에 대해 확인한 gross만 사용한다.

paid는 **해당 판·보상 종류·정책의 확정 지급 원장**이다. 현재 잔액은 paid가 아니다. `paid > gross`, 원장·receipt 상태 불명, 다른 사건 revision, future schema, 레거시 활성판을 거부한다. 차액 지급은 다음 여섯 구성요소와 하나의 거래를 이룬다.

| 구성요소 | 계획하는 변경 |
|---|---|
| profile | 현재 잔액에 차액만 더하고 revision 증가; 최신 코디·권한 유지 |
| 해당 run 원장 | 지급 누계를 검증된 gross로 갱신하고 closed 처리 |
| run별 end receipt | 종료 의미·gross·paidBefore·차액·checkpoint·정책 기록 |
| run tombstone | 같은 판 재종료·복원의 차단 근거 |
| run 상태 | ended와 해당 종료 txId 기록 |
| 명령 receipt | 동일 txId/digest 재시도의 확정 근거 |

합성 입력은 gross 10 / 확정 paid 6 / 소비 후 현재 잔액 1이다. 결과는 차액 4, 잔액 5, 원장 paid 10이다. `fixtureToken`과 이 수치는 실제 게임 재화·보상액·가격·정상 계정 잔액이 아니다.

같은 판에 새 txId를 붙이면 `conflict`와 원래 end receipt를 반환하며 새 지급·새 tx receipt를 만들지 않는다. 이를 새 명령의 `alreadyCommitted`로 표현하지 않는다. 같은 txId의 의미를 바꾸는 경우도 거부한다.

## 3. 실행한 8개 제한 그룹

| 그룹 | 확인한 경계 |
|---|---|
| P01 | `{0,2}`의 비연속 시작 권한, 구판 인정과 실제 완료의 중첩, 기존 소유·사용·장착 및 암묵적 prefix 보존, 필수 grant 누락 거부, 1001 미생성 |
| P02 | 같은 맵 다른 보스와 같은 보스 재관찰 구분; 양쪽 지급 결정은 보상 receipt에 유보; 잘못된 출처 5조건 거부; 1000R/1100R의 map9 반복 출처 |
| P03 | 소비 후 잔액을 paid로 쓰지 않는 차액 계산, 순수 계획 입력 불변, 여섯 구성요소의 함께 확정 |
| P04 | 여섯 staging 뒤와 request 성공 뒤의 7개 중단점에서 전체 상태 불변; 완료 응답 유실→저장 불가→동일 receipt 재확인에서 지급 1회·성공 안내 1회 |
| P05 | 새 txId의 동일 판 재지급 차단; 같은 txId 의미 변경 거부; 새 txId의 다른 종료 의미 충돌 |
| P06 | 코디·권한 grant가 먼저 확정되면 stale 종료 revision 충돌; 같은 의미로 최신 상태를 재검증하여 코디·권한·장착 유지 |
| P07 | 확인된 meta/run 조합의 활성 v2만 제한 복귀 분류; 불일치·누락이면 reconcile; 활성판에는 닫힌 원장 미요구; 모호한 준비 증거·새 count 재해석 거부; eligible도 전환·실행 승인 아님 |
| P08 | legacy active·future profile·paid 역전·원장/receipt 불명·미처리 사건·불완전 capture·원장 사건 revision 불일치·writer fence·다른 스냅샷의 gross 거부 |

이는 8개 독립 참조 그룹이지 8회의 실제 플레이·브라우저 중단 시험이 아니다. 권한 grant 역시 checker가 선언한 합성 거래이며 실제 구매·승인 서비스가 아니다. 요청하지 않은 성능·플레이 행렬을 추가하지 않았다.

## 4. 레거시 준비 판정의 제한

`classifyLegacyPreparation`은 입력된 증거 표식만 판정한다. 지원하는 구판 schema를 확인한 다음, 활성 v2 여부보다 먼저 `metaRunLinksVerified===true`를 요구한다. 불일치나 증거 누락은 활성 v2여도 `reconcile`이다. 조합이 확인된 활성 v2만 `limitedLegacyResume`로 분류하며, 이 활성판에 닫힌 원장을 요구하지 않는다. 새 판 전환 준비에서는 원장·원본 보존·구 writer 중지·새 판 경계가 불명확하면 `reconcile`이다. 모든 조건이 선언되어도 `eligibleForPlanOnly`이며 `writerTransitionAuthorized=false`, `resumeExecutionAuthorized=false`, `migrationExecuted=false`다. 실제 원본 분석·백업·writer 중지·세션 인수·데이터 변환을 수행하지 않는다.

**종료된 구판은 낮은 `S.gems`만 보고 미지급액을 추론하면 안 된다.** 총괄의 R4 정적 소스 대조에 따르면 기존 종료 처리는 차액 지급 뒤 `S.end`를 기록하면서 `S.gems`를 gross까지 올리는 새 원장 규격을 사용하지 않는다. 따라서 새 참조의 `paid=gross` 종료 불변식을 이미 종료된 구판에 소급 적용하면 중복 지급을 만들 수 있다. 확정된 구판 end 표식과 계정 상태는 구의미로 존중하며, 종료된 구판 총액의 추정 복원·추가 지급은 하지 않는다. 이번 checker는 실제 구판 `S`를 파싱하거나 해당 지급 이력을 복원한 것이 아니다.

## 5. 재현과 남은 관문

공개 시 네 파일은 기존 `atomic_event_reference.cjs`와 같은 `director/perf-01` 폴더에 둘 수 있다. checker는 첫째 인자로 재사용할 fixture 파일, 둘째 인자로 결과 파일을 받는다.

```bash
node director/perf-01/check_progress_end_reference.cjs director/perf-01/atomic_event_reference.cjs OUTPUT_JSON
```

사용한 파일은 `progress_end_reference.cjs`, `check_progress_end_reference.cjs`, `progress_end_reference_results.json`, 이 보고서다. 기존 atomic 참조를 복사·수정하지 않는다.

실제 IndexedDB transaction 수명과 내구성, 브라우저·OS 중단, 구 writer 정지, 마이그레이션/import, 원장 복구, 일반 전투 entity 전체 capture, 보스·드롭 보상 결합, 정상 종료 발생 조건, 최신 c14/Q04 전체 통합, receipt/tombstone의 운영 보존·정리 정책은 검증하지 않았다. 원자 저장이 제공된다는 가정 아래 진행·정산 계약의 제한 논리를 확인한 결과이며, 본편 적용·배포·MASTER 완료를 선언하지 않는다.
