# 자동 플레이 시뮬레이션 (헤드리스, 실제 game.js 로직 그대로 update 호출)
from playwright.sync_api import sync_playwright
import json,sys
cfg=json.loads(sys.argv[1])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto('http://localhost:8765/index.html');pg.wait_for_timeout(3000)
    r=pg.evaluate("""async(cfg)=>{
     if(cfg.fresh){M=defMeta();}
     M.tut=1;M.autoPS=true;M.autoCraft=cfg.ac||'ask';M.goal=null;M.heroJob=cfg.job||'pat';if(cfg.meta){M.un=UD.filter(u=>u.g<=(cfg.all?8:4)).map(u=>u.id);M.un.forEach(k=>M.lv[k]=cfg.meta);M.hero={atk:cfg.hero||0,spd:Math.min(30,cfg.hero||0),crit:Math.min(25,cfg.hero||0),hatk:cfg.hero||0,coin:Math.min(20,cfg.hero||0),en:Math.min(20,cfg.hero||0)}}
     hide();__D.newRun(cfg.start||1);__D.play();
     window.SFX&&Object.keys(SFX).forEach(k=>SFX[k]=()=>0);window.toast=()=>0;window.banner=()=>0;window.bgm=()=>0;window.saveMeta=()=>0;window.saveRun=()=>0;
     const G=__G();G.cnt=0;window.__my=0;window.__fg=0;window.__dy=0;const _pu=window.putUnit;window.putUnit=function(i,k,q){if(U[k]&&U[k].g>=5)__my++;return _pu.apply(this,arguments)};const _ff=window.fgFire;window.fgFire=function(){__fg++;return _ff.apply(this,arguments)};const _dy=window.dyeUnit;window.dyeUnit=function(){__dy++;return _dy.apply(this,arguments)};const pickGoal=()=>{if(!cfg.goal)return;const L=RECIPES.filter(r=>recipeOK(r)&&!r.hid&&U[r.k].g===cfg.goal&&!G.cells.some(c=>c&&c.k===r.k));if(L.length)M.goal=L[Math.floor(Math.random()*L.length)].k};pickGoal();let myOn=0,myMax=0;G.auto=!!cfg.auto;let t=0,dropT=0,actT=0,log=[],lastR=G.r,t0=performance.now(),autoOff=0,fullBlocked=0,fullSamples=0,samples=0,craftAvail=0,crafted=0,richIdle=0,upTime=0,uT=0;
     const rs={};
     while(state==='play'&&t<cfg.max){
      const a0=performance.now();for(let k=0;k<15;k++){update(1/30);t+=1/30;if(state!=='play')break}uT+=performance.now()-a0;
      if(state!=='play')break;
      dropT-=.5;if(dropT<=0&&!G.sorting&&!G.blend){dropT=cfg.drop;const same=G.fruits.filter(f=>f.t===G.next).sort((a,b)=>(a.y-a.r)-(b.y-b.r))[0];G.aimX=same&&Math.random()<cfg.skill?same.x:JL+20+Math.random()*(JR-JL-40);dropFruit()}
      actT-=.5;if(actT<=0){actT=cfg.act;
       if(cfg.goal&&(!goalRecipe()||G.cells.some(c=>c&&c.k===M.goal)))pickGoal();if(cfg.auto&&!G.auto){autoOff++;G.auto=true;G.autoT=0;G.autoSkip=RECIPES.filter(r=>recipeOK(r)&&canCraft(r)).map(r=>r.k)}
       if(!cfg.auto){let n=0;while((G.coins>=sumCost()||mergeCount())&&n++<8){const e=G.cells.some(c=>!c);smartSum();if(!e&&!G.cells.some(c=>!c))break}}
       const cr=RECIPES.filter(rc=>recipeOK(rc)&&canCraft(rc));if(cr.length){craftAvail++;if(cfg.craft){craft(cr[0]);crafted++}}}
      samples++;{const n5=G.cells.filter(c=>c&&U[c.k].g>=5).length;myOn+=n5;myMax=Math.max(myMax,n5)}const filled=G.cells.filter(c=>c).length;if(filled===20){fullSamples++;if(!mergeCount()&&!G.cells.some(c=>U[c.k].g<=2))fullBlocked++}
      if(filled===20&&G.coins>=sumCost()*3)richIdle++;
      if(G.r!==lastR){lastR=G.r;if(G.r%cfg.every===0||G.r<=3)log.push({r:G.r,t:Math.round(t),coins:Math.round(G.coins),cost:sumCost(),fill:filled,g:G.cells.filter(c=>c).map(c=>U[c.k].g).sort().join(''),mw:monWeight(),pow:battlePower(),fr:G.fruits.length})}
      if(performance.now()-t0>cfg.wall*1000)break}
     return {fast:G.st.fast||0,myth:__my,fgFires:__fg,dyes:__dy,mythAvgOnBoard:+(myOn/samples).toFixed(2),mythMax:myMax,crafts:G.st.crafts||0,end:G.r,t:Math.round(t),state,log,autoOff,fullPct:Math.round(fullSamples/samples*100),blockedPct:Math.round(fullBlocked/samples*100),richIdlePct:Math.round(richIdle/samples*100),craftAvail,crafted,st:G.st,kills:G.kills,msPerUpdate:+(uT/(t*30)).toFixed(3),dmgTop:Object.entries(G.dmgBy||{}).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>U[k].n+':'+U[k].g)}}""",cfg)
    r['errs']=errs[:3];r['name']=cfg['name'];print(json.dumps(r,ensure_ascii=False));b.close()
