function deWiggle(fs){try{return fs.map(f=>f&&f.transform?{...f,transform:String(f.transform).replace(/rotate\([^)]*\)/g,'').replace(/(^|\s)scale\([^)]*\)/g,' ').trim()||'none'}:f)}catch{return fs}}
// Cooked food art stays in the cookbook. Only the summoned form uses these sprites.
// Standard and advanced appearances share an identity; there is no new legendary design.
const actorFrames=new Map();
for(const [sheet,ids] of Object.entries({
 b:'ricecake risotto salmonSushi caviarToast trufflePasta salmonSteak riceBowl friedEgg steak roastCarrot onionRoast tomatoSoup flatbread pudding cheeseToast grilledFish',
 c:'seaweedRoll grilledTteok spicyNoodles curryStew rootRoast salmonGrill caviarCanape truffleRoast hiddenTteok tteok bulgogi bibimbap curry omelet eggRice kimbap',
 d:'sushi soup pizza pasta cheese pancake gratin fish onion'
})){
 const names=ids.split(' '),n=Math.sqrt(names.length);
 names.forEach((id,i)=>actorFrames.set(id,{sheet,n,x:i%n*100/(n-1),y:Math.floor(i/n)*100/(n-1)}));
}

/* 07 / 04: original 4-species evolution art, three individually drawn forms.
   The cookbook food, simulation, skill and unit IDs remain unchanged. */
const foodEvolutionFrames=nyamUnits.art('foodEvolutionFrames');
const foodEvolutionSolo=nyamUnits.art('foodEvolutionSolo');
function foodMonsterName(id,grade=1){
 const unit=window.art53?.resolve(id);
 if(unit)return nyamSys.byId[unit].name;
 const names=nyamUnits.byId[id]?.names;
 return names?names[grade>=6?2:grade>=3?1:0]:dish(id).name;
}
function cardUnitName(id,form=1){
 if(window.series53?.cards.has(id))return foodMonsterName(id,form);
 return foodMonsterName(id,Math.max(dish(id).highGrade||1,form||1));
}
const foodEvolutionR05=nyamUnits.art('foodEvolutionR05');
const foodEvolutionHQ07=nyamUnits.art('foodEvolutionHQ07');
const reusedFoodArt=nyamUnits.art('reusedFoodArt');
globalThis.foodArtPending=id=>!nyamUnits.available(id,null);
globalThis.foodResultId=id=>nyamUnits.resultId(id);
function reusedPortrait(id,grade){
 const row=grade>=6?2:grade>=3?1:0;
 const bg='background-image:url('+reusedFoodArt[id]+');background-position:center;background-size:contain;';
 return '<span class="piece dishArt cookedActor evoActor form'+(row?3:2)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;image-rendering:auto;'+bg+'background-repeat:no-repeat"></span>';
}
// Pixel atlases are opt-in per verified species; preserve original art for future cosmetic skins.
const foodPixelAtlases=Object.freeze({});
function foodEvolutionArt(id,grade,appearance='default'){
 const revised=window.art53?.fromRecipe(id,grade,appearance==='illustration')
 if(revised)return revised;
 if(Object.hasOwn(reusedFoodArt,id))return reusedPortrait(id,grade);
 const secret=!foodEvolutionHQ07[id]&&globalThis.highKitchen?.portrait(id);if(secret)return secret;
 const pixel=appearance==='illustration'?null:foodPixelAtlases[id];
 if(pixel){const row=grade>=6?2:grade>=3?1:0;return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;image-rendering:pixelated;background-image:url('+pixel+');background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}

 const hq=foodEvolutionHQ07[id]||globalThis.seasonArt?.[id];if(hq){const row=grade>=6?2:grade>=3?1:0;return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;image-rendering:auto;background-image:url('+hq+');background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}

 const newest=foodEvolutionR05[id];
 const atlas=newest==='curry'?'evo-r06-curry-hq.webp':'evo-r05-'+newest+'.webp';
 if(newest){const row=grade>=6?2:grade>=3?1:0;
 return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url('+atlas+');background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}

 const solo=foodEvolutionSolo[id];if(solo){const row=grade>=6?2:grade>=3?1:0;return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(evo-r03-'+solo+'.webp);background-repeat:no-repeat;background-size:100% 300%;background-position:0% '+(row*50)+'%"></span>';}
 const col=foodEvolutionFrames[id];if(col===undefined)return null;
 const row=grade>=6?2:grade>=3?1:0;
 return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(evo-food-r02.webp);background-repeat:no-repeat;background-size:400% 300%;background-position:'+(col*100/3)+'% '+(row*50)+'%"></span>';
}
function strikeEvolutionActor(cell,dx,dy,id,grade){
 const sprite=cell.querySelector('.food .evoActor');if(!sprite?.animate)return null;
 const attack=globalThis.motionBank?.attack(cell,sprite,dx,dy,id,grade);if(attack)return attack;
 if(globalThis.summonCine?.eligible({id,grade}))return summonCine.strike(sprite,dx,dy,id,grade);
 const norm=Math.hypot(dx,dy)||1,x=dx/norm,y=dy/norm,side=dx<0?-1:1;
 const sign=id==='grilledFish'&&grade<3?-side:side;
 const frame=(offset,reach,lift,rotation,sx,sy)=>({offset,transformOrigin:'50% 70%',transform:'translate('+x*reach+'%,'+(y*reach-lift)+'%) scaleX('+sign+') rotate('+rotation*side+'deg) scale('+sx+','+sy+')'});
 let frames,duration;
 if(id==='friedEgg'){frames=[frame(0,-3,0,-7,.92,1.04),frame(.22,9,1,6,1.09,.92),frame(.46,9,0,3,1,.98),frame(.73,-2,0,-3,1.02,1),{offset:1,transform:'none'}];duration=135}
 else if(id==='roastCarrot'){frames=[frame(0,-5,2,-9,.92,1.04),frame(.25,17,7,10,1.10,.94),frame(.46,12,4,4,1.03,1),frame(.75,-3,1,-4,.98,1),{offset:1,transform:'none'}];duration=165}
 else if(Object.hasOwn(foodEvolutionR05,id)){
 // Different motion profiles by weapon/body. These are transform accents, not new frame-drawn attack art.
 const profiles={
 ramen:[-6,16,3,12,1.12,.9,145],
 pantry24:[-4,20,5,7,1.10,.94,165],
 pantry27:[-2,6,7,15,1.04,1.02,185],
 pudding:[-2,7,3,-12,1.17,.88,180],
 seaweedRoll:[-7,19,3,-14,1.08,.95,140],
 grilledTteok:[-4,13,10,18,1.20,.83,220],
 curryStew:[-5,15,8,16,1.06,.96,190],
 salmonGrill:[-5,12,2,5,1.15,.89,200]
 };
 const [back,reach,lift,tilt,sx,sy,d]=profiles[id],strength=grade>=6?1.15:grade>=3?1.06:1;
 frames=[frame(0,back,1,-tilt*.5,.98,1.02),frame(.13,back*.7,lift*.35,-tilt*.7,.96,1.04),frame(.29,reach*strength,lift,tilt,sx,sy),frame(.42,reach*.9,lift*.5,tilt*.6,1.04,.96),frame(.57,reach*.4,2,-tilt*.2,1,1),frame(.71,-2,1,-tilt*.25,.98,1.02),frame(.87,1,0,tilt*.1,1,1),{offset:1,transform:'none'}];duration=d;
 }
 else if(id==='onionRoast'){frames=[frame(0,-5,1,-8,.95,1.03),frame(.16,15,5,13,1.05,.98),frame(.32,9,2,-12,.98,1.03),frame(.47,17,7,12,1.07,.94),frame(.68,5,2,-4,1,1),frame(.85,-2,0,2,.99,1),{offset:1,transform:'none'}];duration=grade>=6?205:grade>=3?180:155}
 else if(id==='riceBowl'||id==='tomatoSoup'){frames=[frame(0,-3,0,-5,1.03,.97),frame(.24,7,5,6,.98,1.06),frame(.43,13,-1,2,1.12,.87),frame(.74,-2,0,-2,.99,1.03),{offset:1,transform:'none'}];duration=id==='riceBowl'?180:210}
 else if(id==='steak'){frames=[frame(0,-3,6,-4,1.08,.93),frame(.30,11,-2,5,1.17,.82),frame(.48,8,0,2,1.08,.94),frame(.76,-2,0,-2,.99,1.03),{offset:1,transform:'none'}];duration=210}
 else{frames=[frame(0,-4,3,-9,.98,1.03),frame(.25,13,10,13,1.07,.96),frame(.52,9,3,-6,1.02,1),frame(.78,-2,3,3,.99,1.01),{offset:1,transform:'none'}];duration=185}
 // Contact has already resolved in step()/queuePose(). Do not replay anticipation.
 const contactIndex=id==='onionRoast'?3:Object.hasOwn(foodEvolutionR05,id)||id==='riceBowl'||id==='tomatoSoup'?2:1;
 const impact=frames[contactIndex],hold=.18;
 const recovery=frames.slice(contactIndex+1).map(p=>({...p,offset:hold+(1-hold)*(p.offset-impact.offset)/(1-impact.offset)}));
 // Preserve mirrored handedness through recovery; fill:none restores the idle orientation after completion.
 if(sign<0)recovery[recovery.length-1]={...recovery.at(-1),transformOrigin:'50% 70%',transform:'translate(0%,0%) scaleX(-1) rotate(0deg) scale(1,1)'};
 return sprite.animate(deWiggle([{...impact,offset:0},{...impact,offset:hold},...recovery]),{duration,easing:'ease-out'});
}

function summonedArt(r,grade){
 const evo=foodEvolutionArt(r.id,grade);if(evo)return evo;
 const f=actorFrames.get(r.id);
 if(!f)return globalThis.summonCine?.fallbackArt(r.id,grade)||battleDishArt(r);
 const form=grade>=3?3:2;
 warmStrike(f.sheet+form);
 return '<span class="piece dishArt cookedActor form'+form+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(actor-'+f.sheet+form+'.webp);background-repeat:no-repeat;background-size:'+f.n*100+'% '+f.n*100+'%;background-position:'+f.x+'% '+f.y+'%"></span>';
}
function summonPreview(r,grade){
 const preview=window.art53?.preview(r.id,grade);
 if(preview)return '<div class="summonPreview"><span>'+preview+'<small>★'+grade+' '+foodMonsterName(r.id,grade)+'</small></span></div>';
 if(nyamUnits.byId[r.id]?.source==='arena-1214'||Object.hasOwn(reusedFoodArt,r.id))return '<div class="summonPreview"><span>'+summonedArt(r,grade)+'<small>★'+grade+' '+foodMonsterName(r.id,grade)+'</small></span></div>';
 if(!r.season&&dishArt(r).includes('recipeIngredientPreview'))return '<div class="summonPreview"><span>'+dishArt(r)+'<small>재료 미리보기</small></span></div>';
 if(!r.season&&!actorFrames.has(r.id)&&!Object.hasOwn(foodEvolutionR05,r.id)&&!Object.hasOwn(foodEvolutionHQ07,r.id)&&!Object.hasOwn(foodEvolutionSolo,r.id)&&!Object.hasOwn(foodEvolutionFrames,r.id)){
  const preview=dishArt(r);
  return preview.includes('recipeIngredientPreview')
   ? '<div class="summonPreview"><span>'+preview+'<small>재료 미리보기</small></span></div>'
   : '';
 }
 const cooked=r.season?foodEvolutionArt(r.id,1):dishArt(r),label=cooked.includes('recipeIngredientPreview')?'재료 미리보기':'완성 요리';
 return '<div class="summonPreview"><span>'+cooked+'<small>'+label+'</small></span><b>→</b><span>'+summonedArt(r,grade)+'<small>G'+grade+' '+foodMonsterName(r.id,grade)+'</small></span></div>';
}
function handLabel(hand){return rank(hand)[0].split(' · ')[0]}
function resultArt(recipe,grade){
 return summonedArt(recipe,grade);
}

// Decode on first preview or summon. Unavailable artwork falls back to
// the standard hit response. Animation cancellation restores the idle frame.
const strikeAtlas=new Map();
const strikeSheets=new Set(["b2","b3","c2","c3","d2","d3"]);
// Demand-driven recovery; six fixed atlas keys, no background timer.
const strikeLoads=new Map();
function warmStrike(key){
 if(!strikeSheets.has(key)||strikeAtlas.get(key)||typeof Image==='undefined')return;
 const old=strikeLoads.get(key),now=performance.now();
 // A stalled image request must not block attacks for the whole session.
 if(old?.pending){
  if(now-old.startedAt<8000)return;
  old.pending=false;
  old.retryAt=now+(old.attempt===1?1000:4000);
  return;
 }
 if(old&&(old.attempt>=3||now<old.retryAt))return;
 const state={attempt:(old?.attempt||0)+1,pending:true,retryAt:Infinity,startedAt:now};
 strikeLoads.set(key,state);
 strikeAtlas.set(key,null);
 let image;
 const finish=ok=>{
  if(strikeLoads.get(key)!==state||!state.pending)return;
  state.pending=false;
  if(ok&&image?.naturalWidth>0){strikeAtlas.set(key,image);return}
  state.retryAt=performance.now()+(state.attempt===1?1000:4000);
 };
 try{
  image=new Image();
  if(typeof image.decode==='function'){
   image.src='strike-'+key+'.webp';
   image.decode().then(()=>finish(true),()=>finish(false));
  }else{
   image.onload=()=>finish(true);
   image.onerror=()=>finish(false);
   image.src='strike-'+key+'.webp';
  }
 }catch{finish(false)}
}
function strikeActor(cell,dx,dy,role,id,grade){
 // 12/14: 새 r07/r08 진화 그림을 쓰는 요리몬은 예전 쿵푸 strike-*.webp 아틀라스로 바뀌면 안 된다 → 그림 교체 없이 진화 그림 그대로 돌진
 if(cell.querySelector('.food .evoActor'))return strikeEvolutionActor(cell,dx,dy,id,grade);
 if(Object.hasOwn(foodEvolutionHQ07,id))return strikeEvolutionActor(cell,dx,dy,id,grade);
 if(Object.hasOwn(foodEvolutionFrames,id)||Object.hasOwn(foodEvolutionSolo,id)||Object.hasOwn(foodEvolutionR05,id))return strikeEvolutionActor(cell,dx,dy,id,grade);
 const frame=actorFrames.get(id);
 if(!frame)return null;
 const key=frame.sheet+(grade>=3?3:2);
 const atlas=strikeAtlas.get(key);
 if(!atlas){warmStrike(key);return null;}
 const sprite=cell.querySelector('.food .cookedActor');
 if(!sprite?.animate)return null;
 const sign=dx<0?-1:1;
 const length=Math.hypot(dx,dy)||1;
 const x=dx/length,y=dy/length;
 // #20: contact hold, recoil arc and settling follow-through.
 // The hit has already resolved. Never hold the simulation or the attack queue.
 const fast=role==='속사',heavy=role==='광역'||role==='보스';
 // Scale the director's mixer to the small board cells. The fallback is
 // used only by isolated atlas checks without the combat script.
 const mix=typeof impactMix==='undefined'?{anti:100,squash:100,follow:100}:impactMix;
 const amount=fast ? .25 : heavy ? .5 : .375;
 const anti=amount*mix.anti/100,squash=amount*mix.squash/100,follow=amount*mix.follow/100;
 const reach=fast?8:heavy?14:11;
 const lift=fast?2:heavy?6:4;
 const pose=(offset,distance,height,tilt,stretch,easing='ease-out')=>({
  offset,easing,backgroundImage:'url("strike-'+key+'.webp")',
  transformOrigin:'50% 75%',
  transform:'translate('+x*distance+'%,'+(y*distance-height)+'%) scaleX('+sign+') rotate('+tilt+'deg) scale('+(1/stretch)+','+stretch+')'
 });
 return sprite.animate(deWiggle([
  // Damage has resolved: show contact first, then recoil rather than a late wind-up.
  pose(0,reach,lift*.45,8*follow,1-.28*squash),
  pose(fast ? .15 : heavy ? .26 : .20,reach,lift*.45,8*follow,1-.28*squash,'ease-in-out'),
  pose(.40,reach*.63,lift,1,1+.26*squash),
  pose(.56,-3*anti,0,-4*anti,1-.10*anti,'ease-out'),
  pose(.74,1,0,4*follow,1+.08*squash),
  pose(.89,-2*follow,2*follow,-4*follow,1-.04*squash),
  pose(1,0,0,0,1)
 ]),{duration:fast?105:heavy?185:165});
}

// Board only. Combat owns the sprite and its transform. The outer layers
// can be paused without cancelling an attack, pose sheet or weapon trail.
globalThis.unitIdle=(()=>{
 const cells=new Map(),reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const range=(a,b)=>a+Math.random()*(b-a);
 const next=now=>now+range(4000,9000);
 function mount(cell,u,i){
  cells.delete(cell);
  if(!u)return;
  const food=cell.querySelector('.food'),piece=food?.firstElementChild;
  if(!piece)return;
  const layer=(host,cls)=>{
   const el=document.createElement('span');
   el.className=cls;el.setAttribute('aria-hidden','true');host.append(el);return el;
  };
  const root=layer(food,'idleLife');

  root.style.setProperty('--shift',range(5.6,8.2).toFixed(3)+'s');
  root.style.setProperty('--phase',-range(0,8).toFixed(3)+'s');
  const no=Number(piece.dataset.unit53?.slice(1));
  const gait=[12,18,22,29,30,38,47,51,53,67,68,72,82,85,92,95].includes(no)?'soar':
   [49,69,71,88,97].includes(no)?'steel':
   [16,19,25,37,43,54,59,60,62,65,75,80,89,93,96,100].includes(no)?'coil':
   [13,20,24,26,31,34,35,36,44,46,48,50,52,63,77,90,99].includes(no)?'stalk':
   [14,15,17,21,23,32,39,40,42,45,56,58,73,74,83,84,86,91,98].includes(no)?'duel':
   u.grade>=6||no>=76?'heavy':'guard';
  root.dataset.gait=gait;
  root.style.setProperty('--breath',(range(1.8,2.44)+(gait==='heavy'?.52:gait==='soar'?-.36:gait==='duel'?-.24:gait==='coil'?.68:0))+'s');
  // 두 칸을 차지하는 큰 요리몬은 160 그림을 늘리면 흐리다. 원본 크기를 쓴다
  if(u.grade>=7&&piece.dataset.y53){const n=window.art53?.bigger?.(piece.dataset.y53,piece.dataset.stage);if(n>160)piece.style.backgroundImage=piece.style.backgroundImage.replace('-160.webp','-'+n+'.webp')}
  if(no&&piece.style.backgroundImage&&gait!=='steel'&&!globalThis.stdPower?.low&&!reduced.matches){
   piece.style.setProperty('--idleSize',piece.style.backgroundSize||'contain');
   piece.classList.add('idleRig');
   layer(piece,'idlePart');layer(piece,'idlePart');
   if(u.grade>=6&&no>=91&&no<=100)layer(piece,'coreLight');
  }
  layer(root,'idleShadow');
  const aim=layer(root,'idleAim'),shift=layer(aim,'idleWeight'),body=layer(shift,'idleBody');
  while(food.firstChild!==root)body.append(food.firstChild);
  const finish=ev=>{
   const cls={lifeLook:'look',lifeBrace:'brace',lifeGlint:'glint'}[ev.animationName];
   if(cls)ev.target.classList.remove(cls);
  };
  root.addEventListener('animationend',finish);
  root.addEventListener('animationcancel',finish);
  const fx=u.id.startsWith('raw')?null:globalThis.unitFx?.profile(u.id,u.grade);
  let shine=null;
  if(u.grade>=3&&fx&&['sword','twin','spear','blunt','bow','cannon','magic'].includes(fx.kind)){
   const tip=globalThis.summonCine?.weaponTip?.(piece,u.id,u.grade);
   if(tip){
    shine=layer(body,'idleShine');
    shine.style.left=tip[0]+'%';shine.style.top=tip[1]+'%';
   }
  }
  if(u.grade<6&&(no===87||no===98))globalThis.imperial?.warmFire()
  if(u.grade<6&&no>=91&&no<=100)globalThis.regalia?.tex('sigil')
  // flat53(puppet.js)은 관절 조각이 옛 그림이라 쓰지 않고, 새로 그린 동작 그림(NNN-m3)으로 싸운다
  if(u.grade>=6&&!globalThis.flat53?.has(no)&&(no>=71&&no<=100||globalThis.puppet?.has(no)))globalThis.crownRig?.mount(cell,piece,no,i)
  cells.set(cell,{root,aim,body,i,shine,next:next(performance.now()),until:0,angle:0,side:i%2?1:-1});
 }
 function hold(cell,ms){
  const a=cells.get(cell);
  if(!a)return;
  a.until=Math.max(a.until,performance.now()+ms);
  // In breathOnly the body is the sole animated layer. Pause just it.
  if(a.lite&&a.root.classList.contains('stripActor'))return;
  if(a.lite){
   if(!a.body.classList.contains('pauseBreath'))a.body.classList.add('pauseBreath');
   return
  }
  if(a.root.classList.contains('takingAction'))return;
  a.root.classList.add('takingAction');
  a.aim.classList.remove('look','brace');
  a.shine?.classList.remove('glint');
 }
 let last=-Infinity;
 const points=[];
 function tick(s,now){
  if(!s||!cells.size||now-last<150||reduced?.matches||!$('homeScreen').hidden||modal||ended)return;
  last=now;
  const grid=$('grid');
  const fight=playing&&(!globalThis.stdTurn?.on()||!boardReady());
  const lite=s.enemies.length>=80||!!globalThis.stdPower?.low;
  grid.classList.toggle('breathOnly',lite);
  if(grid.classList.contains('unitDragging'))return;
  // Project each living enemy once per sample. Never read layout or touch game RNG.
  let count=0;
  if(fight&&!lite){
   for(const e of s.enemies){
    if(e.hp<=0)continue;
    const projected=globalThis.enemyPaintPoint?.(e);
    if(projected&&(projected[0]||projected[1])){
     const p=points[count++]??=[0,0];p[0]=projected[0];p[1]=projected[1];continue;
    }
    const [x,y]=pos(e.d),vertical=Math.floor(e.d%1*4)%2;
    const p=points[count++]??=[0,0],offset=(e.lane||0)*Math.min(laneHeight,laneWidth*.75);
    p[0]=x*laneWidth/100+(vertical?offset:0);
    p[1]=y*laneHeight/100+(vertical?0:offset);
   }
  }
  for(const [cell,a] of cells){
   const u=s.board[a.i];
   if(!u||!a.root.isConnected){cells.delete(cell);continue}
   const anim=activePoses.get(a.i)?.animation;
   const busy=now<a.until||anim?.playState==='running'||globalThis.motionBank?.posing?.(a.i);
   if(a.lite!==lite){
    a.lite=lite;
    if(lite)a.root.classList.remove('takingAction');
    else a.body.classList.remove('pauseBreath');
   }
   if(lite&&a.root.classList.contains('stripActor'))continue;
   const target=lite?a.body:a.root,flag=lite?'pauseBreath':'takingAction';
   if(target.classList.contains(flag)!==!!busy)target.classList.toggle(flag,!!busy);
   if(busy||lite)continue;
   let angle=0;
   if(count){
    const [x,y]=unitCenter(a.i);
    let best=Infinity,dx=0;
    for(let j=0;j<count;j++){
     const xx=points[j][0]-x*laneWidth/100,yy=points[j][1]-y*laneHeight/100;
     const d=xx*xx+yy*yy;
     if(d<best){best=d;dx=xx}
    }
    if(Math.abs(dx)>1)a.side=Math.sign(dx);
    angle=a.side*(1+.8*Math.abs(dx)/Math.sqrt(best||1));
   }
   angle=Math.round(angle*5)/5;
   if(a.angle!==angle){
    a.angle=angle;
    a.aim.style.setProperty('--watch',angle+'deg');
   }
   if(now<a.next)continue;
   a.next=next(now);
   const action=Math.floor(Math.random()*(a.shine?3:2));
   a.aim.style.setProperty('--turn',a.side*3.2+'deg');
   const el=action===2?a.shine:a.aim,cls=['look','brace','glint'][action];
   el.classList.add(cls);
  }
 }
 return {mount,hold,tick};
})();
