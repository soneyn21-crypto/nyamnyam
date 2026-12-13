"""GPT·Gemini 제작 에셋을 게임에 연결한다 (2026-12-13).
사용: python3 tools/apply_assets.py <받은 폴더> [<받은 폴더> ...]
받은 폴더 안 규칙 (하위 폴더 또는 파일 이름 앞글자로 구분):
  map/map_<테마>_card.(png|jpg|webp)   상점 카드 600x400
  map/map_<테마>_edge.(png|jpg|webp)   전장 테두리 배경
  music/<lobby|shop|battle|danger|summon>.(mp3|wav|ogg|m4a)
  sfx/<cutin|cutinLegend|impact|impactLegend>.(mp3|wav|ogg|m4a)
  cutin/<유닛id>.(png|webp)            역전 컷인 전용 원화 (투명 배경)
  pixel/<unit|enemy|icon|boss>_<id>.png 전투 픽셀 스프라이트(높이 48/40/32/80, 프레임 가로 이어 붙임) → 색 32·반투명 제거
결과: play/art/·play/audio/ 에 webp·mp3로 정리하고 play/assets.json 갱신. 원본은 건드리지 않음."""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / 'play'
THEMES = {'champagne','paris','gastro','tuscany','ivory','monte','market','stall','dessert','street'}
MUSIC = {'lobby','shop','battle','danger','summon'}
SFX = {'cutin','cutinLegend','impact','impactLegend'}
IMG = {'.png','.jpg','.jpeg','.webp'}
AUD = {'.mp3','.wav','.ogg','.m4a','.flac','.mp4','.webm','.mov'}

def cover(im, w, h):
    r = max(w/im.width, h/im.height)
    im = im.resize((round(im.width*r), round(im.height*r)), Image.LANCZOS)
    x, y = (im.width-w)//2, (im.height-h)//2
    return im.crop((x, y, x+w, y+h))

def webp(src, dst, size=None, fit=None):
    im = Image.open(src); im.load()
    im = im.convert('RGBA' if im.mode in ('RGBA','LA','P') else 'RGB')
    if fit: im = cover(im, *fit)
    elif size and im.width > size: im = im.resize((size, round(im.height*size/im.width)), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, 'WEBP', quality=88, method=4)

def mp3(src, dst, loud):
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(src),'-af',f'loudnorm=I={loud}:TP=-1.5:LRA=11','-vn','-ar','44100','-ac','2','-b:a','192k',str(dst)], check=True)

def main(dirs):
    manifest_path = ROOT/'assets.json'
    data = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    for k in ('map','music','sfx','cutin','mythic','pixel'): data.setdefault(k, {})
    done = []
    for d in dirs:
        for f in sorted(Path(d).rglob('*')):
            if not f.is_file(): continue
            ext, stem = f.suffix.lower(), f.stem
            m = re.fullmatch(r'map_([a-z]+)_(card|edge)', stem)
            if m and ext in IMG and m.group(1) in THEMES:
                t, kind = m.groups(); out = ROOT/'art'/'map'/f'{t}_{kind}.webp'
                webp(f, out, fit=(600,400) if kind=='card' else None, size=1152)
                data['map'].setdefault(t, {})[kind] = f'art/map/{t}_{kind}.webp'; done.append(out); continue
            if ext in AUD and stem in MUSIC and 'sfx' not in f.parts:
                out = ROOT/'audio'/f'{stem}.mp3'; mp3(f, out, -16); data['music'][stem] = f'audio/{stem}.mp3'; done.append(out); continue
            if ext in AUD and stem in SFX:
                out = ROOT/'audio'/f'sfx_{stem}.mp3'; mp3(f, out, -12); data['sfx'][stem] = f'audio/sfx_{stem}.mp3'; done.append(out); continue
            if ext in IMG and f.parent.name == 'cutin' and re.fullmatch(r'[A-Za-z0-9_]+', stem):
                out = ROOT/'art'/'cutin'/f'{stem}.webp'; webp(f, out, size=640); data['cutin'][stem] = f'art/cutin/{stem}.webp'; done.append(out); continue
            if ext in IMG and f.parent.name == 'mythic' and re.fullmatch(r'[A-Za-z0-9_]+', stem):
                out = ROOT/'art'/'mythic'/f'{stem}.webp'; webp(f, out, size=768); data['mythic'][stem] = f'art/mythic/{stem}.webp'; done.append(out); continue
            m = re.fullmatch(r'(unit|enemy|icon|boss)_([A-Za-z0-9]+)', stem)
            if m and ext in IMG and f.parent.name == 'pixel':
                grid = {'unit': 48, 'enemy': 40, 'icon': 32, 'boss': 80}[m.group(1)]
                im = Image.open(f).convert('RGBA')
                if im.height != grid or im.width % grid:
                    print('규격 불일치(높이', grid, '· 너비', grid, '의 배수 필요):', f, im.size); continue
                rgb = im.convert('RGB').quantize(colors=32, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').convert('RGBA')
                rgb.putalpha(im.getchannel('A').point(lambda a: 255 if a >= 128 else 0))
                out = ROOT/'art'/'pixel'/f'{stem}.png'; out.parent.mkdir(parents=True, exist_ok=True); rgb.save(out)
                data.setdefault('pixel', {})[stem] = {'src': f'art/pixel/{stem}.png', 'grid': grid, 'frames': im.width // grid}; done.append(out); continue
            print('건너뜀(이름 규칙 밖):', f)
    manifest_path.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    for p in done: print('적용:', p.relative_to(ROOT.parent))
    print('assets.json 갱신 ·', len(done), '개')

if __name__ == '__main__':
    main(sys.argv[1:] or [str(Path(__file__).resolve().parents[2]/'nyam-ops'/'handoff'/'20261213-ui-art')])
