"""Compare post-boss targeting on a local copy of play/ with R47 seeds."""
import json
import sys
from pathlib import Path
from shutil import which
from collections import Counter
from playwright.sync_api import sync_playwright
from merge_role_study import instrument
from pantry_study import load
from balance_alerts import paired


def trial(step):
    # Local function only. Count time spent ready without any enemy in range
    # separately from actual attacks and from time spent cooling down.
    edits = {
        'if(!primary.length)': '''const late=s.bossKills>0&&targets.some(e=>e.type==='armor');
        if(late&&!primary.length)stats.idleTicks++;
        if(!primary.length)''',
        'let target=primary.reduce((a,b)=>{': '''let target=primary.reduce((a,b)=>{
        if(late&&prefer&&r.role==='방깎'&&(a.type==='armor')!==(b.type==='armor'))
          return b.type==='armor'?b:a;''',
        'let power=attackPower(u)': '''if(late){
          stats.shots++;
          if(target.type==='armor')stats.armor++;
          else if(primary.some(e=>e.type==='armor')){
            stats.other++;
            if(r.role==='방깎')stats.missed++;
          }else stats.outside++;
        }
        let power=attackPower(u)'''
    }
    for old,new in edits.items():
        assert step.count(old)==1,old
        step=step.replace(old,new)
    src=instrument().replace('seeds,id','seeds,prefer,id')
    src=src.replace('const losses=[];', '''const losses=[],stats={idleTicks:0,shots:0,armor:0,other:0,missed:0,outside:0};
    '''+step)
    return src.replace('return {losses,','return {stats,losses,')


def main():
    root=Path(sys.argv[1])
    seeds=json.loads((root/'r47/results.json').read_text())['seeds']
    rows=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        page=load(b,'http://127.0.0.1:8872/play/',True)
        js=trial(page.evaluate('step.toString()'))
        for hero in ('none','ice'):
            decks=json.loads((root/f'r49/qa/slot49-{hero}.json').read_text())
            for d in decks:
                if d['slot'] not in (-1,3,4):
                    continue
                base,alt=[page.evaluate(js,dict(id='',selected=d['selected'],hero=hero,seeds=seeds,
                          policy='defer',reserve=False,prefer=p)) for p in (False,True)]
                wins=[g['won'] for g in base]
                assert sum(wins)==d['wins']['success']
                late=[g['stats'] for g in base if g['killed'] and not g['won']]
                counts=Counter()
                for stats in late:
                    assert stats['shots']==sum(stats[k] for k in ('armor','other','outside'))
                    counts.update(stats)
                row=dict(hero=hero,slot=d['slot'],losses=len(late),stats=counts,
                         opportunities=sum(s['missed']>0 for s in late),
                         comparison=paired([g['won'] for g in alt],wins))
                print(row,flush=True)
                rows.append(row)
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(rows,indent=2)+'\n')


if __name__=='__main__':
    main()
