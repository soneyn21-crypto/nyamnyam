# 보상·이어하기·코디 명령의 원자 확정 실행 참조

## 이번 결과와 적용 범위

**명령의 재시도·계정 보상·완결 checkpoint·코디 경합을 연결하는 독자 실행 참조를 작성하고 10개 제한 관문을 확인했다.** 실제 게임의 저장 어댑터를 고치거나 IndexedDB를 실행한 결과는 아니다. 메모리 fixture는 직렬화와 전체 확정/전체 abort를 제공한다고 명시적으로 가정한다. 이번 검사는 그 가정 위의 명령 처리·영수증·UI 상태가 모순되지 않는지 확인한다.

파일은 `atomic_event_reference.cjs`, `check_atomic_event_reference.cjs`, `atomic_event_reference_results.json`이다. 원본 게임 함수·원화·플레이어 저장은 포함하지 않는다. 합성 profile의 잔액0·schemaVersion1·owned-look은 검사 입력이며 실제 신규 계정 잔액·승인 의상·게임 저장 버전을 뜻하지 않는다.

## 1. 실제 보스 후보와 연결되는 미해결 경계

같은 단계의 보스 VM 후보는 출현 라운드·개체 영수증·포인터·종류별 통계를 수정했지만, 기존 x2 보유 계정에서 **메모리 정수4 / 마지막 저장 대역 사본0**이 여전히 남았다. 사망 가드를 붙이는 것만으로 보상 저장 순서가 고쳐지지 않는다. 이 참조는 바로 그 다음 연결의 계약이며, 해당 게임 함수에 이 저장기를 통합했다는 주장이 아니다.

한 보스 보상은 다음 네 부분을 분리 확정하지 않는다.

- 계정의 정수·티켓·즉시 보석·권한과 필요한 드롭/진척.
- 같은 사건으로 변한 판 코인·처치 수·미정산 보석/paid·분열 및 생존 상태.
- 보스 등 계정 권리에 영향을 주는 안정적인 claim 영수증.
- 완결 tick에서 캡처한 run checkpoint와 명령 영수증.

그림·에셋 로드·연출 완료·외부 비동기 작업은 확정 transaction 안에서 기다리지 않는다. 원본의 장비 드롭·연성·정산·맵 해금 등 실제 write set은 최신 후보에서 대조해야 한다. 이 참조의 소수 지갑 필드만으로 전체 보상 처리를 대체하지 않는다.

## 2. 명령과 상태의 계약

명령은 `profileId / txId / kind / body / expectedRevision / writerEpoch`를 갖는다. 의미 digest는 `profileId·kind·body`를 묶고 재시도별 revision/쓰기 소유자 정보를 제외한다. 같은 의도로 다시 시도하되 현재 상태를 재검증할 수 있으며, 가격·대상·보상·checkpoint 내용을 바꾸면 다른 의미가 된다. 같은 txId로 다른 의미를 보내는 것은 거부한다.

transaction 안에서 같은 profile과 지원 schema를 확인한 뒤 **기존 동일 영수증을 revision/writerEpoch 충돌보다 먼저 확인**한다. 이미 확정했다면 원래 결과를 반환한다. 미확정 명령만 최신 revision·writerEpoch·현재 소유/카탈로그·실제 도메인 규칙을 재검증한다. 이 검증은 동기 함수로 제한하며 원본 게임의 실제 권한/보상 정의를 사용해야 한다.

전투 배치는 `runId / simulationEpoch / rulesVersion / expectedCheckpointSeq`에 묶인다. 새 checkpoint는 완결 tick이고 sequence가 바로 다음 값, tick은 이전보다 커야 한다. 보상 대상 보스가 여전히 살아 있는 checkpoint와 보상 영수증을 동시에 확정하지 않는다. 검사기의 completeTick 표식은 인터페이스 경계일 뿐 실제 게임이 완결된 상태를 캡처했음을 증명하지는 않는다.

이미 확정한 claim과 새로운 claim이 오래된 checkpoint에 섞이면 **배치 전체를 거부**한다. 새 claim만 지급하고 오래된 판 snapshot을 덮는 부분 처리를 하지 않는다. 최신 정본에서 필요한 사건/캡처를 다시 구성한다. 단순히 expectedRevision 숫자만 올리거나 피해·보상 난수를 다시 뽑는 방식이 아니다. 코디만 바뀌어 판 sequence가 그대로인 경우에는 같은 전투 의미를 다시 검증해 이어 갈 수 있다.

코디 명령은 profile+명령 receipt만 변경하고 무관한 run을 교체하지 않는다. 보상과 코디가 같은 revision에서 출발하면 한쪽은 확정하고 다른 쪽은 명확한 conflict가 된다. 재검증 후 두 독립 결과가 모두 남아야 한다.

## 3. 일반 처치의 비용과 영수증 보존

**일반 적 한 마리마다 영구 계정 영수증이나 별도 디스크 쓰기를 만들지 않는다.** 동기 사망 재진입은 개체의 메모리 가드로 막고 판 안 처치·코인·분열은 완결 checkpoint에 담는다. 계정 보상 권리가 있는 보스·미션·피날레 등은 고유 claim을 갖는다. 여러 사건은 완결 tick 경계의 한 저장 명령으로 묶을 수 있다. 실제 저장 트리거·간격·크기는 최신 Q04와 성능 예산을 대조하며 이번에 임의 간격을 추가하지 않는다.

정상 반복 checkpoint는 run sequence와 writer fence로 과거 캡처의 재적용을 막는다. 알려진 확정 명령 영수증을 지운 제한 대조에서도 오래된 capture는 sequence 충돌로 거절됐다. **이 한 조건이 실서비스 영수증 정리 정책의 통과는 아니다.** 결과 불명 명령, 복원 가능한 과거 checkpoint, 구판/가져오기와 연결된 영수증을 고정 개수로 잘라내지 않는다. 실제 보존·정리 경계는 별도 검증한다.

처리가 불명확한 동안 관련된 추가 지급·차감 명령은 먼저 정본 확인을 거친다. 무한한 미확정 큐를 쌓거나 저장 실패 때문에 기존 확정 데이터를 빈 계정으로 바꾸지 않는다. 허용되는 미저장 판 되돌림은 기존 checkpoint 정책과 함께 명시하며 모든 tick 무손실을 약속하지 않는다.

## 4. 저장 응답과 사용자 화면

반환은 기존 여섯 상태 `committed / alreadyCommitted / conflict / rejected / unavailable / indeterminate`를 따른다. request success 뒤 transaction이 abort되는 대조에서는 성공 알림을 게시하지 않는다. 확정 뒤 응답을 잃으면 indeterminate이고, 이어 저장소가 열리지 않아 unavailable이 와도 기존 거래의 논리 상태는 indeterminate다. 같은 영수증을 확인한 때만 확정 상태로 전환한다.

독립 검토에서 UI 참조의 두 구멍을 찾아 수정했다.

1. 이미 확인한 확정 결과는 같은 거래의 후속 unavailable로 취소되지 않는다. draft를 다시 열거나 다음 alreadyCommitted에서 성공 알림을 두 번 내지 않는다.
2. UI 상태와 응답을 `profileId + txId + semantic digest`로 묶는다. 코디 A가 확인 중일 때 보상 B의 성공이 A의 draft를 닫지 못한다. 다른 거래/다른 의미의 응답은 해당 상태에서 무시한다.

논리 확정 상태와 이번 시도의 attemptStatus를 분리한다. 사용자에게 보여 줄 성공은 그 거래에서 한 번이며, 새 거래는 별도 상태다. 계정/화면 전환 후 UI 게시의 scene/command 소유자는 실제 앱에서 추가로 연결해야 한다.

## 5. 실행한 10개 제한 관문

|관문|확인한 결과|
|---|---|
|A01 보상+캡처|합성 정수4·고급권2·일반권5·보석1, 판 코인/처치/sequence와 두 영수증이 함께 확정|
|A02 확정 응답 유실→저장 불가→재요청|indeterminate 유지 후 같은 receipt로 alreadyCommitted. 보상 적용/도메인 평가/성공 알림 각각1회|
|A03 단계별 abort|profile/run/claim/명령 receipt/요청success 뒤5중단점에서 모두 이전 상태. UI 성공0|
|A04 코디·보상 경합|코디 확정, 보상 conflict 후 재검증. 최종 코디와 정수4 모두 유지, 코디는 run을 교체하지 않음|
|A05 의미 재사용·섞인 재처리|같은 tx의 다른 의미 거부. 이미 처리한 claim+새 claim 배치 전체 거부, 새 claim 부분 지급0|
|A06 작성자 인수|명시적 합성 인수 후 옛 epoch는 conflict, 새 작성자가 같은 의미를 검증해1회 적용|
|A07 캡처·소유 경계|미완결 capture·살아 있는 보스의 보상·누락 claim·다른 run·사라진 외형 소유를 거부하고 저장 불변|
|A08 오래된 캡처|확정 transport receipt를 제거한 제한 조건에서도 이전 sequence 재적용0. 실서비스GC 검증 아님|
|A09 확정 상태 유지|committed→unavailable→alreadyCommitted에도 draft 닫힘·성공 알림1 유지|
|A10 UI 거래 귀속|코디 확인 중 다른 보상 성공·다른 digest 응답이 들어와도 해당 draft를 닫지 않음|

재현: `node director/perf-01/check_atomic_event_reference.cjs OUTPUT_JSON`.

## 6. 다음 실제 통합의 관문

이 참조를 본편에 그대로 import하지 않는다. 실제 IndexedDB 어댑터는 요청/transaction complete/abort·정본 읽기·동시 창·중단을 실제 브라우저에서 입증해야 한다. 해당 어댑터 위에 동일한 의미/receipt/revision/epoch 계약을 연결하고 같은 반례를 실제 명령으로 검수한다.

최신 Q04의 완결 tick 캡처·pending 사건·RNG·단일 writer와 맞춰야 하며, 구v2 전환·가져오기·실제 드롭/연성·지도/탈것 조건·모바일 저장 복구·사용자 플레이 시간은 이번 통과 범위가 아니다. 실행 참조 작성으로 MASTER 단계나 상용 저장 안정성을 올리지 않는다.
