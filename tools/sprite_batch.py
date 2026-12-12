#!/usr/bin/env python3
"""Prepare an offline, review-only gallery from a folder of sprite sheets."""
import argparse
import hashlib
import json
import re
from collections import defaultdict
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image

if __package__:
    from . import sprite_pipeline as pipeline
else:
    import sprite_pipeline as pipeline

EXTENSIONS = {".webp", ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".avif"}
RULES = {
    "effect": ("effect", "vfx", "impact", "strike", "hit_", "fx_", "이펙트"),
    "hero": ("actor", "pose", "hero", "guardian", "영웅", "신수"),
    "enemy": ("enemy", "boss", "monster", "보스", "몬스터"),
    "food": ("food", "evo-", "dish", "ingredient", "음식", "재료"),
    "background": ("field", "background", "bg_", "배경"),
    "ui": ("icon", "button", "logo", "menu", "아이콘", "버튼"),
}


def classify(path):
    return next((kind for kind, names in RULES.items()
                 if any(name in path.lower() for name in names)), "unknown")


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def game_index(game):
    media, references = defaultdict(list), defaultdict(list)
    if game:
        for path in sorted(game.rglob("*")):
            if not path.is_file() or path.is_symlink():
                continue
            relative = path.relative_to(game).as_posix()
            if path.suffix.lower() in EXTENSIONS:
                media[sha(path)].append(relative)
            elif path.suffix.lower() in {".html", ".css", ".js", ".webmanifest"}:
                text = path.read_text(encoding="utf-8")
                for name in set(re.findall(r"""['"(](?:\./)?([\w./-]+\.(?:webp|png|gif|jpe?g|avif))(?=[?#'")])""", text, re.I)):
                    references[name].append(relative)
    return media, references


def render(folder, report):
    missing = escape(", ".join(report["missing_ids"]))
    html = ['''<!doctype html><html lang="ko"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">
<title>냠냠 에셋 검수</title><style>
body{font:16px system-ui;background:#182133;color:#fff;margin:3%}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:16px}
article{background:#293752;border-radius:16px;padding:16px;overflow-wrap:anywhere}
img{width:100%;height:210px;object-fit:contain;image-rendering:pixelated;
background:repeating-conic-gradient(#abb 0 25%,#eee 0 50%) 0 0/30px 30px}
a{color:#92efd4}strong{color:#ffd099}small{display:block}</style>
<h1>냠냠 에셋 검수</h1><p>후보 파일입니다. 원본과 동작을 확인한 뒤 반영하세요.</p>''',
            f'<p>누락 ID · {missing or "없음"}</p><main>']
    for row in report["assets"]:
        html.append(f'<article><h2>{escape(row["id"])}</h2><small>{escape(row["source"])}</small>')
        if "folder" in row:
            name = row["folder"]
            html.append(f'<p>{escape(row["kind"])} · {row["format"]} · {row["size"]}</p>'
                        f'<img loading="lazy" alt="모션" src="{name}/preview.gif">'
                        f'<p><a href="{name}/sheet.webp">시트</a> · '
                        f'<a href="{name}/frames.json">프레임 정보</a></p>')
        html.append(f'<strong>{escape(", ".join(row["issues"])) or "검수 대기"}</strong></article>')
    (folder / "index.html").write_text("".join(html) + "</main></html>", encoding="utf-8")
    (folder / "manifest.json").write_text(json.dumps(report, ensure_ascii=False, indent=2),
                                          encoding="utf-8")


def batch(source, folder, config, game=None):
    source = source.resolve()
    mapping = config.get("assets", {})
    required = set(config.get("required_ids", []))
    media, references = game_index(game)
    rows, ids, hashes = [], defaultdict(list), defaultdict(list)
    parser = pipeline.parser_for_sprite()
    for path in sorted(source.rglob("*")):
        if not path.is_file() or path.is_symlink() or path.suffix.lower() not in EXTENSIONS:
            continue
        relative = path.relative_to(source).as_posix()
        spec = mapping.get(relative, {})
        key = spec.get("id", path.stem)
        kind = spec.get("kind", classify(relative))
        digest = sha(path)
        issues = []
        row = dict(id=key, kind=kind, source=relative, sha256=digest, issues=issues,
                   status="manual_review", game_files=media[digest],
                   literal_references={f: references[f] for f in media[digest] if references[f]})
        rows.append(row)
        ids[key].append(row)
        hashes[digest].append(row)
        if kind == "unknown":
            issues.append("check category")
        if game and not row["literal_references"]:
            issues.append("verify runtime link")
        try:
            with Image.open(path) as image:
                row.update(format=image.format, size=image.size, alpha="A" in image.getbands()
                           or "transparency" in image.info)
            options = {**config.get("defaults", {}), **spec}
            args = parser.parse_args([str(path), str(folder), "--grid", "1", "1"])
            for field, value in options.items():
                if field in {"id", "kind"}:
                    continue
                if field not in vars(args) or field in {"source", "output"}:
                    raise ValueError(f"Unknown option {field}")
                if field == "overlay":
                    value = (source / value).resolve()
                    if not value.is_relative_to(source):
                        raise ValueError("Overlay must be inside the source folder")
                    row["overlay_sha256"] = sha(value)
                setattr(args, field, value)
            slug = re.sub(r"[^\w-]", "_", key)[:48] or "sprite"
            name = f"{len(rows):04d}-{slug}"
            with TemporaryDirectory(dir=folder) as tmp:
                result = pipeline.build(args, Path(tmp))
                Path(tmp).rename(folder / name)
            issues.extend(result["issues"])
            row.update(folder=name, cell=result["cell"], frames=len(result["frames"]),
                       atlas_sha256=sha(folder / name / "sheet.webp"))
        except (OSError, ValueError, TypeError, Image.DecompressionBombError) as error:
            issues.append(str(error))
            row["status"] = "blocked"
    for groups, message in [(ids, "duplicate ID"), (hashes, "duplicate content")]:
        for group in groups.values():
            if len(group) > 1:
                for row in group:
                    row["issues"].append(message)
    ready = {row["id"] for row in rows if "folder" in row}
    found = {row["source"] for row in rows}
    report = dict(assets=rows, missing_ids=sorted(required-ready),
                  missing_sources=sorted(set(mapping)-found),
                  id_map={key: [row["folder"] for row in group if "folder" in row]
                          for key, group in ids.items()})
    render(folder, report)
    return report


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--config", type=Path)
    parser.add_argument("--game", type=Path, help="scan deployed files and literal references")
    args = parser.parse_args(argv)
    if not args.source.is_dir() or (args.game and not args.game.is_dir()):
        parser.error("Expected source and game directories")
    if args.output.exists() or args.output.resolve().is_relative_to(args.source.resolve()):
        parser.error("Choose a new output directory outside source")
    config = json.loads(args.config.read_text(encoding="utf-8")) if args.config else {}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=args.output.parent) as tmp:
        report = batch(args.source, Path(tmp), config, args.game)
        Path(tmp).rename(args.output)
    print(len(report["assets"]), "review entries:", args.output / "index.html")


if __name__ == "__main__":
    main()
