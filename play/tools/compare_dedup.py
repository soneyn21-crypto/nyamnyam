"""Build before-and-after comparison sheets from audited local sprites."""
import csv
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tests'))
from dedup_1214 import cell, OUT

def read(name):
    with (OUT/name).open(encoding='utf-8-sig') as f:
        return {row['id']:row for row in csv.DictReader(f)}

old=read('before.csv')
active=read('mapping.csv')
names=json.loads((ROOT/'unit-names.json').read_text())
def original(i,row):
    src=old[i]['sheet']
    if '#' in src:
        path,y=src.split('#')
        return cell(path+'#2,4,0,'+y)
    return cell(src+'#1,3,0,'+str(row))


def place(surface,im,x,y,size):
    pic=im.resize((size,size), Image.Resampling.LANCZOS) if im.size!=(size,size) else im
    surface.paste(pic,(x,y),pic)


def compare():
    font='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
    title=ImageFont.truetype(font,26,index=1)
    regular=ImageFont.truetype(font,16,index=1)
    ids=list(old)
    for start in range(0,len(ids),20):
        subset=ids[start:start+20]
        page=Image.new('RGB',(1360,86+((len(subset)+3)//4)*226),'#16253b')
        draw=ImageDraw.Draw(page)
        draw.text((24,18),'요리몬 최종형    변경 전  →  변경 후',font=title,fill='white')
        draw.text((1320,34),f'{start+1} – {start+len(subset)}   /   {len(ids)}',font=regular,fill='#c9ecde',anchor='rm')
        for j,i in enumerate(subset):
            x=12+j%4*336;y=76+j//4*226
            draw.rounded_rectangle((x,y,x+324,y+215),12,'#faf6ea')
            draw.text((x+12,y+5),i+'   '+names[i]['recipe'],font=regular,fill='#254465')
            place(page,original(i,2),x+5,y+32,146)
            draw.text((x+162,y+100),'→',font=title,fill='#96783c',anchor='mm')
            draw.text((x+80,y+193),old[i]['final'],font=regular,fill='#765d4e',anchor='mm')
            if i in active:
                im=cell(active[i]['final'])
                if i=='ex27':im=im.crop((0,0,298,384)).crop((0,0,384,384))
                place(page,im,x+172,y+32,146)
                draw.text((x+243,y+193),names[i]['names'][2],font=regular,fill='#075748',anchor='mm')
            else:
                draw.text((x+243,y+100),'배정 보류',font=regular,fill='#a74123',anchor='mm')
        page.save(OUT/f'sheet_{start//20+1:02}.jpg',quality=91,subsampling=0)


if __name__=='__main__':
    compare()
