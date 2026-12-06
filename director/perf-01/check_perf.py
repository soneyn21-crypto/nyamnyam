"""Run bounded PERF-01 source-level regressions. No browser/FPS claim."""
import pathlib
import subprocess
import sys
import tempfile

BASE = "7613fcb08ba458d7ddfcf0fb0f70c59b4d1c8fc0"
SCRIPTS = pathlib.Path(__file__).resolve().parent
ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()

def run(args, expected=0):
    p = subprocess.run(args, cwd=ROOT, text=True, capture_output=True)
    print(p.stdout, end="")
    if p.stderr:
        print(p.stderr, file=sys.stderr, end="")
    if p.returncode != expected:
        raise SystemExit(f"Unexpected exit {p.returncode}: {args[0]}")
    return p.stdout

with tempfile.TemporaryDirectory(prefix="nyam-perf-") as tmp:
    tmp = pathlib.Path(tmp)
    for name in ("game.js", "home.js", "hall.js"):
        p = subprocess.run(["git", "show", f"{BASE}:{name}"], cwd=ROOT, capture_output=True)
        if p.returncode:
            raise SystemExit("Baseline commit missing; fetch exp/v104 before testing.")
        (tmp / name).write_bytes(p.stdout)
        run(["node", "--check", str(ROOT / name)])
    print("Baseline hall: expected regression failures")
    run(["node", str(SCRIPTS / "hall-lifecycle.test.cjs"), str(tmp / "hall.js")], expected=1)
    print("Candidate hall")
    run(["node", str(SCRIPTS / "hall-lifecycle.test.cjs"), str(ROOT / "hall.js")])
    print("Rendering equivalence and removed work")
    run(["node", str(SCRIPTS / "render-work.test.cjs"), str(tmp / "game.js"), str(ROOT / "game.js")])
    print("Ultimate lightning lifecycle regression")
    run(["node", str(SCRIPTS / "bolt-clock-regression.test.cjs"), str(ROOT / "game.js")])
    print("Lobby actual stats and cache equivalence")
    run(["node", str(SCRIPTS / "home-actual-stats.test.cjs"), str(tmp / "home.js"), str(ROOT / "home.js")])
print("PASS: bounded source-level regressions. Browser/device verification remains required.")
