// Atlas order is independent of gameplay balancing and recipe order.
const dishFrames = new Map([
  'eggRice omelet bibimbap curry bulgogi tteok kimbap',
  'sushi soup pizza pasta cheese pancake gratin',
  'fish onion ricecake risotto salmonSushi caviarToast trufflePasta',
  'salmonSteak riceBowl friedEgg steak roastCarrot onionRoast tomatoSoup',
  'flatbread pudding cheeseToast grilledFish seaweedRoll grilledTteok spicyNoodles',
  'curryStew rootRoast salmonGrill caviarCanape truffleRoast hiddenTteok'
].join(' ').split(' ').map((id, index) => [id, index]));

function dishArt(recipe) {
  const id = typeof recipe === 'string' ? recipe : recipe?.id;
  if (/^raw\d+$/.test(id)) return piece(Number(id.slice(3)));
  const g=guardians.findIndex(x=>x.id===id);
  if(g>=0)return '<span class="piece guardianPortrait" aria-hidden="true" style="display:inline-block;border-radius:50%;vertical-align:middle;background:url(guardians.webp) '+(g%2*100)+'% '+(Math.floor(g/2)*100)+'%/200% 200%"></span>';
  const frame = dishFrames.get(id);
  if (frame === undefined) return '';
  const x = frame % 7 * 100 / 6;
  const y = Math.floor(frame / 7) * 100 / 6;
  return '<span class="piece dishArt" aria-hidden="true" style="display:inline-block;pointer-events:none;vertical-align:middle;background-image:url(dishes.webp);background-repeat:no-repeat;background-size:700% 700%;background-position:' + x + '% ' + y + '%"></span>';
}

// Beta-only summon routes. Both sides use the same merge preview.
const guardians=[
 {id:'gJelly',name:'몽젤',role:'광역',power:28,need:[7,1],sources:['pudding','omelet','friedEgg']},
 {id:'gTiger',name:'고글 백호',role:'방깎',power:32,need:[9],sources:['grilledFish','sushi','fish']},
 {id:'gDragon',name:'초코 흑룡',role:'보스',power:32,need:[2],sources:['steak','bulgogi','curry']},
 {id:'gCloud',name:'크림 해태',role:'광역',power:27,need:[11],sources:['grilledTteok','tteok','eggRice']}
];
function guardianGuide(){
 return '<details><summary>4총사 소환법 · 같은 G2 요리 두 개 합성</summary><p>아래 목록에서 한 요리를 골라 같은 요리 두 개를 합치면 G3 요리몬이 소환됩니다.</p>'+guardians.map(g=>'<p>'+dishArt(g)+' <b>'+g.name+' · '+g.role+'</b><br>'+g.sources.map(id=>dish(id).name).join(' / ')+'</p>').join('')+'</details>';
}

// Keep title portraits in the recipe guide and previews. Only a summoned
// guardian on the field uses the illustrated idle/strike pair.
function battleDishArt(recipe){
  const row=guardians.findIndex(g=>g.id===recipe.id);
  if(row<0)return dishArt(recipe);
  return '<span class="piece guardianPortrait guardianActor" aria-hidden="true" style="--actor-row:'+(row*100/3)+'%"></span>';
}
function strikeGuardian(cell,left){
  const actor=cell?.querySelector('.guardianActor');
  if(!actor?.animate)return;
  actor.strike?.cancel();
  // The attack is a distinct painted frame, held briefly without panning
  // across the atlas. On finish the idle frame resumes automatically.
  const pose={backgroundPositionX:'100%',transform:left?'scaleX(-1)':'none'};
  actor.strike=actor.animate([pose,pose],{duration:135});
  return actor.strike;
}

// Cooked and raw sprites have one illustrated pose. A short release/recovery
// follows the confirmed primary hit, without changing attack clocks or labels.
function strikeCook(cell,dx,dy,role){
 const art=cell?.querySelector('.food .piece');
 if(!art?.animate)return;
 art.strike?.cancel();
 const length=Math.hypot(dx,dy)||1;
 const splash=role==='광역',rapid=role==='속사';
 const x=dx/length,y=dy/length,side=x<0?-1:1;
 const frame=(amount,turn,sx,sy,offset)=>({
   transform:'translate('+x*amount+'%,'+(y*amount-(splash?amount*.35:0))+'%) rotate('+side*turn+'deg) scale('+sx+','+sy+')',
   transformOrigin:'50% 76%',offset
 });
 art.strike=art.animate([
   frame(rapid?-12:14,rapid?-9:8,splash?1.14:.98,splash?.94:1.06,0),
   frame(rapid?4:-5,rapid?4:-4,1.06,.94,.38),
   frame(1,1,.99,1.02,.78),
   frame(0,0,1,1,1)
 ],{duration:rapid?105:165,easing:'ease-out'});
 return art.strike;
}

// Encode visual identity at the instant of damage. A lethal target can already
// be gone when the next rendered frame arrives.
function contactStyle(unit,enemy,branch){
 // Secondary damage does not inherit primary debuffs. Branches only exist
 // when step() actually damages another victim, including on a lethal hit.
 if(branch)return {style:branch==='chain'?'gold':'ember',cadence:branch};
 if(!unit)return {style:'gold',cadence:'single'};
 const role=dish(unit.id).role,has=tag=>unit.effects?.some(e=>e.tag===tag);
 const cold=role==='감속'||has('감속');
 const heavy=role==='화력'||role==='방깎'||(enemy.type==='boss'&&(role==='보스'||has('강타')));
 const style=cold?'ice':role==='광역'||heavy||has('화상')?'ember':'gold';
 const cadence=cold?'chill':role==='속사'||has('속사')?'rapid':heavy?'heavy':role==='광역'?'area':'single';
 return {style,cadence};
}
// Owner F1 mixer snapshot. Relative strengths only. No simulation pause,
// displacement, camera motion or new damage events in this crowded board.
const impactMix=Object.freeze({hitstop:90,shake:45,knock:46,flash:80,spark:16,dmgnum:100,numberMs:900,anti:100,squash:100,follow:100,second:0,smear:0,ease:0});
const contacts=new Map(),damageLabels=new Map();
function clearContacts(){
 for(const el of contacts.values())el.remove();
 contacts.clear();
 for(const n of damageLabels.values())n.el.remove();
 damageLabels.clear();
}
function showContacts(field,hits){
 if(!field||!hits.length)return;
 if(impactMix.dmgnum)showDamage(field,hits);
 if(!impactMix.spark)return;
 // Bound both DOM occupancy and work per paint. Never retain an enemy object.
 const limit=8;
 for(const q of hits.slice(-limit)){
  const id=q.enemy.uid;
  contacts.get(id)?.remove();
  contacts.delete(id);
  if(contacts.size>=limit){
   const first=contacts.keys().next().value;
   contacts.get(first).remove();
   contacts.delete(first);
  }
  const el=document.createElement('span');
  el.style.scale=String(.84+impactMix.spark*.01);
  el.className='contactBurst '+q.style+' '+q.cadence+(q.enemy.type==='boss'?' big':'');
  el.setAttribute('aria-hidden','true');
  el.style.left=q.x+'%';
  el.style.top=q.y+'%';
  const clean=()=>{if(contacts.get(id)===el)contacts.delete(id);el.remove()};
  el.addEventListener('animationend',clean,{once:true});
  el.addEventListener('animationcancel',clean,{once:true});
  contacts.set(id,el);
  field.append(el);
 }
}

// Display HP actually lost, capped at remaining life. Within one rendered
// frame, repeated hits on the same target are already summed by queueHit.
function showDamage(field,hits){
 const priority=q=>q.enemy.type==='boss'?3:q.cadence==='heavy'?2:q.origin?0:1;
 for(const q of hits.slice().sort((a,b)=>priority(b)-priority(a)||b.loss-a.loss)){
  if(!(q.loss>0))continue;
  const id=q.enemy.uid,x=Math.min(90,Math.max(10,q.x)),y=q.y<20?q.y+13:q.y-10;
  damageLabels.get(id)?.el.remove();
  damageLabels.delete(id);
  const overlaps=Array.from(damageLabels).filter(([,n])=>Math.abs(n.x-x)<17&&Math.abs(n.y-y)<16);
  if(overlaps.some(([,n])=>n.priority>=priority(q)))continue;
  for(const [k,n] of overlaps){n.el.remove();damageLabels.delete(k)}
  if(damageLabels.size>=4){
   const [k,n]=Array.from(damageLabels).sort((a,b)=>a[1].priority-b[1].priority)[0];
   if(n.priority>=priority(q))continue;
   n.el.remove();damageLabels.delete(k);
  }
  const el=document.createElement('span');
  el.style.scale=String(.8+impactMix.dmgnum*.002);
  el.style.animationDuration=Math.round(impactMix.numberMs*(priority(q)>=2?.5:.375))+"ms";
  el.className='hitLoss'+(priority(q)>=2?' emph':'');
  el.setAttribute('aria-hidden','true');
  el.style.left=x+'%';el.style.top=y+'%';
  el.textContent=q.loss<.5?'<1':String(Math.round(q.loss));
  const clean=()=>{if(damageLabels.get(id)?.el===el)damageLabels.delete(id);el.remove()};
  el.addEventListener('animationend',clean,{once:true});
  el.addEventListener('animationcancel',clean,{once:true});
  damageLabels.set(id,{el,x,y,priority:priority(q)});
  field.append(el);
 }
}
