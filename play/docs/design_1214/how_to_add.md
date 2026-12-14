1. 상시는 `data/units.json`에 `qa/fixtures/2026-12-winter.json`의 유닛 한 행을 복사해 `packId=base`, `pool=me/mom/dad/visit`를 지정한다. 기존 ID는 재사용하지 않는다.
2. 이벤트는 예시 파일 하나를 `data/packs/YYYY-MM-이름.json`으로 복사해 파일명과 packId를 맞추고 시작·종료 시각(시간대 포함), 공지, 가격, 같은 등급 내 가중치, 종료 후 편입 여부를 쓴다. 종료 후에도 파일을 보존한다.
3. `data/units.schema.json`에 맞춰 재료 번호·스킬·중간/최종 모션과 효과·승인된 1열 3행 WebP 경로를 입력한다. 기존 전용 규칙의 legacy 플래그는 복사하지 않는다.
4. 저장소 루트에서 정적 서버를 켜고 `python play/tools/build_units.py "$PLAY_URL"`로 정적 묶음·이름표·수치표를 재생성한다. URL은 /play/로 끝나야 한다.
5. `python play/qa/test_design.py "$PLAY_URL"`과 `python play/qa/balance_range.py verify "$PLAY_URL"`를 통과한 후 생성 파일도 함께 커밋한다.
