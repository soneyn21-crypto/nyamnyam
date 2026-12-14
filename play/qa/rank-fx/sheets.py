"""Render the 15 sheets from a local play/ URL in an isolated browser."""
import io
from pathlib import Path
from shutil import which
import sys

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

cases=[
('high','1,1,1,1,1',[0,1,2,3,4]),
('steps','fourStep',[0,3,2,10,1]),
('pair','2,1,1,1',[1,1,2,3,4]),
('two','2,2,1',[8,8,2,2,0]),
('run','straight',[7,1,3,10,0]),
('rails','pairStraight',[0,0,3,1,10]),
('trio','3,1,1',[2,2,2,0,1]),
('vortex','flush',[3,4,5,12,17]),
('wings','pairFlush',[3,3,5,12,17]),
('house','3,2',[5,5,5,1,1]),
('seal','fullFlush',[3,3,3,5,5]),
('quad','4,1',[1,1,1,1,3]),
('slash','straightFlush',[14,3,5,12,17]),
('nova','5',[9]*5),
('royal','royal',[15,16,17,0,10])]

# Freeze only the capture page. The live clock and skip path are tested in check.py.
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(viewport={"width": 915, "height": 412})
    page.goto(sys.argv[1], wait_until="domcontentloaded", timeout=90000)
    page.wait_for_selector("#boot", state="detached", timeout=60000)
    page.evaluate("""async()=>{
      await document.fonts.ready;
      window.stdRankFxInTest=true;
      player=state(803);
      tutorialActive=ended=paused=modal=playing=false;
      $('homeScreen').hidden=true;
      render();
      speed=3;
      window.setTimeout=window.requestAnimationFrame=()=>0;
      document.getElementById('tutorialGuide')?.remove();
    }""")
    assert set(page.evaluate('stdRankFx.keys')) == {k for _, k, _ in cases}
    for slug, key, hand in cases:
        ms = page.evaluate("""([key,hand])=>{
          if(rankKey(hand)!==key||!stdRankFx(key,false,hand))throw Error(key);
          const root=document.querySelector('.rfx');
          if(root.querySelectorAll('.rf-card').length!==5)throw Error('cards');
          window.anims=root.getAnimations({subtree:true});
          for(const a of anims)a.pause();
          return root.getAnimations()[0].effect.getTiming().duration;
        }""", [key, hand])
        t0 = max(50, round(ms * .45 - 525))
        sheet = Image.new("RGB", (1830, 4 * 442), "#141126")
        draw = ImageDraw.Draw(sheet)
        for j in range(8):
            t = t0 + j * 150
            page.evaluate("t=>{for(const a of anims)a.currentTime=t}", t)
            img = Image.open(io.BytesIO(page.screenshot(timeout=60000)))
            x, y = j % 2 * 915, j // 2 * 442
            sheet.paste(img, (x, y + 30))
            label = f"{slug.upper()}     {j+1} / 8      +{t/1000:.3f} s    "
            draw.text((x+12, y+6), label + ("END" if t >= ms else ""), fill="#ffe399", font_size=16)
        sheet.save(Path(__file__).with_name(slug + ".webp"), quality=92, method=1)
    browser.close()
