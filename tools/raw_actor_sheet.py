#!/usr/bin/env python3
"""Stage confirmed raw-unit poses in a NEW directory. Never updates play/ itself.

python tools/raw_actor_sheet.py source.png staged --grid 3 2 --ids raw0 raw1 --key white
python tools/raw_actor_sheet.py source.png staged --grid 3 2 --layout order.json

--ids assigns one complete row per unit. --layout instead reads an object like
{"raw0":[0,2,1],"raw1":[3,5,4]} with zero-based row-major cell indices.
Pose 0 is idle, pose 1 is the first attack frame, then recovery poses.
Use --lab to accept IDs in the laboratory ingredient pool. Only use --key for
an opaque, solid matte. Review the GIF and PNGs before registering a strip.
"""
import argparse
import ast
import hashlib
import json
import re
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image, ImageColor

if __package__:
    from . import sprite_pipeline as pipeline
else:
    import sprite_pipeline as pipeline

ROOT = Path(__file__).resolve().parents[1]


def ingredients(lab):
    html = (ROOT / 'play/index.html').read_text(encoding='utf-8')
    names = []
    for var in (['M', 'CULINARY_INGREDIENTS'] if lab else ['M']):
        line = re.search(r'^const '+var+r'=(\[\[.*?\]\]);', html, re.M)
        if not line:
            raise ValueError('Cannot locate ingredient pool '+var)
        names.extend(row[0] for row in ast.literal_eval(line[1]))
    return {f'raw{i}': name for i, name in enumerate(names)}


def unique(entries):
    result = dict(entries)
    if len(entries) != len(result):
        raise ValueError('Duplicate actor ID')
    return result


def layout(args, names):
    cols, rows = args.grid
    if args.ids:
        if cols > 32:
            raise ValueError('Maximum 32 poses per row')
        if len(args.ids) != rows:
            raise ValueError('Supply one ID per row')
        actors = unique([(actor, list(range(i*cols, (i+1)*cols))) for i, actor in enumerate(args.ids)])
    else:
        actors = json.loads(args.layout.read_text(encoding='utf-8'), object_pairs_hook=unique)
    if not isinstance(actors, dict) or not actors:
        raise ValueError('Expected a nonempty object of actor IDs and frame indices')
    seen = set()
    for actor, indices in actors.items():
        if actor not in names:
            raise ValueError(f'Unknown raw ID {actor} for this ingredient pool')
        if not isinstance(indices, list) or not 1 <= len(indices) <= 32:
            raise ValueError(f'{actor}: expected 1 to 32 poses')
        if len(indices)*args.size > 16383:
            raise ValueError(f'{actor}: reduce size to fit a WebP strip')
        if args.hit is not None and not 0 <= args.hit < len(indices):
            raise ValueError(f'{actor}: selected hit frame is out of range')
        for i in indices:
            if type(i) is not int or i < 0 or i >= cols*rows or i in seen:
                raise ValueError(f'{actor}: invalid or reused cell {i}')
            seen.add(i)
    return actors


def strip(args, frame_list, review, output):
    frames, (x, y), origins = pipeline.aligned(frame_list, 'feet')
    bounds = [im.getchannel('A').getbbox() for im in frames]
    # Preserve one scale per character and center the foot anchor even when
    # an arm extends to only one side. Never rescale individual poses.
    half = max(max(x-left, right-x) for left, _, right, _ in bounds)
    box = (x-half, min(b[1] for b in bounds), x+half, max(b[3] for b in bounds))
    frames = [im.crop(box) for im in frames]
    issues = []
    pad = max(1, args.size//32)
    edge = args.size-2*pad
    options = argparse.Namespace(size=(edge, edge), align='feet', outline=None,
                                 pixel_grid=1, overlay=None)
    pivot = pipeline.normalize(frames, (half, y-box[1]), options, issues)
    atlas = Image.new('RGBA', (args.size*len(frames), args.size))
    previews, hashes = [], []
    review.mkdir(parents=True)
    for i, im in enumerate(frames):
        frame = Image.new('RGBA', (args.size, args.size))
        frame.alpha_composite(im, (pad, pad))
        if not frame.getchannel('A').getbbox():
            raise ValueError(f'{review.name}: pose {i} disappeared after normalization')
        digest = hashlib.sha256(frame.tobytes()).hexdigest()
        if digest in hashes:
            raise ValueError(f'{review.name}: repeated normalized pose {i}')
        hashes.append(digest)
        atlas.paste(frame, (args.size*i, 0))
        previews.append(pipeline.gif_frame(frame))
        frame.save(review/f'frame_{i:03d}.png', optimize=True)
    atlas.save(output, lossless=True, exact=True, method=6)
    previews[0].save(review/'preview.gif', save_all=True, append_images=previews[1:],
                     loop=0, duration=((args.ms+5)//10)*10, transparency=255, background=255,
                     disposal=2, optimize=False)
    return dict(gif_ms=((args.ms+5)//10)*10, anchors=origins, pivot=[n+pad for n in pivot], padding=pad,
                frame_sha256=hashes, webp_sha256=hashlib.sha256(output.read_bytes()).hexdigest())


def build(args):
    if args.output.exists() or args.output.is_symlink():
        raise ValueError('Output must be a new directory')
    cols, rows = args.grid
    if min(cols, rows) < 1 or not 16 <= args.size <= 512:
        raise ValueError('Use a positive grid and a cell size of 16–512')
    if not 0 <= args.tolerance <= 255 or not 10 <= args.ms <= 1000:
        raise ValueError('Use tolerance 0–255 and frame duration 10–1000 ms')
    key = ImageColor.getrgb(args.key) if args.key else None
    if key and len(key) != 3:
        raise ValueError('Use an RGB key color')
    names = ingredients(args.lab)
    actors = layout(args, names)
    with Image.open(args.source) as src:
        w, h = src.size
        if src.n_frames != 1 or w % cols or h % rows or w*h > 64_000_000:
            raise ValueError('Use a static sheet of even cells at most 64 megapixels')
        source = src.convert('RGBA')
    cw, ch = w//cols, h//rows
    sha = hashlib.sha256(args.source.read_bytes()).hexdigest()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=args.output.parent) as temp:
        stage = Path(temp)
        (stage/'art/raw').mkdir(parents=True)
        manifest = {}
        for actor, cells in actors.items():
            frames, boxes = [], []
            for i in cells:
                r, c = divmod(i, cols)
                box = (c*cw, r*ch, (c+1)*cw, (r+1)*ch)
                frame = pipeline.clean(source.crop(box), key, args.tolerance, 1, args.despeckle)
                bounds = frame.getchannel('A').getbbox()
                if not bounds or 0 in bounds[:2] or cw == bounds[2] or ch == bounds[3]:
                    raise ValueError(f'{actor}: empty, opaque background or clipped cell {i}')
                frames.append(frame)
                boxes.append(box)
            relative = f'art/raw/{actor}.webp'
            review = stage/'review'/actor
            details = strip(args, frames, review, stage/relative)
            hit = args.hit if args.hit is not None else int(len(cells)>1)
            manifest[actor] = dict(src=relative, frames=len(cells), hit=hit, ms=args.ms)
            details.update(id=actor, name=names[actor], source=args.source.name, sha256=sha,
                           source_size=[w,h], grid=args.grid, cells=cells, boxes=boxes,
                           frame_size=[args.size,args.size], approval='manual_review',
                           motion_review='still_only' if len(cells)==1 else 'verify_poses',
                           **manifest[actor])
            (review/'frames.json').write_text(json.dumps(details, ensure_ascii=False, indent=2)+'\n',
                                                encoding='utf-8')
        (stage/'manifest.json').write_text(json.dumps(manifest, indent=2)+'\n', encoding='utf-8')
        stage.rename(args.output)
    return manifest


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--grid', required=True, nargs=2, type=int, metavar=('COLS','ROWS'))
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--ids', nargs='+')
    group.add_argument('--layout', type=Path)
    parser.add_argument('--lab', action='store_true')
    parser.add_argument('--size', type=int, default=128)
    parser.add_argument('--ms', type=int, default=100)
    parser.add_argument('--hit', type=int, help='first contact index, defaults to 1 or 0 for stills')
    parser.add_argument('--key')
    parser.add_argument('--tolerance', type=int, default=0)
    parser.add_argument('--despeckle', action='store_true')
    try:
        return build(parser.parse_args(argv))
    except (OSError, ValueError, SyntaxError) as err:
        parser.error(str(err))


if __name__ == '__main__':
    main()
