"""Browser regression for solo controls, merge hints, dish rules and foil grades."""
import sys
from rounds import sync_playwright, shutil

CHECK = """old=>{
 const check=(condition,name)=>{if(!condition)throw Error(name)};
 tutorialActive=false;
 mode='solo';
 reset();
 $('homeScreen').hidden=true;
 const s=player;
 check(s.hand?.length===5,'opening hand');
 for(let level=1;level<=7;level++){
   s.levelNo=level;
   stdTurn.prepare(s);
   lastPanel='';
   render();
   for(const [n,id] of [[2,'reroll'],[4,'jokerstatus'],[5,'heroOpen'],[6,'exchange'],[1,'guardianGoal']]){
     const slotAction=id==='reroll'||id==='exchange';
     const locked=!slotAction&&!old&&level<n;
     if(slotAction){
       const button=$(id);
       check(!button.disabled&&button.getClientRects().length>0,id+' available from 1-1');
     }
     check(stdTurn.locked(s,n)===locked,id+' lock');
     if(locked)check(getComputedStyle($(id)).display==='none',id+' visible');
   }
   check(slots[0].disabled===(!old&&level<3),'hold');
   s.board[0]=makeUnit(dish(guardians[0].sources[0]),2,0);
   s.board[1]={...s.board[0],uid:uid()};
   check(!!dish(preview(s,0,1).id).sources===true,'guardian');
 }
 s.board.fill(null);
 const unit=id=>makeUnit(dish(id),1,0);
 s.board[0]=unit('fish');
 s.board[1]=unit('fish');
 s.board[1].mergeLocked=true;
 check(!stdTurn.combine(s),'locked merge');
 s.board[1].mergeLocked=false;
 check(stdTurn.combine(s)?.grade===2,'auto merge');
 s.board[0]=makeUnit(dish('sushi'),2,0);
 render();
 const hints=document.querySelectorAll('#grid .pairSpark');
 check(!$('suggestPairs')&&!hints.length&&!document.querySelector('.mergeMore'),'no manual merge UI');
 const enemy=d=>({uid:uid(),type:'normal',d,hp:50,max:50});
 const a=enemy(.1),b=enemy(.2),c=enemy(.3);
 a.hp=0;
 stdTurn.season(s,1,s.board[1],dish('fish'),a,100,[a,b,c]);
 check(!b.hp&&!c.hp,'chain');
 const e=enemy(.2);
 s.enemies=[e];
 stdTurn.season(s,0,s.board[0],dish('sushi'),e,10,[e]);
 for(let i=0;i<7;i++)stdTurn.season(s,0,unit('tteok'),dish('tteok'),e,10,[e]);
 stdTurn.tick(s,.1);
 check(e.iced>0&&e.flames.length===5&&e.hp<50,'ice and burn');
 const factor=()=>stdTurn.factor(s,s.board[0],dish('sushi'),e);
 s.board[2]=unit('pudding');s.board[3]=unit('sushi');
 check(factor()===1,'duplicate course');
 s.board[3]=unit('salmonSushi');
 check(factor()===1.25,'course');
 for(const [grade,hp,mult] of [['SR',50,1.3],['SSR',10,1.5],['UR',50,1.7]]){
   e.hp=hp;e.type='boss';
   stdFoil.state.ids.sushi={[grade]:1};
   check(factor()===1.25*mult,'passive '+grade);
 }
 s.board[0].bonus=.5;
 const power=attackPower(s.board[0]);
 for(let i=0;i<2;i++){
   s.offer={choices:[JOKERS.find(j=>j.id==='cheer')]};
   check(applyJoker(s,'cheer'),'joker');
 }
 check(Math.abs(attackPower(s.board[0])/power-1.05**2)<1e-8,'stack');
 s.mergeSpice=true;
 const q=preview(s,0,1);
 check(Math.abs(q.cheer-1.05**2*1.2)<1e-8,'merge spice');
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for old in [False,True]:
        page = browser.new_page(viewport={'width':667,'height':375}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.add_init_script('window.stdTurnInTest=true')
        if old:
            page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(sys.argv[1], timeout=90000)
        page.wait_for_function("typeof beginGame==='function'&&!document.querySelector('#gameScripts')")
        page.evaluate(CHECK, old)
        assert not errors, errors
        page.close()
        print('PASS', 'existing save' if old else 'new save')
    browser.close()
