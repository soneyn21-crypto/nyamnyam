"""Record 1-1 enemy backlog just before each wave boundary and at battle end."""
import sys,json
from pathlib import Path
from shutil import which
from statistics import median
from collections import Counter
from playwright.sync_api import sync_playwright
from pantry_study import load
from orchard_study import load_s34
from pantry_hero_study import scenario


def model():
    code=scenario()
    for old,new in [
        ('seeds,id,policy,hero,reserve','seeds,id,policy,hero,reserve,lab'),
        ('const deck=id?pantryGoalDeck(currentPantryDeck(1),dish(id)):currentPantryDeck(1);',
         'const deck=lab?currentPantryDeck(1):null;'),
        ('let negative=0','''const waves=[];
  function sample(){
   const byType={};
   for(const e of s.enemies)byType[e.type]=(byType[e.type]||0)+1;
   return {n:s.enemies.length,byType,units:s.board.filter(Boolean).length,cooks:s.cooks,
     coins:s.coins,merges:s.merges,kills:s.kills,hp:Math.round(s.enemies.reduce((n,e)=>n+e.hp,0))};
  }
  let negative=0'''),
        ('step(s,.1,true);','''if(i>0&&i%360===359&&i<1800)waves.push(sample());
   step(s,.1,true);'''),
        ('return {won,afterSpawn','return {seed,waves,end:sample(),won,afterSpawn')
    ]:
        assert code.count(old)==1,old
        code=code.replace(old,new)
    return code


def stats(rows):
    return dict(samples=len(rows),occupied=sum(r['n']>0 for r in rows),
        tenPlus=sum(r['n']>=10 for r in rows),enemyTotals=dict(sum((Counter(r['byType']) for r in rows),Counter())),
        medians={key:median(r[key] for r in rows) for key in ('n','units','hp','coins','merges','kills','cooks')})


def main():
    seeds=json.loads((Path(sys.argv[1])/'r47/results.json').read_text())['seeds']
    report={}
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        for lab in (False,True):
            page=load_s34(b) if not lab and '--previous' in sys.argv[3:] else load(b,'http://127.0.0.1:8872/play/',lab)
            rows=page.evaluate(model(),dict(seeds=seeds,id='',hero='none',policy='defer',reserve=False,lab=lab))
            assert [r['seed'] for r in rows]==seeds
            groups={}
            for label,group in [('all',rows),('win',[r for r in rows if r['won']]),
                    ('timeoutBoss',[r for r in rows if r['deadline'] and r['boss']]),
                    ('timeoutOthers',[r for r in rows if r['deadline'] and not r['boss']]),
                    ('overflow',[r for r in rows if not r['won'] and not r['deadline']])]:
                if not group:continue
                groups[label]=dict(n=len(group),waves=[stats([r['waves'][i] for r in group if len(r['waves'])>i])
                    for i in range(max(len(r['waves']) for r in group))],end=stats([r['end'] for r in group]))
                print(lab,label,len(group),[x['medians']['n'] for x in groups[label]['waves']],
                    groups[label]['end']['enemyTotals'],flush=True)
            report['deck' if lab else 'standard']=groups
            page.close()
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    main()
