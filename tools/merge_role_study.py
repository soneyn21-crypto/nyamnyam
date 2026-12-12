"""Measure actual role loss at merge time and the composition of overtime losses."""
import json
import sys
from pathlib import Path
from collections import Counter
from shutil import which
from playwright.sync_api import sync_playwright
from pantry_study import load
from pantry_hero_study import scenario


def instrument():
    src=scenario()
    for old,new in [
        ('seeds,id,policy','seeds,id,selected,policy'),
        ('const deck=id?pantryGoalDeck(currentPantryDeck(1),dish(id)):currentPantryDeck(1);',
         "const deck=PantryEngine.build({selected,world:1,strategy:'korean'});"),
        ('let negative=0',"""const roles=()=>[...new Set(s.board.filter(Boolean).map(u=>dish(u.id).role))];
  const losses=[];
  let negative=0"""),
        ("if(!merge(s,q.a,q.b,q.p))throw Error('merge');","""const before=roles();
   if(!merge(s,q.a,q.b,q.p))throw Error('merge');
   const after=roles();
   for(const role of before)if(!after.includes(role))losses.push({role,time:s.time});"""),
        ('return {won,afterSpawn',"""return {losses,roles:roles(),killed:s.bossKills>0,
    left:s.enemies.filter(e=>e.hp>0).map(e=>e.type),won,afterSpawn""")
    ]:
        assert src.count(old)==1,old
        src=src.replace(old,new)
    return src


def summarize(games):
    result=dict(n=len(games),enemies=Counter(e for g in games for e in g['left']))
    for role in ['광역','방깎','보스']:
        events=[[e['time'] for e in g['losses'] if e['role']==role] for g in games]
        result[role]=dict(anyLoss=sum(bool(t) for t in events),
                          lateLoss=sum(bool(t) and max(t)>=144 for t in events),
                          absent=sum(role not in g['roles'] for g in games),
                          lostAndAbsent=sum(bool(t) and role not in g['roles'] for t,g in zip(events,games)))
    return result


def main():
    root=Path(sys.argv[1])
    seeds=json.loads((root/'r47/results.json').read_text())['seeds']
    rows=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        page=load(b,'http://127.0.0.1:8872/play/',True)
        for hero in ['none','ice']:
            decks=json.loads((root/f'r49/qa/slot49-{hero}.json').read_text())
            for d in decks:
                if d['slot'] not in (-1,3,4):continue
                games=page.evaluate(instrument(),dict(id='',selected=d['selected'],hero=hero,seeds=seeds,policy='defer',reserve=False))
                assert sum(g['won'] for g in games)==d['wins']['success']
                assert sum(g['boss'] for g in games)==d['bossLeft']
                late=[g for g in games if not g['won'] and g['killed']]
                rows.append(dict(hero=hero,slot=d['slot'],all=summarize(games),postBoss=summarize(late)))
                print(hero,d['slot'],rows[-1]['postBoss'],flush=True)
        b.close()
    Path(sys.argv[2]).write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
