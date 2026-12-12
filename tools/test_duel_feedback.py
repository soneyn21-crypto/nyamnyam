"""Validate hit deduplication, motion preferences and terminal rendering using fixed snapshots."""
import asyncio
from shutil import which
from playwright.async_api import async_playwright
from duel_lab import serve


async def test():
    async with async_playwright() as pw:
        browser=await pw.chromium.launch(executable_path=which('chromium'))
        runner,base=await serve(browser)
        try:
            for width,height,reduced in [(568,320,True),(844,390,False),(360,740,False)]:
                p=await browser.new_page(viewport={'width':width,'height':height},has_touch=True,
                                         reduced_motion='reduce' if reduced else 'no-preference')
                await p.goto(base)
                await p.evaluate('document.fonts.ready')
                measured=await p.evaluate("""()=>{
                    const side={units:Array(20).fill(null),unitNames:Array(20).fill(null),enemies:0,
                                mobs:[],kills:112,cooks:30,merges:20,bossKills:1,peakEnemies:25,hits:[]};
                    const view={me:side,other:side,unitIds:Array(20).fill(null),time:10,tick:100,
                        coins:20,pairs:[],hold:[],methods:[],jokers:[],started:true};
                    const count=()=>document.querySelectorAll('#meHits .duelImpact').length;
                    const hit=id=>({id,cell:0,at:10,x:50,y:50,grade:3,kind:'광역'});
                    side.hits=[hit(1)];
                    render(view);
                    if(count())throw Error('history replay');
                    side.hits=[hit(2)];
                    render(view);render(view);
                    if(count()!==1)throw Error('duplicate impact');
                    const animation=getComputedStyle(document.querySelector('.duelImpact')).animationName;
                    side.hits=Array.from({length:20},(_,i)=>hit(i+3));
                    render(view);
                    const peak=count();
                    window.fixture=view;
                    return {animation,peak}
                }""")
                assert measured['peak']==(2 if reduced else 6)
                assert (measured['animation']=='none')==reduced
                await p.wait_for_function("!document.querySelector('.duelImpact')")
                await p.evaluate("""()=>{
                    render(window.fixture);
                    if(document.querySelector('.duelImpact'))throw Error('expired hit replay');
                    for(const reason of ['cleared','overflow','overtime','disconnect','leave','engine','cancelled']){
                        const outcome=['engine','cancelled'].includes(reason)?'cancelled':'win';
                        render({...window.fixture,outcome,reason});
                        const panel=document.querySelector('#duelResult');
                        if(!document.querySelector('#duelReason').textContent||
                           panel.scrollWidth>panel.clientWidth+1||panel.scrollHeight>panel.clientHeight+1||
                           document.querySelector('#again').getBoundingClientRect().bottom>innerHeight+1)
                            throw Error('clipped '+reason);
                    }
                }""")
                print('PASS',width,height,measured,'deduplication, expiration and 7 result reasons')
                await p.close()
        finally:
            await runner.cleanup()
            await browser.close()


if __name__=='__main__':asyncio.run(test())
