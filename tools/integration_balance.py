"""All stages in ten-stage blocks plus repeatable end points and tower samples."""
import argparse
import csv
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'play/tests'))
from clear import RUN, open_game


def sample(page, first, n, difficulty, span, tower=False):
    data = page.evaluate(RUN,[first,n,difficulty,span,tower])
    assert len(data)==n and len({r[7] for r in data})==span
    wins = sum(r[0]=='won' for r in data)
    sums = [sum(r[i] for r in data) for i in (8,9,10)]
    if span>1 and not all(sums):
        raise AssertionError((first,difficulty,sums))
    return [difficulty, first, first+span-1, wins, n, round(100*wins/n,2),
            max(r[3] for r in data), *sums]


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('url')
    parser.add_argument('mode',type=int,choices=range(4),help='0 normal, 1 hard, 2 hell, 3 tower')
    parser.add_argument('--trials',type=int,default=40)
    parser.add_argument('--worlds',nargs='+',type=int,default=list(range(1,11)))
    args=parser.parse_args()
    if args.trials<40 or args.trials%10:
        parser.error('Use at least 40 trials, equally distributed across the ten stages')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=open_game(browser,args.url)
        page.emulate_media(reduced_motion='reduce')
        writer=csv.writer(sys.stdout,lineterminator='\n')
        writer.writerow('tier,first,last,wins,trials,percent,peak,jokers,automatic,drag'.split(','))
        tower=args.mode==3
        blocks=[(f,1) for f in (1,10,20,30,50,100)] if tower else [
            ((w-1)*30+i,10) for w in args.worlds for i in (1,11,21)]
        if not tower:
            blocks += [(n,1) for n in (1,30,300) if (n-1)//30+1 in args.worlds]
        for first,span in blocks:
            writer.writerow(sample(page,first,args.trials,args.mode,span,tower))
            sys.stdout.flush()
        browser.close()
