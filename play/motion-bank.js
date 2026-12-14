// Resolved by recipe ID. Illustration aliases share anatomy, not ingredient colors.
const unitFx=(()=>{
 const palettes={
  D:{"base":"#58213e","edge":"#ff532d","element":"fire"},
  R:{"base":"#b92824","edge":"#ff692b","element":"fire"},
  S:{"base":"#cf4534","edge":"#ff9974","element":"water"},
  G:{"base":"#28753d","edge":"#a3e853","element":"nature"},
  Y:{"base":"#ab560e","edge":"#ffca3b","element":"earth"},
  B:{"base":"#6d301e","edge":"#e79040","element":"earth"},
  V:{"base":"#512069","edge":"#c979ec","element":"magic"},
  W:{"base":"#b77242","edge":"#fff0bc","element":"holy"},
  O:{"base":"#c64d13","edge":"#ff942f","element":"fire"},
  P:{"base":"#a21f61","edge":"#ff85af","element":"magic"},
  I:{"base":"#146093","edge":"#73eaff","element":"ice"},
 };
 const rows={
  gJelly:"spirit P",
  gTiger:"claw I",
  gDragon:"breath D",
  gCloud:"charge W",
  ex01:"sword B",
  ex02:"magic G",
  ex03:"spear R",
  ex04:"dart I",
  ex05:"blunt R",
  ex06:"magic Y",
  ex07:"blunt Y",
  ex08:"magic/spirit W",
  ex09:"blunt G",
  ex10:"spirit R",
  ex11:"charge R",
  ex12:"magic W",
  ex13:"blunt/fist B",
  ex14:"blunt/fist W",
  ex15:"blunt Y",
  ex16:"blunt Y",
  ex17:"magic Y",
  ex18:"magic/gust G",
  ex19:"twin/spirit R",
  ex20:"blunt/charge O",
  ex21:"sword S",
  ex22:"magic/gust S",
  ex23:"magic S",
  ex24:"blunt S",
  ex25:"spear S",
  ex26:"magic S",
  ex27:"magic V",
  ex28:"blunt D",
  ex29:"magic V",
  ex30:"magic W",
  ex31:"magic V",
  ex32:"blunt/spirit B",
  ex33:"sword D",
  ex34:"magic/gust D",
  ex35:"blunt/spirit D",
  ex36:"twin/spirit D",
  ex37:"magic Y",
  ex38:"bow S",
  ex39:"sword Y",
  ex40:"magic Y",
  ex41:"sword D",
  ex42:"blunt Y",
  ex43:"magic S",
  ex44:"magic/spirit V",
  ex45:"sword S",
  ex46:"breath D",
  ex47:"charge W",
  ex48:"magic Y",
  ramen:"sword/fist R",
  cheeseRamen:"sword/fist Y",
  kimchiRamen:"spear/spirit R",
  kimchiCheeseRamen:"sword/fist R",
  eggRamen:"sword/fist Y",
  scallionRamen:"sword/fist G",
  porkRamen:"sword/fist B",
  shrimpRamen:"sword/fist S",
  abaloneRamen:"sword/fist B",
  kimchiRice:"blunt/magic R",
  eggKimchiRice:"blunt/spirit Y",
  porkKimchiRice:"blunt/spirit B",
  porkGukbap:"blunt/sword W",
  kimchiStew:"charge R",
  garlicPork:"blunt/fist B",
  garlicChicken:"fist B",
  chickenRice:"magic/spirit Y",
  chickenCurry:"blunt Y",
  potatoCurry:"blunt Y",
  chickenPotatoCurry:"blunt Y",
  potatoSoup:"magic/gust W",
  cheesePotato:"magic Y",
  mixedJuice:"magic O",
  fruitSmoothie:"magic O",
  shrimpRice:"blunt/spirit S",
  shrimpSushi:"magic S",
  abalonePorridge:"magic/gust Y",
  abaloneGarlic:"frost/frost W",
  mushroomSoup:"magic/gust G",
  mushroomRisotto:"magic G",
  garlicShrimp:"gust/breath S",
  scallionPancake:"magic R",
  kimchiPancake:"blunt R",
  seafoodPancake:"blunt B",
  garlicBread:"blunt Y",
  mushroomPasta:"spear W",
  shrimpPasta:"spear R",
  seafoodRisotto:"magic S",
  strawberryMilk:"magic P",
  strawberryCream:"magic P",
  butterCookie:"blunt Y",
  butterPotato:"magic Y",
  soyRice:"magic/spirit W",
  cornSoup:"magic/gust Y",
  cornButter:"magic Y",
  yamLatte:"magic V",
  sweetFritter:"magic V",
  braisedTofu:"blunt/sword B",
  mapoTofu:"spirit R",
  cabbagePancake:"blunt G",
  porkDumpling:"blunt/fist G",
  cucumberRoll:"sword G",
  chiliEgg:"blunt/charge R",
  pepperRice:"blunt/spirit Y",
  eggplantRice:"magic V",
  spinachEgg:"blunt/spirit G",
  pumpkinSoup:"magic/gust Y",
  duckRice:"magic/spirit B",
  lambOnion:"fist B",
  tunaSushi:"twin/gust O",
  squidFry:"gust/breath V",
  octopusRice:"magic/spirit V",
  crabSoup:"charge S",
  clamNoodles:"sword/fist B",
  lobsterButter:"spear B",
  bananaMilk:"magic Y",
  lemonFish:"gust/breath B",
  peachCream:"magic P",
  mangoRice:"magic/spirit Y",
  pineRice:"blunt/spirit Y",
  melonPunch:"magic R",
  berryMuffin:"magic V",
  honeyRiceCake:"magic W",
  brownie:"sword D",
  coffeeLatte:"magic B",
  almondCookie:"blunt B",
  peanutRice:"magic/spirit B",
  oliveBread:"blunt G",
  hallabongMilk:"magic O",
  grapePunch:"magic V",
  herbMushroom:"magic G",
  shrimpTempura:"spear S",
  cheeseKimchiRice:"blunt/spirit R",
  seaRamen:"sword/fist S",
  lobsterSeaRamen:"sword/fist S",
  burger:"fist Y",
  cheeseBurger:"fist Y",
  truffleBurger:"magic D",
  creamCake:"magic W",
  strawberryCake:"dart P",
  weddingCake:"magic P",
  eggRice:"blunt/spirit Y",
  omelet:"blunt/spirit Y",
  bibimbap:"magic Y",
  curry:"blunt Y",
  bulgogi:"blunt/fist B",
  tteok:"twin/gust R",
  kimbap:"sword G",
  sushi:"twin/gust I",
  soup:"magic/gust O",
  pizza:"blunt/spirit R",
  pasta:"spear/spirit O",
  cheese:"blunt/charge Y",
  pancake:"magic Y",
  gratin:"blunt Y",
  fish:"blunt/gust I",
  onion:"twin/claw W",
  ricecake:"magic W",
  risotto:"magic Y",
  salmonSushi:"magic S",
  caviarToast:"magic D",
  trufflePasta:"spear B",
  salmonSteak:"spear I",
  riceBowl:"magic/spirit W",
  friedEgg:"blunt/charge Y",
  steak:"fist B",
  roastCarrot:"spear O",
  onionRoast:"twin/claw V",
  tomatoSoup:"charge R",
  flatbread:"blunt Y",
  pudding:"magic W",
  cheeseToast:"sword Y",
  grilledFish:"gust/breath I",
  seaweedRoll:"sword G",
  grilledTteok:"twin/spirit R",
  spicyNoodles:"spirit R",
  curryStew:"blunt/sword Y",
  rootRoast:"magic G",
  salmonGrill:"frost/frost I",
  caviarCanape:"bow D",
  truffleRoast:"sword D",
  pantry18:"sword/fist W",
  pantry19:"spirit R",
  pantry20:"blunt/fist B",
  pantry21:"fist Y",
  pantry22:"magic O",
  pantry23:"magic S",
  pantry24:"spear I",
  pantry25:"gust/breath O",
  pantry26:"magic G",
  pantry27:"magic G",
  pantry28:"twin/claw Y",
  pantry29:"twin/claw Y",
  hiddenTteok:"magic Y",
  raw0:"food W",
  raw1:"food Y",
  raw2:"food B",
  raw3:"food O",
  raw4:"food V",
  raw5:"food R",
  raw6:"food W",
  raw7:"food W",
  raw8:"food Y",
  raw9:"food I",
  raw10:"food G",
  raw11:"food W",
  raw12:"food R",
  raw13:"food Y",
  raw14:"food G",
  raw15:"food I",
  raw16:"food D",
  raw17:"food D",
  raw18:"food W",
  raw19:"food R",
  raw20:"food B",
  raw21:"food W",
  raw22:"food Y",
  raw23:"food O",
  raw24:"food S",
  raw25:"food O",
  raw26:"food O",
  raw27:"food G",
  raw28:"food G",
  raw29:"food W",
  raw30:"food P",
  raw31:"food Y",
  raw32:"food W",
  raw33:"food W",
  raw34:"food Y",
  raw35:"food G",
  raw36:"food Y",
  raw37:"food V",
  raw38:"food W",
  raw39:"food G",
  raw40:"food G",
  raw41:"food G",
  raw42:"food R",
  raw43:"food O",
  raw44:"food V",
  raw45:"food G",
  raw46:"food O",
  raw47:"food B",
  raw48:"food B",
  raw49:"food I",
  raw50:"food W",
  raw51:"food I",
  raw52:"food S",
  raw53:"food B",
  raw54:"food R",
  raw55:"food Y",
  raw56:"food Y",
  raw57:"food P",
  raw58:"food Y",
  raw59:"food Y",
  raw60:"food R",
  raw61:"food V",
  raw62:"food W",
  raw63:"food Y",
  raw64:"food D",
  raw65:"food B",
  raw66:"food B",
  raw67:"food B",
  raw68:"food W",
  raw69:"food B",
  raw70:"food G",
  raw71:"food O",
  raw72:"food V",
  raw73:"food G",
 };
 const families={fist:'blunt',charge:'blunt',dart:'bow',claw:'twin',spirit:'magic',breath:'magic',gust:'magic',frost:'magic',food:'bow'};
 const art={fist:'hit-shock',charge:'hit-shock',dart:'shot-spear',claw:'sl-claw-red',spirit:'wp-arcane',
  breath:'wp-arrowfire',gust:'sl-whirl-green',frost:'wp-iceshard',magic:'wp-arcane',bow:'wp-arrowfire',
  blunt:'hit-shock',spear:'sl-thrust-orange',sword:'sl-cross-gold',twin:'hit-cross',food:'shot-orange'};
 const cache=new Map();
 function profile(id,grade=1){
  const slot=grade<3?0:grade<6?1:2;
  const key=id+':'+slot;
  if(cache.has(key))return cache.get(key);
  const [styles,palette]=(rows[id]||'food Y').split(' ');
  const [mid,final=mid]=styles.split('/');
  const kind=slot===2?final:slot===1||id==='hiddenTteok'||/^g[A-Z]/.test(id)?mid:'food';
  const value={kind,family:families[kind]||kind,art:art[kind],...palettes[palette]};
  cache.set(key,value);return value;
 }
 // Preserve the source illustration's alpha and highlights. The second
 // gradient stop supplies the ingredient undertone, including dark cocoa.
 function tint(el,fx,src){
  el.dataset.kind=fx.kind;
  el.style.maskImage='url("'+src+'")';
  el.style.maskSize='100% 100%';el.style.maskRepeat='no-repeat';
  el.style.background='linear-gradient(155deg,'+fx.edge+','+fx.base+' 58%,'+fx.edge+')';
 }
 function accent(host,fx,ms,grade){
  const el=document.createElement('span');
  const dragon=fx.kind==='breath';
  el.className='unitAccent';
  el.style.cssText='pointer-events:none;position:absolute;z-index:2;left:'+(dragon?'69%':'81%')+';top:'+(dragon?'37%':'33%')+';width:'+(dragon?'78%':'40%')+';height:'+(dragon?'39%':'40%')+';transform-origin:0 50%';
  tint(el,fx,'art/fx/'+fx.art+'.webp');
  host.append(el);
  const anim=el.animate([{transform:'scale(0)'},{offset:.24,transform:'scale(0)'},
   {offset:.36,transform:'scale(1)'},{offset:.56,transform:'scale('+(grade>=7?1.18:1)+',1)'},{offset:.82,transform:'scale(0)'},{transform:'scale(0)'}],{duration:ms,fill:'both'});
  anim.onfinish=anim.oncancel=()=>el.remove();
 }
 return {profile,tint,accent};
})();
globalThis.unitFx=unitFx;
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
 let hasCurves=false;
 const ready=(async()=>{
  const response=await request(new URL('ASSET_MANIFEST.json',root));
  const manifest=await response.json(),pending=new Map();
  if(manifest.version!==1||!Array.isArray(manifest.clips))throw Error('version');
  hasCurves=manifest.curves==='curves.json';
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
  const fast=globalThis.stdCombatPerf?.low||typeof speed!=='undefined'&&speed===3&&player?.enemies.length>=60;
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
  clearWindups();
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
  if(!motion||globalThis.stdPower?.low&&s.enemies.length>=24||speed===3&&s.enemies.length>=180){
   if(owners.size||effects.size||windups.size)clear();
   return;
  }
  if(!betweenPaints)anticipate(s,pending);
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
 // Single-illustration clips use the same event markers as the sheet bank.
 const curves=Object.create(null),combos=new WeakMap(),windups=new Map();
 const curvesReady=ready.then(async()=>{
  if(!hasCurves)return;
  const data=await (await request(new URL('curves.json',root))).json();
  for(const [id,clips] of Object.entries(data)){
   const basic=['twin','sword','blunt','spear','bow','magic'].includes(id);
   const minimum=['twin','sword','hit'].includes(id)?3:2;
   if(!Array.isArray(clips)||clips.length<minimum||!clips.every(c=>
     c?.attackId===(basic?'basic':id)&&Array.isArray(c.keys)&&c.frames===c.keys.length&&c.frames>=2&&
     Number.isFinite(c.fps)&&c.fps>0&&c.fps<=60&&Number.isInteger(c.releaseFrame)&&Number.isInteger(c.hitFrame)&&
     c.releaseFrame>=0&&c.releaseFrame<=c.hitFrame&&c.hitFrame<c.frames-(basic?1:0)&&
     c.keys.every(k=>Array.isArray(k)&&k.length===6&&k.every(Number.isFinite))))continue;
   curves[id]=clips;
  }
 }).catch(()=>console.warn('Motion curves unavailable, using existing poses'));
 let visible=true;
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe($('field'));
 const simple=()=>globalThis.stdCombatPerf?.low||navigator.hardwareConcurrency<=2||speed===3||player.enemies.length>=48;
 function family(id,grade){return unitFx.profile(id,grade).family}
 function select(sprite,id,grade){
  let combo=combos.get(sprite);
  if(!combo){
   const type=family(id,grade),clips=curves[type];
   if(!clips)return;
   combo={type,fx:unitFx.profile(id,grade),clips,index:0,variant:Math.floor(Math.random()*clips.length)};
   combos.set(sprite,combo);
  }
  const {type,clips,index}=combo;
  const i=type==='twin'||type==='sword'?index%3:(grade+index+combo.variant)%clips.length;
  return {combo,type,i,c:clips[i]};
 }
 function body(k,dx,dy,id,grade,spin){
  const [x,y,r,s,t]=k,side=dx<0?-1:1,len=Math.hypot(dx,dy)||1;
  const power=.82+grade*.067,flip=id==='grilledFish'&&grade<3?-side:side;
  return {transform:'scale(var(--fit,1)) translate('+x*power*dx/len+'%,'+power*(x*dy/len-y)+'%) scaleX('+flip+') rotate('+
   (spin?r:r*power)+'deg) skewX('+t+'deg) scale('+(1-s*power)+','+(1+s*power)+')'};
 }
 // Mount the existing battle props at the shoulder. Signed arm angles put
 // the two hands on opposite diagonals even with one baked illustration.
 function props(sprite,choice,dx,dy,anim,keys,duration,prep){
  const {type,i}=choice;
  const fx=choice.combo?.fx||choice.fx;
  if(fx&&fx.kind!==type)return;
  const image=({twin:'dagger',sword:'dagger',spear:'holylance',blunt:'hammer',magic:'arcane'})[type];
  if(!image)return;
  const aim=Math.atan2(dy,dx)*180/Math.PI;
  for(let j=0;j<(type==='twin'?2:1);j++){
   const el=document.createElement('span'),side=(j?-1:1)*(i===1?-1:1);
   el.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2;background:url(art/fx/wp-'+image+'.webp) no-repeat 92% center/53% auto';
   if(type==='magic'){
    el.style.backgroundSize='33% auto';
    el.style.backgroundPosition='right center';
    const staff=document.createElement('span');
    staff.style.cssText='position:absolute;top:48%;left:20%;width:55%;height:5%;background:linear-gradient(#fff1bb,#ba6b16);border-radius:100%';
    el.append(staff);
   }
   sprite.after(el);
   el.animate(keys.map((k,n)=>{
    const swing=type==='spear'?k[5]*.09:type==='blunt'?k[2]*2-30:type==='magic'?-60+k[5]*.55:side*(32+k[5]);
    const scale=prep?1:1-(n/(keys.length-1))**2;
    return {transform:'rotate('+aim+'deg) translateX('+k[0]+'%) rotate('+swing+'deg) translateX(25%) scale('+scale+')'};
   }),{duration,fill:'forwards'});
   anim.addEventListener('cancel',()=>el.remove());
   if(!prep)anim.addEventListener('finish',()=>el.remove());
  }
 }
 function clearWindups(){
  for(const w of windups.values())w.anim.cancel();
  windups.clear();
 }
 function anticipate(s,pending){
  if(!visible||simple()||!curves.twin){clearWindups();return}
  for(let i=0;i<s.board.length;i++){
   const u=s.board[i],old=windups.get(i);
   if(old&&pending?.get(i)?.uid===old.u.uid&&u===old.u&&!pending.get(i).released)continue;
   const prep=u&&u.id!=='roastCarrot'&&u.cd>0&&u.cd<=Math.min(.32,(dish(u.id).profile?.interval??.7)*.38)&&!pending?.has(i)&&!u.id.startsWith('raw')&&
    !globalThis.summonCine?.hasPose(u.id,u.grade)&&!strategyFrozen(s,u)&&!get(u.id)?.body;
   const sprite=prep&&grids[i].querySelector('.food .evoActor');
   const target=sprite&&globalThis.stdBattleFx?.pickTarget?.(s,i,u);
   if(old){
    if(target&&sprite===old.sprite&&old.u===u)continue;
    old.anim.cancel();windups.delete(i);
   }
   if(!target)continue;
   const choice=select(sprite,u.id,u.grade);
   if(!choice)continue;
   const {c}=choice,[x,y]=unitCenter(i),[tx,ty]=pos(target.d);
   const frames=c.keys.slice(0,c.hitFrame+1).map(k=>body(k,(tx-x)*laneWidth,(ty-y)*laneHeight,u.id,u.grade,choice.type==='twin'&&choice.i===2));
   const duration=u.cd*1000/speed;
   const anim=sprite.animate(frames,{duration,fill:'forwards'});
   if(enhancedFeedback())props(sprite,choice,(tx-x)*laneWidth,(ty-y)*laneHeight,anim,c.keys.slice(0,c.hitFrame+1),duration,true);
   windups.set(i,{anim,sprite,u,choice});
  }
 }
 const contactByCell=new WeakMap();
 function attack(cell,sprite,dx,dy,id,grade){
  if(globalThis.summonCine?.hasPose(id,grade)||get(id)?.body||!visible)return;
  const i=grids.indexOf(cell),w=windups.get(i);
  const choice=w?.sprite===sprite?w.choice:select(sprite,id,grade);
  if(!choice)return;
  w?.anim.cancel();windups.delete(i);
  const {c,type,combo}=choice;
  combo.index++;
  const critical=contactByCell.get(cell)?.critical;
  contactByCell.delete(cell);
  const lite=simple(),hold=impactPrefs.hold?(critical?110:Math.min(65,impactMix.hitstop)):0;
  const tail=c.keys.slice(c.hitFrame),ms=Math.min(310,(dish(id).profile?.interval??.7)*510,1000*(tail.length-1)/c.fps)/speed;
  const duration=ms+hold;
  const frames=[];
  tail.forEach((k,j)=>{
   if(lite&&j%3&&j!==tail.length-1)return;
   frames.push({...body(k,dx,dy,id,grade,type==='twin'&&choice.i===2),offset:(hold+ms*j/(tail.length-1))/duration});
  });
  if(hold)frames.unshift({...frames[0],offset:0});
  const anim=sprite.animate(frames,{duration});
  if(!lite&&enhancedFeedback())weaponFx(sprite,choice,dx,dy,anim,duration);
  return anim;
 }
 // Local +X always points at the target. The aperture starts at the rim
 // of the body and only exposes the outward half of the sweep.
 function weaponFx(sprite,{type,c,i,combo},dx,dy,anim,duration){
  props(sprite,{type,i,combo},dx,dy,anim,c.keys.slice(c.hitFrame),duration,false);
  const layer=document.createElement('span'),angle=Math.atan2(dy,dx);
  const box=sprite.getBoundingClientRect(),host=sprite.parentElement.getBoundingClientRect();
  const size=Math.max(box.width,box.height)||42;
  const left=box.left+box.width/2-host.left,top=box.top+box.height/2-host.top;
  layer.style.cssText='position:absolute;pointer-events:none;z-index:3;left:'+left+'px;top:'+top+'px;width:'+size+'px;height:'+size+'px;translate:-50% -50%;transform:rotate('+angle+'rad)';
  sprite.after(layer);
  const ghost=sprite.cloneNode(false);
  ghost.className='';ghost.removeAttribute('data-evo-species');
  ghost.style.cssText+=';position:absolute;inset:0;width:100%;height:100%;opacity:.22;transform:rotate('+(-angle)+'rad) scaleX('+(dx<0?-1:1)+')';
  layer.append(ghost);
  ghost.animate([{transform:'translateX(-9%) rotate('+(-angle)+'rad)'},{transform:'translateX(-25%) rotate('+(-angle)+'rad) scale(0)'}],{duration,fill:'forwards'});
  const mask=document.createElement('span');
  mask.dataset.sweep=type;
  mask.style.cssText='position:absolute;left:100%;top:-4%;width:54%;height:108%;overflow:hidden;clip-path:ellipse(100% 50% at 0 50%)';
  layer.append(mask);
  const tail=c.keys.slice(c.releaseFrame),line=type==='spear'||type==='sword'&&i===2;
  const fx=combo.fx,color=fx.edge;
  if(fx.kind!==type||type==='blunt'){
   const art=document.createElement('span');
   art.style.cssText='position:absolute;inset:12% 2%;transform-origin:0 50%';
   unitFx.tint(art,fx,'art/fx/'+fx.art+'.webp');mask.append(art);
   art.animate(tail.map((k,j)=>({transform:'scale('+(1-j/(tail.length-1))+') rotate('+k[5]*.18+'deg)'})),{duration,fill:'both'});
  }else
  for(let j=0;j<(type==='twin'?2:1);j++){
   const el=document.createElement('span'),direction=(i===1?-1:1)*(j?-1:1);
   const css=type==='magic'?'border:3px double '+color+';background:repeating-conic-gradient(#fff7 0deg 4deg,transparent 4deg 30deg),radial-gradient(transparent 45%,'+color+' 46% 49%,transparent 50%)':
    type==='bow'?'background:radial-gradient(white 15%,#ffe891 40%,#fc8212 70%);clip-path:polygon(0 48%,35% 39%,25% 4%,55% 37%,100% 50%,55% 60%,25% 96%,35% 60%)':
    line?'background:linear-gradient(90deg,transparent,white 55%,'+color+');clip-path:polygon(0 47%,65% 44%,100% 50%,65% 56%,0 53%)':
    'border-right:4px solid white;box-shadow:inset -3px 0 3px '+color+',3px 0 3px '+color;
   el.style.cssText='position:absolute;inset:5% 6%;border-radius:50%;'+css;
   mask.append(el);
   el.animate(tail.map((k,n)=>{
    const t=n/(tail.length-1),arm=k[5]*direction;
    const path=type==='blunt'?'scale(1,'+(.55+.4*t)+')':
     type==='magic'?'scale(.94,.82) rotate('+arm+'deg)':
     line?'scaleX(1.2)':type==='bow'?'rotate('+arm*.14+'deg) scale(1,.66)':
     'rotate('+(direction*(i===2?38:24)+arm*.35)+'deg) translateX(-12%)';
    return {transform:path+' scale('+(1-t*t)+')'};
   }),{duration,delay:j&&i!==2?duration*.16:0,fill:'both'});
  }
  if(type==='blunt'&&impactPrefs.camera)$('field').animate(tail.map(k=>({transform:'translateY('+k[3]*23+'px)'})),{duration});
  anim.addEventListener('finish',()=>layer.remove());
  anim.addEventListener('cancel',()=>layer.remove());
 }
 return {ready,get,clear,sync,summon,curves,curvesReady,attack,family,markContact:(cell,p)=>contactByCell.set(cell,p),get visible(){return visible}};
})();
