"""Paired 1-1 runs for preserving the last armor counter in waves 3 and 4."""
import json
import sys
from pathlib import Path
from statistics import mean
from shutil import which
from playwright.sync_api import sync_playwright
from merge_role_study import instrument
from pantry_study import load, paired


def trial():
    src=instrument()
    for old,new in [
        ('seeds,id,selected','seeds,id,keep,selected'),
        ('const losses=[];', '''const losses=[];
        let exposed=0,alternate=0,deferred=0,forced=0,capacity=0,full=0,blocked=0,hp=null;'''),
        ('const q=rankedMergeOptions(s)[0];', '''const ranked=rankedMergeOptions(s);
        let q=ranked[0];
        const mid=s.wave===3||s.wave===4;
        if(mid&&!space){full++;if(!q)blocked++}'''),
        ('const before=roles();', '''if(mid&&mergeRoleLoss(s,q.a,q.b,q.p).includes('방어 무시')){
          exposed++;
          const other=comparisonChoices(s,pairOptions(s)).find(v=>!v.p.hidden&&
            !mergeRoleLoss(s,v.a,v.b,v.p)&&(!space||v.gain>0||dish(v.p.id).sources));
          if(other){alternate++;if(keep)q=other}
          else if(space){deferred++;if(keep)return}
          else forced++;
        }
        const before=roles();'''),
        ('step(s,.1,true);', '''if((s.wave===3||s.wave===4)&&free(s)<0)capacity++;
        if(!s.bossSpawn&&s.time+.1>=144)
          hp=s.enemies.reduce((a,e)=>a+(e.type==='armor'?Math.max(0,e.hp):0),0);
        step(s,.1,true);'''),
        ('return {losses,roles:', '''return {exposed,alternate,deferred,forced,capacity,full,blocked,armor:hp,losses,roles:''')
    ]:
        assert src.count(old)==1,old
        src=src.replace(old,new)
    return src


def summary(runs):
    base,keep=runs
    assert all(g['armor'] is not None for g in base+keep)
    assert all(a['won']==b['won'] and a['armor']==b['armor']
               for a,b in zip(base,keep) if not a['exposed'])
    out={}
    for name,games in zip(['base','keep'],runs):
        row={k:sum(g[k]>0 for g in games) for k in ['exposed','alternate','deferred','forced','capacity','full','blocked','won']}
        row['meanArmor']=mean(g['armor'] for g in games)
        row['meanCooks']=mean(g['cooks'] for g in games)
        row['postBossLoss']=sum(g['killed'] and not g['won'] for g in games)
        out[name]=row
    out['diff']=paired([g['won'] for g in keep],[g['won'] for g in base])
    return out


def main():
    root=Path(sys.argv[1])
    seeds=json.loads((root/'r47/results.json').read_text())['seeds']
    rows=[]
    total=[[],[]]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=load(browser,'http://127.0.0.1:8872/play/',True)
        for hero in ('none','ice'):
            decks=json.loads((root/f'r49/qa/slot49-{hero}.json').read_text())
            for d in decks:
                if d['slot'] not in (-1,3,4):
                    continue
                runs=[page.evaluate(trial(),dict(id='',selected=d['selected'],hero=hero,seeds=seeds,
                        policy='defer',reserve=False,keep=k)) for k in (False,True)]
                assert sum(g['won'] for g in runs[0])==d['wins']['success']
                rows.append(dict(hero=hero,slot=d['slot'],**summary(runs)))
                print(hero,d['slot'],rows[-1]['diff'],flush=True)
                for dest,games in zip(total,runs):
                    dest.extend(games)
        browser.close()
    report=dict(rows=rows,total=summary(total))
    print(report['total'])
    Path(sys.argv[2]).write_text(json.dumps(report,indent=2)+'\n')


if __name__=='__main__':
    main()
