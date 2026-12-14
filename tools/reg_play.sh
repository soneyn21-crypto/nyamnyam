#!/usr/bin/env bash
# play/ 전체 회귀 실행기 (/tmp/reg_all.sh 상당). 실패해도 끝까지 돌리고 마지막에 개수를 요약한다.
# 사용: bash tools/reg_play.sh [테스트 이름 걸러내기(정규식)]
#   PORT=8765 TIMEOUT=600 bash tools/reg_play.sh
# 필요: python3 + playwright(python), Pillow, node, Chromium.
# 목록은 tools/verify_play.py 와 같고, 각 브랜치가 play/ 안에 넣은 브라우저 테스트도 더한다.
set -u
cd "$(dirname "$0")/.."
ROOT=$(pwd)
PORT=${PORT:-8765}
TIMEOUT=${TIMEOUT:-600}
FILTER=${1:-.}
URL="http://127.0.0.1:$PORT/play/"
LOG=${LOG:-/tmp/reg_play}
mkdir -p "$LOG"
pass=0; fail=0; failed=()

python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$ROOT" >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
for _ in $(seq 50); do curl -sf "$URL" >/dev/null && break; sleep .2; done

run() { # name cmd...
  local name=$1; shift
  [[ $name =~ $FILTER ]] || return 0
  local out="$LOG/${name//\//_}.log"
  local t0=$SECONDS
  if timeout "$TIMEOUT" "$@" >"$out" 2>&1; then
    pass=$((pass+1)); printf 'PASS %-40s %4ss\n' "$name" $((SECONDS-t0))
  else
    fail=$((fail+1)); failed+=("$name"); printf 'FAIL %-40s %4ss  (%s)\n' "$name" $((SECONDS-t0)) "$out"
    tail -n 4 "$out" | sed 's/^/     | /'
  fi
}

# 1) 오프라인 단위 테스트 (verify_play.py와 같은 목록)
for m in test_release_assets test_sprite_pipeline test_guardian_paths test_recipe_compare test_balance_engine \
  test_recipe_research test_character_package test_sprite_batch test_audit_play test_art_intake test_gemini_register \
  test_raw_actor_sheet test_culinary_import test_combat_catalog test_commerce_catalog test_pantry_registry; do
  run "unit/$m" python3 -m unittest "tools.$m"
done
run node/test_joker_balance node tools/test_joker_balance.cjs
run node/test_pantry_data node tools/test_pantry_data.cjs
run node/test_pantry_engine node tools/test_pantry_engine.cjs
for t in tools/test-*.cjs; do run "node/$(basename "$t" .cjs)" node "$t"; done
for t in test_play_battle test_first_guide test_rewards test_simulate_growth; do run "py/$t" python3 "tools/$t.py"; done

# 2) 브라우저 테스트 (로컬 서버의 /play/)
run browser/ui_audit python3 tools/ui_audit.py "$URL" "$LOG/ui-audit"
run browser/test_guide15_reload python3 tools/test_guide15.py "$URL" --reload
for t in test_save_recovery test_exchange_goal test_exchange_recipes test_guide15 test_royal_preview test_guardian_ui \
  play_ui_smoke test_play_dialogs test_strategy test_contacts test_terrain test_first_strategy test_orchard test_spares \
  test_second_cook test_opening_trade test_battle_css test_load_recovery test_storage_quota test_save_exit \
  test_background_save test_summon_compare test_merge_targets test_guardian_upgrade test_food_shots test_slot_faces \
  test_impact_settings test_highlights test_retry_lead test_unit_lock test_restaurant test_shop_selection test_shop_layout test_theme_maps \
  test_ai_duel test_duel_recap test_control_side test_resume test_battle_reload test_checkpoint_edges test_fx_catalog \
  test_joker_catalog test_joker_refresh test_raw_runtime test_damage_targets test_motion_bank test_motion_faults \
  test_raw_delivery test_pantry_battle test_pantry_icons test_pantry_swaps test_pantry_goals; do
  target=$URL
  case "$t" in test_ai_duel|test_resume|test_second_cook|test_first_strategy) target="${URL}?archivedModes=1";; esac
  run "browser/$t" python3 "tools/$t.py" "$target"
done
run browser/test_motion_bank_live python3 tools/test_motion_bank.py "${URL}?ingredientDeck=1" --live-only
run browser/test_motion_clock python3 tools/test_motion_clock.py "${URL}?ingredientDeck=1"
run browser/test_dense_clock python3 tools/test_dense_clock.py "${URL}?ingredientDeck=1"

# 3) 12-13 브랜치가 play/ 안에 둔 테스트 (card-fit, meeting-fixes, joker-feel)
[ -f play/test_card_fit.py ] && run play/test_card_fit python3 play/test_card_fit.py "$URL"
[ -f play/tests/meeting.py ] && run play/tests_meeting python3 play/tests/meeting.py "$URL"
[ -f play/qa/test_joker_catalog.py ] && run play/qa_test_joker_catalog python3 play/qa/test_joker_catalog.py "$URL"
[ -f tools/test_ui_kit.py ] && run browser/test_ui_kit python3 tools/test_ui_kit.py "$URL"

# The same local server drives the additional December 14 regression cases.
for t in test_auto_merge test_handlock test_turn test_trade_discovery test_trade_matrix; do
  run "browser/$t" python3 "tools/$t.py" "$URL"
done
run node/campaign node play/tests/campaign.cjs
for t in crowd fusion play_checks campaign wave_formation joker_viewport; do
  run "play/$t" python3 "play/tests/$t.py" "$URL"
done

# Exercise newly merged features without requiring optional branches.
for t in test_attendance test_card_shop test_batch test_pass; do
  if [[ -f play/qa/$t.py ]]; then run "play/$t" python3 "play/qa/$t.py" "$URL"; fi
done
for t in board_geometry unit_identity high_recipes formation power_mode square_range; do
  if [[ -f play/tests/$t.py ]]; then run "play/$t" python3 "play/tests/$t.py" "$URL"; fi
done

echo "== reg_play: $pass passed, $fail failed"
for f in "${failed[@]}"; do echo "   failed: $f"; done
[ "$fail" -eq 0 ]
