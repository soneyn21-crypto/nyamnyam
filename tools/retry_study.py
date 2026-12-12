"""Classify 1-1 defeats and advice with the same seeded R47 combat policies."""
import argparse
import json
from pathlib import Path
from shutil import which
from collections import Counter
from playwright.sync_api import sync_playwright
from pantry_study import load
from pantry_hero_study import scenario


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--port',type=int,default=8872)
    args = parser.parse_args()
    baseline = json.loads(args.baseline.read_text())
    source = scenario()
    anchor = 'return {won,afterSpawn'
    assert source.count(anchor)==1
    source = source.replace(anchor, """const advice=battleAdvice(s);
    if(won && advice)throw Error('win advice');
    const types=[...new Set(s.enemies.filter(e=>e.hp>0).map(e=>e.type))].sort();
    const bossRole=s.board.some(u=>u&&dish(u.id).role==='보스');
    const kind=advice.includes('보스 우선 공격')?'bossRecipe':
      advice.includes('보스전 화력 보강')?'powerRecipe':
      advice.includes('보스가 남았어요')?'compare':
      advice.includes('→')?'otherRecipe':'other';
    return {types:types.join('+'),bossRole,kind,won,afterSpawn""")
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=load(browser,f'http://127.0.0.1:{args.port}/play/',True)
        output={'build':page.locator('.top .tag').first.text_content(),'heroes':{}}
        for hero,rows in baseline['heroes'].items():
            data=page.evaluate(source,dict(id='',seeds=baseline['seeds'],policy='defer',hero=hero,reserve=False))
            lost=[g for g in data if not g['won']]
            assert len(data)-len(lost)==rows['immediate']['wins']['success'],hero
            info=dict(games=len(data),lost=len(lost),types=Counter(g['types'] for g in lost),
                      bossWithRole=sum(g['boss'] and g['bossRole'] for g in lost),
                      advice=Counter(g['kind'] for g in lost))
            output['heroes'][hero]=info
            print(hero,info,flush=True)
        browser.close()
    args.output.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
