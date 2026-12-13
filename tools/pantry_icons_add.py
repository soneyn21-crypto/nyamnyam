"""Append extra reviewed icons to play/pantry-icons.webp (after tools/pantry_icons.py built the 71-icon atlas).
Sources: play/art/food/arena/<key>.webp (transparent, any square size). Re-run after rebuilding the base atlas.
python3 tools/pantry_icons_add.py
"""
import json, re
from hashlib import sha256
from pathlib import Path
from PIL import Image

ROOT=Path(__file__).resolve().parent.parent/'play'
EXTRA=['food/raw30','food/raw71','food/raw72','food/raw73']  # 딸기·한라봉·포도·허브 (Arena gpt-image-2.6, 2026-12-13)

def main():
    js=ROOT/'pantry-icons.js'
    data=json.loads(re.search(r'=(\{.*\});',js.read_text())[1])
    keys,cols,size=data['keys'],data['cols'],data['size']
    atlas=Image.open(ROOT/'pantry-icons.webp').convert('RGBA')
    cells=[atlas.crop((i%cols*size,i//cols*size,i%cols*size+size,i//cols*size+size)) for i in range(len(keys))]
    for key in EXTRA:
        src=Image.open(ROOT/'art/food/arena'/(key.split('/')[1]+'.webp')).convert('RGBA')
        src=src.crop(src.getbbox())
        src.thumbnail((116,116),Image.Resampling.LANCZOS)
        cell=Image.new('RGBA',(size,size));cell.paste(src,((size-src.width)//2,(size-src.height)//2))
        if key in keys:cells[keys.index(key)]=cell
        else:keys.append(key);cells.append(cell)
    out=Image.new('RGBA',(cols*size,size*((len(keys)+cols-1)//cols)))
    for i,c in enumerate(cells):out.paste(c,(i%cols*size,i//cols*size))
    path=ROOT/'pantry-icons.webp'
    out.save(path,quality=94,method=6)
    data.update(keys=keys,sha256=sha256(path.read_bytes()).hexdigest())
    js.write_text('globalThis.PANTRY_ICONS='+json.dumps(data,separators=(',',':'))+';\n')
    print(len(keys),out.size,data['sha256'][:12])

if __name__=='__main__':
    main()
