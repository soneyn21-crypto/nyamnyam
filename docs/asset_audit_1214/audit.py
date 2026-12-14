"""Run from repository root with python -B docs/asset_audit_1214/audit.py."""
import csv
import hashlib
import json
import math
import re
import subprocess
from collections import defaultdict, Counter
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from catalog import catalog

OUT = Path('docs/asset_audit_1214')
ROSTER = Path('play/data/reuse-roster.json')
FILES = subprocess.check_output(['git','ls-files','-z']).decode().strip('\0').split('\0')
GAME = [p for p in FILES if not set(p.split('/')) & {'docs','tests','qa','tools'}
        and p != str(ROSTER)]
IMAGES = sorted(p for p in GAME if Path(p).suffix.lower() in {'.webp','.jpg','.png','.jpeg','.gif','.avif'})
CODE = {p:Path(p).read_text() for p in GAME if Path(p).suffix in {'.js','.html','.css','.json','.webmanifest'}
        and Path(p).name not in {'sw.js','av.js','ASSET_MANIFEST.json'}}
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
GROUPS = defaultdict(list)
SOURCES = defaultdict(set)
OWNERS = defaultdict(set)
HASH = defaultdict(list)
CROPS = defaultdict(list)
ISSUES = defaultdict(set)
ROWS = {}
ENTRIES = []
STRUCT = np.ones((3,3),bool)


def category(p):
    for pattern,kind in [
        (r'/evo-', 'evolution'),(r'/actor-', 'actors'),
        (r'/art/px/', 'pixel'),(r'/fx/|/(vfx|fxw?_|sk_|ps_|impacts)|/assets/vfx|app/motion/(?!pose)', 'effect'),
        (r'/boss-', 'boss'),(r'/ms_|/mob/|/m_|-mob-|enemy-', 'enemy'),
        (r'/us_|/uc_|/mt_|/hp_|/hero_|/th_|/f\d|/assets/art-|/dealer/|/guardians|/cutin-', 'character'),
        (r'/motions/|/pose|/strike-|/actions|/guardian-actions','motion'),
        (r'/pieces|/dishes|/ingredients|/pantry-icons','ingredient')]:
        if re.search(pattern,p):return kind
    return 'other'


def references(p, kind):
    base=Path(p)
    name=base.name
    local=p.split('/',1)[-1]
    scope=p.split('/')[0]
    for f,s in CODE.items():
        if scope in ('play','app','play-old','beta') and not f.startswith(scope+'/'):continue
        if scope in ('a','b') and '/' in f and '../'+p not in s:continue
        if p in s or local in s and scope not in ('a','b') or (name in s and Path(f).parent==base.parent):
            SOURCES[p].add(f)
    if p.startswith(('a/','b/')):
        if re.match('(us|ms)_',name):
            SOURCES[p].add('game.js:imgSrc/'+('BSET' if scope=='b' else 'fallback'))
        elif base.stem in CODE['game.js'] or name.startswith(('uc_','hero_')):
            SOURCES[p].add('game.js:IM')
        for f in ['home.js','char.js','eq.js','ui.js']:
            if base.stem in CODE[f] and '_' in base.stem:SOURCES[p].add(f)
    if p.startswith('play/art/mob/') and "'"+base.stem+"'" in CODE['play/mobvariety.js']:
        SOURCES[p].add('play/mobvariety.js:pick')
    if p.startswith('play/art/enemy-'):SOURCES[p].add('play/enemy-sprites.js')
    if p.startswith('play/compact/'):SOURCES[p].add('play/power.js:compact')
    if p.startswith('play/art/enemy/'):SOURCES[p].add('play/enemy-sprites.js:motion')
    if p.startswith('play/art/boss-'):SOURCES[p].add('play/bossintro.js')
    if p.startswith('play/art/fx/'):
        for f,s in CODE.items():
            if f.startswith('play/') and ("'"+base.stem+"'" in s or '"'+base.stem+'"' in s):
                SOURCES[p].add(f+':fx')
    if p.startswith(('play/actor-','play/strike-')):SOURCES[p].add('play/actors.js:fallback')
    if p.startswith('play/art/px/'):SOURCES[p].discard('play/art/px/index.json')
    if p.startswith('play/motions/') and base.stem in CODE.get('play/motion.js',''):
        SOURCES[p].add('play/motion.js')
    if p.startswith('play/compact/field-') or p.endswith('mob-cat2.webp'):
        SOURCES[p].discard('play/power.js:compact')


def grid(p):
    if p.startswith('play/evo-'):return (4 if 'food-r02' in p else 1,3)
    if '/us_' in p or re.search(r'/hero_[mf]_',p):return 4,2
    if p=='play/pieces.webp':return 5,5
    if p=='play/impacts.webp':return 3,3
    if p=='play/actions.webp':return 4,4
    if '/ms_' in p:return 3,3
    if '/actor-' in p or '/strike-' in p:return (3,3) if '-d' in p else (4,4)
    if p=='play/guardians.webp':return 2,2
    if p=='play/guardian-actions.webp':return 2,4
    if p=='play/enemy-sprites.webp':return 15,18
    return 1,1


def frames(im,n,m):
    """Assign 8-connected sprites BEFORE cutting, including pixels across cell borders."""
    w,h=im.size
    if (n,m)==(1,1):return [(im,False,False)]
    alpha=np.asarray(im.getchannel('A'))
    labels,count=nd.label(alpha>=8,STRUCT)
    pieces=defaultdict(list)
    ambiguous=set()
    for k,sl in enumerate(nd.find_objects(labels),1):
        y,x=sl
        yy,xx=np.nonzero(labels[sl]==k)
        cell=((yy+y.start)*m//h)*n+(xx+x.start)*n//w
        freq=np.bincount(cell,minlength=n*m)
        i=int(freq.argmax())
        if freq[i]<len(cell)*.72 and len(cell)>w*h/(n*m)*.08:
            ambiguous.update(np.where(freq>len(cell)*.15)[0])
        pieces[i].append((k,sl))
    out=[]
    for i in range(n*m):
        x=i%n*w//n;y=i//n*h//m
        box=(x,y,(i%n+1)*w//n,(i//n+1)*h//m)
        if i in ambiguous or not pieces[i]:
            out.append((im.crop(box),False,True))
            continue
        keys=[k for k,sl in pieces[i]]
        left=min([x]+[s[1].start for k,s in pieces[i]])
        top=min([y]+[s[0].start for k,s in pieces[i]])
        right=max([box[2]]+[s[1].stop for k,s in pieces[i]])
        bottom=max([box[3]]+[s[0].stop for k,s in pieces[i]])
        rect=(left,top,right,bottom)
        tile=im.crop(rect)
        mask=np.isin(labels[top:bottom,left:right],keys)
        tile.putalpha(Image.fromarray(alpha[top:bottom,left:right]*mask))
        out.append((tile,rect!=box,False))
    return out


def inspect(im):
    a=np.asarray(im)
    alpha=a[:,:,3]
    mask=alpha>=32
    if not mask.any():return {'empty'},0,0,0,0
    rgb=a[:,:,:3]
    issues=set()
    # Long unbroken runs on the ink bounding box, including inset straight cuts.
    y,x=nd.find_objects(mask.astype('uint8'))[0]
    solid=alpha[y,x]>=180
    if mask.mean()>.98:issues.add('opaque')
    if any(np.count_nonzero(edge)>1 for edge in [mask[0],mask[-1],mask[:,0],mask[:,-1]]):
        issues.add('edge')
    for line in (solid[0],solid[-1],solid[:,0],solid[:,-1]):
        runs=np.flatnonzero(np.diff(np.r_[False,line,False]))
        if len(runs) and max(runs[1::2]-runs[::2])>=max(9,len(line)*.24):
            issues.add('straight')
    lab,num=nd.label(mask,STRUCT)
    sizes=np.bincount(lab.ravel())[1:]
    fragments=int(((sizes>=3)&(sizes<max(sizes)*.04)).sum())
    if fragments:issues.add('fragment')
    rim=mask & ~nd.binary_erosion(mask)
    neutral=(np.ptp(rgb,axis=2)<22)&(rgb[:,:,1]>145)&mask
    halo=(neutral&rim).sum()/max(1,rim.sum())
    if halo>.25:issues.add('halo')
    gray,_=nd.label(neutral,STRUCT)
    if np.bincount(gray.ravel())[1:].max(initial=0)>mask.sum()*.09:issues.add('gray-block')
    # Laplacian inside the figure, without the transparent silhouette.
    lum=np.asarray(im.convert('L'),dtype=np.float32)
    inner=nd.binary_erosion(alpha>=200)
    blur=round(float(nd.laplace(lum)[inner].var()),1) if inner.any() else None
    if blur is not None and blur<85:issues.add('soft')
    return issues,fragments,round(halo,3),blur,mask.sum()


def clean(tile):
    a=np.array(tile)
    alpha=a[:,:,3]
    labels,n=nd.label(alpha>=8,STRUCT)
    sizes=np.bincount(labels.ravel())[1:]
    if not n:return None,0
    # Only isolated, sub-0.1% specks. Keep substantial detached decorations.
    major=labels==sizes.argmax()+1
    near=nd.maximum_filter(major,size=max(5,min(tile.size)//13*2+1))
    keep=np.r_[False,(sizes>max(3,sizes.max()*.001))]
    keep[np.unique(labels[near])]=True
    keep[0]=False
    remove=(alpha>0)&~keep[labels]
    alpha[remove]=0
    fixed=Image.fromarray(a)
    return fixed.crop(fixed.getbbox()),int(remove.sum())


def normalize(p,idx,tile,stage,conflict):
    if conflict or not tile.getbbox():return
    art,removed=clean(tile)
    if art is None:return
    target=[176,200,224][stage-1] if stage else 216
    ratio=min(1.5,target/max(art.size))
    size=tuple(max(1,round(v*ratio)) for v in art.size)
    result=Image.new('RGBA',(256,256))
    result.paste(art.resize(size,Image.Resampling.LANCZOS),((256-size[0])//2,240-size[1]))
    prefix='b-' if p.startswith('b/') else ''
    file=OUT/'normalized'/f'{prefix}{Path(p).stem}-{idx+1:02}.webp'
    file.parent.mkdir(exist_ok=True)
    result.save(file,lossless=True,method=2)
    CROPS[p].append(dict(cell=idx+1,stage=stage,path=str(file),removed=removed,scale=round(ratio,4)))
    return result


def preview(group,key,im,p):
    img=im.crop(im.getbbox()) if im.getbbox() else im.copy()
    factor=min(222/img.width,207/img.height)
    if factor>1:
        img=img.resize(tuple(round(v*factor) for v in img.size),Image.Resampling.NEAREST)
    else:
        img.thumbnail((222,207),Image.Resampling.LANCZOS)
    GROUPS[group].append((key,img,p))


def analyze(p,num):
    kind=category(p)
    references(p,kind)
    with Image.open(p) as src:
        im=src.convert('RGBA')
    dims=lambda img:'%dx%d'%img.size
    box=im.getbbox()
    digest=hashlib.sha256(str(im.size).encode()+im.tobytes()).hexdigest()
    HASH[digest].append(p)
    n,m=grid(p)
    pics=frames(im,n,m)
    status=ISSUES[p]
    stats=[]
    flagged=[]
    ink=[]
    cross=[]
    for i,(tile,overflow,conflict) in enumerate(pics):
        problems,frags,halo,blur,area=inspect(tile)
        if overflow:cross.append(i+1)
        if conflict:problems.add('ambiguous')
        if problems:flagged.append(str(i+1)+':'+','.join(sorted(problems)))
        status.update(problems)
        stats.append((frags,halo,blur))
        ink.append(dims(tile.crop(tile.getbbox())) if tile.getbbox() else '0x0')
        key=f'{num:04}.{i+1:02}'
        if overflow and p.startswith('b/us_'):
            normalize(p,i,tile,None,conflict)
        if p=='play/pieces.webp':
            preview('enemy' if 18<=i<=23 else 'character',key,tile,p)
        elif p=='play/impacts.webp':
            preview('effect',key,tile,p)
        elif kind in ('evolution','actors'):
            stage=i//n+1 if kind=='evolution' else int(Path(p).stem[-1])
            normalize(p,i,tile,stage,conflict)
            preview('stage'+str(stage),key,tile,p)
        elif kind=='pixel':
            preview('stage'+str(int(Path(p).stem[-1])+1),key,tile,p)
        elif i==0 and kind not in ('ingredient','other'):
            if p.startswith(('a/ms_','a/us_','play/art/mob/','play/art/boss-','play/art/enemy-')):
                normalize(p,i,tile,None,conflict)
            if kind=='effect' and tile.width>=tile.height*3 and tile.width%tile.height==0:
                cells=[tile.crop((x,0,x+tile.height,tile.height)) for x in range(0,tile.width,tile.height)]
                tile=max(cells,key=lambda c:np.asarray(c.getchannel('A')).sum())
            preview(kind,key,tile,p)
    ROWS[p]=dict(number=f'{num:04}',path=p,purpose=kind,resolution=dims(im),
                 ink=dims(im.crop(box)) if box else '0x0',grid=f'{n}x{m}',cell_ink=';'.join(ink),
                 fragments=sum(v[0] for v in stats),max_halo=max(v[1] for v in stats),
                 min_sharpness=min((v[2] for v in stats if v[2]!=None),default=''),
                 cross_cells=';'.join(map(str,cross)),cell_flags=';'.join(flagged),rgba_sha256=digest)

# Append references and screens after production art so that review IDs stay stable.
EXTRAS = sorted(p for p in FILES if p not in IMAGES and not p.startswith(str(OUT)+'/')
                and Path(p).suffix.lower() in {'.jpg','.webp','.jpeg','.png','.gif','.svg'})


def extra(p,num):
    if p.endswith('.svg'):
        import io
        from playwright.sync_api import sync_playwright
        from shutil import which
        w,h=map(int,re.search(r'(?:width="|viewBox="0 0 )(\d+)(?:" height="| )(\d+)"',Path(p).read_text()).groups())
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=which('chromium'))
            page=b.new_page(viewport=dict(width=w,height=h))
            page.set_content('<style>body{margin:0}</style>'+Path(p).read_text())
            raw=page.screenshot(omit_background=True)
            b.close()
        src=Image.open(io.BytesIO(raw))
        kind='vector'
    else:
        src=Image.open(p)
        kind='other' if p.startswith('play/art/tools/') else 'reference'
    im=src.convert('RGBA')
    w,h=im.size
    x,y,r,b=im.getbbox() or (0,0,0,0)
    flags,count,halo,blur,_=inspect(im)
    ISSUES[p].update(flags)
    digest=hashlib.sha256(str(im.size).encode()+im.tobytes()).hexdigest()
    HASH[digest].append(p)
    ROWS[p]=dict(number=f'{num:04}',path=p,purpose=kind,resolution=f'{w}x{h}',ink=f'{r-x}x{b-y}',
                 grid='1x1',cell_ink=f'{r-x}x{b-y}',fragments=count,max_halo=halo,
                 min_sharpness=blur,cross_cells='',cell_flags=','.join(sorted(flags)),rgba_sha256=digest)
    if kind!='reference':references(p,kind)


def register(uid,name,role,reach,attack,skill,paths,origin,**meta):
    assets=list(dict.fromkeys(p for p in paths if p in ROWS))
    assert assets,uid
    for p in assets:OWNERS[p].add(uid)
    ENTRIES.append(dict(id=uid,name=name,role=role,range=reach,attack=attack,skill=skill,
                        origin=origin,assets=assets,**meta))


def roster(live,old):
    for item in live:
        forms=item['forms']
        f=forms[0]
        for stage,form in enumerate(forms,1):
            form['stage']=stage
            SOURCES[form['asset']].add('play/actors.js:summonedArt')
        register('play:'+item['id'],f['name'],item['role'],f['range'],f['attack'],item['skill'],
                 [r['asset'] for r in forms],'play',forms=forms)
    for k,u in sorted({**{u['id']:u for u in old['REMAKE']},**old['U']}.items()):
        if not re.fullmatch(r'u\d\d',k):continue
        paths=[p for p in IMAGES if re.search('/u[sc]_'+k+r'(s1|L)?\.webp$',p)]
        reach=u.get('rng') or old['RRNG'][min(u['g'],7)]
        register('legacy:'+k,u['n'],u.get('role',u['sp']),reach if reach and math.isfinite(reach) else u.get('rc','미정'),
                 u['dmg'],u.get('sk',u['sp']),paths,'data.js',retired=k not in old['U'])
    pool={key:role for role,items in re.findall(r'(normal|armor|fast|split):\[(.*?)\]',CODE['play/mobvariety.js'])
          for key in re.findall("'([^']+)'",items)}
    names={'cloud':'구름이','chest':'보물상자','cpanda':'판다','unicorn':'유니콘','goat':'산양'}
    styles={'normal':('일반','전진'),'fast':('돌격','가속'),'armor':('방어','피해 감소'),'split':('분열','분열')}
    for p in sorted(Path('play/art/mob').glob('*.webp')):
        k=p.stem
        role,skill=styles.get(pool.get(k),('예비','전진'))
        paths=[str(p),'a/ms_'+p.name,'b/ms_'+p.name]+[f'play/compact/{size}-mob-{p.name}' for size in (48,96)]
        name=old['MT'].get(k,{}).get('n') or names[k]
        register('mob:'+k,name,role,0,0,skill,paths,'mobvariety.js',proposedName=k in names)
    for k,(role,skill) in styles.items():
        register('enemy:'+k,role,role,0,0,skill,['play/art/enemy-'+k+'.webp']+
                 [f'play/compact/{size}-enemy-{k}.webp' for size in (48,96)],'play')
    for k,v in sorted(old['BOSS'].items()):
        p='a/ms_'+v['img']+'.webp'
        register('legacy:'+k,v['n'],'보스',0,0,v['sk'],[p,'b/'+p[2:]],'data.js')
        # Include legacy bosses in the boss gallery as well as their base monster.
        GROUPS['boss'].append(next(t for t in GROUPS['enemy'] if t[2]==p))
    names=re.search('const NAMES=\\[(.*?)\\]',CODE['play/bossintro.js'])[1]
    for n,name in enumerate(re.findall("'([^']+)'",names),369):
        register('boss:'+str(n),name,'보스',0,0,'전진',[f'play/art/boss-{n}.webp'],'bossintro.js')


def source(p):
    if p.startswith('b/'):return 'a/'+p[2:]
    if p.startswith('play/compact/'):
        return 'play/art/'+re.sub(r'^(48|96)-','',Path(p).name).replace('mob-','mob/')
    if p.startswith('play/art/mob/'):return 'a/ms_'+Path(p).name
    if p.endswith('_low.webp'):return p.replace('_low','_full')
    return ''


def size(p):
    w,h=map(int,ROWS[p]['resolution'].split('x'))
    n,m=map(int,ROWS[p]['grid'].split('x'))
    return max(w/n,h/m)


def sheets():
    folder=OUT/'sheets'
    folder.mkdir(exist_ok=True)
    files=defaultdict(list)
    title=ImageFont.truetype(FONT,26)
    font=ImageFont.truetype(FONT,17)
    small=ImageFont.truetype(FONT,13)
    for group,items in sorted(GROUPS.items()):
        pages=math.ceil(len(items)/30)
        for page in range(pages):
            subset=items[page*len(items)//pages:(page+1)*len(items)//pages]
            assert 20<=len(subset)<=30
            name=f'{group}-{page+1:02}.jpg'
            w,h=252,270
            out=Image.new('RGB',(5*w,62+h*math.ceil(len(subset)/5)),'#131d2d')
            draw=ImageDraw.Draw(out)
            draw.text((17,13),f'NYAM  /  {group.upper()}     {page+1:02}  /  {pages:02}',font=title,fill='#f8d99b')
            for j,(key,img,p) in enumerate(subset):
                x=j%5*w;y=58+j//5*h
                draw.rounded_rectangle((x+5,y+3,x+w-5,y+214),9,'#506079')
                out.paste(img,(x+(w-img.width)//2,y+5+(207-img.height)//2),img)
                draw.text((x+12,y+218),key,fill='#ffda88',font=font)
                draw.text((x+12,y+242),Path(p).stem[:31],fill='white',font=small)
                files[p].append(name+'#'+key)
            out.save(folder/name,quality=91,subsampling=0,optimize=True)
    return files


def route(row):
    """Explicit dynamic dispatch, separate from literal references and preload lists."""
    p=row['path']
    targets=set(filter(None,row['locations'].split(';')))
    paths={'a/hp_':'game.js:EXTRA_IMG', 'a/th_':'game.js:applyTheme',
           'a/m_':'game.js:fitImg', 'play/art/pose/':'play/summon.js:POSE_ART',
           'play/art/dealer/':'play/gacha-fx.js','play/art/tools/':'play/shop.js:TOOLS',
           'play/motions/':'play/motion-bank.js:ASSET_MANIFEST',
           'play/art/px/':'play/pixelskin.js:stdPixelSkinOn'}
    for prefix,f in paths.items():
        if p.startswith(prefix):
            targets.add(f)
            if row['usage']=='unconfirmed':row['usage']='conditional'
    if row['purpose']=='pixel':
        row.update(source='',source_scale='',usage='conditional')
    if 'retired' in row['issues']:row['usage']='retired'
    row['locations']=';'.join(sorted(targets))


def save(live,old):
    roster(live,old)
    pages=sheets()
    for p,r in ROWS.items():
        group=HASH[r['rgba_sha256']]
        same=sorted(set(group)-{p})
        owners=sorted(set().union(*(OWNERS[q] for q in group)))
        if same:ISSUES[p].add('identical-file')
        if len(owners)>1:
            ISSUES[p].add('multi-cell' if p=='play/ingredients-r02.webp' else 'shared-art')
        src=source(p)
        scale=''
        if src in ROWS:
            scale=round(size(p)/size(src),3)
            if scale>1.5:ISSUES[p].add('upscale')
        else:src=''
        fit=''
        if r['purpose']=='evolution':
            fit=round(max(min(1.55,max(.85,.84*size(p)/max(1,*map(int,wh.split('x')))))
                          for wh in r['cell_ink'].split(';')),3)
            if fit>1.5:ISSUES[p].add('fit>1.5')
        if p.startswith(('a/us_','b/us_','a/uc_')) and any(u.get('retired') and p in u['assets'] for u in ENTRIES):
            ISSUES[p].add('retired')
        r.update(usage='reference' if r['purpose']=='reference' else 'referenced' if SOURCES[p] else 'unconfirmed',
                 locations=';'.join(sorted(SOURCES[p])),source=src,source_scale=scale,fit_estimate=fit,
                 same_pixels=';'.join(same),unit_ids=';'.join(owners),issues=';'.join(sorted(ISSUES[p])),
                 normalized=';'.join(x['path'] for x in CROPS[p]),sheets=';'.join(pages[p]))
    for e in ENTRIES:
        p=e['assets'][0]
        reasons=ISSUES[p]&{'retired','ambiguous','empty','upscale'}
        if {'edge','straight'}<=ISSUES[p]:reasons.add('edge+straight')
        if e.get('retired'):reasons.add('retired')
        if e['id']=='play:scarletPearl':reasons.add('unreleased')
        e.update(numbers=[ROWS[f]['number'] for f in e['assets']],excludeLowQuality=bool(reasons-{'unreleased'}),
                 holdReasons=sorted(reasons),styleVerdict='pending',approved=False)
    roster_doc=dict(schemaVersion=1,reviewOnly=True,entries=ENTRIES)
    ROSTER.parent.mkdir(exist_ok=True)
    def write(path,data):
        path.write_text(json.dumps(data,ensure_ascii=False,allow_nan=False,indent=2)+'\n')
    if ROSTER.exists():
        prior={e['id']:e for e in json.loads(ROSTER.read_text())['entries']}
        for e in ENTRIES:
            prev=prior.get(e['id'])
            if prev and prev['assets']==e['assets']:
                for k in ('styleVerdict','approved','excludeLowQuality','reviewNote'):
                    if k in prev:e[k]=prev[k]
    write(ROSTER,roster_doc)
    write(OUT/'crops.json',{p:v for p,v in CROPS.items() if v})
    with (OUT/'inventory.csv').open('w',newline='',encoding='utf-8-sig') as f:
        writer=csv.DictWriter(f,fieldnames=next(iter(ROWS.values())).keys(),lineterminator='\n')
        writer.writeheader()
        for row in ROWS.values():route(row)
        writer.writerows(ROWS.values())
    print(len(ROWS),'files',len(ENTRIES),'roster',len(list((OUT/'sheets').glob('*.jpg'))),'sheets')


if __name__=='__main__':
    for i,p in enumerate(IMAGES,1):analyze(p,i)
    for i,p in enumerate(EXTRAS,len(IMAGES)+1):extra(p,i)
    save(*catalog())
