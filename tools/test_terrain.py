"""Pass the /play/ URL as argv[1]. Check all worlds and the garden skin."""
import shutil
from playwright.sync_api import sync_playwright
if __package__:
    from .play_ui_smoke import URL
else:
    from play_ui_smoke import URL


def check(page, width, height):
    page.set_viewport_size(dict(width=width,height=height))
    if width < height:
        # card-fit + D7(세로 기본): 세로 화면도 그대로 플레이하므로 회전 안내(#rotateNotice)는 숨겨져 있어야 한다.
        page.wait_for_selector('#rotateNotice',state='hidden')
        page.wait_for_selector('#field')
        return
    page.wait_for_selector('#field')
    baseline = None
    for world in range(11):
        result = page.evaluate("""world => {
            player.stageNo=world||2;
            document.body.dataset.stage=player.stageNo;
            if(world) delete document.body.dataset.fieldSkin;
            else document.body.dataset.fieldSkin='garden';
            paintStageEdges(player.stageNo,3,'solo');
            render();
            const terrain=document.querySelector('#field .stageTerrain>div');
            const paint=getComputedStyle(terrain,'::before');
            if(!paint.backgroundSize.includes('px')||getComputedStyle(terrain).pointerEvents!=='none')
                throw Error('terrain missing or blocking input');
            return grids.map(cell=>{
                const r=cell.getBoundingClientRect();
                if(!cell.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
                    throw Error('unreachable cell');
                return [r.x,r.y,r.width,r.height];
            });
        }""",world)
        assert len(result)==20
        if baseline is None:
            baseline=result
        assert result==baseline,(width,height,world)
    print(f'{width}x{height} 11 maps OK')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        page=browser.new_page(has_touch=True,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        page.goto(URL)
        page.wait_for_selector('#boot',state='detached')
        page.evaluate("beginGame('solo');if(modal)close();render()")
        for size in [(568,320),(844,390),(915,412),(1280,720),(390,844),(844,390)]:
            check(page,*size)
        assert not errors,errors
        browser.close()
