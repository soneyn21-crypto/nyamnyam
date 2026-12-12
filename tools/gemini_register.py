"""Build a review-only ASSET_MANIFEST.json from explicit Gemini ledger entries.

python tools/gemini_register.py ledger.json NEW_FOLDER --originals ORIGINALS --size 128
Set "includePantry": true at the ledger root to include pantry deck characters.
See tools/gemini_register.md. No file discovery, filename inference or publication.
"""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

from PIL import Image, ImageChops, ImageFilter

if __package__:
    from . import culinary_import, sprite_pipeline
else:
    import culinary_import, sprite_pipeline

COMPONENTS = ('body','projectile','impact','persistent','summon','idle')


def pantry_registry(ids, names, pantry):
    """Add only unambiguous character IDs. Kitchen seasonings have no combat actor."""
    merged = dict(ids)
    raw = pantry['ingredients']
    check([r['name'] for r in raw[:len(names)]] == names, 'Pantry changed legacy raw IDs')
    for i, row in enumerate(raw):
        char = row['id']
        check(char == f'raw{i}' and row['actorKey'] == 'actor/'+char, 'Pantry raw ID mismatch')
        if i < len(names):
            check(not row['seasoning'], 'Pantry changed legacy combat actor')
        elif not row['seasoning']:
            check(char not in merged, 'Ambiguous game ID '+char)
            merged[char] = ''
    for row in pantry['recipes']:
        char, skill = row['id'], row['skill']
        check(isinstance(char, str) and re.fullmatch(r'[A-Za-z][A-Za-z0-9_]*', char)
              and not re.fullmatch(r'raw\d+', char) and row['actorKey'] == 'actor/'+char,
              'Invalid pantry recipe ID')
        check(isinstance(skill, str) and re.fullmatch(r'[A-Za-z][A-Za-z0-9_]*', skill),
              'Invalid pantry skill ID')
        check(char not in merged, 'Ambiguous game ID '+char)
        merged[char] = skill
    return merged


def registry(include_pantry=False):
    data=json.loads(subprocess.check_output(['node','-e',culinary_import.SOURCE],cwd=culinary_import.ROOT))
    ids={f'raw{i}':'' for i in range(len(data['ingredients']))}
    for row in data['recipes']+data['reserved']:
        if row['id'] in ids:
            raise ValueError('Ambiguous game ID '+row['id'])
        ids[row['id']]=row.get('skill','')
    if include_pantry:
        source = "require('./play/pantry-data.js'); console.log(JSON.stringify(globalThis.PANTRY_DATA))"
        pantry = json.loads(subprocess.check_output(['node','-e',source], cwd=culinary_import.ROOT))
        return pantry_registry(ids, data['ingredients'], pantry)
    return ids


def check(valid, message):
    if not valid:
        raise ValueError(message)


def pair(values, label, unit=False):
    check(type(values)==list and len(values)==2,label)
    if unit:
        check(all(type(x) in (int,float) and 0<=x<=1 for x in values),label)
    else:
        check(all(type(x)==int and x>=0 for x in values),label)
    return values


def check_action(action,ids):
    check(type(action)==dict,'Invalid action')
    char,attack,skill=[action[k] for k in ('characterId','attackId','skillId')]
    check(isinstance(char,str) and char in ids,'Unknown characterId')
    check(attack in ('basic','skill'),'Unknown attackId')
    check(skill=='' or (isinstance(skill,str) and ids[char]==skill),'Skill mismatch for '+char)
    check((attack=='skill')==bool(skill),'attackId and skillId mismatch')
    check(type(action['revision'])==int and action['revision']>0,'Invalid revision')
    required=action['required']
    check(type(required)==list and required and all(c in COMPONENTS for c in required)
          and len(set(required))==len(required),'Invalid required components')
    clips=action['clips']
    check(type(clips)==list and all(type(row)==dict for row in clips),'Invalid clips')
    parts=[row['component'] for row in clips]
    check(all(c in COMPONENTS for c in parts) and len(set(parts))==len(parts),'Duplicate or unknown component')
    check(not set(required)-set(parts),'Missing components: '+str(sorted(set(required)-set(parts))))
    return char,attack,skill


def decode(clip,root,seen):
    name=clip['source']
    check(isinstance(name,str) and name,'Missing original')
    relative=Path(name)
    check(not relative.is_absolute() and '..' not in relative.parts
          and bool(relative.name),
          'Invalid original path')
    source=(root/relative).resolve(strict=True)
    check(source.is_relative_to(root) and source.is_file(),'Outside originals')
    check(source.stat().st_size<=128_000_000,'Original exceeds 128 MB')
    blob=source.read_bytes()
    digest=sha256(blob).hexdigest()
    check(clip.get('sha256',digest)==digest,'Source hash mismatch: '+name)
    cols,rows=pair(clip['grid'],'Invalid grid')
    first,last=pair(clip['range'],'Invalid range')
    check(0<=first<=last<cols*rows and last-first<32,'Range outside grid or over 32 frames')
    entry=seen.setdefault(digest,(name,clip['grid'],set()))
    check(entry[:2]==(name,clip['grid']),'Duplicate original or contradictory grid')
    cells=set(range(first,last+1))
    check(entry[2].isdisjoint(cells),'Overlapping source ranges')
    entry[2].update(cells)
    with Image.open(BytesIO(blob)) as image:
        w,h=image.size
        check(image.n_frames==1 and w*h<=32_000_000 and 1<=cols<=w and 1<=rows<=h,
              'Invalid resolution or animated original')
        check(image.getexif().get(274,1)==1,'Resolve EXIF orientation before mapping cells')
        if 'resolution' in clip:
            check(pair(clip['resolution'],'Invalid resolution')==[w,h],'Resolution mismatch')
        return image.convert('RGBA'),digest


def cut(image,clip):
    cols,rows=clip['grid']
    first,last=clip['range']
    w,h=image.size
    key=clip.get('background','transparent')
    check(key in ('white','transparent'),'Unsupported background')
    tolerance=clip.get('tolerance',0)
    check(type(tolerance)==int and 0<=tolerance<=32,'Invalid white tolerance')
    frames,boxes=[],[]
    for index in range(first,last+1):
        r,c=divmod(index,cols)
        box=[round(c*w/cols),round(r*h/rows),round((c+1)*w/cols),round((r+1)*h/rows)]
        im=sprite_pipeline.clean(image.crop(box),(255,255,255) if key=='white' else None,
                                 tolerance,1,False)
        alpha=im.getchannel('A')
        bounds=alpha.getbbox()
        check(bounds,f'Empty cell {index}')
        check(min(bounds[:2])>0 and bounds[2]<im.width and bounds[3]<im.height,
              f'Cell crossing or background at cell {index}')
        # Detect isolated matte debris without silently deleting particles.
        mask=alpha.point(lambda a:255 if a else 0)
        opened=mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
        dust=ImageChops.subtract(mask,opened.filter(ImageFilter.MaxFilter(5)))
        check(dust.histogram()[255]<=max(8,im.width*im.height//500),f'Noisy background at cell {index}')
        frames.append(im)
        boxes.append(box)
    return frames,boxes


def render(frames,component,pivot,size,target):
    # One common transform per clip. Preserve movement relative to the cell
    # center for effects. Body and idle poses share the same foot anchor.
    is_actor=component in ('body','idle')
    aligned,anchor,origins=sprite_pipeline.aligned(frames,'feet' if is_actor else 'keep')
    ax,ay=anchor if is_actor else (aligned[0].width//2,aligned[0].height//2)
    px,py=(round(x*size) for x in pivot)
    bounds=[im.getchannel('A').getbbox() for im in aligned]
    extents=(ax-min(b[0] for b in bounds),ay-min(b[1] for b in bounds),
             max(b[2] for b in bounds)-ax,max(b[3] for b in bounds)-ay)
    scale=min(space/dist for space,dist in zip((px-1,py-1,size-px-1,size-py-1),extents) if dist>0)
    check(scale>0,'Pivot leaves no visible space')
    left,top,right,bottom=extents
    box=(ax-left,ay-top,ax+right,ay+bottom)
    offset=(px-round(left*scale),py-round(top*scale))
    dims=(max(1,round(left*scale)+round(right*scale)),max(1,round(top*scale)+round(bottom*scale)))
    atlas=Image.new('RGBA',(size*len(frames),size))
    hashes=set()
    for i,im in enumerate(aligned):
        tile=Image.new('RGBA',(size,size))
        tile.alpha_composite(im.crop(box).resize(dims,Image.Resampling.NEAREST),offset)
        check(tile.getchannel('A').getbbox(),f'Empty normalized frame {i}')
        digest=sha256(tile.tobytes()).hexdigest()
        check(digest not in hashes,f'Duplicate normalized frame {i}')
        hashes.add(digest)
        atlas.paste(tile,(size*i,0))
    atlas.save(target,lossless=True,method=6,exact=True)
    return origins,sha256(target.read_bytes()).hexdigest()


def compare_revision(previous,result):
    """A complete rebuild must not drop a clip or change it under an old revision."""
    def index(data):
        check(data['version']==1,'Incompatible manifest')
        rows={}
        for c in data['clips']:
            key=tuple(c[k] for k in ('characterId','attackId','skillId','component'))
            check(key not in rows,'Duplicate binding')
            rows[key]=c
        return rows
    old=index(previous)
    new=index(result)
    for k,before in old.items():
        check(k in new,'Missing prior component '+str(k))
        after=new[k]
        check(json.dumps(before,sort_keys=True)==json.dumps(after,sort_keys=True) or after['revision']>before['revision'],'Increment revision '+str(k))


def register(ledger,originals,output,size=128,previous=None):
    check(type(size)==int and 16<=size<=512,'Invalid size')
    check(not output.exists() and not output.is_symlink(),'Output must be a new directory')
    root=originals.resolve(strict=True)
    check(root.is_dir(),'Invalid originals directory')
    data=json.loads(ledger.read_text(encoding='utf-8-sig'),object_pairs_hook=culinary_import.unique)
    check(type(data)==dict and type(data.get('version'))==int and data['version']==1
          and type(data.get('actions'))==list and data['actions'],'Invalid ledger')
    include_pantry = data.get('includePantry', False)
    check(type(include_pantry) is bool, 'includePantry must be boolean')
    ids=registry(include_pantry)
    seen,actions,outputs={},set(),set()
    result=dict(version=1,clips=[])
    output.parent.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as folder:
        stage=Path(folder)
        for action in data['actions']:
            identity=check_action(action,ids)
            check(identity not in actions,'Duplicate action')
            actions.add(identity)
            for clip in action['clips']:
                component=clip['component']
                name='-'.join(x for x in (*identity,component) if x)+'.webp'
                pivot=pair(clip['pivot'],'Invalid pivot',True)
                fps=clip['fps']
                check(type(fps) in (int,float) and 1<=fps<=60,'Invalid fps')
                split='segments' in clip
                parts=clip.get('segments',[clip])
                source_fields={'source','sha256','grid','range','resolution','background','tolerance'}
                if split:
                    check(not source_fields.intersection(clip),'Ambiguous source for segments')
                    check(type(parts)==list and 2<=len(parts)<=32 and
                          all(type(x)==dict and set(x)<=source_fields for x in parts),'Invalid segments')
                    check(type(clip.get('frameCount'))==int,'Missing total frameCount')
                frames,records=[],[]
                for part in parts:
                    image,digest=decode(part,root,seen)
                    cells,boxes=cut(image,part)
                    frames.extend(cells)
                    check(len(frames)<=32,'Combined clip exceeds 32 frames')
                    if split:
                        check(all(abs(cell.width-frames[0].width)<=1 and
                                  abs(cell.height-frames[0].height)<=1 for cell in cells),
                              'Inconsistent split cell size')
                    records.append(dict(source=part['source'],sourceSha256=digest,
                                        resolution=list(image.size),grid=part['grid'],
                                        range=part['range'],boxes=boxes))
                count=len(frames)
                check(clip.get('frameCount',count)==count,'Frame count mismatch')
                provenance=dict(segments=records) if split else records[0]
                release,hit=clip['releaseFrame'],clip['hitFrame']
                check(type(release)==type(hit)==int and 0<=release<=hit<count,'Invalid timing')
                check(count*size<=16383,'WebP width limit')
                origins,strip_hash=render(frames,component,pivot,size,stage/name)
                check(strip_hash not in outputs,'Duplicate output strip')
                outputs.add(strip_hash)
                result['clips'].append(dict(characterId=identity[0],attackId=identity[1],
                    skillId=identity[2],revision=action['revision'],required=action['required'],
                    component=component,src=name,frames=count,fps=fps,releaseFrame=release,
                    hitFrame=hit,pivot=pivot,frameSize=size,**provenance,
                    anchors=origins,sha256=strip_hash))
        if previous:
            compare_revision(json.loads(previous.read_text(),object_pairs_hook=culinary_import.unique),result)
        (stage/'ASSET_MANIFEST.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',
                                                encoding='utf-8')
        stage.rename(output)
    return result


def main(argv=None):
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('ledger',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--originals',type=Path,required=True)
    parser.add_argument('--size',type=int,default=128)
    parser.add_argument('--previous',type=Path,help='Reject dropped clips and stale revisions')
    args=parser.parse_args(argv)
    try:
        return register(**vars(args))
    except (KeyError,ValueError,OSError,Image.DecompressionBombError) as error:
        parser.error(str(error))


if __name__=='__main__':
    main()
