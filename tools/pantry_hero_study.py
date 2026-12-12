"""Paired R46 pantry trials with combat heroes and immediate vs reserved casts."""
import argparse
import json
from pathlib import Path
from shutil import which
from statistics import mean
from playwright.sync_api import sync_playwright
from pantry_study import load, rate, paired
from pantry_merge_study import SIM


def scenario():
    src=SIM
    # The AI tick uses chefRequest when ready. Temporarily suppress the request
    # during the last cooldown before spawn. No charge is advanced or refunded.
    for old,new in [
        ('({seeds,id,policy})','({seeds,id,policy,hero,reserve})'),
        ('let negative=0', '''s.chef=makeChef(hero);
  let bossAt180=0,afterSpawn=0;
  let negative=0'''),
        ('step(s,.1,true);','''const c=s.chef,ready=c?.ready,casts=c?.casts;
   const wait=reserve&&c&&!s.bossSpawn&&s.time+.1<144&&s.time+.1+45>144;
   if(wait)c.ready=Infinity;
   step(s,.1,true);
   if(wait)c.ready=ready;
   if(c&&s.bossSpawn&&c.casts>casts)afterSpawn++;
   if(i===1799)bossAt180=s.enemies.find(e=>e.type==='boss')?.hp||0;'''),
        ('return {won,negative','return {won,afterSpawn,bossAt180,casts:s.chef?.casts||0,direct:s.chef?.damage||0,negative')
    ]:
        if src.count(old)!=1:
            raise ValueError('Review pantry_merge_study hook '+old)
        src=src.replace(old,new)
    return src


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path)
    parser.add_argument('--games',type=int,default=300)
    parser.add_argument('--port',type=int,default=8872)
    args=parser.parse_args()
    if args.games<1: parser.error('games must be positive')
    seeds=[(20261212+i*2654435761)%2**32 for i in range(args.games)]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        page=load(browser,f'http://127.0.0.1:{args.port}/play/',True)
        rows={}
        result=dict(build=page.locator('.top .tag').first.text_content(),seeds=seeds,heroes=rows)
        for hero in ['none','fire','anubis','team','storm','ice']:
            rows[hero]={}
            for reserve in ([False] if hero=='none' else [False,True]):
                games=page.evaluate(scenario(),dict(id='',seeds=seeds,policy='defer',hero=hero,reserve=reserve))
                wins=[g['won'] for g in games]
                if hero=='none':
                    baseline=wins
                elif not all(g['casts']>0 for g in games):
                    raise ValueError(hero)
                if not reserve: immediate=wins
                rows[hero]['reserve' if reserve else 'immediate']=dict(wins=rate(wins),
                    vsNone=paired(wins,baseline),vsImmediate=paired(wins,immediate),
                    averages={k:mean(g[k] for g in games) for k in games[0] if k!='won'})
                print(hero,reserve,sum(wins),flush=True)
                args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
        browser.close()


if __name__=='__main__':
    main()
