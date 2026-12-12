"""Build a new playable copy from reviewed actor strips. Never edit the source.
python tools/stage_raw_build.py staged --digests > /tmp/candidates.json
After review, copy only approved ID/hash pairs to a separate approvals.json.
python tools/stage_raw_build.py staged --approved approvals.json --out /tmp/build/play
The digest binds ID, timing, sheet bytes and grid metadata. Test the copy before release.
"""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory

from PIL import Image
if __package__:
    from .raw_actor_sheet import ROOT, ingredients, unique
else:
    from raw_actor_sheet import ROOT, ingredients, unique


def checked(folder):
    manifest=json.loads((folder/'manifest.json').read_text(),object_pairs_hook=unique)
    names=ingredients(True)
    rows={}
    if not isinstance(manifest,dict) or not manifest:
        raise ValueError('missing actors')
    for rid,spec in manifest.items():
        if rid not in names or not isinstance(spec,dict) or set(spec)!={'hit','frames','ms','src'}:
            raise ValueError('bad actor')
        if spec['src']!=f'art/raw/{rid}.webp' or any(type(spec[k])!=int for k in ('hit','frames','ms')):
            raise ValueError(rid)
        n=spec['frames']
        if not (0<=spec['hit']<n<=32 and 10<=spec['ms']<=1000):
            raise ValueError('timing')
        meta=(folder/'review'/rid/'frames.json').read_bytes()
        review=json.loads(meta,object_pairs_hook=unique)
        if any(review.get(k)!=v for k,v in dict(spec,id=rid,name=names[rid]).items()):
            raise ValueError('review mismatch')
        data=(folder/spec['src']).read_bytes()
        with Image.open(BytesIO(data)) as im:
            if im.format!='WEBP' or im.width!=n*im.height or im.height>512 or im.mode!='RGBA' or im.is_animated:
                raise ValueError('invalid strip')
            h=im.height
            for i in range(n):
                if im.crop((h*i,0,h*i+h,h)).getchannel('A').getextrema()!=(0,255):
                    raise ValueError('unmasked or empty')
        rows[rid]=(sha256(meta+b'\0'+data).hexdigest(),spec,data)
    return rows


def stage(play,out,rows,approved):
    if not isinstance(approved,dict) or not approved or out.exists() or out.resolve().is_relative_to(play.resolve()):
        raise ValueError('Expected approvals and a new separate output directory')
    marker='const approvedBattleArt={raw:'
    html=(play/'index.html').read_text()
    if html.count(marker)!=1:
        raise ValueError('registry not found')
    prefix,tail=html.split(marker)
    raw,end=json.JSONDecoder(object_pairs_hook=unique).raw_decode(tail)
    for rid,digest in approved.items():
        if rid in raw or rid not in rows or rows[rid][0]!=digest:
            raise ValueError('ID already bound or digest mismatch')
        raw[rid]=rows[rid][1]
    out.parent.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=out.parent) as temp:
        target=Path(temp)/'play'
        shutil.copytree(play,target)
        for rid in approved:
            f=target/raw[rid]['src']
            f.parent.mkdir(parents=True,exist_ok=True)
            with f.open('xb') as stream:
                stream.write(rows[rid][2])
        (target/'index.html').write_text(prefix+marker+json.dumps(raw,separators=(',',':'))+tail[end:])
        target.rename(out)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path)
    parser.add_argument('--digests',action='store_true')
    parser.add_argument('--approved',type=Path)
    parser.add_argument('--out',type=Path)
    parser.add_argument('--play',type=Path,default=ROOT/'play')
    args=parser.parse_args()
    rows=checked(args.folder)
    if args.digests:
        print(json.dumps({k:v[0] for k,v in rows.items()},indent=2))
    elif args.approved and args.out:
        stage(args.play,args.out,rows,json.loads(args.approved.read_text(),object_pairs_hook=unique))
    else:
        parser.error('choose --digests or --approved and --out')
