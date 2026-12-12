"""Compare the first offered power fallback with taking the usual top cook."""
import argparse
from pathlib import Path
import json
from shutil import which
from playwright.sync_api import sync_playwright
from pantry_study import load, rate, paired
from pantry_hero_study import scenario


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--port',type=int,default=8872)
    args=parser.parse_args()
    seeds=json.loads(args.baseline.read_text())['seeds']
    src=scenario()
    old='const choice=list.find(v=>v.r.id===id)||list[0];'
    assert src.count(old)==1
    src=src.replace(old,"""const alternative=list.find(v=>v.r.id===target.id);
    const use=policy==='take'&&alternative&&!taken&&!s.board.some(u=>u&&dish(u.id).role===target.role);
    if(use)taken=true;
    const choice=use?alternative:list[0];""").replace('let negative=0',"""const target=retryRecipe(s,'보스')||retryRecipe(s,'화력');
  let taken=false;
  let negative=0""").replace("policy==='defer'&&space","space").replace('return {won,afterSpawn','return {taken,target:target.id,won,afterSpawn')
    results={}
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=load(browser,f'http://127.0.0.1:{args.port}/play/',True)
        for hero in ('none','ice','fire'):
            row=results[hero]={}
            for policy in ('defer','take'):
                games=page.evaluate(src,dict(id='',seeds=seeds,policy=policy,hero=hero,reserve=False))
                wins=[g['won'] for g in games]
                if policy=='defer': base=wins
                row[policy]=dict(wins=rate(wins),vsBase=paired(wins,base),taken=sum(g['taken'] for g in games),target=games[0]['target'])
                print(hero,policy,row[policy],flush=True)
        browser.close()
    args.output.write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
