#!/usr/bin/env bash
# 시스템 작업(12-15) 단계별 필수 회귀. 사용: bash tools/reg_systems.sh  (저장소 루트에서 8765 서버를 띄워 둔 상태)
set -u
cd "$(dirname "$0")/.."
URL=${URL:-http://127.0.0.1:8765/play/}
LOG=${LOG:-/tmp/reg_sys}; mkdir -p "$LOG"
pass=0; fail=0; failed=()
run(){ local n=$1; shift; local t0=$SECONDS
  if timeout 900 "$@" >"$LOG/$n.log" 2>&1; then pass=$((pass+1)); printf 'PASS %-28s %4ss\n' "$n" $((SECONDS-t0))
  else fail=$((fail+1)); failed+=("$n"); printf 'FAIL %-28s %4ss\n' "$n" $((SECONDS-t0)); tail -n 6 "$LOG/$n.log" | sed 's/^/   | /'; fi; }
run play_ui_smoke python3 tools/play_ui_smoke.py "$URL"
run pytest_battle_merge python3 -m pytest -q tools/test_play_battle.py tools/test_auto_merge.py
run exchange_best python3 tools/test_exchange_best.py "$URL"
run card_shop python3 play/qa/test_card_shop.py "$URL"
run batch python3 play/qa/test_batch.py "$URL"
run no_artless python3 play/tools/test_no_artless.py "$URL"
run enemy_audit python3 play/qa/enemy_audit.py "$URL"
[ -f play/qa/test_systems_1215.py ] && run systems_1215 python3 play/qa/test_systems_1215.py "$URL"
[ -f play/qa/test_ui_yorimon_1216.py ] && run ui_yorimon_1216 python3 play/qa/test_ui_yorimon_1216.py "$URL"
echo "== reg_systems: $pass passed, $fail failed ${failed[*]:-}"
[ "$fail" -eq 0 ]
