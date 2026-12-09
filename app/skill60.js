/* T008 skill60 R02 (v22 compact HUD and safe legacy fallback). Load after core60.js and adaptive-controls.js. No game.js edits. */
(function (root) {
  'use strict';
  if (root.NyamSkill60) return;
  const api = root.NyamSkill60 = {version:'skill60-r2-thumb-r1', installed:false};
  const READY_AT=20, CD=9, RADIUS=90, MULT=1.8, STUN=.8, BOSS_STUN=.25;
  const runs=new WeakMap();
  const hud=root.NyamAdaptiveControls;
  if (!root.NyamCore60?.installed || !hud || typeof hud.refresh!=='function' ||
      typeof heroTick!=='function' || typeof heroDm!=='function' || typeof hurt!=='function' ||
      typeof ppos!=='function' || typeof targetable!=='function' || typeof myJob!=='function') {
    api.reason='core60/game/HUD dependencies missing'; return;
  }
  const oldTick=heroTick, oldRefresh=hud.refresh;
  let vfx=null, button=null, title=null, sub=null, arc=null, buttonRun=null, layoutApplied=null, layoutKey='';
  const moved=new Map();
  const doc=root.document;
  function run(){return typeof G!=='undefined'?G:null}
  function eligible(g=run()){
    return !!(g && root.NyamCore60.enabled!==false && g.c60 && !g.resumed && !g.daily && !g.bench &&
      (!g.mode||g.mode==='normal') && state==='play' && myJob().id==='pat');
  }
  function record(g){let s=runs.get(g);if(!s){s={readyAt:READY_AT,span:READY_AT,casts:0,busy:false,last:null};runs.set(g,s)}return s}
  function time(g){return Number.isFinite(g.ct)?Math.max(0,g.ct):0}
  function remaining(g=run()){return eligible(g)?Math.max(0,record(g).readyAt-time(g)):null}
  function blocked(g){return !eligible(g)||paused||doc.hidden||g.cnt>0||g.finPause||g.over||
    !!doc.getElementById('c60cards')||!!(typeof ov!=='undefined'&&ov&&ov.classList.contains('on'))||
    !!(typeof drag!=='undefined'&&drag)||!!(typeof aiming!=='undefined'&&aiming)||
    (typeof PID!=='undefined'&&PID!=null)||!!(typeof barDown!=='undefined'&&barDown)}
  function targets(g){return g.mons.filter(m=>m&&m.hp>0&&targetable(m))}
  function manualAvailable(g=run()){return !!(layoutApplied&&buttonRun===g&&button&&!button.hidden&&button.parentNode&&!button.parentNode.hidden)}
  function ready(){const g=run();return manualAvailable(g)&&!blocked(g)&&!record(g).busy&&remaining(g)<=1e-7&&targets(g).length>0}
  // 09 R2 files: full 4x2/8 frames, low 4x1/4 frames; non-loop, .8s full.
  // Start at impact reference (full frame 4 / low frame 2), not a delayed hit.
  const atlases=new Map();
  function preload(low){
    const mode=low?'low':'full';if(atlases.has(mode))return atlases.get(mode);
    if(typeof Image!=='function'||typeof IMRAW==='undefined'||typeof fxAnim!=='function')return null;
    const a={key:'skill60_aoe_'+mode,ready:false,rows:low?1:2,n:low?4:8};atlases.set(mode,a);
    const im=new Image();a.im=im;im.onload=()=>{a.ready=(im.naturalWidth||im.width)===1280&&(im.naturalHeight||im.height)===256*a.rows;if(a.ready)IMRAW[a.key]=im};im.onerror=()=>{a.ready=false};
    const path=(root.NYAM_SKILL60?.vfxBase||'assets/vfx-r2').replace(/\/$/,'')+'/manual_aoe_'+mode+'.webp';
    im.src=typeof av==='function'?av(path):path;
    return a;
  }
  function atlasEffect(payload){const a=preload(payload.lowfx);if(!a?.ready)return false;IMRAW[a.key]=a.im;const w=RADIUS*2;fxAnim(payload.x,payload.y,a.key,4,a.rows,a.n/2,w,w*256/320,.4,.5,a.n/2);return true}
  function effect(payload){
    let shown=false;
    try {const draw=vfx||root.NyamSkill60Vfx;if(typeof draw==='function')shown=draw(payload)===true}catch(e){console.warn('skill60 VFX fallback',e)}
    if(!shown){try{shown=atlasEffect(payload)}catch(e){console.warn('skill60 atlas fallback',e)}}
    if(!shown){try{if(typeof ring==='function')ring(payload.x,payload.y,'#ffb65a',RADIUS,.55,6,2);if(typeof sparks==='function')sparks(payload.x,payload.y,'#ffe5a2',payload.lowfx?2:16,180,3)}catch(e){console.warn('skill60 fallback VFX',e)}}
  }
  function cast(){
    const g=run();if(!ready())return false;
    const s=record(g),front=targets(g).sort((a,b)=>b.p-a.p)[0];if(!front)return false;
    const [x,y]=ppos(front.p),list=targets(g).filter(m=>{const [a,b]=ppos(m.p);return (a-x)**2+(b-y)**2<RADIUS*RADIUS});
    const dmg=heroDm()*MULT;if(!list.length||!Number.isFinite(dmg)||dmg<=0)return false;
    // Commit cooldown before hurt callbacks, so repeat taps/reentrant events cannot hit twice.
    s.busy=true;s.readyAt=time(g)+CD;s.span=CD;s.casts++;let hpLoss=0,hits=0,stuns=0;
    try{
      for(const m of list){if(run()!==g||state!=='play')break;if(m.hp<=0||!targetable(m))continue;
        const before=m.hp,shield=Number(m.shield)||0;hurt(m,dmg,null);
        const loss=Math.max(0,before-Math.max(0,m.hp));hpLoss+=loss;
        if(loss>0||shield>(Number(m.shield)||0)){hits++;if(m.hp>0){m.stun=Math.max(m.stun||0,m.boss?BOSS_STUN:STUN);stuns++}}
      }
      s.last={t:time(g),x,y,radius:RADIUS,damage:dmg,targets:list.length,hits,hpLoss,stuns};
      if(run()===g&&state==='play'){
        g.hsf=g.hsf||[0,0,0];g.hsf[1]=1;g.hskT=Math.max(g.hskT||0,.55);
        if(g.hs3)g.hs3[1]=CD;
        effect({x,y,radius:RADIUS,lowfx:!!(typeof M!=='undefined'&&M.lowfx),hits});
      }
      return true;
    }finally{s.busy=false}
  }
  // Original pat k1 is a closure inside heroTick. Mask that one automatic cooldown
  // for the synchronous call; leave basic shots, k0/k2 and energy skills unchanged.
  heroTick=function(dt){
    const g=run();if(!eligible(g))return oldTick.apply(this,arguments);
    const j=myJob();if(!g.hs3||g.hs3.job!==j.id){g.hs3=j.sk.map(s=>s.cd*.6);g.hs3.job=j.id}
    // If the new button cannot be placed, retain the original automatic skill.
    // A fallback cast's real cooldown carries across a return to a supported layout.
    if(!manualAvailable(g)){
      const before=g.hs3[1],result=oldTick.apply(this,arguments);
      if(run()===g&&g.hs3?.job===j.id&&before-dt<=0&&g.hs3[1]>0){
        const s=record(g),until=time(g)+g.hs3[1];if(until>s.readyAt){s.readyAt=until;s.span=g.hs3[1]}
      }
      return result;
    }
    const arr=g.hs3;arr[1]=1e9;
    try{return oldTick.apply(this,arguments)}finally{arr[1]=Math.max(0,record(g).readyAt-time(g));if(run()===g&&g.hs3!==arr&&g.hs3?.job===j.id)g.hs3[1]=arr[1]}
  };
  const rect=(x,y,width,height)=>({x,y,width,height});
  const right=r=>r.x+r.width, bottom=r=>r.y+r.height;
  const valid=r=>r&&[r.x,r.y,r.width,r.height].every(Number.isFinite)&&r.width>=44&&r.height>=44;
  // Only rearrange the existing operations region. Never cover the arena or status HUD.
  function plan(l){
    if(!l?.supported||!l.controls)return null;
    const c=l.controls,reg=l.regions||{},grip=l.handedControls?.mode==='grip';
    if(!['summon','skill','recipe','more'].every(k=>valid(c[k])))return null;
    const gap=8, secondary=48, hand=l.handedControls?.hand||l.hand||'right',left=hand==='left';
    const safe=l.safeBounds||l.viewport;
    const mirror=(r,box)=>rect(box.x+box.width-(r.x-box.x)-r.width,r.y,r.width,r.height);
    const row=(p,names,x,y,w,h)=>{const unit=(w-gap*(names.length-1))/names.length;names.forEach((k,i)=>p[k]=rect(x+i*(unit+gap),y,unit,h))};
    let p={};
    if(grip&&l.orientation==='landscape'){
      const dominant=left?reg.leftOperations:reg.rightOperations,other=left?reg.rightOperations:reg.leftOperations;
      if(!dominant||!other)return null;
      const base=Math.min(bottom(dominant),bottom(other)),sy=base-64,by=sy-gap-secondary;
      p.summon=rect(dominant.x,sy,dominant.width,64);
      p.skill60=rect(other.x,base-56,other.width,56);
      p.skill=rect(other.x,by,other.width,secondary);
      if(dominant.width>=2*secondary+gap)row(p,left?['more','recipe']:['recipe','more'],dominant.x,by,dominant.width,secondary);
      else{p.recipe=rect(dominant.x,by,dominant.width,secondary);p.more=rect(dominant.x,by-gap-secondary,dominant.width,secondary)}
      if(p.more.y<dominant.y||p.skill.y<other.y)return null;
    }else if(l.orientation==='landscape'){
      const o=reg.operations;if(!o)return null;
      const x=o.x+8,w=o.width-16,base=bottom(o)-8;
      // The two most frequent actions share the lowest row. No frequent control is
      // pushed upward just to keep a full-width summon button.
      const lowY=base-64,upperY=lowY-gap-secondary;
      const top=reg.tabbar?bottom(reg.tabbar)+gap:o.y+8;
      if((w-2*gap)/3<secondary||upperY<top+32+gap)return null;
      const sw=(w-gap)*.54,kw=w-gap-sw;
      p.summon=rect(x+kw+gap,lowY,sw,64);
      p.skill60=rect(x,lowY+4,kw,56);
      row(p,['recipe','skill','more'],x,upperY,w,secondary);
      if(left)for(const k of ['summon','skill60','recipe','skill','more'])p[k]=mirror(p[k],rect(x,0,w,1));
      p.info=rect(x,top,w,Math.min(160,upperY-gap-top));
    }else if(grip){
      const lo=[c.recipe,c.more].sort((a,b)=>a.x-b.x),x=lo[0].x,w=right(lo[1])-x;
      const y=Math.min(...lo.map(r=>r.y)),base=Math.max(bottom(c.summon),bottom(c.skill));
      if((w-2*gap)/3<secondary||base-56-y<secondary+gap)return null;
      p.summon=rect(c.summon.x,base-64,c.summon.width,64);p.skill60=rect(c.skill.x,base-56,c.skill.width,56);
      row(p,left?['more','skill','recipe']:['recipe','skill','more'],x,base-64-gap-secondary,w,secondary);
    }else{
      const o=reg.operations;if(!o)return null;
      const x=o.x+8,w=o.width-16,base=bottom(o)-8;
      if(w>=5*secondary+4*gap){
        const extra=w-5*secondary-4*gap,sw=secondary+extra*.55,kw=secondary+extra*.45;
        const entries=[['recipe',secondary,56],['skill',secondary,56],['more',secondary,56],['skill60',kw,56],['summon',sw,64]];
        let at=x;for(const [k,ww,hh] of entries){p[k]=rect(at,base-hh,ww,hh);at+=ww+gap}
      }else{
        const upper=base-64-gap-secondary,top=bottom(reg.operationsInfo)+gap;
        if(upper<top||(w-2*gap)/3<secondary)return null;
        const sw=(w-gap)*.54,kw=w-gap-sw;
        p.summon=rect(x+kw+gap,base-64,sw,64);p.skill60=rect(x,base-56,kw,56);
        row(p,['recipe','skill','more'],x,upper,w,secondary);
      }
      if(left)for(const k of ['summon','skill60','recipe','skill','more'])p[k]=mirror(p[k],rect(x,0,w,1));
    }
    const names=['summon','skill60','recipe','skill','more'];
    const all=names.map(k=>p[k]);
    if(!all.every(r=>valid(r)&&r.width>=48-1e-6&&r.height>=48-1e-6))return null;
    const inside=(r,o)=>!o||(r.x>=o.x-1e-6&&r.y>=o.y-1e-6&&right(r)<=right(o)+1e-6&&bottom(r)<=bottom(o)+1e-6);
    const disjoint=(a,b,g=0)=>right(a)+g<=b.x+1e-6||right(b)+g<=a.x+1e-6||bottom(a)+g<=b.y+1e-6||bottom(b)+g<=a.y+1e-6;
    for(let i=0;i<all.length;i++){
      if(!inside(all[i],safe)||!disjoint(all[i],reg.arena,0)||!disjoint(all[i],reg.hud,0))return null;
      if(grip&&l.orientation==='landscape'){if(!inside(all[i],reg.leftOperations)&&!inside(all[i],reg.rightOperations))return null}
      else if(reg.operations&&!inside(all[i],reg.operations))return null;
      for(let j=i+1;j<all.length;j++)if(!disjoint(all[i],all[j],gap))return null;
      for(const k of ['history','help','speed','pause'])if(c[k]&&!disjoint(all[i],c[k],gap))return null;
      if((p.info||reg.operationsInfo)&&!disjoint(all[i],p.info||reg.operationsInfo,gap))return null;
    }
    return p;
  }
  function restore(){for(const [el,props] of moved){for(const [k,v,priority] of props){if(v)el.style.setProperty(k,v,priority);else el.style.removeProperty(k)}}moved.clear();layoutApplied=null;layoutKey='';if(button)button.hidden=true;buttonRun=null;const layer=doc.getElementById('nyam_adaptive_controls');if(layer)layer.removeAttribute('data-skill60');}
  function place(el,r,remember=true){if(!el||!r)return;if(remember&&!moved.has(el))moved.set(el,['left','top','width','height'].map(k=>[k,el.style.getPropertyValue(k),el.style.getPropertyPriority(k)]));for(const [k,v] of Object.entries({left:r.x,top:r.y,width:r.width,height:r.height}))if(el.style.getPropertyValue(k)!==v+'px'||el.style.getPropertyPriority(k)!=='important')el.style.setProperty(k,v+'px','important')}
  function mount(layer){
    if(button&&button.parentNode===layer)return;
    button=doc.createElement('button');button.id='nyac_skill60';button.type='button';button.className='nyac-button nyac-skill60';
    const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');svg.classList.add('skill60-ring');
    function circle(stroke){const e=doc.createElementNS('http://www.w3.org/2000/svg','circle');for(const [k,v] of Object.entries({cx:16,cy:16,r:12,fill:'none',stroke,'stroke-width':3}))e.setAttribute(k,v);svg.appendChild(e);return e}
    circle('#bca7a0');arc=circle('currentColor');arc.setAttribute('stroke-linecap','round');arc.setAttribute('transform','rotate(-90 16 16)');arc.setAttribute('stroke-dasharray','75.398');
    title=doc.createElement('strong');title.className='nyac-button-title';title.textContent='광역 공격';sub=doc.createElement('small');sub.className='nyac-button-sub';button.append(svg,title,sub);
    button.addEventListener('click',e=>{e.stopPropagation();if(buttonRun===run()&&!button.hidden&&!button.disabled)cast();paint()});button.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()});layer.appendChild(button);
  }
  function paint(){if(!button||button.hidden)return;const g=run();if(!eligible(g)){button.hidden=true;button.disabled=true;return}const s=record(g),cd=remaining(g),ok=ready();const ratio=Math.max(0,Math.min(1,1-(cd||0)/s.span));arc.setAttribute('stroke-dashoffset',String(75.398*(1-ratio)));const label=cd>1e-7?Math.ceil(cd)+'초':ok?'사용 가능':'적 대기';if(sub.textContent!==label)sub.textContent=label;button.disabled=!ok;button.classList.toggle('nyac-ready',ok);button.setAttribute('aria-label','광역 공격 · '+sub.textContent);}
  hud.refresh=function(layout,force){
    const p=eligible()?plan(layout):null,key=p?JSON.stringify(p):'';
    if(layoutApplied&&key!==layoutKey)restore();
    const result=oldRefresh.apply(this,arguments),layer=doc.getElementById('nyam_adaptive_controls');
    if(!p||!layer||layer.hidden){if(layoutApplied)restore();return result}
    mount(layer);preload(!!(typeof M!=='undefined'&&M.lowfx));layer.setAttribute('data-skill60','1');buttonRun=run();button.hidden=false;
    for(const k of ['summon','recipe','skill','more'])place(doc.getElementById('nyac_'+k),p[k]);
    for(const k of ['history','help'])if(layout.controls[k])place(doc.getElementById('nyac_'+k),layout.controls[k]);
    if(p.info)place(layer.querySelector('.nyac-info'),p.info);place(button,p.skill60,false);button.classList.toggle('skill60-compact',p.skill60.width<80);title.textContent=p.skill60.width<80?'광역':'광역 공격';layoutApplied=p;layoutKey=key;paint();return result;
  };
  const css=doc.createElement('style');css.textContent=`
#nyam_adaptive_controls[data-skill60] #nyac_skill60{position:absolute;pointer-events:auto;display:grid;grid-template-columns:24px minmax(0,1fr);grid-template-rows:1fr 1fr;align-items:center;gap:0 3px;padding:3px 4px;min-width:44px;min-height:44px;background:linear-gradient(#f5eafa,#dfc6ed);color:#633c79;border:1px solid #b99bce;border-radius:11px;box-sizing:border-box}
#nyam_adaptive_controls #nyac_skill60[hidden]{display:none!important}
#nyam_adaptive_controls[data-skill60] #nyac_skill60 .skill60-ring{width:24px;height:24px;grid-column:1;grid-row:1 / span 2;pointer-events:none}
#nyam_adaptive_controls[data-skill60] #nyac_skill60 .nyac-button-title{grid-column:2;grid-row:1;font:750 12px/1.1 var(--ny-body,sans-serif);white-space:normal;word-break:keep-all;text-align:center}
#nyam_adaptive_controls[data-skill60] #nyac_skill60 .nyac-button-sub{grid-column:2;grid-row:2;font:600 11px/1.1 var(--ny-body,sans-serif);text-align:center}
#nyam_adaptive_controls[data-skill60] #nyac_skill60.nyac-ready{background:linear-gradient(#e7fff0,#b4dfca);border-color:#6da58e;color:#245e50;box-shadow:0 0 0 2px #73c19d inset}
#nyam_adaptive_controls[data-skill60] #nyac_skill60.skill60-compact{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1px;padding:2px}
#nyam_adaptive_controls[data-skill60] #nyac_skill60.skill60-compact .skill60-ring{width:16px;height:16px;flex:0 0 16px}
#nyam_adaptive_controls[data-skill60] #nyac_skill60.skill60-compact .nyac-button-title{font-size:11px;line-height:12px;white-space:nowrap}
#nyam_adaptive_controls[data-skill60] #nyac_skill60.skill60-compact .nyac-button-sub{font-size:10px;line-height:11px;white-space:nowrap}
#nyam_adaptive_controls[data-skill60] #nyac_skill60:disabled{opacity:.8;cursor:default}
#nyam_adaptive_controls[data-skill60] #nyac_skill{display:flex!important;gap:1px;padding:3px!important}
#nyam_adaptive_controls[data-skill60] #nyac_skill::before{display:none!important}
#nyam_adaptive_controls[data-skill60] #nyac_skill .nyac-button-title{font-size:11px!important;line-height:1.1!important;white-space:normal!important;word-break:keep-all}
#nyam_adaptive_controls[data-skill60] #nyac_skill .nyac-button-sub{font-size:10px!important}
`;
  doc.head.appendChild(css);
  Object.assign(api,{installed:true,ready,remaining,cast,active:eligible,manualAvailable,plan,registerVfx(fn){if(fn!==null&&typeof fn!=='function')throw TypeError('VFX callback');vfx=fn},inspect(){const g=run();if(!eligible(g))return{active:false};const s=record(g);return{active:true,t:time(g),remaining:remaining(g),manualAvailable:manualAvailable(g),ready:ready(),casts:s.casts,last:s.last&&{...s.last}}}});
})(typeof window!=='undefined'?window:globalThis);
