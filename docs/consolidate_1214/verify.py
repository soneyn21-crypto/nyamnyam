"""From repository root, validate captures and masks, refresh art review lists."""
import csv
import io
import json
import subprocess
from pathlib import Path
from collections import Counter
from PIL import Image

root = Path(__file__).parent
inventory = {r['path']: r for r in csv.DictReader(
    Path('docs/asset_audit_1214/inventory.csv').read_text(encoding='utf-8-sig').splitlines())}


def write(name, header, rows):
    with (root/name).open('w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(header)
        w.writerows(rows)
    print(name, len(rows))


pending = [('선택 효과', 'play/art/fx/vfx-'+key+'.webp', '기존 효과 유지')
           for key in 'lightning ice earth water holy magic'.split()]
manifest = json.loads(Path('play/art/fx/skill/index.json').read_text())
pending += [('선택 스킬', f'play/art/fx/skill/{key}_{phase}.webp', '기존 효과 유지')
            for key in manifest['elements'] for phase in manifest['defaults']]
pending = [r for r in pending if not Path(r[1]).exists()]
pending += [('공용 그림 판정', p, r['unit_ids']) for p, r in inventory.items()
            if 'shared-art' in r['issues'] and r['purpose']=='evolution']
write('art_pending.csv', ['분류','경로','대체 상태 또는 공유 ID'], pending)

art = []
for size in ('390x844', '844x390', '1280x720'):
    screens = json.loads((root/'screens'/size/'checks.json').read_text())
    assert len(screens)==48
    first = {}
    for i, row in enumerate(screens, 1):
        path = root/row['path']
        assert path.name.startswith(f'{i:02}-') and path.parent.name==size
        with Image.open(path) as pic:
            pic.load()
            assert pic.size==tuple(map(int,size.split('x')))
        assert not row['errors'], row
        for warning in row['warnings']:
            print(path.name, warning.splitlines()[0])
            assert size=='844x390' and i in (10,11) and warning.startswith('overlap 실전 시작'), row
        for file in row['art']:
            first.setdefault('play/'+file, row['path'])
    for p, shot in sorted(first.items()):
        assert Path(p).is_file(), p
        r = inventory.get(p,{})
        art.append((shot,p,r.get('issues','미분류'),r.get('cell_flags',''),r.get('unit_ids','')))
write('art_checks.csv',['첫 캡처','이미지','보정 전 검사','셀별 후보','사용 ID'],art)

for r in json.loads((root/'applied.json').read_text()):
    raw = subprocess.check_output(['git','show','81b528b:'+r['file']])
    old = Image.open(io.BytesIO(raw)).convert('RGBA')
    new = Image.open(r['file']).convert('RGBA')
    assert old.size==new.size and Path(r['mask']).is_file()
    count = 0
    for i,(a,b) in enumerate(zip(old.getdata(),new.getdata())):
        if a!=b:
            assert i//(old.width*384)+1==r['stage']
            assert a[:3]==b[:3] and b[3]==0 and a[3]<=r['maxAlpha']<=40
            count+=1
    assert count==r['removed']
rows = list(csv.DictReader((root/'directives.csv').read_text(encoding='utf-8-sig').splitlines()))
print(Counter(r['현재 상태'] for r in rows))
