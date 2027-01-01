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
 const rows=globalThis.unitIdentity.rows;
 const families={cannon:'bow',fist:'blunt',charge:'blunt',dart:'bow',claw:'twin',spirit:'magic',breath:'magic',gust:'magic',frost:'magic',food:'bow'};
 const art={cannon:'wp-cannon',fist:'hit-shock',charge:'hit-shock',dart:'shot-spear',claw:'sl-claw-red',spirit:'wp-arcane',
  breath:'wp-arrowfire',gust:'sl-whirl-green',frost:'wp-iceshard',magic:'wp-arcane',bow:'wp-arrowfire',
  blunt:'hit-shock',spear:'sl-thrust-orange',sword:'sl-cross-gold',twin:'hit-cross',food:'shot-orange'};
 const cache=new Map();
 function profile(id,grade=1){
  const slot=grade<3?0:grade<6?1:2;
  const key=id+':'+slot;
  if(cache.has(key))return cache.get(key);
  const [styles,palette]=(rows[id]||'food Y').split(' ');

  const kind=globalThis.unitIdentity.form(id,grade);
  const value={kind,family:families[kind]||kind,art:art[kind],...palettes[palette]};
  cache.set(key,value);return value;
 }
 // Preserve the source illustration's alpha and highlights. The second
 // gradient stop supplies the ingredient undertone, including dark cocoa.
 function tint(el,fx,src){
  el.dataset.kind=fx.kind;
  el.style.maskImage='url("'+src+'")';
  el.style.maskSize='contain';el.style.maskPosition='center';el.style.maskRepeat='no-repeat';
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
   {offset:.36,transform:'translateX(-12%) rotate(-22deg) scale(1)'},
   {offset:.56,transform:'translateX(15%) rotate(8deg) scale('+(grade>=7?1.18:1)+')',opacity:1},
   {offset:.82,transform:'translateX(36%) rotate(30deg) scale(.76)',opacity:0},{opacity:0}],{duration:ms,fill:'both'});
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
  el.style.backgroundImage='url('+c.image.src+')';el.style.backgroundSize=(100*c.frames)+'% auto';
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
  const fast=(globalThis.stdCombatPerf?.low&&((typeof player!=='undefined'&&player?.enemies?.length)||0)>=80)||typeof speed!=='undefined'&&speed===3&&player?.enemies.length>=80;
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
 // Keep the frame clock on simulation time, including pauses and speed changes.
 const sheets53=new Map()
 function seek53(o,t){
  o.time=t
  if(o.anim.seek)o.anim.seek(t)
  else o.anim.currentTime=t
 }
 function retire53(o){
  o.anim.cancel()
  if(o.anim.tile)return
  o.sprite.classList.remove('swinging')
  o.sprite.closest('.idleLife')?.classList.remove('striking')
 }
 // 적이 먼저 쓰러지면 들었던 무기를 순간에 놓지 않고 되감아 내린다. 전투가 멎으면 남은 동작을 실제 시간으로 끝낸다.
 let settled=0
 function lower53(i,o,ms){
  const t=o.time-ms*1.6
  if(t>0)seek53(o,t)
  else{retire53(o);sheets53.delete(i)}
 }
 function settle53(now){
  const ms=settled&&now-settled<250?now-settled:16;settled=sheets53.size?now:0
  for(const [i,o] of sheets53){
   if(!o.sprite.isConnected){retire53(o);sheets53.delete(i)}
   else if(o.at==null)lower53(i,o,ms)
   else if(o.time+ms>=o.duration){retire53(o);sheets53.delete(i)}
   else seek53(o,o.time+ms)
  }
 }
 function sample53(s,delta,now=performance.now()){
  const ms=settled&&now-settled<250?now-settled:16;settled=now
  for(const [i,o] of sheets53){
   if(o.owner!==s||!o.sprite.isConnected)continue
   if(o.back){lower53(i,o,ms);continue}
   const stamp=o.at==null?Math.min(o.lead-.0001,o.lead-o.due+delta):o.lead+s.time-o.at+delta
   const t=Math.min(o.duration-.1,Math.max(0,stamp*1000)+.01)
   if(Math.abs(o.time-t)>2)seek53(o,t)
  }
 }
 function sync53(s,pending,limited=false){
  for(const [i,o] of sheets53){
   if(s.board[i]!==o.u||!o.sprite.isConnected){retire53(o);sheets53.delete(i)}
  }
  for(let i=0;i<s.board.length;i++){
   const u=s.board[i]
   const guard=u&&typeof guardianFit==='object'&&Object.hasOwn(guardianFit,u.id)&&guardianSheet(u.id)
   if(!u||(guard?!guard.ready:!window.art53?.hasMotion(u.id,u.grade)))continue
   const p=pending?.get(i)
   const hit=p&&p.uid===u.uid&&p.grade===u.grade
   const lead=Math.min(.26,(dish(u.id).profile?.interval??.7)*.38)
   if(!guard&&u.grade>=6&&globalThis.crownRig?.sync(grids[i],u,hit,p,lead))continue
   let o=sheets53.get(i)
   if(!o&&!hit&&(limited||u.cd>=lead||u.cd<=0&&s.nextSpawn-s.time>lead))continue
   const sprite=grids[i].querySelector(guard?'.food .guardianActor':'.food .y53,.food .yoriActor')
   if(!sprite)continue
   let prep=null,due=u.cd
   if(!hit&&!limited&&u.cd<lead&&!strategyFrozen(s,u)){
    if(u.cd>0)prep=globalThis.stdBattleFx?.pickTarget?.(s,i,u)
    const wait=s.nextSpawn-s.time
    if(!prep&&wait>0&&wait<=lead&&u.cd<=wait&&!boardReady()&&s.nextSpawn<TOTAL-12){
     const d=turnBattle(s)?.0435:0
     if(rangeBox(i,unitRange(u),u.largeAt).onPath(d)){prep={d};due=wait}
    }
   }
   if(o&&!hit&&!prep&&o.at==null){o.back=true;continue}
   if(o)o.back=false
   // A target can die during anticipation. Face the actual victim on contact.
   if((!o&&prep)||hit){
    const [x,y]=unitCenter(i)
    const [tx,ty]=hit?art53.paintPoint(p.paintTarget,p.x,p.y):prep.uid==null?pos(prep.d):art53.paintPoint(prep,...pos(prep.d))
    const dx=(tx-x)*(laneWidth||1),dy=(ty-y)*(laneHeight||1)
    const d=Math.hypot(dx,dy),aim=d?[dx/d,dy/d]:[1,0]
    if(!o||o.at!=null||Math.sign(aim[0])!==Math.sign(o.aim[0])||aim[0]*o.aim[0]+aim[1]*o.aim[1]<.94){
     const anim=guard?guardianAttack(sprite,u.id,lead*1000,aim):(art53.tileStrike?.(s,i,u,sprite,lead*1000,aim))||(globalThis.stdPower?.low&&art53.sampledStrike?.(sprite,lead*1000,aim))||art53.attack(sprite,lead*1000,1,aim)
     if(!anim)continue
     if(o)retire53(o)
     if(!anim.tile){
      sprite.classList.add("swinging")
      sprite.closest(".idleLife")?.classList.add("striking")
     }
     anim.pause?.()
     o={anim,u,sprite,aim,lead,owner:s,duration:anim.duration??anim.effect.getTiming().duration};sheets53.set(i,o)
    }
   }
   if(!o)continue
   if(hit){o.at=s.time;p.released=true}
   o.due=due;const elapsed=o.at==null?-due:s.time-o.at
   const t=Math.max(0,(lead+elapsed)*1000)
   if(t>=o.duration){retire53(o);sheets53.delete(i)}
   // Sample inside the intended step even when lead*1000 rounds just below hit/count.
   else seek53(o,t+0.01)
  }
 }
 function clear(){
  for(const o of sheets53.values())retire53(o)
  sheets53.clear()
  globalThis.art53?.flushTiles?.(null)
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
  if(!motion||globalThis.stdPower?.low&&s.enemies.length>=80||speed===3&&s.enemies.length>=180){
   if(!motion||owners.size||effects.size||windups.size)clear()
   if(motion&&!betweenPaints&&(pending?.size||sheets53.size))sync53(s,pending,true)
   return;
  }
  if(!betweenPaints){sync53(s,pending);anticipate(s,pending)}
  if(!groups.size)return;
  for(const f of effects){
   const n=(s.time-f.time)*f.c.fps;
   if(n<0||n>=f.c.frames){f.el.remove();effects.delete(f)}
   else frame(f.el,f.c,n);
  }
  for(const o of owners.values())if(s.board[o.i]!==o.u||!o.sprite.isConnected)remove(o);
  if(!betweenPaints)for(let i=0;i<s.board.length;i++){
   const unit=s.board[i];
   if(!unit||window.art53?.hasMotion(unit.id,unit.grade)||(!groups.has(key(unit.id))&&!groups.has(key(unit.id,EXTRA_MAP.get(unit.id)?.skill))))continue;
   const sprite=grids[i].querySelector('.food .piece,.food .recipeIngredientPreview')||grids[i].querySelector('.food');
   if(sprite&&!sizes.has(sprite))sizes.set(sprite,[sprite.offsetHeight,grids[i].offsetHeight]);
  }
  for(let i=0;i<s.board.length;i++){
   const u=s.board[i];if(!u)continue;
   if(window.art53?.hasMotion(u.id,u.grade))continue;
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
     const reach=rangeBox(i,unitRange(u),u.largeAt),boss=dish(u.id).role==='보스';
     for(const e of s.enemies){
      if(e.hp<=0)continue;
      if(!reach.onPath(e.d))continue;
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
 const simple=()=>player.enemies.length>=80;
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
   mountWeapon(sprite,el);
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
   const prep=u&&!window.art53?.hasMotion(u.id,u.grade)&&u.id!=='roastCarrot'&&u.cd>0&&u.cd<=Math.min(.32,(dish(u.id).profile?.interval??.7)*.38)&&!pending?.has(i)&&!u.id.startsWith('raw')&&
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
   globalThis.unitIdle?.hold(grids[i],duration);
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
  const contact=contactByCell.get(cell),critical=contact?.critical;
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
  if(enhancedFeedback()&&(!lite||melee.has(combo.fx.kind))){
   weaponFx(sprite,choice,dx,dy,anim,duration,lite);
   if(contact)contact.swept=true;
  }
  return anim;
 }
 // Local +X always points at the target. The aperture starts at the rim
 // of the body and only exposes the outward half of the sweep.
 const melee=new Set(['sword','twin','spear','blunt']);
 // Pose sheets, registered clips and crowded turns can own the body independently.
 // Reuse the same forward aperture even when no Quaternius body is mounted.
 function contactTrail(cell,p,dx,dy){
  if(!visible||!enhancedFeedback()||p.swept)return;
  const fx=unitFx.profile(p.id,p.grade);
  if(!melee.has(fx.kind))return;
  const sprite=cell.querySelector('.food .piece');
  if(!sprite)return;
  const duration=Math.max(130,235/speed);
  const choice=select(sprite,p.id,p.grade);
  if(!choice)return;
  choice.combo.index++;
  if(!globalThis.stdBattleFx?.sweep?.(p.i,fx.kind,fx.edge,Math.atan2(dy,dx),choice.i===1?-1:1,duration))
   weaponFx(sprite,choice,dx,dy,null,duration,true);
  p.swept=true;
 }
 let fxGeo=new WeakMap();addEventListener('resize',()=>{fxGeo=new WeakMap()});
 const trailRoots=new WeakMap();
 function mountWeapon(sprite,el){
  // Keep the actor subtree stable while consecutive melee arcs start and end.
  if(sprite.attachShadow){
   let root=trailRoots.get(sprite);
   if(!root||root.host.parentNode!==sprite.parentNode){
    const host=document.createElement('span');
    host.className='weaponMount';host.style.display='contents';
    host.setAttribute('aria-hidden','true');
    sprite.after(host);
    root=host.attachShadow({mode:'open'});
    const style=document.createElement('style');
    style.textContent='*{box-sizing:border-box}';
    root.append(style);
    trailRoots.set(sprite,root);
   }
   root.append(el);
  }else sprite.after(el);
 }
 function weaponFx(sprite,{type,c,i,combo},dx,dy,anim,duration,lite){
  if(!lite)props(sprite,{type,i,combo},dx,dy,anim,c.keys.slice(c.hitFrame),duration,false);
  const layer=document.createElement('span'),angle=Math.atan2(dy,dx);
  const rect=globalThis.nyamFrameRect||(el=>el.getBoundingClientRect());   // 12-15 저사양: 프레임당 한 번 잰 값 재사용
  // 12-16 끊김: 요리몬 칸 위치는 거의 안 바뀌므로 2초 동안 잰 값을 다시 씀(공격마다 강제 레이아웃 방지)
  const gk=sprite.closest('.cell')||sprite.parentElement||sprite;let g=fxGeo.get(gk);const now=performance.now();
  if(lite&&laneWidth>0&&laneHeight>0&&player.enemies.length>=40){
   // A centered sweep follows the containing block. No forced layout per attacker.
   g={size:Math.min(laneWidth*.10,laneHeight*.17),left:0,top:0,center:true}
  }else if(!g||now-g.t>15000){const box=rect(sprite),host=rect(sprite.parentElement);g={t:now,w:innerWidth,h:innerHeight,size:Math.max(box.width,box.height)||42,left:box.left+box.width/2-host.left,top:box.top+box.height/2-host.top};if(box.width)fxGeo.set(gk,g)}
  const {size,left,top}=g;
  layer.style.cssText='position:absolute;pointer-events:none;z-index:3;left:'+left+'px;top:'+top+'px;width:'+size+'px;height:'+size+'px;translate:-50% -50%;transform:rotate('+angle+'rad)';
  if(g.center){layer.style.left='50%';layer.style.top='50%'}
  mountWeapon(sprite,layer);
  if(!lite){
  const ghost=sprite.cloneNode(false);
  ghost.className='';ghost.removeAttribute('data-evo-species');
  ghost.style.cssText+=';position:absolute;inset:0;width:100%;height:100%;opacity:.22;transform:rotate('+(-angle)+'rad) scaleX('+(dx<0?-1:1)+')';
  layer.append(ghost);
  ghost.animate([{transform:'translateX(-9%) rotate('+(-angle)+'rad)'},{transform:'translateX(-25%) rotate('+(-angle)+'rad) scale(0)'}],{duration,fill:'forwards'});
  }
  const mask=document.createElement('span');
  mask.dataset.sweep=type;
  mask.style.cssText='position:absolute;left:100%;top:-4%;width:54%;height:108%;overflow:hidden;clip-path:ellipse(100% 50% at 0 50%)';
  layer.append(mask);
  if(!anim)anim=layer.animate([{scale:1},{scale:.98}],{duration});
  const keys=c.keys.slice(c.releaseFrame);
  const tail=lite?[keys[0],keys[keys.length>>1],keys.at(-1)]:keys,line=type==='spear'||type==='sword'&&i===2;
  const fx=combo.fx,color=fx.edge;
  if(type==='blunt'&&fx.kind===type){
   const shock=document.createElement('span');
   shock.style.cssText='position:absolute;inset:8% 9%;border-radius:50%;border-right:7px double white;background:radial-gradient(ellipse at left,transparent 42%,'+color+' 54%,#fff 58%,transparent 67%);transform-origin:left center';
   mask.append(shock);
   shock.animate([{transform:'scale(.4)'},{offset:.32,transform:'scale(1)'},{transform:'scale(1.2)',opacity:0}],{duration,fill:'both'});
  }else if(fx.kind!==type){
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
    'border-right:4px solid white;background:radial-gradient(ellipse at 28% 50%,transparent 48%,'+color+' 55%,#fff 60%,transparent 66%)';
   el.style.cssText='position:absolute;inset:5% 6%;border-radius:50%;'+css;
   if(type==='twin')el.style.inset='16% 9%';
   if(type==='spear')el.style.clipPath='polygon(0 46%,63% 46%,51% 36%,100% 50%,51% 64%,63% 54%,0 54%)';
   mask.append(el);
   el.animate(tail.map((k,n)=>{
    const t=n/(tail.length-1),arm=k[5]*direction;
    const path=type==='twin'?'rotate('+(direction*43+arm*.18)+'deg) translateX(-13%)':
     type==='magic'?'rotate('+(arm+t*135)+'deg)':
     line?'translateX('+(t*95-50)+'%)':type==='bow'?'rotate('+arm*.14+'deg) scale(.85)':
     'rotate('+(direction*(i===2?38:24)+arm*.35)+'deg) translateX(-12%)';
    return {transform:path+' scale('+(1-.2*t*t)+')',opacity:Math.min(1,(1-t)*2)};
   }),{duration,delay:j&&i!==2?duration*.16:0,fill:'both'});
  }
  if(!lite&&type==='blunt'&&impactPrefs.camera)$('field').animate(tail.map(k=>({transform:'translateY('+k[3]*23+'px)'})),{duration});
  anim.addEventListener('finish',()=>layer.remove());
  anim.addEventListener('cancel',()=>layer.remove());
 }
 function posing(i){return sheets53.has(i)||windups.has(i)||owners.get(i)?.c.component==='body'}
 return {sample53,settle53,posing,ready,get,clear,sync,summon,curves,curvesReady,attack,contactTrail,family,markContact:(cell,p)=>contactByCell.set(cell,p),get visible(){return visible}};
})();
