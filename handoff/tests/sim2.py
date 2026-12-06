# 성장 단계별 자동 플레이 (예전/새 코드 공통). 인자: JSON 설정 (url 포함)
from playwright.sync_api import sync_playwright
import json,sys
cfg=json.loads(sys.argv[1])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    pg.goto(cfg['url']);pg.wait_for_timeout(3000)
    r=pg.evaluate("""async(cfg)=>{
     let s=(cfg.seed||1)>>>0;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
     if(cfg.fresh){M=defMeta()}
     M.tut=1;M.autoPS=true;M.autoCraft=cfg.ac||'ask';M.goal=null;M.heroJob='pat';
     if(cfg.meta){M.un=UD.filter(u=>u.g<=(cfg.all?8:4)).map(u=>u.id);M.un.forEach(k=>M.lv[k]=cfg.meta);const h=cfg.hero||0;M.hero={atk:h,spd:Math.min(30,h),crit:Math.min(25,h),hatk:h,coin:Math.min(20,h),en:Math.min(20,h)}}
     hide();__D.newRun(1);__D.play();
     window.SFX&&Object.keys(SFX).forEach(k=>SFX[k]=()=>0);window.toast=()=>0;window.banner=()=>0;window.bgm=()=>0;window.saveMeta=()=>0;window.saveRun=()=>0;
     const G=__G();G.cnt=0;G.auto=true;
     const src={fruit:0,sum:0,craft:0,forge:0};const wrap=(n,k,neg)=>{const o=window[n];if(typeof o!=='function')return;window[n]=function(){const c0=G.coins;const r=o.apply(this,arguments);src[k]+=G.coins-c0;return r}};
     wrap('mergeFruit','fruit');wrap('summon','sum');wrap('craft','craft');wrap('craftFree','craft');wrap('dyeUnit','forge');wrap('fgAdd','forge');
     let my=0,myFirst=null,legFirst=null;const _pu=window.putUnit;window.putUnit=function(i,k,q){if(U[k]&&U[k].g>=5){my++;if(myFirst==null)myFirst=G.r}if(U[k]&&U[k].g===4&&legFirst==null)legFirst=G.r;return _pu.apply(this,arguments)};
     let earned=0,lastC=G.coins;let t=0,dropT=0,actT=0,samples=0,full=0,blocked=0,rich=0,bossSeen=0,lastR=G.r;const rt={};
     while(state==='play'&&t<cfg.max){
      for(let k=0;k<15;k++){update(1/30);t+=1/30;if(state!=='play')break}
      if(state!=='play')break;
      dropT-=.5;if(dropT<=0&&!G.sorting&&!G.blend){dropT=cfg.drop;const same=G.fruits.filter(f=>f.t===G.next).sort((a,b)=>(a.y-a.r)-(b.y-b.r))[0];G.aimX=same&&Math.random()<cfg.skill?same.x:JL+20+Math.random()*(JR-JL-40);dropFruit()}
      actT-=.5;if(actT<=0){actT=1;if(!G.auto){G.auto=true;G.autoT=0;G.autoSkip=RECIPES.filter(r=>recipeOK(r)&&canCraft(r)).map(r=>r.k)}}
      samples++;const filled=G.cells.filter(c=>c).length;if(filled===20){full++;if(!mergeCount()&&!G.cells.some(c=>U[c.k].g<=2))blocked++;if(G.coins>=sumCost()*3)rich++}
      if(G.r!==lastR){if(isBoss(lastR))bossSeen++;lastR=G.r;rt[G.r]=Math.round(t)}
     }
     const d=G.dmgBy||{},tot=Object.values(d).reduce((a,b)=>a+b,0)||1,top=Object.entries(d).sort((a,b)=>b[1]-a[1]);
     const cl=Math.max(0,G.r-1);return {end:G.r,t:Math.round(t),dead:state!=='play',bosses:G.st.bosses,bossSeen,myth:my,mythFirst:myFirst,legFirst,crafts:G.st.crafts||0,
       full:+(full/samples*100).toFixed(1),blocked:+(blocked/samples*100).toFixed(1),rich:+(rich/samples*100).toFixed(1),
       fruitCoin:src.fruit,sumSpend:-src.sum,craftSpend:-src.craft,forgeSpend:-src.forge,coinsLeft:Math.round(G.coins),merges:G.st.merges,
       top1:top.length?+(top[0][1]/tot*100).toFixed(1):0,top1n:top.length?U[top[0][0]].n+'('+U[top[0][0]].g+')':'',top3:+((top.slice(0,3).reduce((a,x)=>a+x[1],0))/tot*100).toFixed(1),
       pearl:Math.round(cl*6+Math.pow(cl,1.25)),r10:rt[10],r50:rt[50],r100:rt[100],r150:rt[150],r200:rt[200]}}""",cfg)
    r.update(name=cfg['name'],ver=cfg['ver'],seed=cfg.get('seed'),errs=errs[:2]);print(json.dumps(r,ensure_ascii=False));b.close()
