"""Compile one incremental delivery into a new copy of play/ with offline previews."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
from PIL import Image
if __package__:
    from .gemini_register import register, compare_revision, check
else:
    from gemini_register import register, compare_revision, check


def action(c):
    return c['characterId'],c['attackId'],c['skillId']


def merged(base,patch):
    # A revision replaces a whole action. Other actions keep all their components.
    changed={action(c) for c in patch['clips']}
    retained=[c for c in base['clips'] if action(c) not in changed]
    result=dict(version=1,clips=retained+patch['clips'])
    compare_revision(base,result)
    files=set()
    hashes=set()
    sheets={}
    for c in result['clips']:
        name=c['src']
        check(Path(name).name==name and name.endswith('.webp'),'Bad runtime filename')
        check(name.casefold() not in files and c['sha256'] not in hashes,'Duplicate runtime image')
        files.add(name.casefold())
        hashes.add(c['sha256'])
        for part in c.get('segments',[c]):
            grid,used=sheets.setdefault(part['sourceSha256'],(part['grid'],set()))
            indices=set(range(part['range'][0],part['range'][1]+1))
            check(grid==part['grid'] and not used.intersection(indices),'Source cells already assigned')
            used.update(indices)
    return result


def preview(src,c,out):
    with Image.open(src) as im:
        side=c['frameSize']
        frames=[]
        for i in range(c['frames']):
            frame=im.crop((i*side,0,(i+1)*side,side)).convert('RGBA')
            plate=Image.new('RGB',frame.size,'#393036')
            plate.paste(frame,mask=frame.getchannel('A'))
            frames.append(plate)
        frames[0].save(out,save_all=True,append_images=frames[1:],duration=round(1000/c['fps']),loop=0)


def stage(play,ledger,originals,out,size=128):
    check(not out.exists() and not out.is_symlink(),'Choose a new output')
    check(not out.resolve().is_relative_to(play.resolve()),'Keep staging outside play')
    out.parent.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=out.parent) as temp:
        temp=Path(temp)
        patch=register(ledger,originals,temp/'delivery',size)
        dest=temp/'build'
        runtime=dest/'play'/'motions'
        base=json.loads((play/'motions'/'ASSET_MANIFEST.json').read_text())
        result=merged(base,patch)
        shutil.copytree(play,dest/'play')
        (dest/'review').mkdir()
        for c in patch['clips']:
            path=runtime/c['src']
            shutil.copyfile(temp/'delivery'/c['src'],path)
            preview(path,c,dest/'review'/(path.stem+'.gif'))
        for c in result['clips']:
            check(sha256((runtime/c['src']).read_bytes()).hexdigest()==c['sha256'],'Runtime hash mismatch')
        (runtime/'ASSET_MANIFEST.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
        dest.rename(out)
    return result


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('ledger',type=Path)
    cli.add_argument('originals',type=Path)
    cli.add_argument('out',type=Path)
    cli.add_argument('--play',type=Path,default=Path(__file__).resolve().parents[1]/'play')
    cli.add_argument('--size',type=int,default=128)
    args=cli.parse_args()
    try:
        print('Review build, total clips:',len(stage(**vars(args))['clips']))
    except (OSError,KeyError,ValueError,TypeError) as exc:
        cli.error(str(exc))
