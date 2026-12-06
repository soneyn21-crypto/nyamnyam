# v105 시뮬레이션: 한 브라우저에서 여러 씨앗을 차례로. 신수 등장 세부 분류 포함.
# 인자: JSON {url, tier:{...}, seeds:[...], max, fg:{조절값 덮어쓰기}, ver, name, out}
from playwright.sync_api import sync_playwright
import json,sys
cfg=json.loads(sys.argv[1])
JS=r"""async(cfg)=>{
 seedGR(cfg.seed);let bs=(cfg.seed*2654435761)>>>0;const BR=()=>{bs=(bs*1664525+1013904223)>>>0;return bs/4294967296};
 if(cfg.fresh){M=defMeta()}else{M=Object.assign(defMeta(),JSON.parse(window.__M0))}
 M.tut=1;M.autoPS=true;M.autoCraft=cfg.ac||'ask';M.goal=null;M.heroJob='pat';
 if(cfg.meta){M.un=UD.filter(u=>u.g<=(cfg.maxg!=null?cfg.maxg:(cfg.all?8:4))).map(u=>u.id);M.un.forEach(k=>M.lv[k]=cfg.meta);const h=cfg.hero||0;M.hero={atk:h,spd:Math.min(30,h),crit:Math.min(25,h),hatk:h,coin:Math.min(20,h),en:Math.min(20,h)}}
 window.__un0=M.un.slice();if(cfg.fg&&typeof FGC!=='undefined')for(const k in cfg.fg){if(typeof cfg.fg[k]==='object'&&!Array.isArray(cfg.fg[k]))Object.assign(FGC[k],cfg.fg[k]);else FGC[k]=cfg.fg[k]}
 if(cfg.board&&typeof BOARD_CFG!=='undefined')Object.assign(BOARD_CFG,cfg.board);if(cfg.fin&&typeof FIN_CFG!=='undefined'){if(cfg.fin.on!=null)FIN_CFG.on=cfg.fin.on;if(cfg.fin.boss!=null)FIN_CFG.cfg.bossFraction=cfg.fin.boss;if(cfg.fin.len){M.finLen=cfg.fin.len}if(typeof FINM!=='undefined')FINM=null}if(cfg.life!=null&&typeof LIFE==='function')LIFE().finDone=cfg.life;hide();__D.newRun(1);__D.play();if(cfg.speed){speed=cfg.speed}if(cfg.fc){SPEED_CFG.fruitComp=cfg.fc}const G=__G();G.cnt=0;G.auto=true;
 const pickGoal=()=>{if(!cfg.goal)return;const L=RECIPES.filter(r=>recipeOK(r)&&!r.hid&&U[r.k].g===cfg.goal&&!G.cells.some(c=>c&&c.k===r.k));if(L.length)M.goal=L[Math.floor(BR()*L.length)].k};pickGoal();
 const ev=[],src={v:'other'};const wrapS=(n,tag)=>{const o=window[n];if(typeof o!=='function')return;window[n]=function(){const p=src.v;src.v=tag;try{return o.apply(this,arguments)}finally{src.v=p}}};
 wrapS('craftFree','craft');wrapS('craft','craft');wrapS('fgFire','gauge');wrapS('summon','summon');wrapS('dyeUnit','dye');
 const born=new WeakMap();let life=[];const _pu=window.putUnit;window.putUnit=function(i,k,q){const r=_pu.apply(this,arguments);const u=U[k];if(u&&u.g>=5){const c=G.cells[(typeof r==='number'&&r>=0)?r:i];if(c&&typeof c==='object')born.set(c,{t:T0(),g:u.g,k});ev.push({r:G.r,g:u.g,k,s:src.v})}return r};
 let simT=0;const T0=()=>simT;
 const src2={fruit:0};const X={jack:0,combo:0,comboCoin:0,cannon:0,cannonN:0,gtk0:M.tk.g};{const oj=SFX.jack;SFX.jack=function(){X.jack++;return oj&&oj.apply(this,arguments)};const oc=window.comboHit;if(oc)window.comboHit=function(){const c0=G.coins;X.combo++;const r=oc.apply(this,arguments);X.comboCoin+=G.coins-c0;return r};const oh=window.hurt;window.hurt=function(m,d,u,q,cn){if(cn===true&&m){X.cannon+=Math.min(d,Math.max(0,m.hp));X.cannonN++}return oh.apply(this,arguments)}}const wrapC=(n)=>{const o=window[n];window[n]=function(){const c0=G.coins;const r=o.apply(this,arguments);src2.fruit+=G.coins-c0;return r}};wrapC('mergeFruit');
 let consumed=0;const _cr=window.craftFree;window.craftFree=function(r,av){const u=canCraftFree(r,av);if(u)u.forEach(i=>{const c=G.cells[i];if(c&&U[c.k].g>=5){consumed++;const b=born.get(c);if(b)life.push(simT-b.t)}});return _cr.apply(this,arguments)};
 let t=0,dropT=0,actT=0,samples=0,full=0,blocked=0,rich=0,myOn=0,myMax=0;const spent={sum:0};
 const _sm=window.summon;window.summon=function(){const c0=G.coins;const r=_sm.apply(this,arguments);spent.sum+=c0-G.coins;return r};
 let earned=0,prevC=G.coins;let _cv=G.coins,inc=0;try{Object.defineProperty(G,'coins',{get(){return _cv},set(v){if(v>_cv)inc+=v-_cv;_cv=v},configurable:true})}catch(e){}
 while(state==='play'&&t<cfg.max){
  for(let k=0;k<15;k++){update(1/30);t+=1/30;simT=t;if(state!=='play')break}
  if(state!=='play')break;
  dropT-=.5;if(dropT<=0&&!G.sorting&&!G.blend){dropT=1.2;const same=G.fruits.filter(f=>f.t===G.next).sort((a,b)=>(a.y-a.r)-(b.y-b.r))[0];G.aimX=same&&BR()<.3?same.x:JL+20+BR()*(JR-JL-40);dropFruit()}
  actT-=.5;if(actT<=0){actT=1;if(cfg.goal&&(!goalRecipe()||G.cells.some(c=>c&&c.k===M.goal)))pickGoal();if(!G.auto){G.auto=true;G.autoT=0;G.autoSkip=RECIPES.filter(r=>recipeOK(r)&&canCraft(r)).map(r=>r.k)}}
  samples++;const filled=occMap().filter(x=>x>=0).length;const n5=G.cells.filter(c=>c&&U[c.k].g>=5).length;myOn+=n5;myMax=Math.max(myMax,n5);
  if(filled>=NC()){full++;if(!mergeCount()&&!G.cells.some(c=>c&&U[c.k].g<=2))blocked++;if(G.coins>=sumCost()*3)rich++}
 }
 G.cells.forEach(c=>{if(c&&U[c.k].g>=5){const b=born.get(c);if(b)life.push(simT-b.t)}});
 const d=G.dmgBy||{},tot=Object.values(d).reduce((a,b)=>a+b,0)||1;let myD=0;for(const k in d)if(U[k].g>=5)myD+=d[k];let gD=0,lowD=0;for(const k in d){if(typeof shapeOf==='function'){const sh=shapeOf(k);if(sh[0]*sh[1]>1)gD+=d[k]}if(U[k].g<=4)lowD+=d[k]}
 const byG={},bySrc={},kinds={};ev.forEach(e=>{byG[e.g]=(byG[e.g]||0)+1;bySrc[e.s]=(bySrc[e.s]||0)+1;kinds[e.k]=(kinds[e.k]||0)+1});
 const top=Object.entries(d).sort((a,b)=>b[1]-a[1]);
 return {end:G.r,t:Math.round(t),myth:ev.length,byG,bySrc,distinct:Object.keys(kinds).length,dup:ev.length-Object.keys(kinds).length,consumed,firstMyth:ev.length?ev[0].r:null,
  firstByG:Object.fromEntries([5,6,7,8].map(g=>[g,(ev.find(e=>e.g===g)||{}).r||null])),avgOn:+(myOn/samples).toFixed(2),maxOn:myMax,avgLife:life.length?Math.round(life.reduce((a,b)=>a+b,0)/life.length):null,
  mythDmg:+(myD/tot*100).toFixed(1),full:+(full/samples*100).toFixed(1),blocked:+(blocked/samples*100).toFixed(1),rich:+(rich/samples*100).toFixed(1),
  fruitCoin:Math.round(src2.fruit),incomeAll:Math.round(inc),merges:G.st.merges||0,kills:G.kills||0,fruitPct:inc?+(src2.fruit/inc*100).toFixed(1):null,sumSpend:Math.round(spent.sum),coinsLeft:Math.round(G.coins),bosses:G.st.bosses,crafts:G.st.crafts||0,
  top1:top.length?+(top[0][1]/tot*100).toFixed(1):0,top3:+(top.slice(0,3).reduce((a,x)=>a+x[1],0)/tot*100).toFixed(1),pearl:Math.round(Math.max(0,G.r-1)*6+Math.pow(Math.max(0,G.r-1),1.25)),
  r10:null,giantDmg:+(gD/tot*100).toFixed(1),lowDmg:+(lowD/tot*100).toFixed(1),cells:typeof NC==='function'?NC():20,waitMax:window.__wmax||0,jack:X.jack,combo:X.combo,comboCoin:Math.round(X.comboCoin),cannon:Math.round(X.cannon),cannonN:X.cannonN,gtk:G.st.gtk||0,basket:G.basketN||0,finN:G.st.fin||0,finKills:G.st.finKills||0,finBossKill:G.st.finBK||0,finBossDmg:Math.round(G.st.finBD||0),finPauseSec:+(G.st.finPT||0).toFixed(1),tkN:G.st.tk||0,gems:G.st.gems||0,newCards:M.un.filter(k=>!window.__un0.includes(k)).map(k=>k+':g'+U[k].g)}}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for seed in cfg['seeds']:
        pg=b.new_page(viewport={'width':390,'height':844});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
        pg.goto(cfg['url']);pg.wait_for_timeout(2500)
        try:pg.get_by_text('주형').last.click(timeout=2500)
        except:pass
        pg.wait_for_timeout(500)
        pg.evaluate("()=>{window.__M0=JSON.stringify(__D.M());window.SFX&&Object.keys(SFX).forEach(k=>SFX[k]=()=>0);window.toast=()=>0;window.banner=()=>0;window.bgm=()=>0;window.saveMeta=()=>0;window.saveRun=()=>0}")
        c=dict(cfg['tier']);c.update(seed=seed,max=cfg['max'],fg=cfg.get('fg'),ac=cfg.get('ac','auto'),goal=cfg.get('goal'),speed=cfg.get('speed'),fc=cfg.get('fc'),board=cfg.get('board'),fin=cfg.get('fin'),life=cfg.get('life'))
        try:r=pg.evaluate(JS,c)
        except Exception as e:r={'err':str(e)[:200]}
        r.update(speed=cfg.get('speed',1),name=cfg['name'],ver=cfg['ver'],seed=seed,errs=errs[:2])
        open(cfg['out'],'a').write(json.dumps(r,ensure_ascii=False)+'\n');pg.close()
    b.close()
