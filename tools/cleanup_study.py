"""Audit HP removed from surviving armor after the boss death tick in R50 games."""
import json
import sys
from statistics import median, mean
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
from merge_role_study import instrument
from pantry_study import load


def track():
    src=instrument()
    for old,new in [
        ('const losses=[];', '''const losses=[];
  let offered=0,lateOffers=0,choices=0,lateChoices=0,killedAt=null,armorDamage=0,armorTicks=0,readyTicks=0,attacks=0;
  const arrivals=new Map();'''),
        ('const choice=list.find(v=>v.r.id===id)||list[0];', '''const choice=list.find(v=>v.r.id===id)||list[0];
    if(s.time>=144&&s.enemies.some(e=>e.type==='armor'&&e.hp>0)&&
       !s.board.some(u=>u&&dish(u.id).role==='방깎')){
     const late=s.bossKills>0&&s.time>=TOTAL;
     choices++;
     if(late)lateChoices++;
     if(list.some(v=>v.r.role==='방깎')){
      offered++;
      if(late)lateOffers++;
     }
    }'''),
        ('step(s,.1,true);', '''const audit=s.bossKills>0;
   const armor=audit?s.enemies.filter(e=>e.type==='armor').map(e=>[e,e.hp]):[];
   const units=audit?s.board.filter(Boolean).map(u=>[u,u.cd]):[];
   if(audit&&s.time>=TOTAL&&s.enemies.length&&s.chef&&s.chef.ready<=s.time&&!s.offer&&!s.jokerQueue?.length)readyTicks++;
   step(s,.1,true);
   for(const e of s.enemies)if(e.type==='armor'&&!arrivals.has(e.uid))arrivals.set(e.uid,s.time);
   if(killedAt===null&&s.bossKills)killedAt=s.time;
   if(armor.length)armorTicks++;
   for(const [e,hp] of armor)armorDamage+=Math.max(0,hp-Math.max(0,e.hp));
   for(const [u,cd] of units)if(u.cd>cd)attacks++;'''),
        ('return {losses,roles:', '''return {offered,lateOffers,choices,lateChoices,killedAt,armorDamage,armorTicks,readyTicks,attacks,
    survivors:s.enemies.filter(e=>e.type==='armor').map(e=>({hp:e.hp,arrival:arrivals.get(e.uid)})),
    losses,roles:''')
    ]:
        assert src.count(old)==1,old
        src=src.replace(old,new)
    return src


def summary(games):
    survivors=[a for g in games for a in g['survivors']]
    row=dict(n=len(games),armored=len(survivors),withArmor=sum(bool(g['survivors']) for g in games),
             ready=sum(g['readyTicks']>0 for g in games),
             damage=sum(g['armorDamage'] for g in games),remaining=sum(a['hp'] for a in survivors))
    for name in ('offered','lateOffers','choices','lateChoices'):
        row[name]=dict(games=sum(g[name]>0 for g in games),actions=sum(g[name] for g in games))
    if games:
        row.update(medianBoss=median(g['killedAt'] for g in games),
                   medianWindow=median(g['time']-g['killedAt'] for g in games),
                   medianAttacks=median(g['attacks'] for g in games),
                   meanArmorSeconds=mean(g['armorTicks']*.1 for g in games))
    if survivors:
        row.update(medianArrival=median(a['arrival'] for a in survivors))
    return row


def main():
    root=Path(sys.argv[1])
    seeds=json.loads((root/'r47/results.json').read_text())['seeds']
    rows=[]
    lost=[]
    all_games=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        page=load(b,'http://127.0.0.1:8872/play/',True)
        for hero in ['none','ice']:
            decks=json.loads((root/f'r49/qa/slot49-{hero}.json').read_text())
            for d in decks:
                if d['slot'] not in (-1,3,4):continue
                games=page.evaluate(track(),dict(id='',selected=d['selected'],hero=hero,seeds=seeds,policy='defer',reserve=False))
                assert sum(g['won'] for g in games)==d['wins']['success']
                assert sum(g['boss'] for g in games)==d['bossLeft']
                late=[g for g in games if not g['won'] and g['killed']]
                lost.extend(late)
                all_games.extend(games)
                rows.append(dict(hero=hero,slot=d['slot'],won=summary([g for g in games if g['won']]),postBoss=summary(late)))
                print(hero,d['slot'],rows[-1]['postBoss'],flush=True)
        b.close()
    totals=summary(lost)
    coverage=[dict(games=sum(g[k]>0 for g in all_games),actions=sum(g[k] for g in all_games))
              for k in ('offered','lateOffers')]
    print(totals,coverage)
    Path(sys.argv[2]).write_text(json.dumps(dict(rows=rows,total=totals,allOffers=coverage[0],allLateOffers=coverage[1]),ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
