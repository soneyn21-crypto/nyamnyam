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
const foodEvolutionFrames=Object.freeze({friedEgg:0,roastCarrot:1,steak:2,grilledFish:3});
// Four culinary recipes get their own 3-stage sprites. The original sheet is preserved.
const ramenEvolutionFrames=Object.freeze({ramen:0,cheeseRamen:1,kimchiRamen:2,kimchiCheeseRamen:3});
const hasSummonedActor=id=>actorFrames.has(id)||Object.hasOwn(ramenEvolutionFrames,id);
function foodEvolutionArt(id,grade){
 const ramen=Object.hasOwn(ramenEvolutionFrames,id);
 if(!ramen&&!Object.hasOwn(foodEvolutionFrames,id))return null;
 const col=ramen?ramenEvolutionFrames[id]:foodEvolutionFrames[id];
 const atlas=ramen?'evo-ramen-r01.webp':'evo-food-r02.webp';
 const row=grade>=6?2:grade>=3?1:0;
 return '<span class="piece dishArt cookedActor evoActor form'+(row===0?2:3)+'" data-evo-species="'+id+'" data-evo-form="'+row+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url('+atlas+');background-repeat:no-repeat;background-size:400% 300%;background-position:'+(col*100/3)+'% '+(row*50)+'%"></span>';
}
function strikeEvolutionActor(cell,dx,dy,id,grade){
 const sprite=cell.querySelector('.food .evoActor');if(!sprite?.animate)return null;
 const norm=Math.hypot(dx,dy)||1,x=dx/norm,y=dy/norm,side=dx<0?-1:1;
 const sign=id==='grilledFish'&&grade<3?-side:side;
 const frame=(offset,reach,lift,rotation,sx,sy)=>({offset,transformOrigin:'50% 70%',transform:'translate('+x*reach+'%,'+(y*reach-lift)+'%) scaleX('+sign+') rotate('+rotation*side+'deg) scale('+sx+','+sy+')'});
 let frames,duration;
 if(id==='friedEgg'){frames=[frame(0,-3,0,-7,.92,1.04),frame(.22,9,1,6,1.09,.92),frame(.46,9,0,3,1,.98),frame(.73,-2,0,-3,1.02,1),{offset:1,transform:'none'}];duration=135}
 else if(id==='roastCarrot'){frames=[frame(0,-5,2,-9,.92,1.04),frame(.25,17,7,10,1.10,.94),frame(.46,12,4,4,1.03,1),frame(.75,-3,1,-4,.98,1),{offset:1,transform:'none'}];duration=165}
 else if(id==='steak'){frames=[frame(0,-3,6,-4,1.08,.93),frame(.30,11,-2,5,1.17,.82),frame(.48,8,0,2,1.08,.94),frame(.76,-2,0,-2,.99,1.03),{offset:1,transform:'none'}];duration=210}
 else{frames=[frame(0,-4,3,-9,.98,1.03),frame(.25,13,10,13,1.07,.96),frame(.52,9,3,-6,1.02,1),frame(.78,-2,3,3,.99,1.01),{offset:1,transform:'none'}];duration=185}
 return sprite.animate(frames,{duration,easing:'ease-out'});
}

function summonedArt(r,grade){
 const evo=foodEvolutionArt(r.id,grade);if(evo)return evo;
 const f=actorFrames.get(r.id);
 if(!f)return battleDishArt(r);
 const form=grade>=3?3:2;
 warmStrike(f.sheet+form);
 return '<span class="piece dishArt cookedActor form'+form+'" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(actor-'+f.sheet+form+'.webp);background-repeat:no-repeat;background-size:'+f.n*100+'% '+f.n*100+'%;background-position:'+f.x+'% '+f.y+'%"></span>';
}
function summonPreview(r,grade){
 if(!hasSummonedActor(r.id))return '';
 return '<div class="summonPreview"><span>'+dishArt(r)+'<small>완성 요리</small></span><b>→</b><span>'+summonedArt(r,grade)+'<small>G'+grade+' 요리몬</small></span></div>';
}
function handLabel(hand){return rank(hand)[0].split(' · ')[0]}
function resultArt(recipe,grade){
 return hasSummonedActor(recipe.id)?summonedArt(recipe,grade):dishArt(recipe);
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
// Directional cosmetic responses after confirmed hits; no new attack events.
// The artwork has three evolution poses, not a separate drawn animation atlas.
function strikeRamenActor(cell,dx,dy,id,grade){
 const sprite=cell?.querySelector('.food .evoActor');if(!sprite?.animate)return null;
 const n=Math.hypot(dx,dy)||1,x=dx/n,y=dy/n,side=dx<0?-1:1;
 const profile={
  ramen:[13,4,9,122],cheeseRamen:[9,6,5,146],
  kimchiRamen:[16,3,14,174],kimchiCheeseRamen:[11,8,8,190]
 }[id];
 if(!profile)return null;
 const [reach,lift,tilt,duration]=profile;
 const amp=grade>=6?1.12:grade>=3?1.06:1;
 const pose=(offset,dist,up,angle,sx,sy)=>({offset,transformOrigin:'50% 72%',transform:'translate('+x*dist*amp+'%,'+(y*dist-up)*amp+'%) scaleX('+side+') rotate('+angle*side+'deg) scale('+sx+','+sy+')'});
 return sprite.animate([pose(0,reach,lift,tilt,1.07,.95),pose(.18,reach,lift,tilt,1.08,.94),pose(.38,reach*.7,lift*.6,-tilt*.3,1.02,1.03),pose(.58,-3,0,-tilt*.5,.98,1.03),pose(.78,1,0,2,1.01,.99),{offset:1,transform:'none'}],{duration,easing:'ease-out'});
}
function strikeActor(cell,dx,dy,role,id,grade){
 if(Object.hasOwn(ramenEvolutionFrames,id))return strikeRamenActor(cell,dx,dy,id,grade);
 if(Object.hasOwn(foodEvolutionFrames,id))return strikeEvolutionActor(cell,dx,dy,id,grade);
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
 return sprite.animate([
  // Damage has resolved: show contact first, then recoil rather than a late wind-up.
  pose(0,reach,lift*.45,8*follow,1-.28*squash),
  pose(fast ? .15 : heavy ? .26 : .20,reach,lift*.45,8*follow,1-.28*squash,'ease-in-out'),
  pose(.40,reach*.63,lift,1,1+.26*squash),
  pose(.56,-3*anti,0,-4*anti,1-.10*anti,'ease-out'),
  pose(.74,1,0,4*follow,1+.08*squash),
  pose(.89,-2*follow,2*follow,-4*follow,1-.04*squash),
  pose(1,0,0,0,1)
 ],{duration:fast?105:heavy?185:165});
}
