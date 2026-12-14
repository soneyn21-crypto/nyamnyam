// Presentation only. Simulation owns targeting, damage, and whether a skill fired.
globalThis.motionBank=(()=>{
 const groups=new Map(),owners=new Map(),effects=new Set();
 let generation=0;
 const key=(id,skill='')=>id+':'+(skill?'skill:'+skill:'basic');
 const root=new URL('motions/',document.baseURI);
 const types=['body','idle','summon','projectile','impact','persistent'];
 // Reject a malformed action as a unit. An unrelated delivery must not
 // disable every character already on the board.
 function validate(rows){
  const g=Object.create(null),first=rows[0];
  for(const c of rows){
   const {attackId,skillId,component,src,frames,fps,hitFrame,releaseFrame,frameSize}=c;
   if(!Array.isArray(c.pivot)||c.pivot.length!==2||!c.pivot.every(x=>Number.isFinite(x)&&x>=0&&x<=1)||
      !Number.isSafeInteger(c.revision)||c.revision<1||c.revision!==first.revision||
      typeof c.sha256!=='string'||!/^[a-f0-9]{64}$/.test(c.sha256)||
      !types.includes(component)||g[component]||attackId!==(skillId?'skill':'basic')||
      typeof src!=='string'||!/^[a-zA-Z0-9_-]+\.webp$/.test(src)||
      !Number.isInteger(frameSize)||frameSize<16||frameSize>512||frameSize*frames>16383||
      !Number.isInteger(frames)||frames<1||frames>32||
      !Number.isInteger(hitFrame)||!Number.isInteger(releaseFrame)||releaseFrame<0||releaseFrame>hitFrame||hitFrame>=frames||
      !Number.isFinite(fps)||fps<1||fps>60||!Array.isArray(c.required)||!c.required.length||
      new Set(c.required).size!==c.required.length)return;
   g[component]=c;
  }
  if(rows.every(c=>c.required.every(t=>types.includes(t)&&g[t])))return g;
 }
 async function request(url){
  for(let attempt=0;attempt<2;attempt++){
   let res;
   try{res=await fetch(url,{cache:'no-cache',signal:globalThis.AbortSignal?.timeout?.(8000)})}
   catch(e){if(attempt)throw e;continue}
   if(res.ok)return res;
   if(res.status<500||attempt)throw Error('HTTP '+res.status);
  }
 }
 const ready=(async()=>{
  const response=await request(new URL('ASSET_MANIFEST.json',root));
  const manifest=await response.json(),pending=new Map();
  if(manifest.version!==1||!Array.isArray(manifest.clips))throw Error('version');
  for(const c of manifest.clips){
   if(typeof c?.characterId!=='string'||!/^[a-zA-Z0-9_-]+$/.test(c.characterId)||
      typeof c.skillId!=='string'||!/^([a-zA-Z][a-zA-Z0-9_]*)?$/.test(c.skillId)){
    console.warn('Motion fallback','invalid identifier');continue;
   }
   const k=key(c.characterId,c.skillId);
   if(!pending.has(k))pending.set(k,[]);
   pending.get(k).push(c);
  }
  for(const [k,rows] of pending){
   const clips=validate(rows);
   if(clips)groups.set(k,{clips});
   else console.warn('Motion fallback',k);
  }
  return groups.size;
 })().catch(e=>{groups.clear();console.warn('Motion fallback',e.message);return 0});
 async function decode(c){
  const url=new URL(c.src,root);url.searchParams.set('v',c.sha256);
  const res=await request(url);
  const bytes=await res.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  if(Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')!==c.sha256)throw Error('strip checksum');
  const img=new Image();img.src=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
  try{
   await img.decode();
   if(img.naturalHeight!==c.frameSize||img.naturalWidth!==c.frameSize*c.frames)throw Error('strip size');
   c.image=img;
  }catch(e){URL.revokeObjectURL(img.src);throw e}
 }
 function get(id,skill=''){
  const g=groups.get(key(id,skill));
  if(!g)return;
  if(!g.loading){
   const clips=Object.values(g.clips);
   g.loading=Promise.allSettled(clips.map(decode)).then(results=>{
    const failure=results.find(r=>r.status==='rejected');
    if(!failure){g.loaded=true;return}
    for(const c of clips)if(c.image){URL.revokeObjectURL(c.image.src);delete c.image}
    console.warn('Motion fallback',key(id,skill),failure.reason?.message);
   });
  }
  if(g.loaded)return g.clips;
 }
 function tile(c,parent){
  const el=document.createElement('span');
  el.dataset.motion=c.component;el.dataset.character=c.characterId;el.dataset.skill=c.skillId;
  el.setAttribute('aria-hidden','true');
  el.style.cssText='position:absolute;display:block;pointer-events:none;image-rendering:pixelated;z-index:6;background-repeat:no-repeat;';
  el.style.backgroundImage='url('+c.image.src+')';el.style.backgroundSize=(100*c.frames)+'% 100%';
  parent.append(el);return el;
 }
 function frame(el,c,i){
  i=Math.min(c.frames-1,Math.max(0,Math.floor(i)));
  if(el.dataset.frame===String(i))return;
  el.dataset.frame=i;el.style.backgroundPositionX=(100*i/Math.max(1,c.frames-1))+'%';
 }
 function position(el,c,x,y,size){
  Object.assign(el.style,{imageRendering:size*devicePixelRatio<c.frameSize?'auto':'pixelated',left:x+'%',top:y+'%',width:size+'px',height:size+'px',
   translate:(-100*c.pivot[0])+'% '+(-100*c.pivot[1])+'%'});
 }
 function effect(c,x,y,time){
  if(!c)return;
  const fast=typeof speed!=='undefined'&&speed===3&&player?.enemies.length>=60;
  if(effects.size>=(fast&&c.component!=='summon'?2:36))return;
  if(!effectSize)effectSize=Math.min(72,grids[0].offsetWidth);
  const el=tile(c,$('enemies'));
  position(el,c,x,y,effectSize);frame(el,c,0);
  effects.add({el,c,time});
 }
 function remove(o){
  o.el?.remove();o.shot?.remove();
  if(o.sprite)o.sprite.style.visibility=o.visibility;
  owners.delete(o.i);
 }
 function clear(){
  generation++;
  for(const o of owners.values())remove(o);
  for(const f of effects)f.el.remove();
  effects.clear();
 }
 // A queued pose may also reach the HUD after its simulation tick.
 // Keep event identity out of saves and leave the generic FX queue intact.
 const presented=new WeakSet();
 // Replaced sprites have new keys. Reuse measurements until the grid or viewport resizes.
 let sizes=new WeakMap(),effectSize=0;
 const invalidate=()=>{sizes=new WeakMap();effectSize=0};
 new ResizeObserver(invalidate).observe(document.getElementById('grid'));
 addEventListener('resize',invalidate);
 function sync(s,pending,motion,betweenPaints=false){
  if(!motion){clear();return}
  if(!groups.size)return;
  for(const f of effects){
   const n=(s.time-f.time)*f.c.fps;
   if(n<0||n>=f.c.frames){f.el.remove();effects.delete(f)}
   else frame(f.el,f.c,n);
  }
  for(const o of owners.values())if(s.board[o.i]!==o.u||!o.sprite.isConnected)remove(o);
  if(!betweenPaints)for(let i=0;i<s.board.length;i++){
   const unit=s.board[i];
   if(!unit||(!groups.has(key(unit.id))&&!groups.has(key(unit.id,EXTRA_MAP.get(unit.id)?.skill))))continue;
   const sprite=grids[i].querySelector('.food .piece,.food .recipeIngredientPreview')||grids[i].querySelector('.food');
   if(sprite&&!sizes.has(sprite))sizes.set(sprite,[sprite.offsetHeight,grids[i].offsetHeight]);
  }
  for(let i=0;i<s.board.length;i++){
   const u=s.board[i];if(!u)continue;
   const basic=get(u.id),skill=EXTRA_MAP.get(u.id)?.skill;
   if(skill)get(u.id,skill);
   const p=pending?.get(i),hit=p?.uid===u.uid&&!presented.has(p)?p:null;
   let o=owners.get(i);
   if(hit){
    const action=(hit.skill&&get(u.id,hit.skill))||basic;
    if(!action){if(o)remove(o);continue}
    presented.add(hit);
    // Keep the wind-up tile on contact, but retire its projectile.
    if(o&&o.c===action.body){o.shot?.remove();o.shot=null}
    else if(o){remove(o);o=null}
    if(enhancedFeedback()){
     effect(action.impact,hit.x,hit.y,s.time);
     effect(action.persistent,hit.x,hit.y,s.time);
    }
    o??={u,i};
    o.action=action;o.start=s.time;o.left=hit.x<unitCenter(i)[0];
   }
   let c=o?.action.body,n=c?(s.time-o.start)*c.fps+c.hitFrame:Infinity;
   if(!hit&&n>= (c?.frames||0)){
    // Wind up only regular attacks or deterministic per-shot skills.
    // Conditional procs wait for the confirmed event from extraSkill.
    const next=!tutorialActive&&['burn','chain','area','pierce','zone','mark'].includes(skill)&&
     (RECIPE_LAB||ROYAL_RECIPE_IDS.has(u.id))&&get(u.id,skill)||basic;
    const body=next?.body;
    const prep=body&&u.cd>0&&u.cd<=body.hitFrame/body.fps&&!strategyFrozen(s,u);
    let target=null;
    if(prep){
     const [x,y]=unitCenter(i),r2=unitRange(u)**2+1e-8,boss=dish(u.id).role==='보스';
     for(const e of s.enemies){
      if(e.hp<=0)continue;
      const [ex,ey]=pos(e.d);
      if((x-ex)**2+(y-ey)**2>r2)continue;
      if(!target||(boss&&(e.type==='boss')!==(target.type==='boss')?e.type==='boss':e.d>target.d))target=e;
     }
    }
    c=target?body:basic?.idle;
    if(!c){if(o)remove(o);continue}
    if(!o)o={u,i,action:{},start:s.time};
    o.action={};o.left=target&&pos(target.d)[0]<unitCenter(i)[0];
    n=target?body.hitFrame-u.cd*body.fps:s.time*c.fps%c.frames;
    const shot=next?.projectile;
    if(target&&shot&&n>=body.releaseFrame&&enhancedFeedback()){
     const [x,y]=unitCenter(i),[tx,ty]=pos(target.d);
     const t=(n-body.releaseFrame)/Math.max(1,body.hitFrame-body.releaseFrame);
     o.shot??=tile(shot,$('enemies'));
     position(o.shot,shot,x+(tx-x)*t,y+(ty-y)*t,24);frame(o.shot,shot,t*shot.frames);
    }else{o.shot?.remove();o.shot=null}
   }
   if(!c)continue;
   const sprite=grids[i].querySelector('.food .piece,.food .recipeIngredientPreview')||grids[i].querySelector('.food');
   if(!sprite){remove(o);continue}
   if(o.c!==c){
    o.el?.remove();o.c=c;o.el=tile(c,grids[i]);o.size=null;
    o.sprite=sprite;o.visibility??=sprite.style.visibility;sprite.style.visibility='hidden';
    owners.set(i,o);
   }
   const [height,cell]=sizes.get(sprite)||[sprite.offsetHeight,grids[i].offsetHeight];
   const size=Math.max(1,height||cell*.7);
   if(o.size!==size||o.cell!==cell){
    position(o.el,c,50,50+42*size/Math.max(1,cell),size);
    o.size=size;o.cell=cell;
   }
   o.el.style.transform=o.left?'scaleX(-1)':'none';frame(o.el,c,n);
  }
 }
 function summon(s,i,u){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!enhancedFeedback())return;
  const epoch=generation,time=s.time;
  ready.then(async()=>{
   const g=groups.get(key(u.id));
   if(!g?.clips.summon)return;
   get(u.id);
   await g.loading;
   if(epoch===generation&&g.loaded&&s===player&&s.board[i]===u&&s.time-time<.4)
    effect(g.clips.summon,...unitCenter(i),s.time);
  });
 }
 return {ready,get,clear,sync,summon};
})();
