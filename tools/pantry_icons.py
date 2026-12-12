"""Compile reviewed REV02 ledger sheets into a separate icon atlas. No source writes.
Requires Pillow, NumPy and SciPy. The source lock pins the reviewed ledger and sheets.
python tools/pantry_icons.py DIRECTORY_WITH_NYAM_ZIPS NEW_DIRECTORY
"""
import json, re, sys
from pathlib import Path
from zipfile import ZipFile
from io import BytesIO
from hashlib import sha256
from PIL import Image
import numpy as np
from scipy import ndimage as nd
if __package__:
    from .art_intake import validate
else:
    from art_intake import validate

# One-based cells. Numeric-only dish batches have no approved correspondence.
MAPPING={
 'ingredients':{**{i:dict(enumerate(['raw'+str(n) for n in range(31+8*(i-2),39+8*(i-2))],1)) for i in range(2,7)},
    7:{2:'raw29',3:'raw28',5:'raw24',6:'raw15',7:'raw6'},8:{1:'raw26'},
    9:{1:'raw17',2:'raw8',7:'raw0'},10:{1:'raw20',2:'raw2',4:'raw7',7:'raw9'},11:{6:'raw10'}},
 'dishes':{5:{4:'pizza',7:'onion'},6:{1:'bulgogi',2:'cheeseBurger',4:'salmonGrill'},
           7:{2:'tteok',3:'shrimpTempura',4:'steak',8:'mushroomRisotto'},8:{7:'strawberryCake'}},
 'restaurant_props':{2:{1:'menuStand',4:'breadBasket',6:'serviceBell'}},
 'kitchen_tools':{1:{1:'wok',3:'whisk',5:'pot'},3:{1:'scale'}}
}

def isolate(im):
    # Border-connected paper and faint grid only. Keep enclosed highlights and rice.
    rgb=np.array(im.convert('RGB'))
    mask=rgb.min(axis=2)<233
    labels,n=nd.label(mask,np.ones((3,3)))
    sizes=np.bincount(labels.ravel())
    sizes[0]=0
    if not n or sizes.max()<1500:
        raise ValueError('empty cell')
    foreground=nd.binary_fill_holes((sizes>=64)[labels])
    alpha=Image.fromarray(foreground.astype('uint8')*255)
    im.putalpha(alpha)
    box=alpha.getbbox()
    if min(*box[:2],im.width-box[2],im.height-box[3])<2:
        raise ValueError('cell boundary')
    cell=im.crop(box)
    cell.thumbnail((116,116),Image.Resampling.LANCZOS)
    return cell,box

def compile_icons(source,out):
    out.mkdir(parents=True,exist_ok=False)
    def read_zip(kind):
        for path in sorted(source.glob('nyam_'+kind+'*.zip')):
            with ZipFile(path) as z:
                for name,item in validate(z).items():
                    yield name,z.read(item)
    [(name,doc)]=list(read_zip('ledger'))
    review=json.loads(Path(__file__).with_name('pantry-icon-review.json').read_text())
    if sha256(doc).hexdigest()!=review['ledger']:
        raise ValueError('Unreviewed ledger')
    ledger=dict(re.findall(r'^- (\S+\.png) \((.+)\)$',doc.decode('utf-8-sig').replace('\r',''),re.M))
    if len(ledger)!=35:
        raise ValueError('unexpected ledger')
    manifest=[]
    selected={}
    gallery=Image.new('RGBA',(128*8,128*len(review['sheets'])))
    seen=set()
    for bundle in ('ingredients','dishes','kitchen_props'):
        for name,data in read_zip(bundle):
            if name not in ledger or name in seen:
                raise ValueError(name)
            if sha256(data).hexdigest()!=review['sheets'].get(name):
                raise ValueError('Unreviewed sheet '+name)
            seen.add(name)
            kind=name.split('/')[0]
            batch=int(re.search('_batch_(\\d+)',name)[1])
            im=Image.open(BytesIO(data))
            if im.size!=(2048,2048) or '_4x2_' not in name:
                raise ValueError(name)
            sheet=dict(source=name,sha256=sha256(data).hexdigest(),description=ledger[name],resolution=im.size,grid=[4,2],cells=[])
            manifest.append(sheet)
            for i in range(8):
                x,y=i%4,i//4
                xs=[0,512,1024,1536,2048] if kind in ('ingredients','dishes') else [52,538,1024,1510,1996]
                ys=[256,1024,1775]
                if kind=='restaurant_props':
                    ys=[52,976,1878] if batch==4 else [256,1024,1878]
                bounds=(xs[x]+8,ys[y]+12,xs[x+1]-8,ys[y+1]-12)
                key=MAPPING[kind].get(batch,{}).get(i+1)
                row=dict(cell=i+1,bounds=bounds,candidate=key)
                sheet['cells'].append(row)
                try:
                    cell,row['content']=isolate(im.crop(bounds))
                except ValueError as exc:
                    row['review']=str(exc)
                    print(name,i+1,exc)
                    continue
                gallery.paste(cell,(128*i+(128-cell.width)//2,128*(len(manifest)-1)+(128-cell.height)//2))
                if not key or '_v1.' in name:
                    continue
                key=('food/' if kind in ('ingredients','dishes') else 'ui/')+key
                if key in selected:
                    raise ValueError(key)
                row['atlasIndex']=len(selected)
                selected[key]=cell
    if seen!={k for k in ledger if not k.startswith('fx/')}:
        raise ValueError('incomplete intake')
    if len(selected)!=71: raise ValueError('unexpected active count')
    atlas=Image.new('RGBA',(128*9,128*((len(selected)+8)//9)))
    for i,cell in enumerate(selected.values()):
        atlas.paste(cell,(i%9*128+(128-cell.width)//2,i//9*128+(128-cell.height)//2))
    path=out/'pantry-icons.webp'
    atlas.save(path,quality=94,method=6)
    runtime=dict(keys=list(selected),cols=9,size=128,sha256=sha256(path.read_bytes()).hexdigest())
    (out/'pantry-icons.js').write_text('globalThis.PANTRY_ICONS='+json.dumps(runtime,separators=(',',':'))+';\n')
    (out/'icon-manifest.json').write_text(json.dumps(dict(runtime=runtime,sheets=manifest),ensure_ascii=False,indent=2)+'\n')
    gallery.save(out/'all-cells.webp',quality=88)
    print(len(seen),len(selected),path.stat().st_size)

if __name__=='__main__':
    compile_icons(*map(Path,sys.argv[1:]))
