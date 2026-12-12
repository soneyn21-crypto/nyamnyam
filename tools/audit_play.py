"""Compare tracked files, ZIP members and embedded media without extracting them.
Usage (Python 3.11+, Pillow): python tools/audit_play.py ../nyam-ops > /tmp/asset-inventory.csv
Keep inventory private. A match does not establish runtime use or approval.
Roles are path-based triage hints. Only static images are compared by RGBA.
"""
import base64
import binascii
import csv
import hashlib
import io
import re
import subprocess
import sys
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

from PIL import Image, ImageOps

GAME = Path(__file__).resolve().parents[1]
EMPTY = hashlib.sha256(b"").hexdigest()
RASTER = set("png jpg jpeg webp gif avif".split())
MEDIA = RASTER | set("svg mp3 wav ogg m4a mp4 webm woff woff2 ttf".split())
CODE = set("html js cjs mjs css py patch diff ts json".split())
DATA = re.compile(
    rb"data:(image|audio|video|font|application)/([a-z0-9.+-]+)(?:;[\w.-]+=[\w.-]+)*;"
    rb"base64,([a-z0-9+/\r\n]+={0,2})", re.I)
ALIASES = {"svg+xml": "svg", "mpeg": "mp3", "x-wav": "wav", "mp4a-latm": "m4a",
           "font-woff": "woff", "font-woff2": "woff2", "x-font-ttf": "ttf"}


def tracked(repo):
    paths = subprocess.check_output(["git", "ls-files", "-z"], cwd=repo)
    return sorted(Path(name.decode()) for name in paths.split(b"\0") if name)


def role(path):
    dirs = path.lower().replace("!", "/").split("/")[:-1]
    if (any(d in {"audit", "diag", "qa", "tests", "shots", "screens", "screenshots"}
            or d.startswith("audit0") or "스크린샷" in d for d in dirs)):
        return "audit/reference"
    if "rollback" in dirs:
        return "rollback"
    if dirs and dirs[0] in {"library", "research"}:
        return "reference"
    return "candidate"


def pixels(raw):
    with Image.open(io.BytesIO(raw)) as image:
        if getattr(image, "is_animated", False):
            return None
        rgba = ImageOps.exif_transpose(image).convert("RGBA")
        key = hashlib.sha256(f"{rgba.width}x{rgba.height}:".encode())
        key.update(rgba.tobytes())
        return key.hexdigest()


def records(path, stream, cache):
    ext = Path(path).suffix.lower()[1:]
    if ext not in RASTER | CODE | {"svg", "htm"}:
        yield path, hashlib.file_digest(stream, "sha256").hexdigest(), None
        return
    raw = stream.read()
    sha = hashlib.sha256(raw).hexdigest()
    if ext in RASTER and sha != EMPTY and sha not in cache:
        try:
            cache[sha] = pixels(raw)
        except (OSError, ValueError, Image.DecompressionBombError) as exc:
            print("Undecodable raster:", path, type(exc).__name__, file=sys.stderr)
            cache[sha] = False
    yield path, sha, cache.get(sha)
    if ext in RASTER or "#data-" in path:
        return
    for match in DATA.finditer(raw):
        sub = match[2].lower().decode()
        suffix = ALIASES.get(sub, sub)
        if suffix not in MEDIA:
            continue
        encoded = b"".join(match[3].split())
        try:
            payload = base64.b64decode(encoded + b"=" * (-len(encoded) % 4), validate=True)
        except binascii.Error:
            continue
        if payload:
            yield from records(f"{path}#data-{match.start()}.{suffix}", io.BytesIO(payload), cache)


def inventory(repo, cache):
    for name in tracked(repo):
        path = repo / name
        with path.open("rb") as stream:
            yield from records(str(name), stream, cache)
        if path.suffix.lower() == ".zip":
            with zipfile.ZipFile(path) as archive:
                for item in archive.infolist():
                    if not item.is_dir():
                        with archive.open(item) as stream:
                            yield from records(f"{name}!{item.filename}", stream, cache)


def main(ops, game=GAME):
    exact, decoded, cache = defaultdict(list), defaultdict(list), {}
    for path, sha, rgba in inventory(game, cache):
        if sha != EMPTY:
            exact[sha].append(path)
        if rgba:
            decoded[rgba].append(path)
    counts = Counter()
    writer = csv.writer(sys.stdout)
    writer.writerow(["source", "kind", "sha256", "comparison", "game paths", "role",
                     "play match", "rgba sha256"])
    for path, sha, rgba in inventory(ops, cache):
        suffix = Path(path).suffix.lower()[1:]
        kind = "media" if suffix in MEDIA else "code/data" if suffix in CODE else "other"
        byte_paths = exact.get(sha, [])
        targets = list(dict.fromkeys(byte_paths + decoded.get(rgba, [])))
        play = [t for t in targets if t.startswith("play/")]
        group = "play" if play else "elsewhere" if targets else "no exact match"
        methods = sorted({("embedded " if "#data-" in t else "") +
                          ("bytes" if t in byte_paths else "pixels") for t in play})
        label = role(path) if kind == "media" else ""
        if sha == EMPTY or rgba is False:
            label = "empty" if sha == EMPTY else "invalid image"
        elif "#data-" in path:
            label = "embedded " + label
        counts[kind, label, group] += 1
        writer.writerow([path, kind, sha, group, "|".join(targets), label,
                         "|".join(methods), rgba or ""])
    for key, count in sorted(counts.items()):
        print(*key, count, file=sys.stderr)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
