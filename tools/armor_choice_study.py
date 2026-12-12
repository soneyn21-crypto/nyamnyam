"""Replay R50, choosing the armor counter when visible, with synthetic recipe cards."""
import json
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
from pantry_study import load, paired, rate
from merge_role_study import instrument


def policy():
    src=instrument()
    old='const choice=list.find(v=>v.r.id===id)||list[0];'
    assert src.count(old)==1
    return src.replace('seeds,id,selected,policy','seeds,id,selected,policy,follow').replace(
        'const losses=[];', 'let shown=0,switched=0;const losses=[];').replace(
        'return {losses,roles:', 'return {shown,switched,losses,roles:').replace(old,"""
    let choice=list[0];
    const previous=recipeView;
    recipeView={hand:s.hand,cards:list};
    const urgent=finalWaveGuide(s);
    // No player goals. Treat an available ice cast as taking precedence.
    const ice=s.chef?.id==='ice'&&s.time>=s.chef.ready&&s.enemies.some(e=>e.type==='boss');
    const counter=!ice&&(!urgent||s.bossKills)&&armorCounterDish(s);
    recipeView=previous;
    if(counter){
      shown++;
      if(follow&&counter.id!==choice.r.id){
        switched++;
        choice=list.find(v=>v.r.id===counter.id);
      }
    }""")


def main():
    root=Path(sys.argv[1])
    seeds=json.loads((root/'r47/results.json').read_text())['seeds']
    rows=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        page=load(b,'http://127.0.0.1:8872/play/',True)
        page.evaluate("showHints=true;pinned=null")
        for hero in ['none','ice']:
            decks=json.loads((root/f'r49/qa/slot49-{hero}.json').read_text())
            for d in decks:
                if d['slot'] not in (-1,3,4):continue
                for follow in [False,True]:
                    games=page.evaluate(policy(),dict(id='',selected=d['selected'],hero=hero,seeds=seeds,
                                                      policy='defer',reserve=False,follow=follow))
                    wins=[g['won'] for g in games]
                    if not follow:
                        assert sum(wins)==d['wins']['success']
                        base=wins
                        shown=sum(g['shown']>0 for g in games)
                changed=sum(g['switched']>0 for g in games)
                print(hero,d['slot'],shown,changed,sum(base),sum(wins),flush=True)
                rows.append(dict(hero=hero,slot=d['slot'],shown=shown,changed=changed,
                                 base=rate(base),follow=rate(wins),paired=paired(wins,base)))
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
