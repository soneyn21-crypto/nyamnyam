#!/usr/bin/env python3
"""Split an atlas into aligned PNGs, a lossless WebP sheet and a GIF preview."""
import argparse
import hashlib
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image, ImageChops, ImageColor, ImageDraw, ImageOps


def clean(frame, key, tolerance, cutoff, despeckle):
    alpha = frame.getchannel("A").point(lambda a: a if a >= cutoff else 0)
    if key:
        # Only remove matching pixels connected to an edge. Enclosed highlights survive.
        rgb = frame.convert("RGB")
        delta = ImageChops.difference(rgb, Image.new("RGB", frame.size, key))
        r, g, b = delta.split()
        distance = ImageChops.lighter(ImageChops.lighter(r, g), b)
        barrier = distance.point(lambda v: 255 if v > tolerance else 0)
        barrier.paste(0, mask=alpha.point(lambda a: 255 if not a else 0))
        padded = ImageOps.expand(barrier, border=1)
        ImageDraw.floodfill(padded, (0, 0), 128)
        background = ImageOps.crop(padded, 1).point(lambda p: 255 if p == 128 else 0)
        alpha.paste(0, mask=background)
    if despeckle:
        # Retain thin strokes, including diagonal ones. No wrap across cell edges.
        w, h = alpha.size
        padded = ImageOps.expand(alpha, 1)
        neighbors = Image.new("L", alpha.size)
        for x in range(3):
            for y in range(3):
                if (x, y) != (1, 1):
                    neighbors = ImageChops.lighter(neighbors, padded.crop((x, y, x+w, y+h)))
        alpha.paste(0, mask=neighbors.point(lambda v: 255 if not v else 0))
    frame.putalpha(alpha)
    return frame


def anchor(frame, mode):
    if mode == "keep":
        return 0, 0
    alpha = frame.getchannel("A")
    solid = alpha.point(lambda a: 255 if a >= 64 else 0)
    box = solid.getbbox() or alpha.getbbox()
    if not box:
        return None
    l, t, r, b = box
    if mode == "center":
        return (l+r)//2, (t+b)//2
    # Estimate feet from the bottom 10%, ignoring outstretched arms and tails.
    band = solid.crop((0, max(t, b-max(1, (b-t)//10)), frame.width, b))
    left, _, right, _ = band.getbbox() or box
    return (left+right)//2, b


def aligned(frames, mode):
    origins = [anchor(frame, mode) for frame in frames]
    present = [(im, pt) for im, pt in zip(frames, origins) if pt is not None]
    if not any(im.getchannel("A").getbbox() for im in frames):
        raise ValueError("All frames are empty after cleanup")
    # Grow a common canvas as necessary. Never crop or scale a moving limb.
    x = max(pt[0] for _, pt in present)
    y = max(pt[1] for _, pt in present)
    width = x + max(im.width-pt[0] for im, pt in present)
    height = y + max(im.height-pt[1] for im, pt in present)
    result = []
    for frame, pt in zip(frames, origins):
        canvas = Image.new("RGBA", (width, height))
        if pt is not None:
            canvas.paste(frame, (x-pt[0], y-pt[1]))
        result.append(canvas)
    return result, (x, y), origins


def gif_frame(frame):
    # Keep palette index 255 exclusively for transparency, even for black sprites.
    pal = frame.convert("RGB").quantize(colors=255, dither=Image.Dither.NONE)
    palette = pal.getpalette()[:765]
    pal.putpalette(palette + [0] * (768 - len(palette)))
    pal.paste(255, mask=frame.getchannel("A").point(lambda a: 255 if a < 128 else 0))
    return pal


def build(args, folder):
    cols, rows = args.grid
    with Image.open(args.source) as image:
        w, h = image.size
        if not (1 <= cols <= w and 1 <= rows <= h):
            raise ValueError("Grid must fit the source")
        count = args.count if args.count is not None else cols*rows
        if not 1 <= count <= cols*rows:
            raise ValueError("Frame count must fit the grid")
        image = image.convert("RGBA")
    key = ImageColor.getrgb(args.key) if args.key else None
    if key and len(key) != 3:
        raise ValueError("Use an RGB background color")
    boxes, frames = [], []
    for i in range(count):
        row, col = divmod(i, cols)
        box = [round(col*w/cols), round(row*h/rows),
               round((col+1)*w/cols), round((row+1)*h/rows)]
        boxes.append(box)
        frames.append(clean(image.crop(box), key, args.tolerance, args.cutoff, args.despeckle))

    frames, pivot, origins = aligned(frames, args.align)
    cw, ch = frames[0].size
    sheet = Image.new("RGBA", (cw*cols, ch*rows))
    manifest = dict(source=args.source.name, sha256=hashlib.sha256(args.source.read_bytes()).hexdigest(),
                    cell=[cw, ch], pivot=pivot, duration_ms=args.ms, align=args.align, frames=[])
    for i, frame in enumerate(frames):
        name = f"frame_{i:03d}.png"
        frame.save(folder / name)
        x, y = i%cols*cw, i//cols*ch
        sheet.paste(frame, (x, y))
        manifest["frames"].append(dict(file=name, source_box=boxes[i], source_anchor=origins[i],
                                       rect=[x, y, cw, ch], visible=frame.getchannel("A").getbbox()))
    sheet.save(folder / "sheet.webp", lossless=True, exact=True)
    preview = [gif_frame(frame) for frame in frames]
    preview[0].save(folder / "preview.gif", save_all=True, append_images=preview[1:],
                    loop=0, duration=args.ms, transparency=255, background=255,
                    disposal=2, optimize=False)
    (folder / "frames.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2),
                                        encoding="utf-8")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path, help="new directory, existing paths are protected")
    parser.add_argument("--grid", type=int, nargs=2, required=True, metavar=("COLS", "ROWS"))
    parser.add_argument("--count", type=int, help="omit trailing unused cells")
    parser.add_argument("--align", choices=("feet", "center", "keep"), default="keep")
    parser.add_argument("--key", help="edge background color, e.g. '#00ff00'")
    parser.add_argument("--tolerance", type=int, default=0, help="maximum per-channel key error")
    parser.add_argument("--cutoff", type=int, default=1, help="clear alpha below this value")
    parser.add_argument("--despeckle", action="store_true", help="remove isolated pixels")
    parser.add_argument("--ms", type=int, default=100, help="GIF frame duration, multiples of 10 ms")
    args = parser.parse_args(argv)
    if not (0 <= args.tolerance <= 255 and 1 <= args.cutoff <= 255):
        parser.error("Tolerance must be 0–255 and cutoff 1–255")
    if not (10 <= args.ms <= 655350 and args.ms % 10 == 0):
        parser.error("GIF duration must be 10–655350 ms in 10 ms steps")
    if args.output.exists():
        parser.error("Choose a new output directory")
    try:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with TemporaryDirectory(dir=args.output.parent) as tmp:
            build(args, Path(tmp))
            Path(tmp).rename(args.output)
    except (OSError, ValueError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
