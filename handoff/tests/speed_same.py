# 배속 판정 동일성: 같은 씨앗·간식 없이, 같은 게임 시간 동안 1·2·3배속 결과 비교
from playwright.sync_api import sync_playwright
import json
R=[]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500)
    try:pg.get_by_text('주형').last.click(timeout=2500)
    except:pass
    pg.wait_for_timeout(600)
    for seed in [3,11,29]:
        res={}
        for sp in [1,2,3]:
            res[sp]=pg.evaluate("""([seed,sp])=>{const M0=JSON.stringify(__D.M());if(!window.__M0)window.__M0=JSON.stringify(M);M=JSON.parse(window.__M0);eqDirty();M.tut=1;M.autoPS=true;M.autoCraft='auto';M.un=UD.filter(u=>u.g<=6).map(u=>u.id);M.un.forEach(k=>M.lv[k]=12);
              seedGR(seed);hide();__D.newRun(1);__D.play();speed=sp;const G=__G();G.auto=true;G.coins=3000;let ls=0;const ol=window.logicStep;window.logicStep=function(d){ls++;return ol(d)};const N=30*240;
              for(let f=0;f<N*2&&state==='play'&&ls<N;f++){speed=Math.min(sp,N-ls);update(1/30)}window.logicStep=ol;
              const out={r:G.r,kills:G.kills,coins:Math.round(G.coins),mons:G.mons.length,hp:Math.round(G.mons.reduce((a,m)=>a+Math.max(0,m.hp),0)),cells:G.cells.map(c=>c?c.k:'').join(','),st:state};
              state='home';return out}""",[seed,sp])
        same=res[1]==res[2]==res[3]
        print(seed,'같음' if same else '다름',{k:{x:res[k][x] for x in ['r','kills','coins','mons','hp']} for k in res})
        R.append({'seed':seed,'same':same,'res':res})
    b.close()
json.dump(R,open('/home/claude/diag/speed_same.json','w'),ensure_ascii=False,indent=1)
print('전체 동일' if all(x['same'] for x in R) else '차이 있음')
