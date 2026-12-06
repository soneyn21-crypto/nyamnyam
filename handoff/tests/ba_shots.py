# 변경 전(공개 v103)·후(실험판 v105) 화면 비교 캡처
from playwright.sync_api import sync_playwright
import os
OUT='/home/claude/diag/ba';os.makedirs(OUT,exist_ok=True)
SC=[('card_u23',"()=>{hide();cardPanel('u23','codex')}"),('card_u59',"()=>{hide();cardPanel('u59','codex')}"),
    ('hero_st',"()=>{hide();heroPanel('st')}"),('hero_eq',"()=>{hide();M.eqSel=EQS[0].id;heroPanel('eq')}"),('hero_pet',"()=>{hide();heroPanel('pet')}"),('hero_mt',"()=>{hide();heroPanel('mt')}"),
    ('stats',"()=>{hide();if(typeof statsPanel==='function')statsPanel();else home()}"),('home',"()=>{hide();home()}"),('gacha',"()=>{hide();gachaPanel()}")]
def prep(pg,url):
    pg.goto(url);pg.wait_for_timeout(2600)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(900)
    # 같은 조건: 장비 비교가 보이게 예비 장비 몇 개 넣기(저장 안 함)
    pg.evaluate("""()=>{M.tut=1;window.saveMeta=()=>0;eqInv();const s=EQS[0].id;if(!M.inv.some(i=>i.s===s&&i.u!==M.eq[s])){for(let g=2;g<6;g++)M.inv.push({u:'t'+g+Date.now(),s,g,lv:g,sub:null})}M.pearl=Math.max(M.pearl,500000);M.hero=M.hero||{}}""")
with sync_playwright() as p:
    b=p.chromium.launch()
    for tag,url in [('before','http://localhost:8768/index.html'),('after','http://localhost:8768/beta/index.html')]:
        pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
        prep(pg,url)
        for nm,js in SC:
            try:pg.evaluate(js)
            except Exception as e:errs.append(nm+':'+str(e)[:80])
            pg.wait_for_timeout(900);pg.screenshot(path=f'{OUT}/{tag}_{nm}.png')
        print(tag,errs);pg.close()
    b.close()
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',28,index=1) if os.path.exists('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc') else None
for nm,_ in SC:
    a=Image.open(f'{OUT}/before_{nm}.png');c=Image.open(f'{OUT}/after_{nm}.png');S=Image.new('RGB',(a.width*2+30,a.height+50),'white');S.paste(a,(0,50));S.paste(c,(a.width+30,50));d=ImageDraw.Draw(S)
    d.text((10,8),'변경 전 (공개 v103)',fill=(90,60,40),font=F);d.text((a.width+40,8),'변경 후 (실험판 v105)',fill=(120,50,200),font=F);S.save(f'{OUT}/cmp_{nm}.png')
print('ok')
