"""python tests/combat_benchmark.py BASE_URL UPDATED_URL"""
import shutil
import statistics
import sys
from playwright.sync_api import sync_playwright
from swarm import open_game, benchmark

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
            sample = benchmark(page, 300)
            print(url, trial, sample, flush=True)
            results[url].append(sample['fps'])
            page.close()
    for url, samples in results.items():
        print(url, 'median FPS', statistics.median(samples))
