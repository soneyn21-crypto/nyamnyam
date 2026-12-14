"""Convert a vertical strip of square sprites to outlined pixel art (Pillow, numpy, scipy)."""
import argparse

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from scipy import ndimage as nd


def reduce_frame(frame, size):
    rgba = np.array(frame.convert('RGBA'))
    # Only key edge-connected white on matted sources. Keep white eyes and egg whites.
    if rgba[:, :, 3].min() == 255:
        white = rgba[:, :, :3].min(axis=2) >= 240
        border = np.zeros_like(white)
        border[[0, -1], :] = border[:, [0, -1]] = True
        rgba[nd.binary_propagation(border & white, mask=white), 3] = 0
    # Average premultiplied colour to prevent transparent pixels tinting the edges.
    small = Image.fromarray(rgba).convert('RGBa').resize((size-2, size-2), Image.Resampling.BOX)
    tile = Image.new('RGBA', (size, size))
    tile.paste(small.convert('RGBA'), (1, 1))
    mask = np.asarray(tile)[:, :, 3] >= 108
    rgb = ImageEnhance.Color(tile.convert('RGB')).enhance(1.15)
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1, percent=60, threshold=6))
    return np.array(rgb), mask


def pixelize(sheet, size=24, colors=22, scale=2, frames=3):
    if frames < 1 or sheet.height != sheet.width * frames:
        raise ValueError('Expected one vertical column of square frames')
    if not 5 <= size <= sheet.width or scale < 1 or not 2 <= colors <= 256:
        raise ValueError('Check logical size, scale and palette size')
    w = sheet.width
    tiles = [reduce_frame(sheet.crop((0, y, w, y+w)), size)
             for y in range(0, sheet.height, w)]
    # One palette for all forms. Reserve a dark aubergine ink for the contour.
    samples = np.concatenate([rgb[mask] for rgb, mask in tiles])
    if len(samples):
        palette = Image.fromarray(samples[None]).quantize(colors-1, method=Image.Quantize.MEDIANCUT)
        samples = np.asarray(palette.convert('RGB'))[0]
    result = np.zeros((size*frames, size, 4), dtype=np.uint8)
    for i, (_, mask) in enumerate(tiles):
        tile = result[i*size:(i+1)*size]
        count = mask.sum()
        tile[mask, :3], samples = samples[:count], samples[count:]
        ink = nd.binary_dilation(mask) & ~mask
        tile[ink, :3] = (43, 22, 36)
        tile[mask | ink, 3] = 255
        # Remove detached single dots and their halo, preserving interior features.
        labels, _ = nd.label(mask, np.ones((3, 3)))
        keep = mask & (np.bincount(labels.ravel())[labels] > 1)
        tile[~nd.binary_dilation(keep)] = 0
    return Image.fromarray(result).resize((size*scale, size*frames*scale), Image.Resampling.NEAREST)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source')
    parser.add_argument('output', help='PNG or lossless WebP')
    for key, default in dict(size=24, colors=22, scale=2, frames=3).items():
        parser.add_argument('--'+key, type=int, default=default)
    args = parser.parse_args()
    with Image.open(args.source) as source:
        pixelize(source, args.size, args.colors, args.scale, args.frames).save(args.output, lossless=True)
