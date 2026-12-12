"""Read-only handoff inspection. Python 3.11+, Pillow.

python tools/art_intake.py HANDOFF.zip --compare play --compare ../nyam-ops > /tmp/intake.json
No archive member is extracted, executed or automatically approved. Reports may
contain private README text and paths. Compare direct image files only.
"""
import argparse
from collections import Counter, defaultdict
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path, PurePosixPath
import stat
import unicodedata
from zipfile import ZipFile, BadZipFile

from PIL import Image, ImageOps
if __package__:
    from .audit_play import RASTER, GAME
else:
    from audit_play import RASTER, GAME

MIB = 1024**2
MAX_MEMBER = 96*MIB
MAX_DOC = 16*MIB
MAX_TOTAL = 8192*MIB
MAX_COUNT = 25000
MAX_PIXELS = 32*1024**2
IMAGES = RASTER | {"bmp","tif","tiff","apng","ico"}


def safe_path(name):
    value = unicodedata.normalize("NFC",name.replace("\\","/")).rstrip("/")
    if not value or ":" in value or any(ord(c)<32 for c in value) or any(
            part in {"", ".", ".."} for part in value.split("/")):
        raise ValueError("invalid member path")
    return value


def validate(archive):
    names, result = set(), {}
    total = 0
    if len(archive.infolist())>MAX_COUNT:
        raise ValueError("too many entries")
    for item in archive.infolist():
        path = safe_path(item.orig_filename)
        kind = stat.S_IFMT(item.external_attr >> 16)
        if (path.casefold() in names or item.flag_bits & 1 or
                kind not in {0,stat.S_IFREG,stat.S_IFDIR}):
            raise ValueError("duplicate, encrypted or special member")
        names.add(path.casefold())
        total += item.file_size
        if item.file_size>MAX_MEMBER or total>MAX_TOTAL:
            raise ValueError("archive exceeds uncompressed byte limit")
        if not item.is_dir():
            result[path]=item
    return result


def image_info(data):
    info={"sha256":sha256(data).hexdigest(),"rgbaSha256":None}
    try:
        with Image.open(BytesIO(data)) as image:
            info.update(format=image.format,width=image.width,height=image.height,
                        mode=image.mode,alphaChannel='A' in image.getbands(),
                        paletteTransparency='transparency' in image.info)
            if image.width*image.height>MAX_PIXELS:
                info["review"]="pixel limit"
            elif getattr(image,"is_animated",False):
                info["review"]="animated, byte comparison only"
            else:
                rgba=ImageOps.exif_transpose(image).convert("RGBA")
                lo,hi=rgba.getchannel("A").getextrema()
                key=sha256(f"{rgba.width}x{rgba.height}:".encode())
                key.update(rgba.tobytes())
                info.update(rgbaSha256=key.hexdigest(),transparentPixels=lo<255,alphaRange=[lo,hi])
                if hi==0:
                    info["review"]="fully transparent"
    except (ValueError,OSError,EOFError,SyntaxError,Image.DecompressionBombError) as exc:
        info["review"]=type(exc).__name__
    return info


def declarations(manifest, base, files):
    # Accept only explicit per-file declarations. Never infer approval from a
    # filename, global flag or package instructions. Unknown schemas stay unknown.
    rows=manifest if isinstance(manifest,list) else []
    if isinstance(manifest,dict):
        for name in ("assets","files","items","images","entries"):
            group=manifest.get(name)
            if isinstance(group,list):
                rows=rows+group
            elif isinstance(group,dict):
                rows=rows+[{"path":k,**v} for k,v in group.items() if isinstance(v,dict)]
    result={}
    missing=[]
    for row in rows:
        if isinstance(row,str):
            row={"path":row}
        if not isinstance(row,dict):
            continue
        path=next((row.get(k) for k in ("path","file","filename","relativePath") if isinstance(row.get(k),str)),None)
        if not path:
            continue
        path=safe_path(path.removeprefix("./"))
        full=str(base/path)
        if full not in files:
            if path not in files:
                missing.append(path)
                continue
            full=path
        if full in result:
            raise ValueError("duplicate manifest file declaration")
        raw=str(row.get("status",row.get("approval","unknown"))).strip().casefold()
        status={"approved":"approved","승인":"approved","candidate":"candidate","후보":"candidate",
                "temp":"temporary","temporary":"temporary","임시":"temporary"}.get(raw,"unknown")
        result[full]={"declaredStatus":status,"sourceStatus":raw,"id":row.get("id",row.get("gameId")),
                      "declaredSha256":row.get("sha256")}
    return result,missing


def inspect(path,compare=()):
    with ZipFile(path) as archive:
        files=validate(archive)
        manifests=[p for p in files if PurePosixPath(p).name.casefold()=="manifest.json"]
        roots=[p for p in manifests if str(PurePosixPath(p).parent/"README.md") in files]
        if not roots:
            raise ValueError("README.md and MANIFEST.json must share a folder")
        roots.sort(key=lambda p:p.count("/"))
        if len(roots)>1 and roots[0].count("/")==roots[1].count("/"):
            raise ValueError("ambiguous handoff root")
        mp=roots[0]
        base=PurePosixPath(mp).parent
        rp=str(base/"README.md")
        def doc(name):
            if files[name].file_size>MAX_DOC:
                raise ValueError("handoff document too large")
            return archive.read(files[name]).decode("utf-8-sig")
        readme=doc(rp)
        manifest=json.loads(doc(mp))
        declared,missing=declarations(manifest,base,files)
        rows=[]
        for name,item in sorted(files.items()):
            if PurePosixPath(name).suffix.lower()[1:] not in IMAGES:
                continue
            record={"path":name,"bytes":item.file_size,"runtime":"unknown","verifiedApproval":False,
                    "declaredStatus":"unknown",**declared.get(name,{}),**image_info(archive.read(item))}
            if record.get("declaredSha256") is not None:
                record["shaMatches"]=str(record["declaredSha256"]).lower()==record["sha256"]
                if not record["shaMatches"]:
                    record["review"]="manifest SHA mismatch"
            rows.append(record)
    index=defaultdict(list)
    skipped=[]
    for root in compare:
        if not root.is_dir():
            raise ValueError(f"not a comparison directory: {root}")
        for file in sorted(root.rglob("*")):
            if file.suffix.lower()[1:] not in IMAGES or file.is_symlink() or not file.is_file():
                continue
            if file.stat().st_size>MAX_MEMBER:
                skipped.append(str(file))
                continue
            info=image_info(file.read_bytes())
            if info.get("review"):
                skipped.append(str(file))
            for k in ("sha256","rgbaSha256"):
                if info[k]:
                    index[k,info[k]].append(str(file))
    duplicates=defaultdict(list)
    for row in rows:
        for k in ("sha256","rgbaSha256"):
            row[k+"Matches"]=index.get((k,row[k]),[])
            if row[k]:
                duplicates[k,row[k]].append(row["path"])
    return {"readme":readme,"manifestPath":mp,"manifestFields":list(manifest) if isinstance(manifest,dict) else [],
            "fileCount":len(files),"imageCount":len(rows),"missingDeclaredPaths":missing,
            "declaredCounts":dict(Counter(r["declaredStatus"] for r in rows)),
            "reviewComparisonFiles":skipped,"images":rows,
            "duplicates":[{"method":k,"digest":d,"paths":v} for (k,d),v in duplicates.items() if len(v)>1]}


if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("zip",type=Path)
    cli.add_argument("--compare",action="append",type=Path)
    args=cli.parse_args()
    try:
        report=inspect(args.zip,args.compare or [GAME/"play"])
    except (ValueError,BadZipFile,OSError,NotImplementedError,RecursionError) as err:
        cli.error(str(err))
    print(json.dumps(report,ensure_ascii=False,indent=2))
