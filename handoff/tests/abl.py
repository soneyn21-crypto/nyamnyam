from playwright.sync_api import sync_playwright
import json,sys
cases={'기준':"",'탈것·날개 없음':"M.eqMt=null;M.eqWg=null;",'캐릭터 숨김':"window.drawHero=()=>0;",'이펙트 숨김':"window.drawFx=()=>0;",'가벼운 이펙트':"M.lowfx=true;",'유닛 숨김':"window.drawUnits=()=>0;",'간식통 숨김':"window.drawPuzzle=()=>0;"}
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,js in cases.items():
        ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2);pg=ctx.new_page()
        pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(2500);pg.get_by_text('주형').last.click();pg.wait_for_timeout(2000)
        pg.evaluate("()=>{const M=__D.M();M.tut=1;applyGfx('mid');fit();hide();__D.newRun(60);__D.play();const G=__G();['u63','u64','u65','u62','u59','u58','u57','u55','u45','u42','u41','u23','u53','u60','u61','u56'].forEach((k,i)=>{try{putUnit(i,k,1)}catch(e){}});G.wt=99;for(let i=0;i<40;i++){const m=mkMon('bean',9e12,22,40);m.p=40+i*14;G.mons.push(m)}for(let i=0;i<30;i++){G.fruits.push({t:i%7,x:40+(i*37)%320,y:560+Math.floor(i/9)*30,vx:0,vy:0,r:FD[i%7].r,age:2,ov:0,sq:0})}"+js+"}")
        pg.wait_for_timeout(2500)
        r=pg.evaluate("""()=>new Promise(res=>{const od=draw;const ds=[];window.draw=function(){const a=performance.now();od();cx.getImageData(0,0,1,1);ds.push(performance.now()-a)};let n=0;const t0=performance.now();function f(t){n++;if(n%40===0)for(let i=0;i<4;i++)castSkill(Math.floor(Math.random()*16));if(t-t0<5000)requestAnimationFrame(f);else{ds.sort((a,b)=>a-b);res([n/5,+ds[ds.length>>1].toFixed(1)])}}requestAnimationFrame(f)})""")
        print(name,'fps',r[0],'draw+flush ms',r[1]);ctx.close()
    b.close()
