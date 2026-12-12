"""Check the public solo merge estimates against combat under standard armor."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

SETUP="""i=>{
 if(modal)close();reset();playing=false;skipMerge=false;guardianGoal=null;
 const s=player,g=guardians[i];
 [g.sources[0],g.sources[0],'raw0','raw1','raw3','raw4','raw5'].forEach((id,k)=>{
  s.board[k]=makeUnit(dish(id),2,0);
 });
 s.cooks=7;s.chef=null;spawn(s,'armor');spawn(s,'boss');
 render();
 const rows=comparisonChoices(s,pairOptions(s));
 const q=rows.find(isSummonChoice);
 if(!q||q.p.id!==g.id)throw Error('missing guardian');
 const before=JSON.stringify(s);
 for(const type of ['normal','armor','boss']){
  const total=board=>board.reduce((sum,u)=>{
   if(!u)return sum;
   const r=dish(u.id),mult=r.role==='방깎'?1:E[type].armor;
   const extra=type==='boss'&&r.role==='보스'?1.65:1;
   return sum+attackPower(u)*mult*extra/unitInterval(r,s,u);
  },0);
  for(const row of rows){
   const board=s.board.slice();board[row.a]=null;board[row.b]=row.p;
   const want=100*(total(board)/total(s.board)-1);
   if(Math.abs(want-mergeTargetDelta(s,row,type))>1e-8)throw Error('wrong target');
   if(mergeTargetDelta(s,{...row,p:{...row.p,hidden:true}},type)!==null)throw Error('hidden');
  }
 }
 if(before!==JSON.stringify(s))throw Error('mutated');
 return q.p.id;
}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    p.evaluate("beginGame('solo');if(modal)close()")
    p.set_default_timeout(5000)
    for w,h in [(568,320),(844,390),(1280,720)]:
        p.set_viewport_size(dict(width=w,height=h))
        for i in range(4):
            guardian=p.evaluate(SETUP,i)
            p.tap('#suggestPairs .quickMergeBest')
            vals=p.locator('.mergeTargets').all_inner_texts()
            print(w,guardian,vals,flush=True)
            assert len(vals)==3 and all('일반' in v and '방어형' in v and '보스' in v for v in vals)
            if len(sys.argv)>2 and i==2:p.screenshot(path=Path(sys.argv[2])/f'targets-{w}.png')
            assert p.evaluate("""()=>[...document.querySelectorAll('#dialog .dialogBody,#dialog .options,.mergePickChoice,.mergeTargets')].every(n=>n.scrollWidth<=n.clientWidth+1&&n.scrollHeight<=n.clientHeight+1)""")
            if i==2:
                p.locator('.mergePickChoice').nth(2).tap()
                if p.evaluate('modal&&!player.merges'):p.tap('#dialog .options .primary')
                assert p.evaluate('id=>player.merges===1&&player.board.some(u=>u?.id===id)',guardian)
            else:
                p.tap('#dialog .wide')
                assert p.evaluate('!modal&&!player.merges')
    assert not errors,errors
    b.close()
    print('PASS target comparison')
