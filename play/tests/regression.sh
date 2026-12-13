#!/usr/bin/env bash
# Apply reviewed expectations to a disposable copy. Keep tools/ and its working files untouched.
set -euo pipefail
cd "$(dirname "$0")/../.."
testroot=$(mktemp -d)
trap 'rm -rf -- "$testroot"' EXIT
cp -R play tools "$testroot/"
for dir in app b; do ln -s "$PWD/$dir" "$testroot/$dir"; done
cd "$testroot"
patch --batch --fuzz=0 -p1 < play/tests/dec14.patch
export PYTHONDONTWRITEBYTECODE=1
bash tools/reg_play.sh "${1:-.}"
if (($#)); then exit 0; fi
python3 -m unittest tools.test_balance_alerts tools.test_first_choices tools.test_pool_study tools.test_rating_lab tools.test_trace_exchange
python3 tools/balance_alerts.py "$testroot/policy" --seeds 2
python3 tools/test_feast_joystick.py
python3 tools/commerce_catalog.py "$testroot/base" --samples 2 --players 2
python3 tools/long_economy.py "$testroot/base/ECONOMY_SIMULATION.json" "$testroot/long"
python3 tools/test_long_economy.py "$testroot/base/ECONOMY_SIMULATION.json" "$testroot/long"
for t in duel_lab duel_choices duel_feedback duel_recovery duel_ui duel_complete; do
  python3 "tools/test_$t.py"
done
