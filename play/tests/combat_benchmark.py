"""python tests/combat_benchmark.py BASE_URL UPDATED_URL [--kills]"""
import shutil
import statistics
import sys
from playwright.sync_api import sync_playwright
from swarm import open_game, benchmark

stress = '--kills' in sys.argv
if stress:
    sys.argv.remove('--kills')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    results = {url: [] for url in sys.argv[1:]}
    for trial in range(3):
        for url in results:
            page = open_game(browser, url)
            # Live play loses at exactly 300. Raise the cap in this page only.
            page.evaluate('''()=>{
              if(defeatLimit()!==300||!overflow(300))throw Error('check live limit');
              defeatLimit=()=>301;
            }''')
            if stress:
                # Refill each lethal group after the real simulation resolves it.
                page.evaluate('''()=>{
                  const simulate=step;
                  let ticks=0;
                  player.economy='kill';
                  step=function(s,dt,ai){
                    if(ai || s!==player || ++ticks%5)return simulate(s,dt,ai);
                    const targets=s.enemies.slice(0,5),d=targets.map(e=>e.d);
                    for(const e of targets){
                      e.hp=e.max=80;dealDamage(e,8000);
                      queueHit(s,0,e,targets[0],'splash',80);
                    }
                    simulate(s,dt,ai);
                    for(const at of d){
                      spawn(s,'normal');const e=s.enemies.at(-1);
                      e.hp=e.max=1e12;e.d=at;
                    }
                  };
                }''')
            sample = benchmark(page, 300)
            if stress:
                sample['kills'] = page.evaluate('player.kills')
                assert sample['kills'] >= 150, sample
            print(url, trial, sample, flush=True)
            results[url].append(sample['fps'])
            page.close()
    for url, samples in results.items():
        print(url, 'median FPS', statistics.median(samples))
