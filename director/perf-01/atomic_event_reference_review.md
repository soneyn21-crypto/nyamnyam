# 원자 사건 실행 참조 — 지적 해소 및 검토 마감

**최초 지적 2개는 수정된 코드와 기존 결과 파일을 정적으로 대조하여 해소로 판정한다.** 검토자가 시험을 다시 실행한 것은 아니다. 결과 파일은 총10그룹과 `allNarrowAssertionsPassed=true`를 기록하며, 새 A09/A10의 주장 범위와 실제 분기가 일치한다.

| 최초 지적 | 수정·기존 결과에서 확인한 근거 |
|---|---|
| 확정된 거래가 후속 실패로 되돌아감 | `reduceUi`는 같은 거래가 이미 committed이면 logicalStatus·draft·성공 알림 수를 보존하고 attemptStatus만 갱신한다. A09의 committed→unavailable→alreadyCommitted에서 draft 재개방 없음·성공 알림1회를 기록했다. |
| 다른 거래의 성공이 대기 중인 draft를 닫음 | `commitCommand`는 처리 가능한 명령의 결과에 profileId/txId/semantic digest를 붙이고, UI 초기 상태도 같은 식별자를 갖는다. reducer는 식별자 불일치를 상태 전이 전에 무시한다. A10은 코디 결과 불명 중 다른 보상 성공 및 다른 digest 유입을 무시하고 자신의 영수증만 확정하는 결과를 기록했다. |

이 해소 판정은 fixture 참조 내부의 두 상태 전이에 한한다. IndexedDB transaction complete/abort, 실제 브라우저·OS 내구성, 완전한 전투 checkpoint 직렬화, 최신 Q04 연결, v2 이행/import, 생산용 영수증 정리, 실제 외형 권한·정상 계정 경제는 계속 미검증이다. **원자성·직렬화는 저장 fixture가 공급하는 가정이며 게임 저장 안전성의 통과 판정이 아니다.** schema1과 fixture profile/보상이라는 고정 범위도 유지한다.

일반 몬스터별 영구 계정 영수증을 추가하지 않는 범위는 그대로다. 일반 사망은 runtime guard와 완결 checkpoint에, 계정 보상은 안정 claim과 같은 확정 경계에 연결한다. 이 참조의 독립 정적 검토는 마감하되 실제 저장 어댑터·게임 통합 관문을 닫은 것으로 표시하지 않는다.

## 최초 검토 기록

검토 대상: `atomic_event_reference.cjs`, `check_atomic_event_reference.cjs`, 실제 결과 파일 `atomic_event_reference_results.json`. 요청의 `results.json` 대신 존재하는 위 결과 파일을 읽었다. 새 실행·시험·외부 조회·원본 변경은 하지 않았다. 아래는 읽은 초기 reducer의 정적 분기 추론이며 새 재현 결과가 아니다.

### 최초 지적 2개 — 위 수정으로 해소

1. **확정된 동일 거래가 후속 시도 실패로 미확정 상태로 되돌아간다.** `reduceUi`에 committed 상태를 유지하는 분기가 없다. committed → unavailable이면 logicalStatus가 unavailable, draftOpen이 true가 된다. 그 뒤 같은 영수증의 alreadyCommitted가 오면 성공 알림을 다시 더한다. 같은 논리 거래의 confirmed receipt는 확정 상태로 유지하고, 이후 실패는 attemptStatus에만 기록해야 한다. A02가 확인한 indeterminate → unavailable 보존은 올바르지만 이 역방향 경계는 그 시험에 포함되지 않았다.

2. **UI 결과가 어느 거래에 속하는지 강제하지 않는다.** `reduceUi(prior, attempt)`에는 txId/digest 귀속이 없다. 코디 A가 indeterminate인 상태에 보상 B의 성공을 전달하면 A의 draft를 닫고 확정으로 바꿀 수 있다. 호출부가 거래별 reducer 상태를 보장한다면 이를 필수 API 계약으로 명시하고, 그렇지 않으면 상태·결과의 txId/digest를 비교해야 한다. 다른 거래의 성공으로 A의 불명 상태를 해제하거나 취소/환급하지 않는다. A04는 저장 데이터의 코디/보상 경합이며 UI 결과의 교차 귀속까지 검증하지 않았다.

### 유지하는 판정

- 영수증을 revision/writerEpoch보다 먼저 확인하고, 같은 tx의 다른 의미를 거부하는 순서는 맞다. profile/schema 가드와 원장 해석 가능성은 별도다.
- unknown 뒤 이번 시도만 unavailable인 경우 논리 결과를 indeterminate로 유지하는 A02 계약은 맞다.
- 중복 claim과 새 claim/checkpoint가 섞인 배치를 전부 거부하는 것은 부분 적용을 막는다. 다음 입력은 authoritative 상태에서 재구성해야 하며 checkpointSeq만 임의 증가시키는 것으로 복구를 대신하지 않는다.
- 원자성과 직렬화는 AtomicFixture가 제공하는 가정이다. 최초8개와 수정 후10개 제한 관문을 IndexedDB·브라우저 중단·OS 내구성·실제 전투 capture의 검증으로 확대하지 않는 현재 scope 표시는 적절하다. schema=1과 fixture profile/보상은 실제 정상 신규 계정이 아니다.
- 일반 몬스터마다 계정 영수증을 만들 필요는 없다. 완결 checkpoint의 사망 guard/미결 상태와 계정에 영향을 주는 안정 claim의 경계를 유지한다. 실제 보스 출처·보상 정책·checkpoint 완전성, 생산용 영수증 정리와 v2 이행은 여전히 별도 통합 관문이다.
