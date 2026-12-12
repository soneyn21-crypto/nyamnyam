"""AI parity and end cases on a disposable client. No online matchmaking."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(viewport=dict(width=844,height=390),has_touch=True,reduced_motion='reduce')
    p.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1])
    p.wait_for_selector('#boot',state='detached')
    if p.locator('#guest').is_visible():p.tap('#guest')
    p.tap('#deploy')
    p.tap('#aiStart')
    p.wait_for_selector('#rivalArena')
    assert p.evaluate("""()=>mode==='ai'&&!sharedTriple&&player.seed===ai.seed&&player.chef?.id===ai.chef?.id&&
        player.coins===ai.coins&&player.stageNo===ai.stageNo&&player.levelNo===ai.levelNo&&
        player.economy===ai.economy&&!player.recipeDeck.length&&!Object.keys(collectionSnapshot).length&&
        !overflow(50)&&overflow(51)&&!overflow(99,'solo')&&overflow(100,'solo')""")
    p.tap('#quickDraw')
    assert p.evaluate('player.hand.length===5&&player.time===0&&ai.time===0')
    p.tap('#cook')
    p.wait_for_function("player.time>=2&&ai.time>=2")
    assert p.evaluate("playing=false;player.time===ai.time&&player.cooks===1")
    for w,h in [(568,320),(844,390),(915,412)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate('render()')
        assert p.evaluate("""()=>{
            const a=$('field').getBoundingClientRect(),b=$('rivalField').getBoundingClientRect();
            return a.width>0&&b.width>0&&a.right<=b.left+1&&b.right<=innerWidth&&
              $('rivalArena').innerText.includes('AI')&&!$('rivalArena').querySelector('button,input,select,a')&&
              $('rivalGrid').children.length===20
        }"""),w
        if len(sys.argv)>2:p.screenshot(path=Path(sys.argv[2])/f'ai-{w}.png')
    print('PASS AI labelled, same opening and clock, two boards, read-only opponent, 50/51 boundary')
    print(p.evaluate("""()=>{
        const cases=[[51,51,'draw'],[50,51,'win'],[51,50,'loss'],[50,50,'live']];
        for(const [left,right,expected] of cases){
            reset();
            for(const [s,n] of [[player,left],[ai,right]]){
                s.nextSpawn=999;s.aiDelay=999;
                for(let i=0;i<n;i++)spawn(s,'normal');
            }
            step(player,.1,false);step(ai,.1,true);finish();
            if((ended?battleOutcome():'live')!==expected)throw Error(expected);
            const before=JSON.stringify(localStorage);
            finish();
            if(JSON.stringify(localStorage)!==before)throw Error('repeated reward');
            if(ended)close();
        }
        for(const [a,b,outcome] of [['won','won','draw'],['won','lost','win'],['lost','won','loss'],
                                    ['won','live','win'],['live','won','loss']]){
            player.status=a;ai.status=b;
            if(battleOutcome()!==outcome)throw Error(a+' '+b);
        }
        return 'PASS 4 engine outcomes, duplicate finish, 5 victory combinations'
    }"""))
    assert not errors,errors
    b.close()
