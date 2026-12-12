"""Read-only character package gate. No registration or asset rewriting.

python tools/character_package.py package/manifest.json --game-id ex45
Use the ID from the game registry. Print a blank manifest with --template.
All positions are cell-local pixels, ground at the bottom edge is valid.
Playback order uses zero-based frame numbers. durations_ms is per playback step.
launch_ms and damage_ms use the start of their respective motion as time zero.
A pass validates declarations and files, not the identity of the approver.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

from PIL import Image

ROLES = ("art", "idle", "attack", "skill", "attack_fx", "skill_fx",
         "summon_fx", "skill_icon", "preview")
MOTIONS = ("idle", "attack", "skill")
ACTIONS = ("attack", "skill")
TARGETS = {"normal": (10, 10), "complex": (12, 16), "ultimate": (16, 24)}


def template():
    assets = {}
    for role in ROLES:
        if role == "preview":
            assets[role] = {"path": "preview.gif"}
            continue
        entry = dict(path=role+".png", source_size=[], cell=[], grid=[], count=0,
                     order=[], durations_ms=[])
        if role in MOTIONS:
            entry.update(pivot=[])
        if role in ACTIONS:
            entry.update(launch_ms=None, damage_ms=None)
        if role.endswith("_fx"):
            entry.update(anchor=[])
        assets[role] = entry
    return dict(game_id="", asset_version="", review_status="pending", approval_status="pending",
                skill_type="normal", assets=assets)


def pair(value, minimum=1):
    return isinstance(value, list) and len(value) == 2 and all(
        type(v) is int and v >= minimum for v in value)


def check(condition, message):
    if not condition:
        raise ValueError(message)


def inspect_sheet(role, entry, path, skill_type, warnings):
    with Image.open(path) as image:
        if role == "preview":
            check(image.format in ("GIF", "WEBP", "PNG") and image.n_frames > 1,
                  "animated GIF, WebP or APNG required")
            for i in range(image.n_frames):
                image.seek(i)
                image.load()
            return
        check(image.format == "PNG" and image.mode == "RGBA" and image.n_frames == 1,
              "expected a transparent RGBA PNG sheet")
        for field in ("source_size", "cell", "grid"):
            check(pair(entry.get(field)), f"invalid {field}")
        width, height = entry["cell"]
        cols, rows = entry["grid"]
        check(image.size == (width*cols, height*rows), "grid × cell does not match PNG")
        count = entry.get("count")
        check(type(count) is int and 0 < count <= cols*rows, "invalid count")
        if role in ("art", "skill_icon"):
            check(count == 1, "expected a single frame")
        order = entry.get("order")
        check(isinstance(order, list) and all(type(n) is int and 0 <= n < count for n in order)
              and len(set(order)) == count, "invalid or incomplete order")
        times = entry.get("durations_ms")
        check(isinstance(times, list) and len(times) == len(order)
              and all(type(t) is int and t > 0 for t in times), "invalid durations_ms")
        for coord in (["pivot"] if role in MOTIONS else ["anchor"] if role.endswith("_fx") else []):
            point = entry.get(coord)
            check(pair(point, 0) and point[0] <= width and point[1] <= height,
                  f"invalid {coord}")
        if role in ACTIONS:
            launch, damage = entry.get("launch_ms"), entry.get("damage_ms")
            check(type(launch) is int and type(damage) is int and
                  0 <= launch <= damage <= sum(times), "invalid launch_ms or damage_ms")
        check(image.getchannel("A").getextrema()[0] == 0, "no transparent background")
        poses = set()
        for index in range(count):
            x, y = index % cols*width, index // cols*height
            frame = image.crop((x, y, x+width, y+height))
            bounds = frame.getchannel("A").getbbox()
            if not bounds:
                check(role.endswith("_fx"), f"empty frame {index}")
                continue
            # Ignore simple translations and hidden RGB when counting distinct poses.
            crop = frame.crop(bounds).convert("RGBa")
            poses.add((crop.size, hashlib.sha256(crop.tobytes()).digest()))
        check(poses, "all frames empty")
        if role in ACTIONS:
            low, high = TARGETS[skill_type if role == "skill" else "normal"]
            if not low <= len(poses) <= high:
                warnings.append(f"{role}: {len(poses)} distinct crops, target {low}–{high}; review poses")


def validate(manifest, game_id):
    errors, warnings = [], []
    try:
        root = manifest.resolve().parent
        package = json.loads(manifest.read_text(encoding="utf-8"))
        check(isinstance(package, dict), "expected manifest object")
        check(isinstance(package.get("assets"), dict), "missing assets object")
    except (ValueError, OSError) as exc:
        return {"ok": False, "errors": [str(exc)], "warnings": []}

    if not game_id.strip() or package.get("game_id") != game_id:
        errors.append("game_id differs from expected game ID")
    if not isinstance(package.get("asset_version"), str) or not package["asset_version"].strip():
        errors.append("missing asset_version")
    for field, value in (("review_status", "passed"), ("approval_status", "approved")):
        if package.get(field) != value:
            errors.append(f"{field} must be {value}")
    skill_type = package.get("skill_type", "normal")
    if not isinstance(skill_type, str) or skill_type not in TARGETS:
        errors.append("invalid skill_type")
        skill_type = "normal"
    paths = {}
    for role in ROLES:
        entry = package["assets"].get(role)
        try:
            check(isinstance(entry, dict) and isinstance(entry.get("path"), str)
                  and entry["path"].strip(), "missing asset path")
            relative = Path(entry["path"])
            path = (root / relative).resolve()
            check(not relative.is_absolute() and path.is_relative_to(root), "path outside package")
            check(path.is_file(), "missing file")
            check(path not in paths, f"same file as {paths.get(path)}")
            paths[path] = role
            check(entry.get("review_status", "passed") == "passed"
                  and entry.get("approval_status", "approved") == "approved", "not approved")
            inspect_sheet(role, entry, path, skill_type, warnings)
        except (ValueError, OSError, EOFError, SyntaxError, Image.DecompressionBombError) as exc:
            errors.append(f"{role}: {exc}")
    return {"ok": not errors, "errors": errors, "warnings": warnings}


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("manifest", nargs="?", type=Path)
    parser.add_argument("--game-id", help="expected ID from the game registry")
    parser.add_argument("--template", action="store_true")
    args = parser.parse_args(argv)
    if args.template:
        print(json.dumps(template(), indent=2))
        return 0
    if not args.manifest or not args.game_id:
        parser.error("manifest and --game-id are required")
    result = validate(args.manifest, args.game_id)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
