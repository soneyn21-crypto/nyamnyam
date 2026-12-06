# 냠냠디펜스 통합 검수 작업실

Run-Checks.cmd를 실행해 별도 로컬 베타 폴더나 index.html을 선택한다. 기존 보안 테스트·권리 목록·모바일 회귀 파일을 재사용한다. 검사 결과는 새 폴더와 summary.json에 모인다. 검사 대상 게임 사본에는 쓰지 않는다.

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File Run-Checks.ps1 -Target C:\Lab\beta -Expected v105d -Output C:\Lab\checks\run-01
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File Run-Checks.ps1 -Target C:\Lab\beta -Expected v105d -Smoke
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File Run-Checks.ps1 -Target C:\Lab\beta -Expected v105d -AuditOnly

- Expected가 다르면 버전과 경고만 기록하고 실행을 중지한다. BetaUrl은 선택적인 공개 HTTPS 버전 메타데이터 확인용이며, 브라우저·보안·권리 검사는 로컬 독립 사본에서만 실행한다.
- Board로 예상 현행 네이티브 칸 수를 기존 도구에 전달할 수 있다. Claims로 권리 증빙 파일을 사용한다.
- mobile의 SHA-256 확인은 기존 출시 도구가 내보내는 release-qa.json과 원시 결과를 재사용한다. 저사양 브라우저 모의 결과이며 실기 결과는 별도다. Smoke와 AuditOnly는 출시 적격 판정을 하지 않는다.
- 권리 미확인, 보안 실패 또는 회귀 실패 상태는 요약에서 차단으로 남는다. 전체 회귀·권리가 통과해도 정적 보안 플래그는 사람 확인 대상으로 남는다.
- Node.js 22 이상, Python 3.10 이상과 기존 Edge를 사용한다. 기존 모바일 회귀의 v101 시험 입력이 최신 베타와 달라지면 해당 베타의 검수 어댑터를 확인한다. 도구는 게임 게시나 배포 파일 생성 명령을 자동 실행하지 않는다.

최신 베타용으로 이미 검증한 독립 회귀 어댑터가 있으면 -Fixture 경로를 지정한다. 기존 모바일 실행기와 동일한 인자로 전달되며, 미지정 시 동봉 v101 시험 어댑터를 사용한다.
