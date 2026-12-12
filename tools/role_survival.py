"""Track first cooked role through actual merges and boss spawn (seeded solo)."""
import json
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
from pantry_study import load, paired
from pantry_hero_study import scenario


def simulation():
    code=scenario()
    for old,new in [
        ('seeds,id,policy,hero,reserve','seeds,id,policy,hero,reserve,lab,protect'),
        ('const deck=id?pantryGoalDeck(currentPantryDeck(1),dish(id)):currentPantryDeck(1);',
         'const deck=lab?currentPantryDeck(1):null;'),
        ('let negative=0', '''let first,firstMerge=null,boss=null,lost=false,deferred=0;
  const role=id=>roleName(dish(id).role).split(' · ')[0];
  const has=()=>s.board.some(u=>u&&role(u.id)===first);
  let negative=0'''),
        ("throw Error('cook');","""throw Error('cook');
    if(s.cooks===1)first=role(choice.r.id);"""),
        ("if(!merge(s,q.a,q.b,q.p))", """const prior=has();
   if(protect&&space&&!q.p.hidden&&prior&&role(q.p.id)!==first&&
      !s.board.some((u,k)=>u&&k!==q.a&&k!==q.b&&role(u.id)===first)){deferred++;return}
   if(!merge(s,q.a,q.b,q.p))"""),
        ('if(space)spare++;','''if(s.merges===1)firstMerge=has();
   if(prior&&!has())lost=true;
   if(space)spare++;'''),
        ('step(s,.1,true);','''step(s,.1,true);
   if(boss===null&&s.bossSpawn)boss={present:has(),lost};'''),
        ('return {won,afterSpawn','return {seed,first,firstMerge,atSpawn:boss,deferred,won,afterSpawn')
    ]:
        assert code.count(old)==1,old
        code=code.replace(old,new)
    return code


def stats(games):
    bosses=[g['atSpawn'] for g in games if g['atSpawn'] is not None]
    return dict(n=len(games),wins=sum(g['won'] for g in games),
        merged=sum(g['firstMerge'] is not None for g in games),
        keptAfterFirst=sum(g['firstMerge'] is True for g in games),
        bosses=len(bosses),atBoss=sum(b['present'] for b in bosses),
        reacquired=sum(b['present'] and b['lost'] for b in bosses),
        affected=sum(g['deferred']>0 for g in games))


def main():
    seeds=json.loads((Path(sys.argv[1])/'r47/results.json').read_text())['seeds']
    report={}
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        for lab in (False,True):
            page=load(browser,'http://127.0.0.1:8872/play/',lab)
            base,alt=[page.evaluate(simulation(),dict(seeds=seeds,id='',hero='none',policy='defer',
                     reserve=False,lab=lab,protect=flag)) for flag in (False,True)]
            assert all(g['first'] and g['seed']==h['seed'] and g['first']==h['first'] for g,h in zip(base,alt))
            result=dict(base=stats(base),protect=stats(alt),
                comparison=paired([g['won'] for g in alt],[g['won'] for g in base]))
            print(lab,result,flush=True)
            result['roles']={role:[stats([g for g in run if g['first']==role]) for run in (base,alt)]
                for role in sorted({g['first'] for g in base})}
            report['deck' if lab else 'standard']=result
            page.close()
        browser.close()
    Path(sys.argv[2]).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    main()
