# 작업 접수
한 작업당 JSON 하나를 추가한다. id는 영문·숫자·하이픈, agent와 reviewer는 codex 또는 claude, reviewer는 생략 가능하다. priority는 1이 가장 높다. model은 생략 시 CLI 기본값이다. 공개 가능한 내용만 작성한다.

    {"id":"C-05","agent":"codex","reviewer":"claude","priority":2,"effort":"medium","prompt":"검토 범위와 성공 조건"}

완료 후 reports와 STATUS.md에 공개 검토한 요약을 기록한다. 비밀정보, 원화, 내부 로그는 게시하지 않는다.

C-04에서 context 배열에 같은 커밋의 director/STATUS.md 또는 director/reports/C03.md 같은 보고서 경로를 최대 4개 지정할 수 있다. 검토자가 승인한 작업만 실행한다.
