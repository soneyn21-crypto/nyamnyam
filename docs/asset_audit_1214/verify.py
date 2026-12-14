"""Verify source coverage, review keys, alpha bounds and seam recovery."""
import csv
import json
from collections import Counter
from PIL import Image
from audit import OUT, ROSTER, IMAGES, EXTRAS, frames, Path

with (OUT/'inventory.csv').open(encoding='utf-8-sig') as f:
    rows={r['path']:r for r in csv.DictReader(f)}
assert set(rows)==set(IMAGES+EXTRAS)
assert len({r['number'] for r in rows.values()})==len(rows)
sheets=Counter()
for p,r in rows.items():
    assert Path(p).is_file()
    if r['purpose'] in {'character','evolution','boss','enemy','effect','pixel','motion','actors'}:
        assert r['sheets'],p
    for ref in filter(None,r['sheets'].split(';')):
        name,key=ref.split('#')
        assert key.split('.')[0]==r['number']
        sheets[name]+=1
assert set(sheets)=={f.name for f in (OUT/'sheets').glob('*.jpg')}
for name,n in sheets.items():
    assert 20<=n<=30,(name,n)
    with Image.open(OUT/'sheets'/name) as img:img.load()
crops=json.loads((OUT/'crops.json').read_text())
paths=set()
for p,items in crops.items():
    for item in items:
        f=Path(item['path'])
        assert f not in paths and item['scale']<=1.5
        paths.add(f)
        with Image.open(f) as im:
            x,y,r,b=im.getbbox()
            assert im.size==(256,256) and x>0 and y>0 and r<256 and 234<=b<=240,(f,im.getbbox())
assert paths==set((OUT/'normalized').glob('*.webp'))
entries=json.loads(ROSTER.read_text())['entries']
assert len(set(e['id'] for e in entries))==len(entries)
for e in entries:
    assert e['name'] and e['role'] and e['skill'] and e['range'] is not None and e['attack']>=0
    assert e['numbers']==[rows[p]['number'] for p in e['assets']]
    assert not(e['approved'] and (e['excludeLowQuality'] or e['styleVerdict']=='pending'))
# Pixels past the seam stay attached to their owner. Synthetic mask is never exported.
mask=Image.new('RGBA',(40,20))
mask.paste('red',(5,5,23,14))
mask.paste('blue',(30,5,35,14))
a,b=frames(mask,2,1)
assert a[1] and a[0].getbbox()==(5,5,23,14) and b[0].getbbox()==(10,5,15,14)
print('PASS',len(rows),'files',len(paths),'crops',len(sheets),'sheets',sum(sheets.values()),'entries on sheets',len(entries),'roster')
