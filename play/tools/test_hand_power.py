"""python play/tools/test_hand_power.py URL [screenshot-directory]"""
from pathlib import Path
import shutil
import sys

from playwright.sync_api import sync_playwright


CHECK = """()=>{
    if(modal)close();
    const hands=[[0,1,2,4,5],[1,0,4,1,7],[0,3,1,3,0],[0,3,0,1,0],
        [7,0,1,10,3],[3,4,5,12,13],[1,0,1,0,1],[7,7,0,7,7],
        [14,3,5,12,17],[8,8,8,8,8],[0,3,1,2,10],[0,0,3,1,10],
        [3,3,5,12,17],[3,12,3,12,3],[15,16,17,0,10]];
    const issues=[];
    hands.forEach((hand,i)=>{
        player.hand=hand; render();
        const expected=[1,2,3,4,5,6,7,8,9,10,2,5,6,7,9][i];
        for(const el of [$('summary'),$('cook'),$('wave').parentElement,$('battleCue').parentElement]){
            if(+el.dataset.power!==expected)issues.push([rankKey(hand),el.id,el.dataset.power,expected]);
        }
        if(document.querySelector('#summary .handMeter i').style.width!==expected*10+'%')issues.push('meter');
        for(const el of document.querySelectorAll('#summary,#summary .rankline,#summary .handTags,#summary>div:last-child,#cook,#reroll,#exchange,#slots .slot .food,#pokerChaseActions button')){
            if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1||
               el.getBoundingClientRect().bottom>innerHeight)issues.push([rankKey(hand),el.id||el.className]);
        }
    });
    player.hand=hands[innerWidth===568?7:innerWidth===844?8:9];render();
    return issues;
}"""


def capture(page, name):
    if len(sys.argv)>2:
        page.wait_for_timeout(500)
        page.screenshot(path=Path(sys.argv[2])/f'power-{name}.png')


def run(page):
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.add_init_script("""window.stdTurnInTest=true;
        localStorage.setItem('nyamnyam.play.stageUnlock.v1','7');
        localStorage.setItem('nyamnyam.play.helper.v1','off');
        localStorage.setItem('nyamnyam.play.tutorial.v1','done')""")
    page.goto(sys.argv[1],wait_until='domcontentloaded')
    page.wait_for_selector('#boot',state='detached')
    page.evaluate("""()=>{
        beginGame('solo');if(modal)close();playing=true;
        player.coins=50;player.exchangeCoupon=0;player.levelNo=1;render();
        window.cues=0;
        const ui=combatAudio.ui;
        combatAudio.ui=function(file,...args){
            if(file==='../s/boss_stomp.mp3')cues++;
            return ui.call(this,file,...args);
        };
    }""")
    for w,h in [(568,320),(844,390),(1280,590)]:
        page.set_viewport_size(dict(width=w,height=h))
        issues=page.evaluate(CHECK)
        assert not issues, (w,issues)
        capture(page,w)
        page.evaluate('()=>{player.hand=[0,0,1,1,2];render();chooseMaterial(false,4,false,0,0)}')
        capture(page,f'{w}-exchange')
        assert page.evaluate("""()=>{
            const choices=[...document.querySelectorAll('.exchangeChoice')];
            return choices.length>0 && choices.every(el=>
                el.querySelector('.handMeter i').style.width===el.dataset.power*10+'%' &&
                el.querySelector('.exRank').textContent.includes('▲')===(+el.dataset.power>3)) &&
                [...document.querySelectorAll('.exchangeChoice,.exHead,.exRes,.exRank,.recipeDelta,.exNow')]
                .every(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1);
        }"""),w
        print(w,'hand and exchange passed')
    transitions=page.evaluate("""async()=>{
        const state=()=>[+$('summary').dataset.power,cues,
            document.querySelector('#summary .handMeter i').getAnimations().length];
        document.querySelector('.exchangeGuideChoice').click();
        const results=[state()],saved=drawMat;
        try {
            for(const id of [2,0]){
                drawMat=()=>id;
                player.hold=[0,1,2,3];player.rerollCount=0;player.exchanged=false;
                render();$('reroll').click();
                await new Promise(resolve=>{
                    const done=()=>document.querySelector('.rollWindow')?requestAnimationFrame(done):resolve();
                    done();
                });
                results.push(state());
            }
        } finally {drawMat=saved}
        return results;
    }""")
    assert transitions==[[7,1,1],[3,1,0],[7,2,1]],transitions
    page.evaluate("()=>{player.hand=[0,0,0,0,0];player.hold=[];render();cookSelected(activeRecipe)}")
    assert page.evaluate("""()=>document.querySelector('.summonScene')?.dataset.power==='10'
        && $('battleCue').parentElement.dataset.power===$('summary').dataset.power""")
    capture(page,'summon')
    assert not errors,errors
    print('upgrade, downgrade and summon passed')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        run(browser.new_page(viewport=dict(width=915,height=412),has_touch=True))
        browser.close()
