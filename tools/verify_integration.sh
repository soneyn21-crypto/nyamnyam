#!/usr/bin/env bash
# Python Playwright, Chromium, aiohttp (media Range), Pillow and Node.
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHONDONTWRITEBYTECODE=1
out=${OUT:-$(mktemp -d)}
mkdir -p "$out"
echo "Results in $out"
python3 - "$out/port" <<'PY' &
from aiohttp import web
from pathlib import Path
import socket,sys
sock=socket.socket()
sock.bind(('127.0.0.1',0))
app=web.Application()
async def index(request):
    return web.FileResponse('play/index.html')
app.router.add_get('/play/',index)
app.router.add_static('/','.')
Path(sys.argv[1]).write_text(str(sock.getsockname()[1]))
web.run_app(app,sock=sock,access_log=None)
PY
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for i in {1..100}; do
  if [[ -s "$out/port" ]]; then
    url="http://127.0.0.1:$(cat "$out/port")/play/"
    curl -fs "$url" -o /dev/null && break
  fi
  sleep .1
done
curl -fs "$url" -o /dev/null
failed=0
run() {
  local name=$1
  shift
  if ! "$@" | tee "$out/$name"; then echo "Failed $name" >&2; failed=1; fi
}
# Keep tracing and other browsers off the CPU during the stress run.
run perf.jsonl python3 tools/integration_perf.py "$url" "${REPEATS:-3}"
run economy.json python3 tools/integration_economy.py "$url"
run recipes.csv python3 play/tests/role_damage.py "$url"
run audio.log python3 play/tests/audio.py "$url"
run formation.log python3 play/tests/wave_formation.py "$url" "$out/screens"
export LOG="$out/regression"
run regression.log bash tools/reg_play.sh
for mode in 0 1 2 3; do
  run "tier$mode.csv" python3 tools/integration_balance.py "$url" "$mode" --trials "${TRIALS:-40}"
done
run summary.txt python3 tools/integration_summary.py "$out"
exit "$failed"
