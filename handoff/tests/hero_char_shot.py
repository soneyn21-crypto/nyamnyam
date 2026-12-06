from playwright.sync_api import sync_playwright
import re
U='http://localhost:8768/beta/index.html'
with sync_playwright() as p:
    b=p.chromium.launch()
    for tag,strip in [('old',1),('new',0)]:
        pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=3)
        if strip:pg.route('**/beta/index.html',lambda rt:rt.fulfill(body=re.sub(r'<script>window.AOVR=.*?</script>','',rt.fetch().text()),content_type='text/html'))
        pg.goto(U);pg.wait_for_timeout(2500)
        try:pg.get_by_text('주형').last.click(timeout=2500)
        except:pass
        pg.wait_for_timeout(800);pg.evaluate("()=>{M.tut=1;M.heroSex='m';M.heroJob='pat';hide();heroPanel()}");pg.wait_for_timeout(1500)
        pg.screenshot(path=f'/tmp/hc_{tag}.png');pg.close()
    b.close()
from PIL import Image
a,c=Image.open('/tmp/hc_old.png'),Image.open('/tmp/hc_new.png');box=(0,0,a.width,int(a.height*.45))
a,c=a.crop(box),c.crop(box);S=Image.new('RGB',(a.width*2+20,a.height),'white');S.paste(a,(0,0));S.paste(c,(a.width+20,0));S.thumbnail((1900,1200));S.save('/tmp/hc_cmp.png')
