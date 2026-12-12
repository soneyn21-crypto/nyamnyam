"""Explore a manual top-three alternative. Never applied to live merge ranking."""
import json
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright
from merge_role_study import instrument
from pantry_study import load, paired, rate


def compare():
    src=instrument()
    old='const q=rankedMergeOptions(s)[0];'
    assert src.count(old)==1
    return src.replace('seeds,id,selected,policy','seeds,id,selected,policy,prefer').replace(
        'const losses=[];', 'let changes=0;const losses=[];').replace('return {losses,roles:', 'return {changes,losses,roles:').replace(old,"""
   const rows=rankedMergeOptions(s);
   let q=rows[0];
   if(prefer&&q&&!q.p.hidden&&!dish(q.p.id).sources&&mergeRoleLoss(s,q.a,q.b,q.p)){
    const alt=comparisonChoices(s,pairOptions(s)).find(v=>
      v.gain>=q.gain-.05&&!v.p.hidden&&!dish(v.p.id).sources&&
      !mergeRoleLoss(s,v.a,v.b,v.p)&&!(space&&v.gain<=0));
    if(alt){q=alt;changes++}
   }""")


def main():
    root=Path(sys.argv[1])
    seeds=json.loads((root/'r47/results.json').read_text())['seeds']
    rows=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=load(browser,'http://127.0.0.1:8872/play/',True)
        for hero in ('none','ice'):
            decks=json.loads((root/f'r49/qa/slot49-{hero}.json').read_text())
            for deck in decks:
                if deck['slot'] not in (-1,3,4):continue
                for prefer in (False,True):
                    games=page.evaluate(compare(),dict(id='',selected=deck['selected'],hero=hero,seeds=seeds,
                                                      policy='defer',reserve=False,prefer=prefer))
                    wins=[g['won'] for g in games]
                    if not prefer:
                        base=wins
                        assert sum(base)==deck['wins']['success']
                row=dict(hero=hero,slot=deck['slot'],changed=sum(g['changes']>0 for g in games),
                         base=rate(base),alternate=rate(wins),paired=paired(wins,base),
                         postBoss=sum(g['killed'] and not g['won'] for g in games))
                print(hero,deck['slot'],row['changed'],sum(base),sum(wins),row['postBoss'],flush=True)
                rows.append(row)
        browser.close()
    Path(sys.argv[2]).write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
