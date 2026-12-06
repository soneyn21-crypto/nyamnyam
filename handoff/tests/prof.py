from playwright.sync_api import sync_playwright
import json,sys
thr=float(sys.argv[1]);dpr=float(sys.argv[2]);gfx=sys.argv[3]
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=dpr);pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(3000);pg.get_by_text('주형').last.click();pg.wait_for_timeout(2500)
    cdp=ctx.new_cdp_session(pg);cdp.send('Emulation.setCPUThrottlingRate',{'rate':thr})
    pg.evaluate("(g)=>{const M=__D.M();M.tut=1;applyGfx(g);fit();hide();__D.newRun(60);__D.play();const G=__G();['u63','u64','u65','u62','u59','u58','u57','u55','u45','u42','u41','u23','u53','u60','u61','u56'].forEach((k,i)=>{try{putUnit(i,k,1)}catch(e){}});G.wt=99;for(let i=0;i<40;i++){const m=mkMon(['bean','jelly2','choco'][i%3]||'bean',9e12,22,40);m.p=40+i*14;G.mons.push(m)}for(let i=0;i<30;i++){G.fruits.push({t:i%7,x:40+(i*37)%320,y:560+Math.floor(i/9)*30,vx:0,vy:0,r:FD[i%7].r,age:2,ov:0,sq:0})}}",gfx)
    pg.wait_for_timeout(4000)
    r=pg.evaluate("""()=>new Promise(res=>{const ou=update,od=draw;let us=[],ds=[],di=0;const oDI=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(){di++;return oDI.apply(this,arguments)};
      window.update=function(dt){const a=performance.now();ou(dt);us.push(performance.now()-a)};
      window.draw=function(){const a=performance.now();od();ds.push(performance.now()-a)};
      const fr=[];let l=performance.now(),t0=l,n=0,cast=0;function f(t){fr.push(t-l);l=t;n++;if(n%40===0){for(let i=0;i<4;i++)castSkill(Math.floor(Math.random()*16))}
        if(t-t0<8000)requestAnimationFrame(f);else{const q=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return +a[Math.floor(a.length*p)].toFixed(1)};
         res({fps:+(fr.length/8).toFixed(1),frame50:q(fr,.5),frame95:q(fr,.95),frame99:q(fr,.99),upd50:us.length?q(us,.5):-1,upd95:us.length?q(us,.95):-1,draw50:ds.length?q(ds,.5):-1,draw95:ds.length?q(ds,.95):-1,drawImgPerFrame:Math.round(di/fr.length),canvas:[document.querySelector('canvas').width,document.querySelector('canvas').height],fx:__G().fx.length})}}requestAnimationFrame(f)})""")
    r.update(thr=thr,dpr=dpr,gfx=gfx,errs=errs[:2]);print(json.dumps(r));b.close()
