from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2);pg=ctx.new_page()
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(3000);pg.get_by_text('주형').last.click();pg.wait_for_timeout(2500)
    pg.evaluate("()=>{const M=__D.M();M.tut=1;applyGfx('mid');fit();hide();__D.newRun(60);__D.play();const G=__G();['u63','u64','u65','u62','u59','u58','u57','u55','u45','u42','u41','u23','u53','u60','u61','u56'].forEach((k,i)=>{try{putUnit(i,k,1)}catch(e){}});G.wt=99;for(let i=0;i<40;i++){const m=mkMon('bean',9e12,22,40);m.p=40+i*14;G.mons.push(m)}for(let i=0;i<30;i++){G.fruits.push({t:i%7,x:40+(i*37)%320,y:560+Math.floor(i/9)*30,vx:0,vy:0,r:FD[i%7].r,age:2,ov:0,sq:0})}}")
    pg.wait_for_timeout(3000)
    r=pg.evaluate("""()=>new Promise(res=>{const names=['drawBg','drawField','drawPath','drawUnits','drawMons','drawShots','drawPSFx','drawPuzzle','drawFx','drawCutin','drawUlt','drawBar','drawHud','drawHero','drawBossBar','drawLegend','drawPSkills','drawMinis','drawCoinFly'];const acc={};
      names.forEach(n=>{if(typeof window[n]!=='function')return;const o=window[n];acc[n]=0;window[n]=function(){const a=performance.now();try{return o.apply(this,arguments)}finally{acc[n]+=performance.now()-a}}});
      let n=0;const t0=performance.now();function f(t){n++;if(n%40===0)for(let i=0;i<4;i++)castSkill(Math.floor(Math.random()*16));if(t-t0<6000)requestAnimationFrame(f);else{const o={};for(const k in acc)o[k]=+(acc[k]/n).toFixed(1);o.frames=n;res(o)}}requestAnimationFrame(f)})""")
    print(json.dumps(r));b.close()
