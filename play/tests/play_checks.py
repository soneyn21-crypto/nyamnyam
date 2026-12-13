"""Touch-sized layout and mouse drag checks with turn and rank effects enabled."""
from swarm import *

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    p = open_game(browser,sys.argv[1])
    p.set_default_timeout(5000)
    p.evaluate("""()=>{
     const check=(x,m)=>{if(!x)throw Error(m)};
     for(const id of ['aiStart','aiSpeedStart','feastEntry'])check(getComputedStyle($(id)).display==='none',id);
     for(const hand of [[0,1,5,7,14],[0,0,5,7,14]]){
       const key=rankKey(hand);
       check(stdRankFx(key,false,hand),'rank effect');
       check(document.querySelector('.rf-title span').textContent==='공격 +'+Math.round(rank(hand)[1]*100)+'%',key);
       stdRankFx.cancel();
     }
     const s=player;
     s.board[0]=makeUnit(dish('eggRice'),2,0);
     s.board[1]=makeUnit(dish('raw19'),1,0);
     check(preview(s,0,1)?.id==='eggKimchiRice'&&!bestAutoPair(s),'special');
     const weak=makeUnit(dish('omelet'),2,0);
     const strong=makeUnit(dish('eggRice'),2,0);
     const loss={...s,board:[weak,strong]};
     check(!safeFusion(loss,0,1,weak),'negative DPS');
     s.board[2]=makeUnit(dish('omelet'),4,0);
     s.cooks=3;render();
    }""")
    print('card px',p.locator('#slots .slot .food .piece').first.bounding_box()['height'])
    def drag(a,b):
        cells=p.locator('#grid .cell')
        cells.nth(a).drag_to(cells.nth(b))
    drag(0,3)
    assert p.evaluate("!player.board[0]&&player.board[3]?.id==='eggRice'")
    drag(3,2)
    assert '등급이 달라요' in p.inner_text('#dialog')
    p.locator('#dialog .options button').first.click()
    drag(3,1)
    assert '특수 합성' in p.inner_text('#dialog')
    p.locator('#dialog .options button').last.click()
    assert p.evaluate("player.board[3]?.id==='eggRice'&&player.board[1]?.id==='raw19'")
    drag(3,1)
    p.locator('#dialog .options button').first.click()
    assert p.evaluate("!player.board[3]&&player.board[1]?.id==='eggKimchiRice'")
    p.evaluate("""()=>{
      for(const id of ['raw30','raw71','raw72','raw73','ex45']){
       selected=2;player.board[2]=makeUnit(dish(id),3,0);$('inspect').onclick();
       const root=document.querySelector('.unitProfile');
       if(id.startsWith('raw')&&!root.querySelector('.collectionPortrait .pantryStamp'))throw Error(id);
       const right=root.querySelector('.unitSummary').getBoundingClientRect().left;
       for(const node of root.querySelectorAll('.unitIngredients span,.inspectActor'))
        if(node.getBoundingClientRect().right>right+1)throw Error('overlap '+id);
       close();
      }
      $('worldOpen').click();
      const names=[...document.querySelectorAll('.realmCard span')];
      if(names.length!==10||names.some(n=>n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1))throw Error('region names '+JSON.stringify(names.map(n=>[n.textContent,n.scrollWidth,n.clientWidth,n.scrollHeight,n.clientHeight])));
    }""")
    print('PASS rank, archived menu, drag, special, profiles, map')
