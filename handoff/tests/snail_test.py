# 달팽이(회복 몬스터) 처치 후 부활 버그 검사: 전투 단계 밖에서 처치 → 다음 틱에 살아나면 실패
from playwright.sync_api import sync_playwright
import json,sys
URL=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('console',lambda m:errs.append('console:'+m.text[:150]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    pg.goto(URL);pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(500)
    r=pg.evaluate("""()=>{M.tut=1;hide();__D.newRun(1);__D.play();const G=__G();G.r=20;G.cells.fill(null);const rk=Object.keys(MT).find(k=>MT[k].regen);let n=0,kc=0;const ok0=window.kill;window.kill=function(m){kc++;return ok0.apply(this,arguments)};
      const out=[];for(let j=0;j<10;j++){spawnOne();const m=G.mons[G.mons.length-1];m.k=rk;m.t2=MT[rk];m.p=60+j*10;}
      const sn=G.mons.filter(m=>MT[m.k]&&MT[m.k].regen);const k0=G.kills,c0=G.coins;sn.forEach(m=>{m.psn=0;m.hp=0;kill(m)});for(let f=0;f<30;f++)update(1/30);
      window.kill=ok0;const alive=sn.filter(m=>G.mons.includes(m)&&m.hp>0).length;return {type:rk,snails:sn.length,revived:alive,killCalls:kc,killsDelta:G.kills-k0}}""")
    print(json.dumps(r,ensure_ascii=False),errs[:2])
    b.close()
