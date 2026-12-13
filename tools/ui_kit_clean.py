"""Clean the Arena UI kit images in play/art/ui in place.

python3 tools/ui_kit_clean.py [play/art/ui]

The raw kit (commit 6cfc77b) has binary alpha and a dark magenta chroma-key
fringe. This removes magenta spill from the outer edge band, gives the alpha a
1px anti-aliased edge and downsizes (icons <=192px, kit-* <=512px wide).
Running it twice is harmless (spill already gone, sizes already capped).
"""
import colorsys
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

# Legitimately purple/pink artwork: only treat very dark edge pixels as spill.
PURPLE = {'icon-medal-purple', 'icon-medal-violet', 'icon-diamond', 'icon-hourglass', 'icon-chest-open'}


def edge_band(alpha, width):
    """Opaque pixels within `width` px of a transparent pixel."""
    solid = alpha.point(lambda a: 255 if a > 0 else 0)
    inner = solid.filter(ImageFilter.MinFilter(2 * width + 1))
    return ImageChops.subtract(solid, inner)


def despill(im, purple):
    px = im.load()
    band = edge_band(im.getchannel('A'), 3).load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            if not band[x, y]:
                continue
            r, g, b, a = px[x, y]
            if b <= g or r <= g:
                continue
            v = max(r, g, b) / 255
            if purple and v > .3:
                continue
            spill = min(r, b) - g
            px[x, y] = (max(0, r - spill), g, max(g, b - spill), a)
    return im


def derim(im):
    """kit-* only: the buttons/frames carry a wide crimson chroma band (e.g. #d0056a) on their
    bottom rim. Nothing in the kit is legitimately crimson, so map it to a bronze rim."""
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a and g < 60 and r > 70 and b > 25 and r > b and r - g > 60:
                px[x, y] = (min(255, int(r * .55 + 20)), int(r * .32), int(r * .12), a)
    return im


def soften(im):
    a = im.getchannel('A')
    if sum(a.histogram()[1:255]) > a.size[0] * a.size[1] * .002:
        return im  # already has soft edges
    blur = a.filter(ImageFilter.GaussianBlur(.7))
    # Keep the interior solid; ramp only the outer pixel.
    ramp = blur.point(lambda v: min(255, int(v * 255 / 190)))
    im.putalpha(ImageChops.multiply(a.point(lambda v: 255 if v else 0), ramp))
    return im


def shrink(im, limit):
    w, h = im.size
    scale = limit / max(w, h)
    if scale >= 1:
        return im
    pm = im.convert('RGBa').resize((round(w * scale), round(h * scale)), Image.LANCZOS)
    return pm.convert('RGBA')


def main():
    folder = Path(sys.argv[1] if len(sys.argv) > 1 else 'play/art/ui')
    for path in sorted(folder.glob('*.webp')):
        stem = path.stem
        im = Image.open(path).convert('RGBA')
        before = im.size
        im = despill(im, stem in PURPLE)
        if stem.startswith('kit-'):
            im = derim(im)
        im = soften(im)
        im = shrink(im, 192 if stem.startswith('icon-') else 512)
        im.save(path, 'WEBP', quality=90, method=6)
        print(f'{path.name}: {before} -> {im.size}, {path.stat().st_size} bytes')


if __name__ == '__main__':
    main()
