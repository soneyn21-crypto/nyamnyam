"""Discover a guardian outside the top three without changing instant merge priority."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright


def check_roles(p,width,height):
    p.set_viewport_size(dict(width=width,height=height))
    for skip in (False,True):
        result=p.evaluate("""skip=>{
          if(modal)close();reset();playing=false;skipMerge=skip;guardianGoal=null;
          const s=player;s.cooks=2;
          const a=dish('onionRoast'),b=dish('steak');
          s.board[0]=makeUnit(a,2,0);s.board[1]=makeUnit(b,2,0);
          const q=preview(s,0,1);
          const loss=mergeRoleLoss(s,0,1,q);
          if(mergeRoleLoss(s,0,1,{...q,hidden:true}))throw Error('hidden');
          s.board[2]=makeUnit(a,2,0);
          if(mergeRoleLoss(s,0,1,q))throw Error('duplicate');
          s.board[2]=null;
          if(mergeRoleLoss(s,0,1,a))throw Error('retained');
          s.board[1]=makeUnit(dish('tomatoSoup'),2,0);
          if(mergeRoleLoss(s,0,1,b)!=='방어 무시·광역 역할 사라짐')throw Error('two roles');
          s.board[1]=makeUnit(b,2,0);
          render();
          return [loss,q.id];
        }""",skip)
        assert result and result[0]=='방어 무시 역할 사라짐',result
        if skip:
            now=p.locator('.directMergeNow')
            assert result[0] in now.inner_text()
            assert now.evaluate('b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1')
            now.tap()
        else:
            p.tap('#suggestPairs .quickMergeBest')
            assert result[0] in p.locator('.mergePickChoice .roleLoss').inner_text()
            p.tap('.mergePickChoice')
            assert result[0] in p.locator('#dialog .roleLoss').inner_text()
            assert not p.evaluate('player.merges')
            if len(sys.argv)>2:
                p.screenshot(path=Path(sys.argv[2])/f'role-loss-{width}.png')
            p.tap('#dialog .primary')
        assert p.evaluate("id=>player.merges===1&&player.board.some(u=>u?.id===id)",result[1])
    assert p.evaluate("""()=>{
      if(modal)close();reset();playing=false;skipMerge=false;player.cooks=3;
      ['onionRoast','tomatoSoup','grilledFish'].forEach((id,i)=>player.board[i]=makeUnit(dish(id),2,0));
      render();openMergeSuggestions(player);
      const options=$('dialog').querySelector('.options');
      return options.querySelectorAll('.roleLoss').length===3&&
        [...options.children,options].every(n=>n.scrollHeight<=n.clientHeight+1&&n.scrollWidth<=n.clientWidth+1);
    }""")
    if len(sys.argv)>2:
        p.screenshot(path=Path(sys.argv[2])/f'role-compare-{width}.png')
    p.tap('#dialog .wide')
    assert p.evaluate('!modal&&!player.merges&&player.board.filter(Boolean).length===3')
    print('PASS merge role loss',width,flush=True)
    for skip in (False,True):
        expected=p.evaluate("""skip=>{
          if(modal)close();reset();playing=false;skipMerge=skip;guardianGoal=null;
          const s=player;s.cooks=3;
          ['onionRoast','steak','steak'].forEach((id,i)=>s.board[i]=makeUnit(dish(id),1,0));
          render();
          const rows=comparisonChoices(s,pairOptions(s));
          if(rows.length!==3)throw Error('pairs');
          const hidden=rows.map(q=>({...q,p:{...q.p,hidden:true}}));
          if(mergeTradeoffs(s,hidden).some(Boolean))throw Error('hidden');
          if(mergeTradeoffs(s,[rows[0]]).some(v=>v.includes('roleKeep')))throw Error('no contrast');
          const first=rows[0];
          openMergeSuggestions(s);
          return [first.a,first.b,first.p.id];
        }""",skip)
        keep=p.locator('.mergePickChoice').filter(has=p.locator('.roleKeep'))
        assert keep.count()==1 and '방어 무시 유지' in keep.inner_text()
        assert p.locator('.mergePickChoice .roleLoss').count()==2
        assert sorted(p.locator('.mergeSlots').all_inner_texts())==['윗줄 1번째 → 윗줄 2번째','윗줄 1번째 → 윗줄 3번째']
        assert p.evaluate("""()=>{
          const box=$('dialog').querySelector('.options');
          return [...box.children,box,...box.querySelectorAll('small')].every(n=>
           n.scrollHeight<=n.clientHeight+1&&n.scrollWidth<=n.clientWidth+1);
        }""")
        if len(sys.argv)>2:p.screenshot(path=Path(sys.argv[2])/f'keep-{width}.png')
        p.tap('#dialog .wide')
        assert p.evaluate("""expected=>{
          const s=player;
          const first=comparisonChoices(s,pairOptions(s))[0];
          if(s.merges||s.board.filter(Boolean).length!==3||
             JSON.stringify([first.a,first.b,first.p.id])!==JSON.stringify(expected))return false;
          openMergeSuggestions(s);return true;
        }""",expected)
        if skip:
            p.locator('.mergePickChoice').filter(has_text='윗줄 1번째 → 윗줄 3번째').tap()
            assert p.evaluate("player.merges===1&&!player.board[0]&&player.board[1].grade===1&&player.board[2].grade===2")
            continue
        keep.tap()
        if p.evaluate('modal&&!player.merges'):p.tap('#dialog .options .primary')
        assert p.evaluate("player.merges===1&&player.board[0]?.id==='onionRoast'&&player.board[2]?.grade===2")
    print('PASS role tradeoff',width,flush=True)


def check(p,width,height):
    p.set_viewport_size({'width':width,'height':height})
    for i in range(4):
        for skip in (False,True):
            assert p.evaluate("""([i,skip])=>{
              if(modal)close();
              reset();playing=false;skipMerge=skip;guardianGoal=null;
              const g=guardians[i],s=player;
              [g.sources[0],g.sources[0],'raw0','raw1','raw3','raw4','raw5'].forEach((id,k)=>{
                s.board[k]=makeUnit(dish(id),2,0);
              });
              s.cooks=7;render();
              const rows=goalMerges(s,pairOptions(s)),view=comparisonChoices(s,pairOptions(s));
              return rows.findIndex(isSummonChoice)>=3&&view[2].p.id===g.id&&
                view.slice(0,2).every((r,j)=>r.a===rows[j].a&&r.b===rows[j].b)&&
                /신수|수호신/.test($('suggestPairs').innerText)&&!s.merges;
            }""",[i,skip]),(width,i,skip)
            button='#suggestPairs .mergeMore' if skip else '#suggestPairs .quickMergeBest'
            p.tap(button)
            assert p.evaluate("""()=>{
              const all=[...document.querySelectorAll('.mergePickChoice')];
              const small=[...document.querySelectorAll('#dialog .dialogBody,#dialog .options,.mergePickChoice')];
              return all.length===3&&/(신수|수호신) 소환/.test(all[2].innerText)&&
                small.every(e=>e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1)&&
                player.board.filter(Boolean).length===7&&!player.merges;
            }"""),(width,i,skip)
            if len(sys.argv)>2 and not skip and i==3:
                p.screenshot(path=Path(sys.argv[2])/f'summon-{width}.png')
            if skip:
                p.tap('#dialog .options .wide')
                assert p.evaluate('!modal&&!player.merges&&player.board.filter(Boolean).length===7')
                continue
            p.locator('.mergePickChoice').nth(2).tap()
            if p.evaluate('modal&&!player.merges'):
                p.tap('#dialog .options .primary')
            assert p.evaluate("i=>player.board[1]?.id===guardians[i].id&&player.merges===1",i)
    print('PASS',width,height,flush=True)


def check_full(p):
    # Ordinary seed runs never filled the board during waves 3-4.
    p.set_viewport_size(dict(width=568,height=320))
    for lab in (0,1):
        p.goto(sys.argv[1].split('?')[0]+'?ingredientDeck='+str(lab),timeout=45000)
        p.wait_for_selector('#boot',state='detached',timeout=45000)
        p.evaluate("beginGame('solo');if(modal)close();playing=false")
        assert p.evaluate("""()=>{
          reset();playing=false;guardianGoal=null;skipMerge=true;
          const s=player;s.wave=4;s.time=120;s.cooks=N;
          for(let i=0;i<N;i++){
            s.board[i]=makeUnit(dish(i===0?'onionRoast':'steak'),1,0);
            s.board[i].mergeLocked=true;
          }
          render();
          if(free(s)>=0||pairOptions(s).length||!$('suggestPairs').hidden)return false;
          for(const i of [0,18,19])s.board[i].mergeLocked=false;
          render();openMergeSuggestions(s);
          return pairOptions(s).length===3&&free(s)<0;
        }""")
        slot=p.locator('.mergePickChoice').filter(has_text='윗줄 1번째 → 아랫줄 5번째')
        assert slot.count()==1
        p.evaluate('player.board[19].mergeLocked=true')
        slot.tap()
        assert p.evaluate("""()=>{
          const s=player;
          if(s.merges||modal||free(s)>=0||pairOptions(s).length!==1)return false;
          s.board[19].mergeLocked=false;render();openMergeSuggestions(s);
          return true;
        }""")
        p.locator('.mergePickChoice').filter(has=p.locator('.roleKeep')).tap()
        assert p.evaluate("""()=>{
          const s=player;
          return s.merges===1&&free(s)===18&&s.board[19].grade===2&&
            s.board[0].id==='onionRoast'&&s.board.slice(1,18).every(u=>u.mergeLocked&&u.grade===1);
        }""")
        print('PASS full board and stale lock',lab,flush=True)


if __name__=='__main__':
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
        for size in ((568,320),(844,390),(1280,720)):
            check(p,*size)
            check_roles(p,*size)
        check_full(p)
        assert not errors,errors
        b.close()
