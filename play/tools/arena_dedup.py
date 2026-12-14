"""Package independent English orders and comparison sheets from audited local sprites."""
import csv
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tests'))
from dedup_1214 import cell, write, OUT

def read(name):
    with (OUT/name).open(encoding='utf-8-sig') as f:
        return {row['id']:row for row in csv.DictReader(f)}

old=read('before.csv')
active=read('mapping.csv')
held=read('need_art.csv')
names=json.loads((ROOT/'unit-names.json').read_text())
orders=OUT/'arena_orders'
style='/home/claude/namechk/unit_style_ref.jpg'
stages=('baby','grown','final')


def original(i,row):
    src=old[i]['sheet']
    if '#' in src:
        path,y=src.split('#')
        return cell(path+'#2,4,0,'+y)
    return cell(src+'#1,3,0,'+str(row))


def place(surface,im,x,y,size):
    pic=im.resize((size,size), Image.Resampling.LANCZOS) if im.size!=(size,size) else im
    surface.paste(pic,(x,y),pic)


def order(kind,number,group):
    folder=orders/kind/f'{number:02}'
    folder.mkdir(parents=True,exist_ok=True)
    fix=kind=='correction'
    sheet=Image.new('RGB',(1536,1152),'white') if fix else None
    action=('Redraw the attached four designs. Retain each face, species, silhouette family and palette, '
            'correcting crop, foreign fragments, missing evolution stages and mismatched rendering. '
            'Repeated reference poses show the same identity, not the requested evolution.' if fix else
            'Create four entirely new and original character designs. Do not adapt a previous unit. '
            'Use a distinct silhouette and palette for each recipe; no recolors or repeated body plans.')
    prompt=f"""Style reference: {style}
{action}
Match the game reference: adorable semi-realistic 3D food creatures, warm studio lighting, rounded volumes, readable eyes, tactile food textures, crisp full-body outlines. Each recipe IS the creature’s body and identity, never just a prop or costume.

Layout: a single 1536x1152 white canvas containing FOUR individual 384x1152 vertical evolution sheets, left to right. Each column contains three 384x384 cells. Row 1 (y=0–383): cute basic form. Row 2 (y=384–767): grown form wielding a culinary fantasy weapon. Row 3 (y=768–1151): majestic final evolution. Keep the same individual recognizable across all three rows. Exactly one full character per cell. Leave at least 8% (31 pixels) pure white margin on ALL FOUR sides INSIDE EVERY CELL including ears, horns, tails and weapon tips. No crossing cell boundaries. No shadows outside the safe area, frames, lines, text, numbers, logos, scenery or cropped parts.

Column placement, left to right (IDs are filenames only):
"""
    for j,(i,food,*notes) in enumerate(group):
        note=' '.join(notes) if fix else 'Silhouette: '+notes[0]+'. Palette: '+notes[1]+'.'
        prompt+=f'{j+1}. x={j*384}–{j*384+383} | {i} | {food}. {note}'.rstrip()+'\n'
        if fix:
            for row,stage in enumerate(stages):
                im=original(i,row) if i=='abaloneMoon' else cell(active[i][stage])
                place(sheet,im,j*384,row*384,384)
    (folder/'prompt.txt').write_text(prompt,encoding='utf-8')
    if fix:
        sheet.save(folder/'reference.png',compress_level=3)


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
                draw.text((x+243,y+100),'원화 대기',font=regular,fill='#a74123',anchor='mm')
        page.save(OUT/f'sheet_{start//20+1:02}.jpg',quality=91,subsampling=0)


if __name__=='__main__':
    index=[]
    for kind,filename in [('new','designs.txt'),('correction','corrections.txt')]:
        rows=[line.split(' | ') for line in (OUT/filename).read_text().splitlines() if line]
        ids={row[0] for row in rows}
        assert len(ids)==len(rows) and (ids==set(held) if kind=='new' else ids<=set(active))
        for offset in range(0,len(rows),4):
            batch=offset//4+1
            group=rows[offset:offset+4]
            assert len(group)==4
            order(kind,batch,group)
            for col,(i,*_) in enumerate(group,1):
                index.append([kind,batch,col,i,names[i]['recipe'],style])
    write('arena_orders/index.csv','type batch column id recipe style',index)
    compare()
