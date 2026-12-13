"""Check ingredient fallback and existing artwork in /play/ recipe details."""
import shutil
import sys

from playwright.sync_api import sync_playwright


def verify(page, url, lab):
    page.goto(url + ('&' if '?' in url else '?') + 'recipeLab=' + str(int(lab)))
    page.wait_for_selector('#boot', state='detached')
    page.evaluate("beginGame('solo');if(modal)close();playing=false;render()")
    assert page.evaluate("""lab => {
        if (RECIPE_LAB !== lab) return false;
        if (!summonPreview(dish('friedEgg'), 3).includes('완성 요리')) return false;
        if (summonPreview(guardians[0], 3) !== '') return false;
        for (const recipe of RECIPE_POOL) {
            if (!dishArt(recipe).includes('recipeIngredientPreview')) continue;
            for(let grade=1;grade<=9;grade++){
                const html=summonPreview(recipe,grade);
                if(!html.includes('재료 미리보기') || !html.includes(dishArt(recipe))) return false;
            }
        }
        return true;
    }""", lab)
    for width, height in [(568, 320), (844, 390)]:
        page.set_viewport_size(dict(width=width, height=height))
        for index in range(45, 49):
            recipe_id = f'ex{index}'
            page.evaluate("""id => {
                const recipe=dish(id);
                player.hand=recipe.need.slice();
                activeRecipe=id;
                $('detailsButton').onclick();
            }""", recipe_id)
            preview = page.locator('#dialog .summonPreview')
            assert preview.is_visible() and preview.inner_text().strip() == '재료 미리보기', recipe_id
            assert preview.locator('.recipeIngredientPreview > span').count() == 5
            assert page.evaluate(" $('dialog').scrollWidth <= $('dialog').clientWidth + 1")
            page.locator('#dialog .options button').first.tap()
            assert page.evaluate('!modal')
            page.evaluate("id=>{player.board[0]=makeUnit(dish(id),3,0);selected=0;$('inspect').onclick()}",recipe_id)
            # 12-14 cooking-mon detail card: the unit card always shows the art (borrowed G-form art when the
            # recipe has none) plus a chip for every ingredient, instead of the old '재료 미리보기' strip.
            assert page.evaluate("""id=>{const t=$('dialog').innerText;return modal&&dish(id).need.every(i=>t.includes(M[i][0]))}""",recipe_id), recipe_id
            page.evaluate('close()')
        print(f'lab={lab}, {width}x{height}, ex45–48 OK', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page(viewport={'width':844,'height':390}, has_touch=True)
        page.set_default_timeout(5000)
        page.add_init_script("localStorage.setItem('nyamnyam.play.tutorial.v1','done')")
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        for lab in (False, True):
            verify(page, sys.argv[1], lab)
        assert not errors, errors
        browser.close()
