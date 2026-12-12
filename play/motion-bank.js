// Presentation only. Simulation owns targeting, damage, and whether a skill fired.
globalThis.motionBank=(()=>{
 const groups=new Map(),owners=new Map(),effects=new Set();
 let generation=0;
 const key=(id,skill='')=>id+':'+(skill?'skill:'+skill:'basic');
 const root=new URL('motions/',document.baseURI);
 const types=['body','idle','summon','projectile','impact','persistent'];
 const ready=(async()=>{
  const response=await fetch(new URL('ASSET_MANIFEST.json',root),{cache:'no-cache'});
  if(!response.ok)throw Error('manifest');
  const manifest=await response.json(),pending=new Map();
  if(manifest.version!==1||!Array.isArray(manifest.clips))throw Error('version');
  for(const c of manifest.clips){
   const {characterId:id,attackId,skillId,component,src,frames,fps,hitFrame,releaseFrame}=c;
   const k=key(id,skillId);
   const group=pending.get(k)||Object.create(null);
   if(!Array.isArray(c.pivot)||c.pivot.length!==2||!c.pivot.every(x=>Number.isFinite(x)&&x>=0&&x<=1)||
      !Number.isInteger(c.revision)||c.revision<1||!/^[a-f0-9]{64}$/.test(c.sha256)||
      !types.includes(component)||group[component]||attackId!==(skillId?'skill':'basic')||
      !/^[a-zA-Z0-9_-]+\.webp$/.test(src)||!Number.isInteger(frames)||frames<1||frames>32||
      !Number.isInteger(hitFrame)||!Number.isInteger(releaseFrame)||releaseFrame<0||releaseFrame>hitFrame||hitFrame>=frames||
      !(fps>=1&&fps<=60)||!Array.isArray(c.required))throw Error(k);
   group[component]=c;pending.set(k,group);
  }
  for(const [k,g] of pending){
   const clips=Object.values(g);
   if(clips.some(c=>c.required.some(t=>!types.includes(t)||!g[t])||c.revision!==clips[0].revision))throw Error(k);
   groups.set(k,{clips:g});
  }
  return groups.size;
 })().catch(e=>{groups.clear();console.warn('Motion fallback',e.message);return 0});
 async function decode(c){
  const url=new URL(c.src,root);url.searchParams.set('v',c.sha256);
  const res=await fetch(url);
  if(!res.ok)throw Error(c.src);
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
  if(!g.loading)g.loading=Promise.all(Object.values(g.clips).map(decode))
   .then(()=>{g.loaded=true}).catch(e=>console.warn('Motion fallback',e.message));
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
  if(!c||effects.size>=36)return;
  const el=tile(c,$('enemies'));
  position(el,c,x,y,Math.min(72,grids[0].offsetWidth));frame(el,c,0);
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
 function sync(s,pending,motion){
  if(!motion){clear();return}
  if(!groups.size)return;
  for(const f of effects){
   const n=(s.time-f.time)*f.c.fps;
   if(n<0||n>=f.c.frames){f.el.remove();effects.delete(f)}
   else frame(f.el,f.c,n);
  }
  for(const o of owners.values())if(s.board[o.i]!==o.u||!o.sprite.isConnected)remove(o);
  for(let i=0;i<s.board.length;i++){
   const u=s.board[i];if(!u)continue;
   const basic=get(u.id),skill=EXTRA_MAP.get(u.id)?.skill;
   if(skill)get(u.id,skill);
   const p=pending?.get(i),hit=p?.uid===u.uid?p:null;
   let o=owners.get(i);
   if(hit){
    if(o)remove(o);
    const action=(hit.skill&&get(u.id,hit.skill))||basic;
    if(!action)continue;
    if(enhancedFeedback()){
     effect(action.impact,hit.x,hit.y,s.time);
     effect(action.persistent,hit.x,hit.y,s.time);
    }
    o={u,i,action,start:s.time,left:hit.x<unitCenter(i)[0]};
   }
   let c=o?.action.body,n=c?(s.time-o.start)*c.fps+c.hitFrame:Infinity;
   if(!hit&&n>= (c?.frames||0)){
    // Wind up only regular attacks or deterministic per-shot skills.
    // Conditional procs wait for the confirmed event from extraSkill.
    const next=!tutorialActive&&['burn','chain','area','pierce','zone','mark'].includes(skill)&&
     (RECIPE_LAB||ROYAL_RECIPE_IDS.has(u.id))&&get(u.id,skill)||basic;
    const body=next?.body;
    const prep=body&&u.cd>0&&u.cd<=body.hitFrame/body.fps&&!strategyFrozen(s,u);
    const target=prep&&s.enemies.filter(e=>e.hp>0&&inUnitRange(i,u,e)).reduce((a,b)=>{
     if(!a)return b;
     if(dish(u.id).role==='보스'&&(a.type==='boss')!==(b.type==='boss'))return b.type==='boss'?b:a;
     return b.d>a.d?b:a;
    },null);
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
    o.el?.remove();o.c=c;o.el=tile(c,grids[i]);
    o.sprite=sprite;o.visibility??=sprite.style.visibility;sprite.style.visibility='hidden';
    owners.set(i,o);
   }
   const size=Math.max(1,sprite.offsetHeight||grids[i].offsetHeight*.7);
   position(o.el,c,50,50+42*size/Math.max(1,grids[i].offsetHeight),size);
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
