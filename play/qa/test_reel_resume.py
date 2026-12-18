"""Play the production chapter viewer with delayed images, no remote requests."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width":568, "height":320})
    pending = []
    page.route("**/*", lambda r: pending.append(r) if not pending else r.fulfill(path=root/"art/folio/1.webp",content_type="image/webp"))
    page.set_content('<base href="https://test.invalid/">')
    page.add_style_tag(content=".filmLine{width:300px;font:18px sans-serif}")
    page.add_script_tag(path=root / "cinema.js")
    page.evaluate("""()=>{
      window.chapterArt=()=> 'world.webp';
      window.mark=null;
      window.openReel=()=>showChapterFilm('01 사흘 치의 빵',['첫 줄','둘째 줄','마지막 줄'],
        0,'wax',null,mark, pos=>window.mark=pos);
      openReel()
    }""")
    line = page.locator(".filmLine")
    page.wait_for_timeout(3500)
    assert pending and line.inner_text() == "첫 줄"
    pending[0].fulfill(path=root/"art/folio/1.webp",content_type="image/webp")
    page.wait_for_function("document.querySelector('.filmLine').innerText==='둘째 줄'")
    page.click("footer button:nth-child(2)")
    assert page.evaluate("mark") == {"para":1, "start":0}
    page.click(".filmSkip")
    page.wait_for_selector("dialog",state="detached")
    page.evaluate("openReel()")
    assert line.inner_text() == "둘째 줄"
    page.click(".filmRestart")
    assert line.inner_text() == "첫 줄" and page.evaluate("mark") is None
    for _ in range(3):
        page.click("footer button:last-child")
    page.wait_for_selector("dialog",state="detached")
    assert page.evaluate("mark") is None
    print("PASS delayed art, automatic advance, resume, restart and completion")
    browser.close()
