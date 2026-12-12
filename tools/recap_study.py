"""Replay R47 seeds and check armor totals against surviving enemies."""
import json
import sys
from pathlib import Path
from shutil import which
from collections import Counter
from playwright.sync_api import sync_playwright
from merge_role_study import instrument
from pantry_study import load


def main():
    root=Path(sys.argv[1])
    seeds=json.loads((root/'r47/results.json').read_text())['seeds']
    src=instrument()
    hook='return {losses,roles:'
    assert src.count(hook)==1
    src=src.replace(hook,"""const advice=battleAdvice(s);
    const alive=s.enemies.filter(e=>e.hp>0&&e.type==='armor');
    const eligible=!won&&s.bossKills>0&&alive.length>0&&!overflow(s.enemies.length)&&s.cooks>0;
    if(Boolean(eligible)!==advice.includes('남은 체력 합계'))throw Error('visibility '+seed);
    if(eligible){
      const total=alive.reduce((v,e)=>v+e.hp,0);
      const number=Number(advice.split('체력 합계 ')[1].split('<')[0].replaceAll(',',''));
      if(!(number>=total&&number<total+1))throw Error('HP '+seed);
      if(roles().includes('방깎')!==advice.includes('방어 무시 유지 여부'))throw Error('role '+seed);
    }
    return {eligible,seed,advice,losses,roles:""")
    totals=Counter()
    examples={}
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        page=load(b,'http://127.0.0.1:8872/play/',True)
        for hero in ('none','ice'):
            decks=json.loads((root/f'r49/qa/slot49-{hero}.json').read_text())
            for d in decks:
                if d['slot'] not in (-1,3,4):
                    continue
                games=page.evaluate(src,dict(id='',selected=d['selected'],hero=hero,seeds=seeds,
                                             policy='defer',reserve=False))
                assert sum(g['won'] for g in games)==d['wins']['success']
                for g in games:
                    totals['games']+=1
                    if g['eligible']:
                        key='keep' if '방깎' in g['roles'] else 'find'
                        totals[key]+=1
                        examples.setdefault(key,dict(seed=g['seed'],hero=hero,slot=d['slot'],advice=g['advice']))
                print(hero,d['slot'],totals,flush=True)
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(dict(totals=totals,examples=examples),ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
