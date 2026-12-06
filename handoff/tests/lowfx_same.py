# (v105d 수정: 게임 난수 seedGR 고정 — 이전엔 미고정이라 판마다 시작부터 달랐음)
# 저사양(가벼운 이펙트·낮은 화질)에서도 전투 판정·보상이 같은지: 같은 난수 씨앗, 연출 함수만 비활성화한 상태에서 두 설정 결과 비교
from playwright.sync_api import sync_playwright
import json
URL='http://localhost:8765/index.html'
def run(gfx,seed):
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page();pg.goto(URL);pg.wait_for_timeout(2500)
        try:pg.get_by_text('주형').last.click(timeout=3000)
        except:pass
        pg.wait_for_timeout(800)
        r=pg.evaluate("""([gfx,seed])=>{const M=__D.M();M.tut=1;M.autoPS=true;applyGfx(gfx==='lo2'?'lo':gfx);if(gfx==='lo2'){M.mute=true;M.vb=false;M.dmgNum=false;M.big=true;M.lowfx=true;MVFX_CFG.on=false;ULT_CFG.deco=false}let s=seed>>>0;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
          ['sparks','fx','txt','ring','bigFx','banner','toast','cutin','fxT','popFx','coinFly','drawCoinFly'].forEach(n=>{if(typeof window[n]==='function')window[n]=(...a)=>n==='fxT'?'fx_spark':undefined});window.SFX&&Object.keys(SFX).forEach(k=>SFX[k]=()=>0);window.saveMeta=()=>0;window.saveRun=()=>0;
          hide();seedGR(seed*7919+1);__D.newRun(1);__D.play();const G=__G();G.cnt=0;G.auto=true;M.autoCraft='auto';let t=0;while(state==='play'&&t<900){update(1/30);t+=1/30;if(Math.floor(t*30)%36===0&&G.dropCd<=0){G.aimX=60+Math.floor(Math.random()*280);dropFruit()}}
          const hp=G.mons.reduce((a,m)=>a+m.hp,0);return {r:G.r,kills:G.kills,coins:Math.round(G.coins),hp:Math.round(hp),cells:G.cells.map(c=>c?c.k+(c.st||1):'-').join(','),merges:G.st.merges,fruits:G.fruits.length,lowfx:M.lowfx,gq:M.gq}}""",[gfx,seed])
        b.close();return r
out=[]
for seed in [11,33,55]:
    a=run('hi',seed);c=run('lo',seed);d=run('lo2',seed);KK=['r','kills','coins','hp','cells','merges','fruits'];same=all(a[k]==c[k]==d[k] for k in KK)
    out.append((seed,same,a,c));print('씨앗',seed,'같음' if same else '다름',{k:(a[k],c[k],d[k]) for k in ['r','kills','coins','hp','merges'] })
json.dump(out,open('/home/claude/diag/lowfx_same.json','w'),ensure_ascii=False)
