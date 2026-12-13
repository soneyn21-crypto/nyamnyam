"""Gemini가 그린 '픽셀풍' 그림을 진짜 픽셀 격자로 정리한다 (2026-12-13, 그리는 게 아니라 정리만 한다).
AI 그림은 픽셀 크기가 들쭉날쭉해서 한 화면에 섞으면 중구난방으로 보인다. 같은 종류는 같은 논리 격자·같은 색 수로 맞춘다.
사용: python3 tools/pixelize.py <입력 png> <출력 png> --grid 48 [--colors 32] [--scale 1]
종류별 권장 격자(폰 가로 화면 실측 기준, 12/13): 요리몬·영웅 48 · 적 40 · 원재료·아이콘 32 · 보스 80"""
import argparse
from PIL import Image

def pixelize(src, grid, colors=32, scale=1, pad=0.08):
    im = Image.open(src).convert('RGBA')
    bbox = im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox() or (0, 0, im.width, im.height)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    side = int(max(w, h) * (1 + pad * 2))
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    canvas.paste(im.crop(bbox), ((side - w) // 2, side - h - int(side * pad)))   # 바닥 기준 정렬(접지 통일)
    small = canvas.resize((grid, grid), Image.BOX)
    alpha = small.getchannel('A').point(lambda a: 255 if a >= 128 else 0)
    rgb = small.convert('RGB').quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = rgb.convert('RGBA'); out.putalpha(alpha)
    if scale > 1: out = out.resize((grid * scale, grid * scale), Image.NEAREST)
    return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--grid', type=int, default=48); ap.add_argument('--colors', type=int, default=32); ap.add_argument('--scale', type=int, default=1)
    a = ap.parse_args()
    pixelize(a.src, a.grid, a.colors, a.scale).save(a.dst)
    print('저장', a.dst)
