"""Validate a proposed JSON catalog against both trusted game modes, offline.

python tools/culinary_import.py --template > example.json
python tools/culinary_import.py --baseline > baseline.json
python tools/culinary_import.py catalog.json --expect 120 > review.json

The example is one existing recipe. Replace rows with the received catalog.
Optional geminiId is a delivery alias, not a game ID.
need = raw IDs including copies, in any order. Keys are independent logical
asset requests, never proof of delivered art. No IDs are assigned from order.
An exact match is kept for reuse. Conflicts exit 1, invalid files exit 2.
Output is review data only. No game files, artwork or saves are written.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
SOURCE = """
const fs=require('fs');
const html=fs.readFileSync('play/index.html','utf8'), dishes=fs.readFileSync('play/dishes.js','utf8');
function part(text,a,b){
 const i=text.indexOf(a),j=text.indexOf(b,i+a.length);
 if(i<0||j<=i)throw Error('Check live source '+a);
 return text.slice(i,j);
}
const read=new Function('location',[
 part(html,'const M=[[','// Exact next-spin'),
 part(dishes,'const guardians=[','function guardianGuide'),
 part(html,'function base(m)','// Keep recipe.need'),
 "dish('raw0');return {ingredients:M.map(r=>r[0]),recipes:[...RECIPE_POOL,...PANTRY],all:[...dishIndex.values()]}"
].join('\\n'));
const live=read({search:''}),lab=read({search:'?recipeLab=1'});
const assert=require('node:assert/strict');
assert.deepEqual(live.ingredients,lab.ingredients.slice(0,live.ingredients.length));
for(const recipe of live.recipes)assert.deepEqual(recipe,lab.recipes.find(r=>r.id===recipe.id));
assert.equal(new Set(lab.recipes.map(r=>r.id)).size,lab.recipes.length);
console.log(JSON.stringify({live:live.recipes.map(r=>r.id),count:live.ingredients.length,
 ingredients:lab.ingredients,recipes:lab.recipes,reserved:lab.all.filter(r=>r.sources||r.id==='hiddenTteok')}));
"""
FIELDS = ('id','name','need','foodKey','actorKey')


def baseline():
    raw = json.loads(subprocess.check_output(['node','-e',SOURCE], cwd=ROOT))
    ingredients = {f'raw{i}':dict(name=name,mode='default' if i<raw['count'] else 'lab',
                                  foodKey=f'food/raw{i}',actorKey=f'actor/raw{i}')
                   for i,name in enumerate(raw['ingredients'])}
    recipes = []
    for r in raw['recipes']:
        rid = r['id']
        need = ['raw'+str(i) for i in r['need']] * (2 if r.get('pantry') else 1)
        recipes.append(dict(id=rid,name=r['name'],need=need,role=r['role'],
                            mode='default' if rid in raw['live'] else 'lab',
                            foodKey='food/'+rid,actorKey='actor/'+rid))
    reserved = [dict(id=r['id'],name=r['name'],
                     need=[] if r.get('sources') else ['raw'+str(i) for i in r['need']])
                for r in raw['reserved']]
    ids = set(ingredients) | {r['id'] for r in recipes+reserved}
    if len(ids)!=len(ingredients)+len(recipes)+len(reserved) or not set(raw['live']) <= ids:
        raise ValueError('Inconsistent game IDs')
    return dict(ingredients=ingredients,recipes=recipes,reserved=reserved,
                note='Logical asset keys only. Art delivery and review are separate.')


def norm(name):
    return ''.join(unicodedata.normalize('NFKC',name).casefold().split())


def template(data):
    return {'recipes':[{k:data['recipes'][0][k] for k in FIELDS}]}


def index_entries(row):
    yield 'id',row['id'].casefold()
    yield 'name',norm(row['name'])
    if row['need']:
        yield 'need',tuple(sorted(row['need']))
    for field in ('foodKey','actorKey'):
        yield 'asset',row.get(field,field[:-3]+'/'+row['id']).casefold()


def inspect(data, catalog, expect=None):
    if not isinstance(catalog,dict) or not isinstance(catalog.get('recipes'),list):
        raise ValueError('Expected {"recipes":[...]}')
    ingredients = data['ingredients']
    known = {r['id']:r for r in data['recipes']}
    lookup = {}
    for r in data['recipes']+data['reserved']+[
            dict(id=i,name=v['name'],need=[]) for i,v in ingredients.items()]:
        for key in index_entries(r):
            lookup.setdefault(key,[]).append(r['id'])
    report = []
    seen = {}
    rows = catalog['recipes']
    for n,row in enumerate(rows,1):
        errors = []
        item = dict(row=n,input=row,issues=errors)
        report.append(item)
        if not isinstance(row,dict) or not all(isinstance(row.get(k),str) and norm(row[k])
                for k in FIELDS if k!='need'):
            errors.append('required: id, name, need, foodKey, actorKey')
            continue
        rid = row['id']
        if (not re.fullmatch('[A-Za-z][A-Za-z0-9_-]{0,63}',rid) or
                rid.casefold().startswith('raw') or rid.casefold() in {'constructor','prototype'}):
            errors.append('invalid or reserved id')
        for prefix in ('food','actor'):
            if not re.fullmatch(prefix+r'/[A-Za-z0-9_-]{1,80}',row[prefix+'Key']):
                errors.append('invalid '+prefix+'Key')
        need = row.get('need')
        if not isinstance(need,list) or not 2<=len(need)<=5 or not all(isinstance(i,str) for i in need):
            errors.append('need: 2–5 raw IDs')
            continue
        unknown = sorted(set(need)-ingredients.keys())
        if unknown:
            errors.append('missing ingredient: '+', '.join(unknown))
        for key in index_entries(row):
            if key[0] in ('asset','id'):
                if key in seen:
                    errors.append('duplicate delivery key')
                    report[seen[key]-1]['issues'].append('duplicate delivery key')
                seen[key]=n
        if 'geminiId' in row:
            alias = row['geminiId']
            if not isinstance(alias,str) or not re.fullmatch('[A-Za-z0-9_-]{1,80}',alias):
                errors.append('invalid geminiId')
            else:
                key = ('geminiId',alias.casefold())
                if key in seen:
                    errors.append('duplicate geminiId')
                    report[seen[key]-1]['issues'].append('duplicate geminiId')
                seen[key] = n
            # Only remap an exact culinary identity. Preserve the incoming row
            # and report both asset destinations without copying any images.
            matches = [r for r in known.values() if norm(r['name'])==norm(row['name'])
                       and sorted(r['need'])==sorted(need)]
            if len(matches)==1:
                canonical = matches[0]
                for key in index_entries(row):
                    if any(i!=canonical['id'] for i in lookup.get(key,())):
                        errors.append('conflicting '+key[0])
                row=canonical
                rid=row['id']
        item['destination']={k:row[k] for k in ('id','foodKey','actorKey')}
        old = known.get(rid)
        reuse = old and all(old[k]==row[k] for k in FIELDS if k!='need') and sorted(need)==sorted(old['need'])
        item['match'] = old['mode'] if reuse else None
        if not reuse and len(set(need))!=len(need):
            errors.append('repeated ingredient requires count-aware cook validation')
        item['labIngredients'] = sorted({i for i in need if ingredients.get(i,{}).get('mode')=='lab'})
        for key in index_entries(row):
            if not reuse and key in lookup:
                errors.append('existing '+key[0]+': '+', '.join(lookup[key]))
            if key in seen and seen[key]!=n:
                other = seen[key]
                errors.append(f'duplicate {key[0]} with row {other}')
                report[other-1]['issues'].append(f'duplicate {key[0]} with row {n}')
            else:
                seen[key] = n
    counts = dict(blocked=0,reuse=0,candidate=0)
    for item in report:
        state = 'blocked' if item['issues'] else 'reuse' if item['match'] else 'candidate'
        item['status'] = state
        if state=='blocked':
            item.pop('destination',None)
        counts[state]+=1
    size_ok = bool(rows) and (expect is None or len(rows)==expect)
    return dict(reviewOnly=True,expected=expect,received=len(rows),countOK=size_ok,
                valid=size_ok and not counts['blocked'],counts=counts,rows=report)


def unique(pairs):
    if len(dict(pairs))!=len(pairs):
        raise ValueError('Duplicate JSON property')
    return dict(pairs)


def main():
    parser=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    group=parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--baseline',action='store_true')
    group.add_argument('--template',action='store_true')
    group.add_argument('catalog',type=Path,nargs='?')
    parser.add_argument('--expect',type=int)
    args=parser.parse_args()
    data=baseline()
    try:
        if args.catalog:
            catalog=json.loads(args.catalog.read_text(encoding='utf-8-sig'),object_pairs_hook=unique)
            output=inspect(data,catalog,args.expect)
        else:
            output=template(data) if args.template else data
            if args.baseline:
                # Reserve hidden IDs for the validator without publishing their recipes.
                output['reserved']=[r['id'] for r in data['reserved']]
        print(json.dumps(output,ensure_ascii=False,indent=2,allow_nan=False))
    except (OSError,ValueError) as error:
        parser.error(str(error))
    return 0 if output.get('valid',True) else 1


if __name__=='__main__':
    raise SystemExit(main())
