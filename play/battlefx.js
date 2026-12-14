// 2026-12-13 대표: "몬스터를 보고 공격해야 하는데 죄다 정면 보고 … 스킬도 안 쓰고", "이펙트랑 소스 준 것도 활용해"
// 기존 확정 연출(포즈 그림·명중 표시·피해 숫자·타격감)은 그대로 두고 그 위에 얹는 층. 판정·피해·저장은 건드리지 않음.
// 1) 공격 직전 적 쪽으로 몸을 젖혔다가 달려들기  2) 역할별 발사체가 적에게 날아감  3) 스킬 발동 시 전용 이펙트 + 한 단어 표시
// 그림은 전부 기존 원본(src/c14 fxw_*, sk_*)을 줄이고 색만 입힌 것(art/fx/).
(function(){
 if(typeof step!=='function'||typeof queuePose!=='function'||window.stdBattleFx)return;
 const A='art/fx/',LEAD=.2,MAX=30;
 const ROLE={
  속사:{reach:9},
  광역:{reach:15},
  감속:{reach:11},
  보스:{reach:18},
  방깎:{reach:13},
  화력:{reach:15},
  경제:{reach:10},
  지원:{reach:9},
  기본:{reach:11}
 };
 // One identity per attack. Keep the audio profile and the public weapon()
 // query stable: dishes.js also uses it to yield ownership of the projectile.
 const SKILL={chain:['연쇄'],area:['폭발'],pierce:['관통'],zone:['빙결'],
  mark:['약화'],burn:['화상'],burst:['강타'],boss:['보스 특효']};
 const SIGNATURE={echo:'burst',burst:'burst',spread:'area',chain:'chain',pierce:'pierce',
  hunt:'boss',chill:'zone',frost:'zone',burn:'burn',mark:'mark',peel:'mark'};
 const SHEET={'water-hit':8,'water-skill':12,'grape-hit':8,'grape-shot':8,'grape-skill':12,'berry-shot':8,'manual-aoe':8,
  'hit-fire':8,'hit-ice':8,'hit-lightning':8,'hit-water':8,'hit-earth':8,'hit-nature':8,'hit-holy':8,'hit-space':8};
 // 2026-12-14 대표 "아까 좋았는데 허접해졌다": 10:17 이전의 프레임 시트 명중(속성 시트+무기 디테일+둔기 고리)을 되살림.
 const EL_HIT={water:'water-hit',ice:'hit-ice',fire:'hit-fire',holy:'hit-holy',magic:'grape-hit',nature:'hit-nature',
  earth:'hit-earth',spear:'hit-nature',blade:'grape-hit',bolt:'hit-lightning'};
 const HIT_ART={chain:'hit-lightning',area:'manual-aoe',pierce:'hit-space',zone:'hit-ice',
  mark:'grape-skill',burn:'hit-fire',burst:'water-skill',boss:'hit-holy'};
 const SIGN={breath:'manual-aoe',claw:'hit-nature',fist:'hit-earth',charge:'hit-earth',
  spirit:'grape-skill',gust:'water-skill',frost:'hit-ice',dart:'hit-nature',spear:'hit-lightning',twin:'hit-nature'};
 const SHAPE={
  'sheet-water-hit':'splash','sheet-grape-hit':'splash',
  'sheet-water-skill':'vortex','sheet-grape-skill':'vortex',
  'sl-cross-gold':'cross','sl-claw-red':'claw','sl-thrust-orange':'thrust',
  'sl-rise-fire':'flame','sl-smash-gold':'crater','sl-holy-cross':'star',
  'sl-sweep-cyan':'arc','sl-arc-bolt':'electric','shot-spear':'shards',
  'hit-shock':'ring','shot-ice':'shards','sk-area':'eruption','sk-burst':'breaker',
  'sk-chain':'pillar','sk-burn':'sphere','sk-boss':'judgment','sk-mark':'seal'
 };
 // Reuse the anatomy, equipment and ingredient palette from the motion audit.
 // Do not infer a second weapon from the economy/combat role.
 const BASIC={breath:'sl-rise-fire',claw:'sl-claw-red',charge:'sl-smash-gold',fist:'sl-smash-gold',
  twin:'sl-cross-gold',sword:'sl-sweep-cyan',spear:'sl-thrust-orange',blunt:'sl-smash-gold',
  gust:'sheet-water-hit',frost:'shot-ice',spirit:'sheet-grape-hit',dart:'sl-thrust-orange'};
 const ELEMENT={fire:'sl-rise-fire',water:'sheet-water-hit',holy:'sl-holy-cross',magic:'sheet-grape-hit',
  earth:'hit-shock',nature:'sl-sweep-cyan',ice:'shot-ice'};
 const profiles=new WeakMap();
 function describe(u){
  const fx=unitFx.profile(u.id,u.grade);
  if(profiles.has(fx))return profiles.get(fx);
  const {kind,element,art,family}=fx;
  const fire=element==='fire',ice=element==='ice',water=element==='water',dark=element==='magic';
  const slam=family==='blunt',cut=kind==='twin'||kind==='sword';
  const shot=kind==='food'?null:kind==='breath'?'sk-pierce':kind==='magic'?
   (ice||water?'wp-iceshard':element==='nature'?'wp-leafspiral':element==='holy'?'wp-holylance':'wp-arcane'):
   family==='magic'||family==='bow'?art:null;
  const basic=BASIC[kind]||ELEMENT[element];
  const r=dish(u.id),theme=[r.name,r.material,r.concept].join(' ');
  const frozen=ice||kind==='frost'||/얼음|스무디|화채|생선전|튀김/.test(theme);
  const ground=/뿌리|버섯|안개|대파|감자|균사/.test(theme);
  const volley=/파편|크래커|쿠키|꼬치|연사|빵/.test(theme);
  // A status should not replay the unit's own basic contact.
  const distinct=(img,alt)=>SHAPE[img]===SHAPE[basic]?alt:img;
  const skills={
   area:kind==='charge'?'hit-shock':kind==='breath'||fire?'sk-area':
    kind==='spirit'||dark?'sheet-grape-skill':water?'sheet-water-skill':slam?'hit-shock':'sk-burst',
   chain:distinct(water?'sheet-water-hit':dark?'sheet-grape-hit':'sk-chain','sl-arc-bolt'),
   pierce:volley?'shot-spear':cut?distinct('sl-cross-gold','sl-sweep-cyan'):distinct('sl-thrust-orange','shot-spear'),
   zone:frozen?distinct('shot-ice','sheet-water-skill'):ground?distinct('hit-shock','sk-mark'):dark?'sheet-grape-skill':'sheet-water-skill',
   mark:kind==='claw'?'sl-cross-gold':cut?distinct('sl-cross-gold','sk-mark'):slam?'hit-shock':'sk-mark',
   burn:kind==='breath'?'sk-area':fire?'sk-burn':distinct('sl-rise-fire','sk-burn'),
   burst:slam?'hit-shock':fire?'sk-area':water?distinct('sheet-water-hit','sk-burst'):'sk-burst',
   boss:kind==='breath'?'sk-area':kind==='spear'?'shot-spear':kind==='claw'?'sl-cross-gold':slam?'hit-shock':'sk-boss'
  };
  // Keep the primary skill distinct even on a low-grade ingredient pose.
  for(const k of Object.keys(skills)){
   if(SHAPE[skills[k]]===SHAPE[basic])skills[k]=k==='area'?'sk-burst':'sl-smash-gold';
  }
  const profile=Object.freeze({kind,family,element,art,shot,basic,skills:Object.freeze(skills)});
  profiles.set(fx,profile);
  return profile;
 }
 // 요리몬 생김새·무기에 맞춘 속성 (없으면 역할 기본값)
 const UNIT={roastCarrot:'spear',rootRoast:'nature',bibimbap:'nature',soup:'nature',kimbap:'nature',seaweedRoll:'blade',onionRoast:'blade',
  grilledFish:'water',sushi:'water',salmonSushi:'water',fish:'water',salmonSteak:'water',caviarCanape:'water',caviarToast:'water',
  salmonGrill:'ice',fruitSmoothie:'ice',
  spicyNoodles:'fire',tteok:'fire',hiddenTteok:'fire',curry:'fire',pizza:'fire',bulgogi:'fire',tomatoSoup:'fire',pasta:'fire',
  friedEgg:'holy',eggRice:'holy',omelet:'holy',cheese:'holy',cheeseToast:'holy',pancake:'holy',ricecake:'holy',pudding:'holy',flatbread:'holy',
  trufflePasta:'magic',truffleRoast:'magic',risotto:'magic',gratin:'magic',
  steak:'earth',grilledTteok:'fire',riceBowl:'nature',curryStew:'earth',onion:'earth',
  gJelly:'magic',gTiger:'bolt',gDragon:'fire',gCloud:'holy'};
 const ROLE_EL={속사:'bolt',광역:'fire',감속:'ice',보스:'holy',방깎:'magic',화력:'fire',경제:'holy',지원:'nature',기본:'nature'};
 // Legacy categories remain inputs to combatAudio.profile and foodShot.
 const WTIER={fire:['arrowfire','rocket'],ice:['iceshard','iceshard'],water:['shuriken','laser'],holy:['hammer','holylance'],magic:['dagger','arcane'],
  nature:['axe','leafspiral'],earth:['slingrock','boulder'],spear:['bolt','arrowfire'],blade:['shuriken','dagger'],bolt:['musket','laser']};
 const weaponOf=u=>{if(!u||(u.grade||1)<3)return null;const t=u.grade>=6?1:0,role=dish(u.id).role;
  if(t&&role==='광역')return 'cannon';const k=UNIT[u.id]||ROLE_EL[role]||'nature';return WTIER[k]?.[t]||null};
 const st=document.createElement('style');st.textContent=`
#enemies .bfLayer{position:absolute;inset:0;pointer-events:none;z-index:8;overflow:visible}
.bfLayer i{position:absolute;display:block;left:0;top:0;background:center/contain no-repeat;will-change:translate,scale,opacity;pointer-events:none}
.bfLayer i.sh{background-size:auto 100%;background-repeat:no-repeat;background-position:0 0}
.bfLayer b{position:absolute;left:0;top:0;translate:-50% -50%;font:900 clamp(11px,3.6dvh,16px) Kitchen,sans-serif;color:#fff;-webkit-text-stroke:3px #5b2a10;paint-order:stroke fill;white-space:nowrap;letter-spacing:.02em}
.bfLayer b[data-k=zone]{-webkit-text-stroke-color:#17508a}.bfLayer b[data-k=mark]{-webkit-text-stroke-color:#5a2a8c}.bfLayer b[data-k=chain]{-webkit-text-stroke-color:#8a6a00}
.bfLayer b[data-k=burn],.bfLayer b[data-k=area]{-webkit-text-stroke-color:#a3260d}`;
 document.head.append(st);
 let layer=null,W=1,H=1,live=0;const stat={shots:0,skills:{}};
 const last=new WeakMap(),armed=new WeakMap(),skillAt=new WeakMap(),tagAt=new WeakMap();
 const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 const ok=s=>!(globalThis.stdPower?.low&&s?.enemies.length>=80)&&!(globalThis.stdTurn?.on()&&stdTurn.phase==='prep')&&globalThis.motionBank?.visible!==false&&s===player&&playing&&!paused&&!ended&&!document.hidden&&!reduce()&&(typeof enhancedFeedback!=='function'||enhancedFeedback());
 // Avoid a forced layout between each impact and the next projectile.
 let observed;
 const bounds=new ResizeObserver(([entry])=>{
  W=entry.contentRect.width;H=entry.contentRect.height;
 });
 function ready(){
  const host=document.getElementById('enemies');if(!host)return false;
  if(!layer||!layer.isConnected||layer.parentNode!==host){layer=document.createElement('div');layer.className='bfLayer';layer.setAttribute('aria-hidden','true');host.append(layer)}
  if(observed!==host){
   bounds.disconnect();bounds.observe(host);observed=host;
   W=host.clientWidth;H=host.clientHeight;
  }
  return W>40;
 }
 // Keep a small pool of dense-wave shots in their own layout boundary.
 const shots=[],leased=new Set();
 function clear(){
  cur=null;
  for(const f of flights.values())retire(f);
  for(const entry of active)entry.dispose();
  for(const el of leased)release(el,el.trigger);
 }
 // 절전이어도 적 80마리 미만이면 정식 연출 유지(대표: 최적화로 확정 이펙트 끄지 말 것, 개수만 줄임)
 const packed=()=>globalThis.stdCombatPerf?.low&&player?.enemies.length>=80||sp()===3&&player?.enemies.length>=60;
 function release(el,animation){
  if(!leased.delete(el))return;
  el.trigger=null;
  if(animation)animation.onfinish=animation.oncancel=null;
  if(el.anchor){anchors.delete(el.anchor);el.anchor=null}
  // These are the only two animations owned by a pooled effect. Looking up
  // all subtree animations forces a style flush between consecutive shots.
  animation?.cancel();
  el.stripAnimation?.cancel();el.stripAnimation=null;
  el.replaceChildren();
  for(const key of Object.keys(el.dataset))delete el.dataset[key];
  live=Math.max(0,live-1);
  if(el.localName!=='i'||!packed()||!el.isConnected||shots.length>=3){el.remove();return}

  el.style.visibility='hidden';
  shots.push(el);
 }
 function node(tag,img,w,h){
  if(live>=(packed()?6:player?.enemies.length>=60?14:MAX))return null;
  const el=tag==='i'&&shots.length?shots.pop():document.createElement(tag);
  leased.add(el);el.trigger=null;
  el.className='';el.style.cssText='';
  if(img){el.style.backgroundImage='url('+A+img+'.webp)';el.style.width=w+'px';el.style.height=(h||w)+'px';el.style.marginLeft=-w/2+'px';el.style.marginTop=-(h||w)/2+'px'}
  if(el.parentNode!==layer)layer.append(el);live++;return el;
 }
 const px=(x,y)=>[x*W/100,y*H/100];
 const sp=()=>Math.max(1,typeof speed==='number'?speed:1);
 // 시트 재생: 칸을 차례로 넘김(from~to). 위치 이동은 frames로 따로 줌
 function sheetNode(name,size){
  const el=node('i','sheet-'+name,size);if(!el)return null;
  const strip=document.createElement('span');
  strip.style.cssText='display:block;width:'+SHEET[name]*100+'%;height:100%;background-size:100% 100%';
  strip.style.backgroundImage=el.style.backgroundImage;
  el.style.backgroundImage='none';el.style.overflow='hidden';el.append(strip);
  return el;
 }
 function stepFrames(el,name,ms,delay){
  const count=SHEET[name];
  el.stripAnimation=el.firstElementChild.animate([{transform:'translateX(0)'},{transform:'translateX(-100%)'}],
   {duration:ms,delay,fill:'both',easing:'steps('+count+',end)'});
 }
 // 자세 시트는 자체 예비 동작을 사용하고 나머지는 목표 방향으로만 이동한다.
 const lunges=new WeakMap(),heights=new WeakMap();
 const measureCells=new ResizeObserver(entries=>{
  for(const e of entries)heights.set(e.target,e.borderBoxSize?.[0]?.blockSize||e.contentRect.height);
 });
 for(const cell of grids)measureCells.observe(cell);
 function lunge(i,ux,uy,cfg,leadMs){
  const el=grids[i]?.querySelector('.food');if(!el?.animate)return;
  const r=cfg.reach*Math.min(1.25,Math.max(.8,(heights.get(grids[i])||60)/60));
  const T=leadMs+190;
  globalThis.unitIdle?.hold(grids[i],T);
  lunges.get(el)?.cancel();
  const an=el.animate([
   {translate:'0 0',easing:'ease-in'},
   {offset:leadMs/T,translate:(ux*r)+'px '+(uy*r)+'px',easing:'ease-out'},
   {translate:'0 0'}],{duration:T});
  an.id='bf';lunges.set(el,an);
 }
 // 2026-12-13 대표: 실제 동작 그림(Arena 포즈 시트: 0대기 1뒤로빼기 2찌르기 3회수 4·5걷기 6피격 7승리)으로 공격 동작을 보여 준다.
 // 원래 그림은 공격하는 동안만 잠깐 숨기고 같은 자리에 포즈 그림을 겹쳐 그린다. 판정·위치는 그대로.
 const POSE={roastCarrot:{src:'pose-roastCarrot-g2.webp',n:8,fw:1.5,fx:230/576}};

 for(const p of Object.values(POSE)){p.img=new Image();p.img.src=p.src}
 function poseFx(i,u,ux,leadMs){
  const P=POSE[u.id];
  if(!P)return false;
  if(!P.img){P.img=new Image();P.img.src=P.src}
  if(!P.img.naturalWidth)return false;
  const food=grids[i]?.querySelector('.food'),pc=food?.querySelector('.piece');if(!pc)return false;
  if(food.querySelector('.bfPose'))return true;
  const w=pc.offsetWidth,h=pc.offsetHeight;if(!w)return false;
  const cs=getComputedStyle(pc),ov=document.createElement('i');ov.className='bfPose';
  Object.assign(ov.style,{position:'absolute',left:(pc.offsetLeft+w/2-P.fx*P.fw*w)+'px',top:pc.offsetTop+'px',width:(P.fw*w)+'px',height:h+'px',
   backgroundImage:'url('+P.src+')',backgroundSize:(P.n*100)+'% 100%',backgroundRepeat:'no-repeat',pointerEvents:'none',zIndex:'2',
   transformOrigin:(P.fx*100)+'% 100%',scale:cs.scale==='none'?'':cs.scale,transform:(ux<0?'scaleX(-1) ':'')+'scale('+(cs.getPropertyValue('--fit')||1)+')'});
  const set=f=>ov.style.backgroundPosition=(f*100/(P.n-1))+'% 0';
  set(1);food.append(ov);const vis=pc.style.visibility;pc.style.visibility='hidden';
  const t1=leadMs*.55,t2=leadMs+150,t3=leadMs+330;
  globalThis.unitIdle?.hold(grids[i],t3);
  const ts=[setTimeout(()=>set(2),t1),setTimeout(()=>set(3),t2),setTimeout(()=>{ov.remove();pc.style.visibility=vis},t3)];
  ov.dataset.t=ts.join(',');return true;
 }
 // All combat coordinates are local CSS pixels in #enemies. Keep the last
 // painted position for a lethal hit that has already left the simulation.
 const anchors=new Set(),flights=new Map();
 function point(e){
  const n=mobNodes.get(e);
  if(!packed()&&n?.sprite?.isConnected&&player.enemies.length<48){
   const r=n.sprite.getBoundingClientRect(),lane=$('enemies').getBoundingClientRect();
   if(r.width&&lane.width)return [(r.left+r.width/2-lane.left)*W/lane.width,(r.top+r.height/2-lane.top)*H/lane.height,r.height*H/lane.height];
  }
  const p=globalThis.enemyPaintPoint?.(e);
  return p||[...px(...pos(e.d)),Math.min(34,H*.082)];
 }
 function origin(i){
  if(packed()||player.enemies.length>=48)return [...px(...unitCenter(i)),20];
  const actor=grids[i]?.querySelector('.food .piece'),r=actor?.getBoundingClientRect();
  if(!r?.width)return [...px(...unitCenter(i)),20];
  const lane=$('enemies').getBoundingClientRect();
  return [(r.left+r.width/2-lane.left)*W/lane.width,(r.top+r.height/2-lane.top)*H/lane.height,Math.min(r.width,r.height)*.5];
 }
 function follow(el,e,xy,dy=0){
  const [x,y]=xy;
  el.dataset.target=e.uid;
  el.style.translate=x+'px '+(y+dy)+'px';
  const p=globalThis.enemyPaintPoint?.(e);
  if(p)anchors.add(el.anchor={el,e,dx:x-p[0],dy:y+dy-p[1]});
 }
 function paint(){
  for(const a of anchors){
   if(!a.el.isConnected){anchors.delete(a);continue}
   const p=globalThis.enemyPaintPoint?.(a.e);
   if(p)a.el.style.translate=(p[0]+a.dx)+'px '+(p[1]+a.dy)+'px';
  }
  for(const f of flights.values())moveShot(f);
 }
 function moveShot(f){
  const {el,i,u,e,sx,sy,start,ms}=f;
  if(player.board[i]!==u||!inUnitRange(i,u,e)||!el.isConnected){retire(f);return}
  const [x,y]=globalThis.enemyPaintPoint?.(e)||f.end;
  const t=Math.min(1,Math.max(0,(performance.now()-start)/ms));
  if(f.beam){
   const length=Math.hypot(x-sx,y-sy);
   el.style.transform='translate('+sx+'px,'+sy+'px) rotate('+Math.atan2(y-sy,x-sx)+'rad) scaleX('+Math.min(1,t*1.3)*length/f.width+')';
   return;
  }
  el.style.transform='translate('+(sx+(x-sx)*t)+'px,'+(sy+(y-sy)*t)+'px) rotate('+Math.atan2(y-sy,x-sx)+'rad)';
  if(t===1)retire(f);
 }
 function retire(f){
  if(!f||flights.get(f.i)!==f)return;
  flights.delete(f.i);clearTimeout(f.timer);release(f.el);
 }
 function shoot(i,u,target,leadMs,launch=true){
  if(packed()&&live>=6)return;
  if(!inUnitRange(i,u,target)||globalThis.motionBank?.visible===false)return;
  const cfg=ROLE[dish(u.id).role]||ROLE.기본;
  const [ax,ay,r]=origin(i),end=point(target),[bx,by,h]=end;
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;

  if(poseFx(i,u,ux,leadMs))stat.poses=(stat.poses||0)+1;
  else if(!(sp()===3&&player.enemies.length>=60&&globalThis.motionBank?.get(u.id)?.body))lunge(i,ux,uy,cfg,leadMs);
  stat.shots++;
  retire(flights.get(i));
  if(!launch||impactPrefs.sprites===false)return;
  const {shot,family,kind}=describe(u);
  if(!shot)return;
  const beam=kind==='breath',w=Math.min(30,h*.82);
  const el=node('i',shot,w,beam?h:w*.62);if(!el)return;
  el.dataset.projectile=family;
  el.dataset.kind=kind;
  el.dataset.art=shot;
  if(!beam&&family)unitFx.tint(el,unitFx.profile(u.id,u.grade),A+shot+'.webp');
  if(beam){
   const bf=unitFx.profile(u.id,u.grade);
   el.style.transformOrigin='0 50%';el.style.marginLeft='0';
   el.style.maskImage='url('+A+'kn/smoke-08.webp)';
   el.style.background='linear-gradient(0deg,'+bf.base+','+bf.edge+' 45%,#ffde92 50%,'+bf.edge+' 60%,'+bf.base+')';
   el.style.clipPath='polygon(0 40%,100% 0,100% 100%,0 60%)';
  }
  const reach=Math.min(r*.86,len*.7),sx=ax+ux*reach,sy=ay+uy*reach;
  // Delay release for short flights so arrival stays on the confirmed hit frame.
  const velocity=dish(u.id).profile?.velocity;
  const ms=velocity?Math.min(leadMs,Math.max(20,1000*(len-reach)/velocity/sp())):leadMs;
  const f={el,e:target,i,u,sx,sy,beam,width:w,end,start:performance.now()+leadMs-ms,ms};
  flights.set(i,f);f.timer=setTimeout(()=>retire(f),leadMs+50);moveShot(f);
 }
 // A single victim gets one contact. Nearby copies of a silhouette coalesce;
 // an unrelated victim can still show a different skill. Scan <= MAX, not enemies.
 const active=new Set();
 function impact(i,u,e,skill='',delay=0){
  if(!inUnitRange(i,u,e)||globalThis.motionBank?.visible===false||impactPrefs.sprites===false)return;
  if(sp()===3&&player.enemies.length>=180)return;
  const xy=point(e),[x,y,h]=xy,[ax,ay,r]=origin(i);
  const dist=Math.hypot(x-ax,y-ay);
  const size=Math.min(h*(skill?1.36:1.08),Math.max(0,(dist-r*.9)*1.6));
  if(size<6)return;
  // 같은 적에게 같은 명중이 겹칠 때만 하나로 합친다(다른 적·다른 스킬은 모두 보여 줌).
  for(const v of active){
   if(!v.el.isConnected){v.dispose();continue}
   if(v.e===e&&v.skill===skill&&!skill)return;
   if(v.e===e&&skill&&v.skill===skill)v.dispose();
  }
  const fx=unitFx.profile(u.id,u.grade);
  const element=UNIT[u.id]||ROLE_EL[dish(u.id).role]||'nature';
  const name=SIGN[fx?.kind]||HIT_ART[skill]||EL_HIT[fx?.element]||EL_HIT[element]||'hit-nature';
  const el=sheetNode(name,size);if(!el)return;
  el.dataset.impact=skill||'basic';el.dataset.kind=fx.kind;el.dataset.art='sheet-'+name;
  const ms=(skill?360:230)/Math.sqrt(sp());
  unitFx.tint(el.firstChild,fx,A+'sheet-'+name+'.webp');
  const extra=[];
  if(fx.kind==='claw'||fx.kind==='breath'||u.grade>=6||skill){
   const detail=document.createElement('span');
   const art=fx.kind==='breath'?'sl-claw-red':fx.art;
   detail.style.cssText='position:absolute;inset:0';
   unitFx.tint(detail,fx,A+art+'.webp');el.append(detail);
   const aim=Math.atan2(y-ay,x-ax);
   const motion=fx.kind==='gust'||fx.kind==='spirit'?'rotate(110deg)':fx.kind==='spear'||fx.kind==='dart'?'translateX(20%)':'scale(1)';
   extra.push(detail.animate([{transform:'rotate('+aim+'rad) scale(.35)'},{offset:.26,transform:'rotate('+aim+'rad) scale(1)'},
    {transform:'rotate('+aim+'rad) '+motion+' scale(0)'}],{duration:(skill?350:220)/Math.sqrt(sp()),delay,fill:'both'}));
   if(fx.kind==='breath'&&u.grade>=6){
    const cross=detail.cloneNode();cross.style.scale='-1 1';el.append(cross);
    extra.push(cross.animate([{transform:'scale(0)'},{offset:.4,transform:'scale(1)'},{transform:'scale(0)'}],{duration:220/Math.sqrt(sp()),delay,fill:'both'}));
   }
  }
  if(fx.family==='blunt'){
   const ring=document.createElement('span');
   ring.style.cssText='position:absolute;inset:65% 0 4%;border-radius:50%;border:2px solid #ffdb71;box-shadow:inset 0 0 3px white';
   ring.style.borderColor=fx.edge;el.append(ring);
   extra.push(ring.animate([{transform:'scale(.16)'},{offset:.7,transform:'scale(.96)'},{transform:'scale(1,0)'}],{duration:ms,delay,fill:'both'}));
  }
  follow(el,e,xy);
  el.style.overflow='visible';el.firstChild.style.overflow='hidden';
  const count=SHEET[name];
  const a=el.firstChild.animate([{transform:'translateX(0)'},{transform:'translateX(-'+(100-100/count)+'%)'}],
   {duration:ms,delay,fill:'both',easing:'steps('+(count-1)+',end)'});
  const entry={el,e,xy,size,skill,dispose(){
   if(!active.delete(entry))return;
   for(const x of extra)x.cancel();
   release(el,a);
  }};
  el.trigger=a;active.add(entry);
  a.onfinish=a.oncancel=entry.dispose;
 }
 function pickTarget(s,i,u){
  const reach=rangeBox(i,unitRange(u));
  let best=null;const boss=dish(u.id).role==='보스',elite=boss&&turnBattle(s);
  for(const e of s.enemies){
   if(!(e.hp>0))continue;
   if(!reach.onPath(e.d))continue;
   if(!best){best=e;continue}
   if(boss&&(best.type==='boss')!==(e.type==='boss')){if(e.type==='boss')best=e;continue}
   if(elite&&(best.type==='armor')!==(e.type==='armor')){if(e.type==='armor')best=e;continue}
   if(e.d>best.d)best=e;
  }
  return best;
 }
 // 공격이 나가기 직전(남은 대기 0.2초)부터 미리 움직여서, 발사체가 닿는 순간과 실제 명중이 맞도록 한다.
 const baseStep=step;
 step=function(s,dt,isAI){
  const r=baseStep.apply(this,arguments);
  try{
   if(isAI||!ok(s)||s.status!=='live'||!s.enemies.length||!ready())return r;

   for(let i=0;i<s.board.length;i++){
    const u=s.board[i];if(!u)continue;
    const profile=dish(u.id).profile;
    const lead=profile?Math.min(profile.interval*.6,105/profile.velocity):LEAD;
    if(u.cd>lead){armed.set(u,true);continue}
    if(!(u.cd>0)||armed.get(u)===false)continue;
    if(typeof strategyFrozen==='function'&&strategyFrozen(s,u))continue;
    const t=pickTarget(s,i,u);if(!t)continue;
    armed.set(u,false);last.set(u,performance.now());
    shoot(i,u,t,Math.max(30,u.cd*1000/sp()));
   }
  }catch(e){console.warn('battlefx',e)}
  return r;
 };
 // 명중 순간: 대기 없이 바로 나간 공격은 여기서 짧게 보여 주고, 이번 공격에서 실제로 일어난 효과(연쇄·폭발·빙결·화상·약화)를 모은다.
 let cur=null;
 const has=(u,t)=>!!u.effects?.some(x=>x.tag===t);
 function emit(c){
  if(cur===c)cur=null;
  if(!ok(c.s)||c.s.board[c.i]!==c.u)return;
  const role=dish(c.u.id).role;
  const skill=c.recipe||(c.extra.length?(c.chain?'chain':'area'):role==='감속'||has(c.u,'감속')?'zone':has(c.u,'화상')?'burn':role==='방깎'||has(c.u,'방깎')||has(c.u,'약화')?'mark':has(c.u,'강타')&&c.target.type==='boss'?'boss':'');
  if(skill)skillFx({...c,skill});
  else impact(c.i,c.u,c.target);
 }
 const basePose=queuePose;
 queuePose=function(s,i,u,target){
  const r=basePose.apply(this,arguments);
  try{
   if(ok(s)&&inUnitRange(i,u,target)&&ready()){
    retire(flights.get(i));
    if(packed()&&live>=6){cur=null;return r}
    if(performance.now()-(last.get(u)||0)>LEAD*1000/sp()+260){
     last.set(u,performance.now());shoot(i,u,target,90,globalThis.unitFx?.profile(u.id,u.grade).kind==='breath');
    }
    // Only the pose sheet hides the actor. Keep authored strikes on visible sprites.
    const pending=pendingPoses.get(s)?.get(i);
    if(pending&&grids[i]?.querySelector('.bfPose'))pending.released=true;
    const c=cur={s,i,u,target,extra:[],chain:false,again:false,recipe:''};
    queueMicrotask(()=>{try{emit(c)}catch(e){console.warn('battlefx',e)}});
   }
  }catch(e){console.warn('battlefx',e)}
  return r;
 };
 const baseHit=queueHit;
 queueHit=function(s,i,e,from,branch,loss){
  const c=cur;
  if(c&&s===c.s&&i===c.i&&s.board[i]===c.u&&loss>0){
   if(e!==c.target){c.extra.push(e);if(branch==='chain')c.chain=true;if(branch==='pierce')c.recipe='pierce'}
   else if(branch)c.again=true;
  }
  return baseHit.apply(this,arguments);
 };
 function skillFx(c){
  const cfg=SKILL[c.skill];
  if(!cfg||impactPrefs.sprites===false||!ok(c.s)||!ready()||!inUnitRange(c.i,c.u,c.target))return;
  const now=performance.now(),gap=c.skill==='burn'||c.skill==='zone'||c.skill==='mark'?900:320;
  if(now-(skillAt.get(c.u)??-Infinity)<gap/Math.sqrt(sp())){
   impact(c.i,c.u,c.target);return;
  }
  skillAt.set(c.u,now);stat.skills[c.skill]=(stat.skills[c.skill]||0)+1;
  impact(c.i,c.u,c.target,c.skill);
  // One detonation for the whole area. Chain and pierce progress in hit order.
  if(c.skill==='chain'||c.skill==='pierce'){
   const seen=new Set([c.target]);
   for(const e of c.extra){
    if(seen.has(e))continue;
    impact(c.i,c.u,e,c.skill,seen.size*(c.skill==='chain'?65:38)/sp());
    seen.add(e);
    if(seen.size===4)break;
   }
  }
  if(now-(tagAt.get(c.u)||0)<1100||player.enemies.length>=48)return;
  const xy=point(c.target),el=node('b');if(!el)return;
  tagAt.set(c.u,now);
  el.dataset.k=c.skill;el.textContent=cfg[0];
  el.style.cssText='left:0;top:0;font-size:11px;translate:-50% -100%;-webkit-text-stroke:2px #522200';
  follow(el,c.target,xy,-xy[2]*.47);
  const a=el.animate([{scale:'.85'},{scale:'1'},{scale:'1'}],{duration:470});
  el.trigger=a;a.onfinish=a.oncancel=()=>release(el,a);
 }
 // 레시피 고유 스킬(관통·강타 등)이 실제로 발동했으면 그 이름으로 보여 준다.
 if(typeof extraSkill==='function'){
  const baseSkill=extraSkill;
  extraSkill=function(s,i,u){
   const c=cur,mine=c&&s===c.s&&i===c.i&&c.u===u?c:null;
   if(!mine)return baseSkill.apply(this,arguments);
   const signature=dish(u.id).signature,priorHits=u.signatureHits||0;
   const n=mine.extra.length,again=mine.again,before=pendingPoses.get(s)?.get(i)?.skill;
   mine.again=false;
   try{return baseSkill.apply(this,arguments)}
   finally{
    const sk=(typeof EXTRA_MAP!=='undefined'&&EXTRA_MAP.get(u.id)?.skill)||'';
    if(sk&&SKILL[sk]&&(mine.extra.length>n||mine.again||(!before&&pendingPoses.get(s)?.get(i)?.skill===sk)))mine.recipe=sk;
    if(signature&&u.signatureHits>priorHits&&u.signatureHits%signature.every===0){
     // spread and pierce use a chain branch internally. Show the actual recipe.
     const kind=SIGNATURE[signature.effect];
     if(kind&&(mine.extra.length>n||mine.again||['mark','zone','burn'].includes(kind)))mine.recipe=kind;
    }
    mine.again=mine.again||again;
   }
  };
 }
 if(typeof showContacts==='function'){
  const baseContacts=showContacts;
  showContacts=function(field,hits,prefs={}){
   if((navigator.webdriver&&!window.stdBattleFxInTest)||!ok(player)||!hits?.length)return baseContacts.apply(this,arguments);
   if(prefs.numbers!==false)baseContacts.call(this,field,hits,{...prefs,sprites:false});
   const keep=hits.filter(q=>q.chefCue);
   if(keep.length)baseContacts.call(this,field,keep,{...prefs,numbers:false});
  };
 }
 window.stdBattleFx={clear,describe,SHAPE,SIGNATURE,pickTarget,paint,point,origin,shoot,impact,skillFx,ready,element:u=>globalThis.unitFx?.profile(u.id,u.grade).element||UNIT[u.id]||ROLE_EL[dish(u.id).role]||'nature',weapon:weaponOf,ROLE,SKILL,stat,live:()=>live,count:()=>layer?layer.childElementCount:0};
})();
