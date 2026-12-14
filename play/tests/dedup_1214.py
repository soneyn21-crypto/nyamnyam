"""python tests/dedup_1214.py PLAY_URL. Verify sprites resolved by the live game."""
import csv
import hashlib
import json
import re
import shutil
import sys
from functools import lru_cache
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs/dedup_1214'


def write(file, header, rows):
    with (OUT/file).open('w',encoding='utf-8-sig') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(header.split() if isinstance(header,str) else header)
        w.writerows(rows)


@lru_cache(maxsize=16)
def sheet(src):
    return Image.open(ROOT/src).convert('RGBA')


def cell(key):
    src,coords=key.split('#')
    cols,rows,x,y=map(int,coords.split(','))
    im=sheet(src)
    w,h=im.width//cols,im.height//rows
    assert w*cols==im.width and h*rows==im.height and 0<=x<cols and 0<=y<rows,key
    return im.crop((x*w,y*h,(x+1)*w,(y+1)*h))


def edges(im):
    w,h=im.size
    a=im.getchannel('A')
    return [sum(a.crop(box).histogram()[1:]) for box in
            [(0,0,w,1),(0,0,1,h),(w-1,0,w,h),(0,h-1,w,h)]]


PROBE=r"""table=>{
 const check=(b,m)=>{if(!b)throw Error(m)};
 const host=document.createElement('div');document.body.append(host);
 function key(markup){
  host.innerHTML=markup;
  const el=host.querySelector('.piece');
  check(el&&!el.classList.contains('recipeIngredientPreview'),'missing '+markup);
  const cs=getComputedStyle(el);
  const file=cs.backgroundImage.match(/url\("(.+?)"\)/)[1];
  const path=new URL(file).pathname.slice(new URL('.',location.href).pathname.length);
  const [cols,rows]=cs.backgroundSize==='contain'?[1,1]:cs.backgroundSize.split(' ').map(v=>parseFloat(v)/100);
  const [x,y]=[cs.backgroundPositionX,cs.backgroundPositionY].map((v,i)=>Math.round(parseFloat(v)*([cols,rows][i]-1)/100));
  return path+'#'+[cols,rows,x,y].join(',');
 }
 const ids=Object.keys(table),held=ids.filter(foodArtPending);
 for(const r of [...tutorialPool,...legacyPool,...RECIPE_POOL,...visiblePantry,...collectionLab.list])check(!held.includes(r.id),r.id);
 for(const k of Object.keys(collectionLab.slots))for(const row of collectionLab.odds(k))check(!held.includes(row.id),row.id);
 const result=[];
 for(const id of ids){
  const r=dish(id),meta=table[id];
  check(r.name===meta.recipe,id+' recipe');
  for(const g of [1,2,3,4,5,6,7,8,9])check(foodMonsterName(id,g)===meta.names[g<3?0:g<6?1:2],id+' names');
  if(foodArtPending(id))continue;
  const frames=[1,3,6,7].map(g=>key(summonedArt(r,g)));
  if(meta.source==='arena-1214'){
   check(foodResultId(id)===id&&!foodArtPending(id),'still held '+id);
   for(const [j,g] of [1,3,6].entries())check(key(summonPreview(r,g))===frames[j],'preview '+id);
  }
  check(frames[2]===frames[3],id+' final');
  if(id==='ex27')check(getComputedStyle(host.firstElementChild).clipPath.includes('22.4%'),'ex27 bleed');
  if(!r.sources&&id!=='hiddenTteok'){
   check(collectionLab.list.some(v=>v.id===id),id+' missing');
   for(const g of [1,3,6]){
    const card=cardPresentation.faceFor(r,'N',true,false,g);
    const form=Math.max(g,r.highGrade||1);
    check(key(card.querySelector('.collectionPortrait').innerHTML)===frames[form<3?0:form<6?1:2],id+' card mismatch');
    check(!card.textContent.includes('재료 미리보기'),id+' preview');
    if(form>1)check(card.querySelector('b').textContent==='★'+form,id+' stars');
    if(id==='bisqueRamen')check(card.querySelector('.highRoute').textContent==='랍스터×4 + 면','route');
   }
  }
  result.push([id,...frames.slice(0,3),unitIdentity.form(id,3)]);
 }
 for(const id of held)check(dish(id).id===id,'missing saved recipe '+id);
 for(let i=18;i<30;i++)check(!result.flat().includes(key(rawBattleArt('raw'+i))),'raw'+i);
 host.remove();
 return {result,held};
}"""


def main(url):
    table=json.loads((ROOT/'unit-names.json').read_text())
    assert len({n.replace(' ','') for r in table.values() for n in r['names']})==3*len(table)
    for f in ['actors.js','unit-names.json']:
        assert not re.search('신|수호',(ROOT/f).read_text()),f
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'))
        p=b.new_page(viewport=dict(width=915,height=412))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url)
        p.wait_for_selector('#boot',state='detached')
        data=p.evaluate(PROBE,table)
        assert not errors,errors
        b.close()
    with (OUT/'before.csv').open(encoding='utf-8-sig') as f:
        prior=list(csv.DictReader(f))
    assert {r['id'] for r in prior}==set(table)
    before_edges=[]
    for row in prior:
        src=row['sheet']
        if '#' in src:
            path,y=src.split('#')
            src=path+'#2,4,0,'+y
        else:
            src+='#1,3,0,2'
        before_edges.append([row['id'],src,*edges(cell(src))])
    write('alpha_before.csv','id final top left right bottom',before_edges)
    owners={}
    report=[]
    rows=[]
    for i,*frames,weapon in data['result']:
        if table[i]['source']=='arena-1214':
            path=f'art/arena/{i}.webp'
            assert sheet(path).size==(384,1152) and frames==[f'{path}#1,3,0,{j}' for j in range(3)],i
            assert not any(any(edges(cell(k))) for k in frames),i
        for k in frames:
            im=cell(k)
            bbox=im.getbbox()
            assert bbox,k
            sprite=im.crop(bbox).resize((128,128))
            digest=hashlib.sha256(sprite.tobytes()).hexdigest()
            for token in [digest,k]:
                assert owners.setdefault(token,i)==i,(owners[token],i,k)
        counts=edges(im)
        assert not any(counts),(i,counts)
        report.append([i,k,*counts])
        rows.append([i,*frames,weapon])
    write('mapping.csv','id baby grown final weapon',rows)
    write('alpha.csv','id final top left right bottom',report)
    write('need_art.csv','id 레시피 1단 2단 3단 상태 등급',[[i,table[i]['recipe'],*table[i]['names'],'배정 보류','하급'] for i in data['held']])
    with (OUT/'tiers.csv').open(encoding='utf-8-sig') as f:
        proposals=list(csv.DictReader(f))
    assert len(proposals)==len(table) and {r['id'] for r in proposals}==set(table)
    rank=['전설','영웅','희귀','하급']
    final={i:frames[2] for i,*frames in rows}
    assert set(final).isdisjoint(data['held']) and set(final)|set(data['held'])==set(table)
    roster=[]
    for row in proposals:
        i=row['id']
        meta=table[i]
        grade=row['미술등급']
        assert grade in rank and row['최종명']==meta['names'][2] and row['레시피']==meta['recipe'],i
        if i not in final:
            continue
        if 'artTier' in meta:
            folder='arena' if meta['source']=='arena-1214' else 'reuse'
            assert grade==meta['artTier'] and final[i].split('#')[0]==f"art/{folder}/"+row['원본'],i
        roster.append([i,meta['names'][2],meta['recipe'],final[i],grade])
    roster.sort(key=lambda r:(rank.index(r[-1]),r[0]))
    write('roster_final.csv',['id','이름','레시피','그림 파일','등급 제안'],roster)
    print('PASS',len(rows),'visible,',len(data['held']),'pending, 0 shared, 0 retired names, 0 edge contacts')


if __name__=='__main__':
    main(sys.argv[1])
