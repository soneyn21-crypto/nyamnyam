"""Compare tracked deliverables, including ZIP members, without extracting them.
Usage: python tools/audit_play.py ../nyam-ops > /tmp/asset-inventory.csv
Keep inventory private. A byte match does not establish runtime use or approval.
"""
import csv
import hashlib
import subprocess
import sys
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

GAME = Path(__file__).resolve().parents[1]
MEDIA = set("png jpg jpeg webp gif svg avif mp3 wav ogg m4a mp4 webm woff woff2 ttf".split())
CODE = set("html js cjs mjs css py patch diff ts json".split())


def tracked(repo):
    paths = subprocess.check_output(["git", "ls-files", "-z"], cwd=repo)
    return sorted(Path(name.decode()) for name in paths.split(b"\0") if name)


def digest(stream):
    return hashlib.file_digest(stream, "sha256").hexdigest()


def inventory(repo):
    for name in tracked(repo):
        path = repo / name
        with path.open("rb") as stream:
            yield str(name), digest(stream)
        if path.suffix.lower() == ".zip":
            with zipfile.ZipFile(path) as archive:
                for item in archive.infolist():
                    if not item.is_dir():
                        with archive.open(item) as stream:
                            yield f"{name}!{item.filename}", digest(stream)


def main(ops):
    matches = defaultdict(list)
    for path, sha in inventory(GAME):
        matches[sha].append(path)
    counts = Counter()
    writer = csv.writer(sys.stdout)
    writer.writerow(["source", "kind", "sha256", "comparison", "game paths"])
    for path, sha in inventory(ops):
        suffix = Path(path).suffix.lower()[1:]
        kind = "media" if suffix in MEDIA else "code/data" if suffix in CODE else "other"
        targets = matches.get(sha, [])
        group = ("play" if any(t.startswith("play/") for t in targets)
                 else "elsewhere" if targets else "no exact match")
        counts[kind, group] += 1
        writer.writerow([path, kind, sha, group, "|".join(targets)])
    for key, count in sorted(counts.items()):
        print(*key, count, file=sys.stderr)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
