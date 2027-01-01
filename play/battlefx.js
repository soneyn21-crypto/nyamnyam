// 2026-12-13 대표: "몬스터를 보고 공격해야 하는데 죄다 정면 보고 … 스킬도 안 쓰고", "이펙트랑 소스 준 것도 활용해"
// 기존 확정 연출(포즈 그림·명중 표시·피해 숫자·타격감)은 그대로 두고 그 위에 얹는 층. 판정·피해·저장은 건드리지 않음.
// 1) 공격 직전 적 쪽으로 몸을 젖혔다가 달려들기  2) 역할별 발사체가 적에게 날아감  3) 스킬 발동 시 전용 이펙트 + 한 단어 표시
// 그림은 전부 기존 원본(src/c14 fxw_*, sk_*)을 줄이고 색만 입힌 것(art/fx/).
(function(){
 if(typeof step!=='function'||typeof queuePose!=='function'||window.stdBattleFx)return;
 const A='art/fx/',LEAD=.2,MAX=120;
 // 12-15 저사양 최적화 스위치(측정용 끄기: localStorage nyamnyam.play.perf1215=off)
 const perfOn=(()=>{try{return localStorage.getItem('nyamnyam.play.perf1215')!=='off'}catch{return true}})();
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
 // Use the same card the board paints. Merges change anatomy, not rarity.
 // Older recipes without a roster card use their battle grade.
 function tier(id,grade){
  const key=globalThis.art53?.resolve(id);
  const star=Math.max(globalThis.nyamSys?.byId?.[key]?.star??0,grade>=6?grade:0)||grade;
  return star>=7?3:star>=6?2:star>=4?1:0;
 }
 const profiles=new WeakMap();
 function describe(u){
  const fx=unitFx.profile(u.id,u.grade);
  if(profiles.has(fx))return profiles.get(fx);
  const {kind,element,art,family}=fx;
  const fire=element==='fire',ice=element==='ice',water=element==='water',dark=element==='magic';
  const slam=family==='blunt',cut=kind==='twin'||kind==='sword';
  const shot=kind==='food'?'shot-orange':kind==='breath'?'sk-pierce':kind==='magic'?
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
.bfLayer i,#enemies .arenaImpact{position:absolute;display:block;left:0;top:0;background:center/contain no-repeat;will-change:translate,scale,opacity;pointer-events:none}
#enemies .arenaImpact{z-index:8}
.bfLayer i.sh{background-size:auto 100%;background-repeat:no-repeat;background-position:0 0}
.bfLayer b{position:absolute;left:0;top:0;translate:-50% -50%;font:900 clamp(11px,3.6dvh,16px) Kitchen,sans-serif;color:#fff;-webkit-text-stroke:3px #5b2a10;paint-order:stroke fill;white-space:nowrap;letter-spacing:.02em}
.bfLayer b[data-k=zone]{-webkit-text-stroke-color:#17508a}.bfLayer b[data-k=mark]{-webkit-text-stroke-color:#5a2a8c}.bfLayer b[data-k=chain]{-webkit-text-stroke-color:#8a6a00}
.bfLayer b[data-k=burn],.bfLayer b[data-k=area]{-webkit-text-stroke-color:#a3260d}`;
 document.head.append(st);
 let layer=null,shotRoot=null,W=1,H=1,live=0;const stat={shots:0,skills:{}};
 const last=new WeakMap(),armed=new WeakMap(),skillAt=new WeakMap(),tagAt=new WeakMap();
 const motionQuery=matchMedia('(prefers-reduced-motion:reduce)');
 const reduce=()=>motionQuery.matches;
 const ok=s=>!(globalThis.stdTurn?.on()&&stdTurn.phase==='prep')&&globalThis.motionBank?.visible!==false&&s===player&&playing&&!paused&&!ended&&!document.hidden&&!reduce()&&(typeof enhancedFeedback!=='function'||enhancedFeedback());
 // Avoid a forced layout between each impact and the next projectile.
 let observed;
 const bounds=new ResizeObserver(([entry])=>{
  W=entry.contentRect.width;H=entry.contentRect.height;
 });
 function ready(){
  const host=document.getElementById('enemies');if(!host)return false;
  if(!layer||!layer.isConnected||layer.parentNode!==host){layer=document.createElement('div');layer.className='bfLayer';layer.setAttribute('aria-hidden','true');host.append(layer);
   // A moving projectile updates its inline transform every paint. Keep
   // these style mutations out of the HUD's relational CSS selectors.
   shotRoot=layer;
   if(layer.attachShadow){
    const root=layer.attachShadow({mode:'open'});
    const css=document.createElement('style');
    css.textContent="*{box-sizing:border-box}"+st.textContent.replaceAll('.bfLayer ',':host ').replaceAll('#enemies .arenaImpact',':host .arenaImpact');
    root.append(css);shotRoot=root;
   }
  }
  if(observed!==host){
   bounds.disconnect();bounds.observe(host);observed=host;
   W=(typeof laneWidth==='number'&&laneWidth)||host.clientWidth;
   H=(typeof laneHeight==='number'&&laneHeight)||host.clientHeight;
  }
  return W>40;
 }
 // Keep a small pool of dense-wave shots in their own layout boundary.
 const shots=[],leased=new Set();
 function clear(){
  resetChips();cur=null;rangeHits=new WeakMap();streaks.clear();decals.clear();sweeps.clear();sparks.clear();sparkLayer.remove();battleScene.cancel(sparkFrame);sparkFrame=0;camera?.cancel();flash?.remove();
  for(const f of flights.values())retire(f);
  for(const entry of active)entry.dispose();
  for(const el of leased)release(el,el.trigger);
 }
 // 절전이어도 적 80마리 미만이면 정식 연출 유지(대표: 최적화로 확정 이펙트 끄지 말 것, 개수만 줄임)
 const packed=()=>player?.enemies.length>=80&&(globalThis.stdCombatPerf?.low||globalThis.stdPower?.low||sp()>=2||player.enemies.length>=120);
 function release(el,animation){
  if(!leased.delete(el))return;
  el.remove();
  el.trigger=null;
  if(animation)animation.onfinish=animation.oncancel=null;
  if(el.anchor){anchors.delete(el.anchor);el.anchor=null}
  // Drop animated children without forcing a subtree style flush.
  animation?.cancel();
  el.replaceChildren();
  for(const key of Object.keys(el.dataset))delete el.dataset[key];
  live=Math.max(0,live-1);
  if(el.localName!=='i'||!packed()||shots.length>=6)return;
  shots.push(el);
 }
 function node(tag,img,w,h){
  if(live>=(packed()?6:player?.enemies.length>=80?14:MAX))return null;
  const el=tag==='i'&&shots.length?shots.pop():document.createElement(tag);
  leased.add(el);el.trigger=null;
  if(el.className)el.className='';
  el.style.cssText=img?'background-image:url('+A+img+'.webp);width:'+w+'px;height:'+(h||w)+'px;margin-left:'+(-w/2)+'px;margin-top:'+(-(h||w)/2)+'px':'';
  if(el.parentNode!==shotRoot)shotRoot.append(el);live++;return el;
 }
 const px=(x,y)=>[x*W/100,y*H/100];
 const sp=()=>Math.max(1,typeof speed==='number'?speed:1);
 // 시트 재생: 칸을 차례로 넘김(from~to). 위치 이동은 frames로 따로 줌
 function sheetNode(name,size){
  const el=node('i','sheet-'+name,size);if(!el)return null;
  const strip=document.createElement('span');
  strip.style.cssText='display:block;width:'+SHEET[name]*100+'%;height:100%;background-size:contain;background-repeat:no-repeat';
  strip.style.backgroundImage=el.style.backgroundImage;
  el.style.backgroundImage='none';el.style.overflow='hidden';el.append(strip);
  return el;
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
 // 12-15 저사양: 같은 화면 프레임 안에서는 사각형을 한 번만 잰다(발사마다 재면 강제 레이아웃이 반복됨). 위치 결과는 같다.
 const rects=new Map();let rectAt=0;
 function rectOf(el){
  if(!perfOn)return el.getBoundingClientRect();
  let r=rects.get(el);if(r)return r;
  if(!rectAt){
   rectAt=requestAnimationFrame(()=>{rects.clear();rectAt=0});
   // 이번 프레임에서 실제 요청한 요소만 한 번씩 측정한다.
  }
  r=el.getBoundingClientRect();rects.set(el,r);return r;
 }
 globalThis.nyamFrameRect=rectOf;
 // 12-16 끊김: 전투 중 적·요리몬 위치는 그리기 좌표로 계산(프레임마다 레이아웃 강제 읽기 없앰)
 if(globalThis.nyamFxRectLimit==null)globalThis.nyamFxRectLimit=-1;
 function point(e){
  const n=mobNodes.get(e);
  if(!packed()&&n?.sprite?.isConnected&&player.enemies.length<(globalThis.nyamFxRectLimit||80)){
   const r=rectOf(n.sprite),lane=rectOf($('enemies'));
   if(r.width&&lane.width)return [(r.left+r.width/2-lane.left)*W/lane.width,(r.top+r.height/2-lane.top)*H/lane.height,r.height*H/lane.height];
  }
  const p=globalThis.enemyPaintPoint?.(e);
  return p||[...px(...pos(e.d)),Math.min(80,Math.min(H,W*.75)*.128)];
 }
 function origin(i){
  if(packed()||player.enemies.length>=(globalThis.nyamFxRectLimit||80))return [...px(...unitCenter(i,player.board[i])),20]; // 12-16: 물량 전투 최적화 켬이면 40부터 레이아웃 읽기 없이 칸 중심
  const actor=grids[i]?.querySelector('.food .piece'),r=actor&&rectOf(actor);
  if(!r?.width)return [...px(...unitCenter(i,player.board[i])),20];
  const lane=rectOf($('enemies'));
  return [(r.left+r.width/2-lane.left)*W/lane.width,(r.top+r.height/2-lane.top)*H/lane.height,Math.min(r.width,r.height)*.5];
 }
 function follow(el,e,xy,dy=0){
  const [x,y]=xy;
  el.dataset.target=e.uid;
  el.style.translate=x+'px '+(y+dy)+'px';
  const p=globalThis.enemyPaintPoint?.(e);
  if(p)anchors.add(el.anchor={el,e,dx:x-p[0],dy:y+dy-p[1]});
 }
 function paint(now=performance.now()){
  for(const a of anchors){
   if(!a.el.isConnected){anchors.delete(a);continue}
   const p=globalThis.enemyPaintPoint?.(a.e);
   if(p)a.el.style.translate=(p[0]+a.dx)+'px '+(p[1]+a.dy)+'px';
  }
  for(const f of flights.values())moveShot(f,now);
 }
 function moveShot(f,now=performance.now()){
  const {el,i,u,e,sx,sy,start,ms}=f;
  if(player.board[i]!==u||!inUnitRange(i,u,e)||!el.isConnected){retire(f);return}
  const [x,y]=f.end=globalThis.enemyPaintPoint?.(e)||f.end;
  const t=Math.min(1,Math.max(0,(now-start)/ms));
  const dx=x-sx,dy=y-sy,angle=Math.atan2(dy-4*f.arc*(1-2*t),dx);
  const px=sx+dx*t,py=sy+dy*t-4*f.arc*t*(1-t);
  el.style.opacity=Math.min(1,t*7);
  el.style.transform='translate('+px+'px,'+py+'px) rotate('+angle+'rad)';
  if(!f.trail.length){if(t===1)retire(f,true);return}
  const cos=Math.cos(angle),sin=Math.sin(angle);
  for(let j=0;j<f.trail.length;j++){
   const tail=f.trail[j],q=(j+1)/(f.trail.length+1),at=t-q*(f.beam?.94:.52);
   tail.style.opacity=at<=0?0:(1-q)*(f.beam?.95:.6)*Math.min(1,at*9);
   if(at<=0)continue;
   const a=sx+dx*at-px,b=sy+dy*at-4*f.arc*at*(1-at)-py;
   const drift=f.beam?Math.sin(13*t-j)*f.width*.09:0;
   tail.style.transform='translate('+(a*cos+b*sin)+'px,'+(b*cos-a*sin+drift)+'px) scale('+(1-q*.7)+')';
  }
  if(t===1)retire(f,true);
 }
 function retire(f,landed=false){
  if(!f||flights.get(f.i)!==f)return;
  flights.delete(f.i);clearTimeout(f.timer);
  const {el}=f;
  if(!landed||player.enemies.length>=80||!Number(el.style.opacity)){release(el);return}
  // Let the wake close on the point of contact as the impact sheet takes over.
  el.style.backgroundImage='none';
  for(const tail of f.trail)tail.animate([{transform:tail.style.transform},{transform:'translate(0,0) scale(.25)'}],{duration:85,fill:'both'});
  const fade=el.trigger=el.animate([{opacity:el.style.opacity},{opacity:0}],85);
  fade.onfinish=fade.oncancel=()=>release(el,fade);
 }
 function shoot(i,u,target,leadMs,launch=true){
  const simple=tier(u.id,u.grade)===0;
  if(!globalThis.nyamVolley&&!simple&&packed()&&live+streaks.size>=6)return;
  if(!inUnitRange(i,u,target)||globalThis.motionBank?.visible===false)return;
  const cfg=ROLE[dish(u.id).role]||ROLE.기본;
  const [ax,ay,r]=origin(i),end=point(target),[bx,by,h]=end;
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;

  // Authored strips already include charge, reach and recoil. Retain the projectile.
  if(globalThis.art53?.hasMotion(u.id,u.grade))stat.poses=(stat.poses||0)+1;
  else if(poseFx(i,u,ux,leadMs))stat.poses=(stat.poses||0)+1;
  else if(!(sp()===3&&player.enemies.length>=80&&globalThis.motionBank?.get(u.id)?.body))lunge(i,ux,uy,cfg,leadMs);
  stat.shots++;
  if(launch)globalThis.combatAudio?.launch?.(u);
  retire(flights.get(i));
  if(!launch||impactPrefs.sprites===false)return;
  const reach=Math.min(r*.86,len*.7),sx=ax+ux*reach,sy=ay+uy*reach;
  const spec=describe(u),no=Number(globalThis.art53?.resolve(u.id)?.slice(1))
  if(globalThis.nyamVolley){
   const mark=nyamVolley.get(no,spec.kind,unitFx.profile(u.id,u.grade).edge)
   streaks.set(i,{i,u,target,mark,sx,sy,bx,by,lead:leadMs,size:mark.scale*Math.max(20,Math.min(46,h*(simple?1.03:1.3))),
    el:looks(u)||spec.element||'fire',simple,start:performance.now(),shown:false})
   stat.batched=(stat.batched||0)+1
   startSparks();return
  }
  if((packed()||globalThis.stdPower?.low&&speed===3)&&streak(i,u,target,sx,sy,bx,by,h,leadMs,len,reach,describe(u)))return;
  const charge=node('i','hit-flash',Math.max(24,h*1.18));
  if(charge){
   charge.style.translate=sx+'px '+sy+'px';
   const gather=charge.trigger=charge.animate([
    {opacity:0,transform:'rotate(-70deg) scale(1.3)'},
    {offset:.6,opacity:.88,transform:'rotate(-15deg) scale(.55)'},
    {opacity:0,transform:'rotate(22deg) scale(.18)'}
   ],Math.max(55,leadMs*.66));
   gather.oncancel=gather.onfinish=()=>release(charge,gather);
  }
  const {shot,family,kind}=describe(u);
  if(!shot){
   // Carry the authored weapon along the attack vector, never resize it to reach the target.
   const thrust=kind==='spear',slam=family==='blunt';
   const art=thrust?'wp-holylance':slam?'wp-hammer':kind==='claw'?'sl-claw-red':'sl-sweep-cyan';
   const stroke=node('i',art,Math.max(36,h*(thrust?1.6:1.92)));
   if(!stroke)return;
   const dir=Math.atan2(dy,dx),v=accent(),duration=leadMs+92;
   const frames=[0,.32,.68,1].map((t,k)=>{
    const q=thrust?t*t:t,bend=thrust?0:Math.sin(t*Math.PI)*h*(slam?.85:.56);
    const turn=thrust?0:(t-1)*(slam?1.68:2.3);
    const a=sx+(bx-sx)*q+uy*bend,b=sy+(by-sy)*q-ux*bend;
    return {offset:t*leadMs/duration,opacity:[0,.54,1,.92][k],
     transform:'translate('+a+'px,'+b+'px) rotate('+(dir+turn+v.angle*.006)+'rad) scale('+v.scale+')'};
   });
   frames.push({opacity:0,transform:'translate('+(bx+ux*h*.52)+'px,'+(by+uy*h*.52)+'px) rotate('+(dir+(thrust?0:.62))+'rad) scale(.82)'});
   const a=stroke.trigger=stroke.animate(frames,{duration,fill:'both'});
   a.oncancel=a.onfinish=()=>release(stroke,a);
   return;
  }
  const beam=kind==='breath',w=Math.max(26,Math.min(48,h*1.26));
  const el=node('i',shot,w);if(!el)return;
  el.dataset.projectile=family;
  el.dataset.kind=kind;
  el.dataset.art=shot;
  const fx=unitFx.profile(u.id,u.grade);
  const ing=dish(u.id).need;
  if(kind==='food'&&ing?.length){
   const food=ing[target.uid%ing.length];
   el.style.cssText+=';'+(globalThis.pantryBackground?.('food/raw'+food)||ingredientAtlasStyle(food));
   el.style.height=w+'px';el.style.marginTop=-w/2+'px';
  }
  el.style.filter=globalThis.stdPower?.low?'brightness(1.38)':'brightness(1.38) drop-shadow(0 0 4px '+fx.edge+')';
  // Delay release for short flights so arrival stays on the confirmed hit frame.
  const velocity=dish(u.id).profile?.velocity;
  const travel=leadMs*.78;
  const ms=velocity&&!beam?Math.min(travel,Math.max(80,1000*(len-reach)/velocity/sp())):travel;
  const muzzle=node('i','hit-flash',w*1.32);
  if(muzzle){
   muzzle.dataset.muzzle=kind;muzzle.style.translate=sx+'px '+sy+'px';
   muzzle.style.filter=globalThis.stdPower?.low?'none':'drop-shadow(0 0 6px '+fx.edge+')';
   const a=muzzle.trigger=muzzle.animate([{scale:'.4',opacity:0},{offset:.21,scale:'1.1',opacity:1},{scale:'1.65',opacity:0}],
    {duration:118,delay:leadMs-ms,fill:'both'});
   a.oncancel=a.onfinish=()=>release(muzzle,a);
  }
  // A train of independent, uniformly scaled samples follows the moving head.
  const trail=[];
  const samples=player.enemies.length>=80?2:globalThis.stdPower?.low?(beam?4:2):beam?9:4;
  for(let j=1;j<=samples;j++){
   const tail=document.createElement('span');
   tail.className='shotTrail';
   const art=beam?'wp-arrowfire':j===1?shot:'hit-flash';
   tail.style.cssText='position:absolute;inset:0;pointer-events:none;background:center/contain no-repeat url('+A+art+'.webp);z-index:-1';
   el.append(tail);trail.push(tail);
  }
  const f={el,trail,arc:kind==='food'?Math.min(37,len*.18):0,e:target,i,u,sx,sy,beam,width:w,end,start:performance.now()+leadMs-ms,ms};
  flights.set(i,f);f.timer=setTimeout(()=>retire(f),leadMs+50);moveShot(f);
 }
 // A single victim gets one contact. Nearby copies of a silhouette coalesce;
 // an unrelated victim can still show a different skill. Scan <= MAX, not enemies.
 // Optional Arena sheets. Decode once, retain the original strip on errors.
 const atlas=new Map(),slots=['slash'];
 const sheetSlot={'hit-fire':'fire','hit-ice':'ice','hit-earth':'earth','hit-lightning':'lightning',
  'water-hit':'water','water-skill':'water','grape-hit':'magic','grape-skill':'magic','hit-holy':'holy','hit-space':'magic'};
 for(const key of slots){
  const img=new Image();img.src=A+'vfx-'+key+'.webp';
  img.decode().then(()=>{
   if(img.naturalWidth===2*img.naturalHeight&&img.naturalWidth%4===0)atlas.set(key,img);
  }).catch(()=>{});
 }
 function slot(fx,skill,name){
  if(skill==='chain')return 'lightning';
  if(skill==='burn')return null;
  if(['sword','claw','twin'].includes(fx.kind))return 'slash';
  if(fx.kind==='breath')return fx.element;
  return sheetSlot[name]||fx.element;
 }
 function strip(el,name,fx,skill,ms,delay){
  const key=slot(fx,skill,name),img=atlas.get(key),child=el.firstChild;
  const count=img?8:SHEET[name];
  const clip=document.createElement('span');
  clip.style.cssText='display:block;position:absolute;inset:0;overflow:hidden';
  el.prepend(clip);clip.append(child);
  if(img){
   el.dataset.art='vfx-'+key;
   // The delivered slash sheet has real alpha.
   el.className='arenaImpact';
   child.style.cssText='display:block;width:400%;height:200%;background:url('+img.src+') 0 0/contain no-repeat';
  }else if(skill!=='chain'&&skill!=='pierce')unitFx.tint(child,fx,A+'sheet-'+name+'.webp');
  const frames=Array.from({length:count+1},(_,i)=>{
   const k=Math.min(count-1,i),x=img?k%4:k,y=img?k>>2:0;
   return {transform:'translate('+(-100*x/(img?4:count))+'%,'+(-y*50)+'%)',easing:'steps(1,end)'};
  });
  child.animate(frames,{duration:ms,delay,fill:'both'});
  return {clip,frames};

 }
 const reactions=new WeakMap(),sparks=new Map(),sparkLayer=document.createElement('canvas');
 const pen=combatPen(sparkLayer),flare=new Image(),earth=new Image(),shock=new Image();
 flare._fxKey='hit-flash';flare.src=A+'hit-flash.webp';earth.src=A+'sheet-hit-earth.webp';shock.src=A+'hit-shock.webp';
 sparkLayer.className='strikeSparks';
 sparkLayer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:9;contain:strict';
 let lastFocus=-Infinity;
 let sparkRelease=0,sparkFrame=0,lastPulse=-Infinity,lastCamera=-Infinity,camera,flash;
 // Absolute transforms keep rotating fragments independent without a state stack.
 let sparkRatio=1;
 // The dense lane already has a transparent effects canvas. Draw the same weapons,
 // charge and afterimages there instead of creating a DOM subtree per projectile.
 const streaks=new Map(),textures=new Map();
 function texture(key){
  let img=textures.get(key);
  if(!img){
   img=new Image();img.decoding='async';img.src=A+key+'.webp';img._fxKey=key;textures.set(key,img);
  }
  return img;
 }
 // Reuse the ingredient atlas region selected by the recipe UI. If an
 // optional pantry sheet isn't present the standard shot remains available.
 const ingredientSources=new Map()
 function foodRegion(u,target){
  const need=dish(u.id).need
  if(!need?.length)return null
  const id=need[target.uid%need.length]
  const pantry=globalThis.pantryBackground?.('food/raw'+id)
  const style=pantry||ingredientAtlasStyle(id)
  const url=style?.match(/url\(([^)]+)\)/)?.[1]
  if(!url)return null
  let image=ingredientSources.get(url)
  if(!image){
   image=new Image();image.decoding='async';image.src=url
   ingredientSources.set(url,image)
  }
  if(!image.complete||!image.naturalWidth)return null
  const pairs=[...style.matchAll(/([\d.]+)%\s+([\d.]+)%/g)]
  if(pairs.length!==2)return null
  const [,x,y]=pairs[pantry?0:1],[,w,h]=pairs[pantry?1:0]
  const sw=100*image.naturalWidth/w,sh=100*image.naturalHeight/h
  return [image,Math.round((image.naturalWidth-sw)*x/100),Math.round((image.naturalHeight-sh)*y/100),sw,sh]
 }
 function streak(i,u,target,sx,sy,bx,by,h,lead,len,reach,profile){
  const {shot,kind,family}=profile;
  const food=kind==='food'&&globalThis.stdPower?.low&&foodRegion(u,target);
  if(kind==='food'&&!food)return false;
  const thrust=kind==='spear',slam=family==='blunt',beam=kind==='breath';
  const img=texture(shot||(thrust?'wp-holylance':slam?'wp-hammer':kind==='claw'?'sl-claw-red':'sl-sweep-cyan'));
  if(!img.naturalWidth||!flare.naturalWidth)return false;
  const velocity=dish(u.id).profile?.velocity;
  const ms=shot?(velocity&&!beam?Math.min(lead*.78,Math.max(80,1000*(len-reach)/velocity/sp())):lead*.78):lead;
  const size=shot?Math.max(26,Math.min(48,h*1.26)):Math.max(36,h*(thrust?1.6:1.92));
  streaks.set(i,{i,u,food,arc:food?Math.min(37,len*.18):0,target,img,sx,sy,bx,by,h,lead,ms,size,shot,thrust,slam,beam,
   tail:beam?texture('wp-arrowfire'):img,start:performance.now(),shown:false});
  stat.batched=(stat.batched||0)+1;
  startSparks();
  return true;
 }
 function blit(img,x,y,angle,size,alpha,region){
  if(alpha<=0||!img.naturalWidth)return;
  const small=globalThis.stdPower?.low&&stdBattleFx.compactArt?.get(img._fxKey)
  const c=Math.cos(angle)*sparkRatio,s=Math.sin(angle)*sparkRatio;
  pen.setTransform(c,s,-s,c,x*sparkRatio,y*sparkRatio);
  pen.globalAlpha=Math.min(1,alpha);
  const k=size/Math.max(img.naturalWidth,img.naturalHeight);
  const w=img.naturalWidth*k,h=img.naturalHeight*k;
  if(region){pen.drawImage(...region,-size/2,-size/2,size,size);return}
  if(!battleScene.composite(small||img,x,y,angle,w,h,alpha,'shots'))
   pen.drawImage(small||img,-w/2,-h/2,w,h);
 }
 // 평타도 스킬처럼 보이게: 그림 한 장을 날리지 않고 속성 시트(art/fx/skill)의 칸을 돌린다
 const reels=new Map(),bursts=[],glows=new Map()
 const HUE={fire:'#ff6a1f',ice:'#5cc8ff',water:'#2fa8ff',nature:'#8dff3c',earth:'#ff9a3c',holy:'#ffe070',magic:'#d04bff',lightning:'#ffe65a'}
 function reel(el,phase){
  if(phase==='projectile'&&el==='holy')el='lightning'
  const key=el+phase,hit=reels.get(key);if(hit)return hit
  const s=globalThis.stdBattleFx?.phase?.(el)?.[phase];if(!s?.image)return
  const side=phase==='impact'?160:128,list=[]
  for(let k=0;k<s.frames;k++){
   const c=document.createElement('canvas');c.width=c.height=side
   const g=c.getContext('2d');g.imageSmoothingQuality='high'
   g.drawImage(s.image,k%s.cols*s.sw,Math.floor(k/s.cols)*s.sh,s.sw,s.sh,0,0,side,side)
   // 밝은 잔디 위에서도 타오르게 속을 한 번 더 밝힌다
   g.globalCompositeOperation='lighter';g.globalAlpha=.32;g.drawImage(c,0,0);list.push(c)
  }
  reels.set(key,list);return list
 }
 function glow(el){
  if(glows.has(el))return glows.get(el)
  const c=document.createElement('canvas');c.width=c.height=96
  const g=c.getContext('2d'),r=g.createRadialGradient(48,48,2,48,48,48),h=HUE[el]||HUE.fire
  r.addColorStop(0,'#fffbe6e6');r.addColorStop(.22,h+'b8');r.addColorStop(.55,h+'4a');r.addColorStop(1,h+'00')
  g.fillStyle=r;g.fillRect(0,0,96,96);glows.set(el,c);return c
 }
 function dab(img,x,y,a,w,h,alpha,kind='shots'){
  if(alpha<=0||battleScene.composite(img,x,y,a,w,h,alpha,kind))return
  const c=Math.cos(a)*sparkRatio,s=Math.sin(a)*sparkRatio
  pen.setTransform(c,s,-s,c,x*sparkRatio,y*sparkRatio);pen.globalAlpha=Math.min(1,alpha)
  pen.drawImage(img,-w/2,-h/2,w,h)
 }
 function bolt(f,now,age,dx,dy){
  const run=reel(f.el,'projectile');if(!run)return false
  const {sx,sy,lead,i}=f,p=Math.min(1,age/lead),bend=f.mark.arc*.6*Math.min(90,Math.hypot(dx,dy))
  const at=q=>[sx+q*dx,sy+q*dy-4*q*(1-q)*bend,Math.atan2(dy-4*bend*(1-2*q),dx)]
  const z=f.size*1.22,[x,y,a]=at(p),k=Math.floor(now/38)+i
  // 손끝에서 터지는 빛
  if(p<.42){const m=p/.42;dab(glow(f.el),sx,sy,0,z*(.7+m*.7),z*(.7+m*.7),.85*(1-m))}
  for(let j=globalThis.stdPower?.low?1:3;j;j--){const q=p-j*.085;if(q>0){const [u,v,b]=at(q);dab(run[(k+j)%run.length],u,v,b,z*(1-j*.13),z*(1-j*.13),.55-.13*j)}}
  dab(glow(f.el),x,y,0,z*.95,z*.95,.7)
  dab(run[k%run.length],x,y,a,z,z,1)
  if(p>=1){
   if(bursts.length>=(globalThis.stdPower?.low?6:12))bursts.shift()
   bursts.push({el:f.el,e:f.target,x,y,z:z*(f.simple?1.25:1.55),a:(i*1.7)%6.28,start:now})
  }
  return true
 }
 // 판정이 난 순간 바로 터뜨린다. 곧이어 다음 탄이 같은 자리를 덮어써도 명중이 빠지지 않는다
 function land(f){
  const p=globalThis.enemyPaintPoint?.(f.target);if(!p||!reel(f.el,'impact'))return
  if(bursts.length>=(globalThis.stdPower?.low?6:12))bursts.shift()
  bursts.push({el:f.el,e:f.target,x:p[0],y:p[1],z:f.size*(f.simple?1.6:2),a:(f.i*1.7)%6.28,start:performance.now()})
  streaks.delete(f.i);startSparks()
 }
 function drawBursts(now){
  for(let n=bursts.length-1;n>=0;n--){
   const b=bursts[n],t=(now-b.start)/330,run=reel(b.el,'impact')
   if(t>=1||!run){bursts.splice(n,1);continue}
   const spot=globalThis.enemyPaintPoint?.(b.e);if(spot&&t<.35){b.x=spot[0];b.y=spot[1]}
   // 바닥에 번지는 빛, 터짐, 사그라드는 불씨
   dab(glow(b.el),b.x,b.y+b.z*.24,0,b.z*(1.1+t*.5),b.z*(.46+t*.2),.75*(1-t),'particles')
   dab(run[Math.min(run.length-1,2+Math.floor(t*(run.length-2)))],b.x,b.y,b.a,b.z*(.86+.3*t),b.z*(.86+.3*t),1,'particles')
  }
  pen.setTransform(sparkRatio,0,0,sparkRatio,0,0);pen.globalAlpha=1
 }
 function drawStreaks(now){
  for(const f of streaks.values()){
   const {i,u,target,img,sx,sy,size,lead,ms,shot,thrust,slam,beam}=f;
   const age=f.landed?lead:Math.max(0,now-f.start);
   if(f.landed)streaks.delete(i);
   if(player.board[i]!==u||(f.shown&&age>lead+(shot?0:92))){streaks.delete(i);continue}
   const end=globalThis.enemyPaintPoint?.(target);
   if(end){f.bx=end[0];f.by=end[1]}
   const dx=(end?.[0]??f.bx)-sx,dy=(end?.[1]??f.by)-sy;
   if(f.mark&&bolt(f,now,age,dx,dy)){if(age>=lead)streaks.delete(i);continue}
   if(f.mark){
    const {arc,spin}=f.mark,tile=dx<0?f.mark.back:f.mark.tile
    const p=Math.min(1,age/lead),bend=arc*Math.min(106,Math.hypot(dx,dy)),swing=4*p*(1-p)*bend
    const x=sx+p*dx,y=sy+p*dy-swing,a=Math.atan2(dy-4*bend*(1-2*p),dx)+spin*p
    if(!battleScene.composite(tile,x,y,a,size,size,1,'shots')){
     const c=Math.cos(a)*sparkRatio,s=Math.sin(a)*sparkRatio
     pen.setTransform(c,s,-s,c,x*sparkRatio,y*sparkRatio);pen.globalAlpha=1
     pen.drawImage(tile,-size/2,-size/2,size,size)
    }
    if(p>=1)streaks.delete(i)
    continue
   }
   const angle=Math.atan2(dy,dx),g=age/(lead*.66);
   if(g<1)blit(flare,sx,sy,angle,Math.max(24,f.h*1.18)*(1.3-g),Math.sin(g*Math.PI));
   const t=Math.max(0,Math.min(1,(age-lead+ms)/ms));
   if(!t)continue;
   f.shown=true;
   if(shot){
    const muzzle=t*ms/118;
    if(muzzle<1)blit(flare,sx,sy,angle,size*(.55+muzzle*1.6),Math.sin(muzzle*Math.PI));
    for(let j=2;j>=0;j--){
     const q=j/3,a=t-q*(beam?.94:.52);
     if(a<=0)continue;
     const drift=beam&&j?Math.sin(13*t-j)*size*.09:0;
     blit(!j?img:j===1||beam?f.tail:flare,sx+dx*a-Math.sin(angle)*drift,sy+dy*a+Math.cos(angle)*drift-4*f.arc*a*(1-a),
      f.food?Math.atan2(dy-4*f.arc*(1-2*a),dx):angle,size*(1-q*.7),Math.min(1,a*7)*(j?(1-q)*(beam?.95:.6):1),!j&&f.food);
    }
   }else{
    const follow=Math.max(0,(age-lead)/92),q=thrust?t*t:t;
    const bend=thrust?0:Math.sin(t*Math.PI)*f.h*(slam?.85:.56);
    blit(img,sx+dx*q+Math.sin(angle)*bend,sy+dy*q-Math.cos(angle)*bend,
     angle+(thrust?0:(t-1)*(slam?1.68:2.3)+Math.min(1,follow)*.62),size,Math.min(t*2,1)*Math.max(.25,1-follow));
   }
  }
  pen.setTransform(sparkRatio,0,0,sparkRatio,0,0);pen.globalAlpha=1;
 }
 function startSparks(now){
  if(sparkFrame)return;
  clearTimeout(sparkRelease);
  const ratio=globalThis.stdPower?.low?Math.min(devicePixelRatio,1.2)*(battleScene.fxScale||1):Math.min(devicePixelRatio,packed()?1.5:2);
  const sw=Math.round(W*ratio),sh=Math.round(H*ratio);
  if(!perfOn||pen.canvas.width!==sw||pen.canvas.height!==sh){pen.canvas.width=sw;pen.canvas.height=sh}
  sparkRatio=ratio;pen.setTransform(ratio,0,0,ratio,0,0);
  if(!sparkLayer.isConnected)$('enemies').append(sparkLayer);
  sparkFrame=battleScene.request(drawSparks);
 }
 // One contact imprint on the existing spark canvas. Ground and debris have
 // independent clocks: crush, fault propagation, then a short ballistic arc.
 function breakGround(f,t,lite){
  const c=pen,r=f.r*(f.crown?1.56:f.heavy?1.23:.9),seed=f.seed;
  const hot=f.color,glass=f.glass,fade=Math.min(1,(1-t)*2.7);
  const q=1-(1-Math.min(1,t*2.45))**3;
  const n=lite?4:f.crown?10:7;
  c.save();c.translate(0,.32*f.r);c.scale(r,r);
  if(f.heavy||f.crown){
   c.save();c.scale(1,.42);c.lineJoin='bevel';
   for(let i=0;i<n;i++){
    const a=i*6.283/n+seed*.21,l=(.68+.36*Math.sin(7.33*i+seed))*(.16+q);
    c.save();c.rotate(a);c.scale(l,l);
    c.beginPath();c.moveTo(0,-.15);c.lineTo(.33,-.041);c.lineTo(.54,-.13);
    c.lineTo(.49,-.055);c.lineTo(.74,-.09);c.lineTo(1,-.23);c.lineTo(.71,-.032);
    c.lineTo(.4,.02);c.lineTo(.443,-.067);c.lineTo(.16,.10);c.closePath();
    c.globalAlpha=.88*fade;c.fillStyle='#261526';c.fill();
    c.globalAlpha=Math.max(0,1-t*1.6);c.strokeStyle=hot;c.lineWidth=.024;c.stroke();c.restore()
   }
   c.restore()
  }
  // A brief edge facing the attacker. No screen-wide white frame.
  if(f.anchor&&earth.naturalWidth){
   const sheet=globalThis.stdPower?.low&&stdBattleFx.compactArt?.get('sheet-hit-earth')||earth;
   const h=sheet.naturalHeight||sheet.height;
   c.globalAlpha=fade*(glass?.32:.63);
   c.drawImage(sheet,Math.floor(t*8)*h,0,h,h,-1.35,-1.44,2.7,2.7);
  }else if(t<.43){
   c.save();c.translate(0,-.32);c.rotate(Math.atan2(f.dy||0,f.dx||1));
   c.scale(.63+q*.63,.63+q*.46);c.globalAlpha=(1-t/.43)*.94;
   for(let i=0;i<5;i++){
    c.rotate(1.2566);const reach=i%2?.87:.58;
    c.beginPath();c.moveTo(-.1,-.14);c.lineTo(reach,.02);c.lineTo(-.12,.15);c.fillStyle=hot;c.fill();
    c.beginPath();c.moveTo(-.09,-.09);c.lineTo(reach*.68,0);c.lineTo(-.09,.07);c.fillStyle='#fffbe0';c.fill()
   }
   c.restore()
  }
  for(let j=0;j<n;j++){
   const v=j*2.39+seed,dx=Math.cos(v)*1.51+(f.dx||0)*.49,vy=1.82+1.22*Math.abs(Math.sin(v*2.33));
   const x=dx*(.08+t),y=2.98*t*t-vy*t;
   if(y>.15)continue
   const a=(.054+.044*Math.cos(v*.72))*(1-.55*t)
   c.save();c.globalAlpha=fade;c.translate(x,y);c.rotate(v+t*dx*5);c.scale(a,a);
   c.fillStyle=glass?'#183460':'#392233';
   c.beginPath();c.moveTo(-.72,-.93);c.lineTo(.91,-.54);c.lineTo(.64,.55);
   c.lineTo(-.24,glass?2.15:1.24);c.lineTo(-1,.38);c.closePath();c.fill();
   c.fillStyle=hot;c.beginPath();c.moveTo(-.72,-.93);c.lineTo(.91,-.54);c.lineTo(.28,.18);c.lineTo(-1,.38);c.fill();
   c.fillStyle='#fff3cf';c.fillRect(-.76,-.91,1.03,.19);c.restore()
  }
  c.restore()
 }
 // Dense waves share one canvas for weapon follow-through. A new strike
 // from the same slot supersedes its old tail, not the victim's reaction.
 const sweeps=new Map();
 function sweep(i,kind,color,angle,dir,duration){
  if(!globalThis.stdPower?.low||player.enemies.length<80||!impactPrefs.sprites||!ready())return false;
  const [x,y]=unitCenter(i,player.board[i]);
  sweeps.set(i,{kind,color,angle,dir,duration,x,y,start:performance.now()});
  startSparks();
  return true;
 }
 function drawSweeps(now){
  const size=Math.min(W*.10,H*.17);
  for(const [i,f] of sweeps){
   const t=Math.max(0,(now-f.start)/f.duration);
   if(t>=1){sweeps.delete(i);continue}
   const {kind,color,angle,dir}=f;
   pen.save();pen.translate(f.x*W/100,f.y*H/100);pen.rotate(angle);
   pen.globalAlpha=Math.min(1,2*(1-t));pen.scale(size,size);
   if(kind==='spear'){
    pen.translate(.36+t*.48,0);
    for(const [fill,r] of [[color,.082],['#fff',.033]]){
     pen.fillStyle=fill;pen.beginPath();pen.moveTo(-.32,0);pen.lineTo(.24,-r);
     pen.lineTo(.64,0);pen.lineTo(.24,r);pen.closePath();pen.fill();
    }
   }else{
    const blunt=kind==='blunt',twin=kind==='twin';
    for(let k=0;k<(twin?2:1);k++){
     const sign=k?-dir:dir;
     pen.save();pen.rotate(sign*((t-.46)*(blunt?.55:1.8)+(twin?.38:0)));
     for(const [ink,width] of [[color,.105],['#fff',.038]]){
      pen.lineWidth=width;pen.strokeStyle=ink;pen.beginPath();
      pen.arc(.12,0,(blunt?.48+.45*t:.65+.16*t),-.72,.72);pen.stroke();
      if(blunt){pen.beginPath();pen.arc(.12,0,.35+.45*t,-.55,.55);pen.stroke()}
     }
     pen.restore();
    }
   }
   pen.restore();
  }
 }
 // Bounded, presentation-only emitters. No Math.random or game-state writes.
 // A short luminous edge follows the front, chips fly in the hit direction,
 // and secondary fragments fall under gravity. The clock is in real seconds.
 const chips=Array.from({length:72},()=>({end:0}))
 const fronts=Array.from({length:4},()=>({end:0}))
 const skins=new Map()
 let frontCursor=0,chipCursor=0,liveUntil=0
 function skinFor(f){
  const key=f.color+(f.glass?'g':'m')
  if(skins.has(key))return skins.get(key)
  const snapshot=typeof OffscreenCanvas!=='undefined'&&!!OffscreenCanvas.prototype.transferToImageBitmap
  const make=n=>{if(snapshot)return new OffscreenCanvas(n,n)
   const tile=document.createElement('canvas');tile.width=tile.height=n;return tile}
  const wave=make(160),g=wave.getContext('2d'),ember=make(48),e=ember.getContext('2d')
  g.translate(80,80)
  const grad=g.createRadialGradient(0,0,38,0,0,78)
  const hot=f.color
  grad.addColorStop(0,'transparent');grad.addColorStop(.52,hot);grad.addColorStop(.76,'#fff9d2');grad.addColorStop(.85,hot);grad.addColorStop(1,'transparent')
  g.fillStyle=grad;g.globalAlpha=.36;g.fillRect(-80,-80,160,160)
  g.lineCap='round'
  for(let i=0;i<23;i++){
   const a=i*2.399,r=65+5*Math.sin(i*31),span=.08+.21*(1+Math.cos(9*i))
   g.beginPath();g.arc(0,0,r,a,a+span)
   g.lineWidth=i%3?2:5;g.globalAlpha=.86;g.strokeStyle=hot;g.stroke()
   g.lineWidth=1.1;g.strokeStyle='#fff9de';g.stroke()
  }
  const flame=e.createRadialGradient(24,24,0,24,24,23)
  flame.addColorStop(0,'white');flame.addColorStop(.18,'#fff9dc');flame.addColorStop(.42,hot);flame.addColorStop(1,'transparent')
  e.fillStyle=flame;e.fillRect(0,0,48,48)
  const skin=snapshot?{wave:wave.transferToImageBitmap(),ember:ember.transferToImageBitmap()}:{wave,ember}
  if(skins.size>=16)skins.delete(skins.keys().next().value)
  skins.set(key,skin);return skin
 }
 function rupture(f,now){
  const low=globalThis.stdPower?.low,thin=battleScene.busy||player.enemies.length>=100
  const count=thin?(low?4:7):low?8:14
  const skin=skinFor(f),r=f.r*(f.crown?1.8:1.3)
  const front=fronts[frontCursor++%fronts.length]
  front.x=f.x/W;front.y=f.y/H;front.r=r/H;front.birth=now;front.end=now+264;front.tex=skin.wave
  for(let i=0;i<count;i++){
   const v=i*2.39996+f.seed*.79,dir=Math.cos(v),lift=Math.abs(Math.sin(v*1.37))
   const o=chips[chipCursor++%chips.length]
   o.birth=now;o.end=now+285+130*lift;o.x=front.x;o.y=front.y
   o.dx=(3.6*dir+1.7*(f.dx||0))*r/H;o.dy=(-1.8-3.5*lift+(f.dy||0))*r/H
   o.gravity=(f.glass?9:7)*r/H;o.size=(.12+.14*lift)*r/H;o.tex=skin.ember
  }
  liveUntil=now+420
 }
 function fragment(tile,x,y,w,h,a,alpha){
  if(alpha<=0||x<-w||y<-w||x>W+w||y>H+w)return
  if(battleScene.composite(tile,x,y,a,w,h,alpha,'particles'))return
  const c=Math.cos(a)*sparkRatio,s=Math.sin(a)*sparkRatio
  pen.setTransform(c,s,-s,c,x*sparkRatio,y*sparkRatio);pen.globalAlpha=alpha
  pen.drawImage(tile,-w*.5,-h*.5,w,h)
 }
 function aftershock(now){
  if(now>=liveUntil)return
  for(const o of fronts){
   if(now>=o.end)continue
   const t=Math.max(0,(now-o.birth)/264),w=H*o.r*(.42+2.6*(1-(1-t)**3))
   fragment(o.tex,o.x*W,o.y*H+o.r*H*.24,w,w*.41,0,.85*(1-t))
  }
  for(const o of chips){
   if(now>=o.end)continue
   const dt=Math.max(0,now-o.birth)*.001,t=dt*1000/(o.end-o.birth)
   const x=o.x*W+o.dx*H*dt*(1-.68*dt),y=o.y*H+H*dt*(o.dy+dt*o.gravity)
   const l=o.size*H*(1-.58*t)
   fragment(o.tex,x,y,l*1.75,l*.43,Math.atan2(o.dy+2*o.gravity*dt,o.dx*(1-1.36*dt)),Math.min(1,2*(1-t)))
  }
  pen.setTransform(sparkRatio,0,0,sparkRatio,0,0);pen.globalAlpha=1
 }
 function resetChips(){
  liveUntil=0;
  for(const item of fronts)item.end=0;
  for(const item of chips)item.end=0;
 }
 function drawSparks(now){
  sparkFrame=0;
  // Long, overlapping attacks can keep this canvas alive across many casts.
  // Adapt at a clear boundary without stopping any sequence or its hit feedback.
  if(globalThis.stdPower?.low&&W>0&&H>0){
   const scale=Math.min(devicePixelRatio,1.2)*(battleScene.fxScale||1);
   if(scale!==sparkRatio){
    sparkRatio=scale;pen.canvas.width=Math.round(W*scale);pen.canvas.height=Math.round(H*scale);
    pen.setTransform(scale,0,0,scale,0,0);
   }
  }
  pen.clearRect(0,0,W,H);
  // 이번에 그린 것이 있으면 다음 한 번을 더 돌아 지운다. 안 그러면 마지막 탄이 허공에 남는다
  const inked=bursts.length||streaks.size||sparks.size||sweeps.size||decals.size;
  if(!ok(player)||!impactPrefs.sprites){resetChips();sparks.clear();streaks.clear();decals.clear();sweeps.clear();bursts.length=0}
  if(streaks.size)drawStreaks(now);
  if(bursts.length)drawBursts(now);
  if(sweeps.size)drawSweeps(now);
  if(decals.size)drawDecals(now);
  let imprints=globalThis.stdPower?.low?2:5;
  // Limit only coincident additive texture passes. Preserve per-hit kick and fragments.
  const crowded=packed()||globalThis.stdPower?.low&&sparks.size>6;
  let highlights=crowded?4:Infinity;
  for(const [e,f] of sparks){
   // Preserve the contact frame even if the renderer missed a beat.
   if(now-f.start>600){sparks.delete(e);continue}
   f.visualStart??=Math.max(f.start,now-14);
   const t=Math.max(0,(now-f.visualStart)/(f.anchor?368:280));
   pen.globalAlpha=1;
   if(t>=1){sparks.delete(e);continue}
   const {x,y,r,color}=f,count=crowded&&!f.anchor&&f.group?2:perfOn&&sparks.size>7?Math.min(f.count,3):f.count,p=1-(1-t)**3;
   if(perfOn&&(x<-2*r||y<-2*r||x>W+2*r||y>H+2*r))continue;   // 화면 밖 불꽃은 그리지 않음
   const ratio=sparkRatio,alpha=Math.min(1,(1-t)*2);
   pen.setTransform(ratio,0,0,ratio,x*ratio,y*ratio);
   if(f.imprint&&imprints-->0)breakGround(f,t,sparks.size>7||globalThis.stdPower?.low);
   if(!(crowded&&f.group)&&!f.imprint&&f.heavy&&earth.naturalWidth&&(!f.group||highlights>0)){
    pen.globalAlpha=alpha*(f.group?.24:.48);
    const ground=globalThis.stdPower?.low&&stdBattleFx.compactArt?.get('sheet-hit-earth')||earth;
    const h=ground.naturalHeight||ground.height;
    pen.drawImage(ground,Math.floor(t*8)*h,0,h,h,-r*1.2,-r*.95,2.4*r,2.4*r);
   }
   if(f.wave&&shock.naturalWidth&&(!crowded||!f.group||f.anchor)){
    const d=f.wave*p;
    pen.globalAlpha=alpha*.52;pen.drawImage(globalThis.stdPower?.low&&stdBattleFx.compactArt?.get('hit-shock')||shock,-d,-d,2*d,2*d);
   }
   pen.globalCompositeOperation='lighter';
   if(t<.295&&flare.naturalWidth&&highlights-->0){
    const d=r*(f.anchor?2.65:f.group?1.24:f.heavy?2:1.48)*(1-t);
    pen.globalAlpha=alpha*Math.max(0,1-t*3.4);
    pen.drawImage(globalThis.stdPower?.low&&stdBattleFx.compactArt?.get("hit-flash")||flare,-d/2,-d/2,d,d);
   }
   pen.globalAlpha=alpha;
   pen.rotate((e.uid%13)*.38);
   // Opposing rays share a transform. Keep additive highlights on both tips.
   if(count===2&&p>0){
    const a=-r*1.14*p,b=r*.77*p,len=r*(1-t)*.57,h=2.1*(1-t);
    pen.fillStyle=color;pen.beginPath();
    pen.moveTo(a,h);pen.lineTo(a-len,0);pen.lineTo(a,-h);pen.lineTo(a*.55,0);pen.closePath();
    pen.moveTo(b,-h);pen.lineTo(b+len,0);pen.lineTo(b,h);pen.lineTo(b*.55,0);pen.fill();
    pen.fillStyle='#fff';pen.fillRect(a*.75,-.6,(a-len)*.85-a*.75,1.2);
    pen.fillRect(b*.75,-.6,(b+len)*.85-b*.75,1.2);
   }else for(let i=0;i<count;i++){
    pen.rotate(2*Math.PI/count);
    const a=r*(i%2?.77:1.14)*p,b=a+r*(1-t)*.57;
    pen.fillStyle=color;pen.beginPath();pen.moveTo(a,-2.1*(1-t));pen.lineTo(b,0);
    pen.lineTo(a,2.1*(1-t));pen.lineTo(a*.55,0);pen.fill();
    pen.fillStyle='#fff';pen.fillRect(a*.75,-.6,b*.85-a*.75,1.2);
   }
   pen.globalCompositeOperation='source-over';
   if(f.heavy&&!f.imprint&&!(crowded&&f.group)){
    pen.globalAlpha=1;
    for(let j=0;j<5;j++){
     const dx=x+(j-2)*r*p*.65,dy=y+r*(t*t-1.8*t)*(1+j%2);
     pen.setTransform(ratio,0,0,ratio,dx*ratio,dy*ratio);
     pen.rotate(j+t*9);pen.fillStyle=j%2?color:'#672e26';pen.fillRect(-2,-2,4*(1-t),6*(1-t));
    }
   }
  }
  pen.setTransform(sparkRatio,0,0,sparkRatio,0,0);pen.globalAlpha=1;
  aftershock(now);
  if(inked||now<liveUntil||sparks.size||streaks.size||sweeps.size||decals.size)sparkFrame=battleScene.request(drawSparks);
  else if(!globalThis.stdTurn?.on())sparkRelease=setTimeout(()=>sparkLayer.remove(),1500);
  // Keep the transparent canvas mounted until clear() between battles.
 }
 // A range cast and a later jab can share the same damage label. Keep
 // the strongest source for just this presentation batch.
 let rangeHits=new WeakMap();
 function preferRange(i,u,rank,area,victims){
  const marker={i,rank,dishId:u.id,grade:u.grade,time:player.time};
  for(let j=0;j<Math.min(victims.length,player.enemies.length>=80?12:80);j++){
   const e=victims[j];
   const prev=rangeHits.get(e);
   if(!prev||prev.rank<rank||prev.rank===rank&&prev.grade<u.grade)rangeHits.set(e,marker);
  }
 }
 function contacts(hits,now){
  if(!ok(player)||!ready())return;
  const dense=player.enemies.length>=80;
  let power=0,white=false,focus,chosen;
  const waves=new Set();
  // Area hits share a caster in a single synchronous batch. Cache the
  // lookup, never a target, damage value, direction, or reaction.
  let lastDish,lastGrade,lastArt,lastNumber,lastCrown,lastIndex,centre;
  const wardrobe=window.nyamWardrobe?.active;
  for(const q of hits){
   const visual=q.rangeKind&&rangeHits.get(q.enemy);
   rangeHits.delete(q.enemy);
   const source=visual&&player.time-visual.time<.31?visual:q;
   const rank=source!==q?source.rank:q.dishId?tier(q.dishId,q.grade):2;
   const skill=q.rangeKind||q.recipeCue||q.chefCue||q.authoredSkill||['area','chain','splash','pierce','burn','zone'].includes(q.cadence);
   const major=q.rangeKind==='world',heavy=!!(skill||q.critical||q.cadence==='heavy');
   const e=q.enemy,[x,y,h]=globalThis.enemyPaintPoint?.(e)||point(e);
   if(source.dishId!==lastDish||rank!==lastGrade||lastNumber===undefined){
    lastDish=source.dishId;lastGrade=rank;
    lastArt=rank>=1?globalThis.art53?.resolve(lastDish):null;
    lastNumber=rank>=1?Number(lastArt?.slice(1)):0;
    lastCrown=lastNumber&&globalThis.sovereign?.has(lastNumber);
   }
   const no=lastNumber,crown=lastCrown,slam=crown&&q.rangeKind;
   const direct=!q.secondary&&q.dishId&&q.grade>=1;
   if(direct&&rank>=1&&crown&&!q.rangeKind&&q.loss>0)globalThis.stdBattleFx.signatureHit(q,e);
   const hold=impactPrefs.hold?Math.max(rank>=2&&heavy?(slam?94:crown||major?78:56):0,Math.round((slam?109:crown?(skill?86:52):heavy?(major?96:61):direct?30:0)/Math.sqrt(sp()))):0;
   // Let the victim sell ordinary hits. Reserve camera accents for strong casts.
   if(rank>=2&&q.rangeKind){
    power=Math.max(power,major?8:crown?7:4);
    white||=major;
   }
   if(!rank){
    const snap=impactPrefs.hold&&direct?Math.round(22/Math.sqrt(sp())):0;
    const f=q.feel={x,y,start:now,until:now+snap,hold:snap,heavy:false,kick:direct?6:3,
     group:hits.length>1,r:Math.max(16,h),count:0,color:'#ffdb93'};
    const prev=reactions.get(e);
    if(!prev?.slam||now>=prev.until+44)reactions.set(e,f);
    continue;
   }
   const color=({water:'#52dcff',ice:'#91ffff',earth:'#ff923d',magic:'#cc84ff',fire:'#ff5424',holy:'#ffe467',nature:'#87f849',lightning:'#ffe14a'})[q.rangeKind&&globalThis.nyamVolley?.element?.(Number(globalThis.art53?.resolve(q.dishId)?.slice(1)))||q.rangeElement]||
    (q.dishId?unitFx.profile(q.dishId,q.grade).edge:'#ffbe35');
   const f=q.feel={x,y,start:now,until:now+hold,hold,heavy,kick:major?14:heavy?12:8,
    group:hits.length>1,r:Math.max(16,h),count:dense?4:heavy?10:6,color};
   f.imprint=rank>=2&&!!(direct||q.rangeKind)&&q.loss>0;
   if(rank===1){f.count=3;f.r*=.68;f.heavy=false;f.kick=direct?7:3}
   f.glass=q.rangeElement==='water'||q.rangeElement==='ice'||(q.dishId===lastDish?lastArt:globalThis.art53?.resolve(q.dishId))==='r027';
   f.seed=(e.uid||0)%17;f.crown=!!crown;
   if(crown)f.color=globalThis.regalia?.color(no)||color;
   const trim=wardrobe;
   if(trim){f.color=trim.palette[1];if(trim.phases)f.glass=trim.mark===2}
   if(f.imprint&&Number.isInteger(source.i)&&source.i>=0&&source.i<player.board.length){
    if(source.i!==lastIndex){lastIndex=source.i;centre=unitCenter(lastIndex,player.board[lastIndex])}
    const ox=centre[0],oy=centre[1],dx=x-ox*W*.01,dy=y-oy*H*.01,d=Math.hypot(dx,dy)||1;
    f.dx=dx/d;f.dy=dy/d;
    f.kick=Math.min(h*(slam?.88:.64),slam?26:crown?(skill?21:12):heavy?16:8)*(e.type==='boss'?.42:1);
   }
   const prev=reactions.get(e);
   if(slam)f.slam=true;
   if(!prev?.slam||slam||now>=prev.until+44)reactions.set(e,f);
   if(rank>=2&&!q.rangeKind&&(q.recipeCue==='area'||q.authoredSkill==='area'||['area','splash'].includes(q.cadence))&&!waves.has(q.i)){
    waves.add(q.i);f.wave=Math.max(W*.1,h*2);
   }
   if(!impactPrefs.sprites||rank<2&&!direct)continue;
   const limit=globalThis.stdPower?.low?8:14;
   const prior=sparks.get(e);
   if(prior?.anchor&&now-prior.start<145)continue;
   f.priority=(slam?32:major?26:heavy?12:0)+rank*2+(direct?2:0)+(e.type==='boss'?3:0);
   // One physical rupture per volley. Other targets retain their own recoil.
   if(f.imprint&&heavy&&!(f.x<0||f.y<0||f.x>W||f.y>H)){
    f.imprint=false;
    if(!focus||focus.priority<f.priority){focus=f;chosen=e}
   }
   if(prior||sparks.size<(rank===1?limit/2:limit))sparks.set(e,f);
  }
  if(focus&&now-lastFocus>=(focus.slam?85:128)){
   const limit=globalThis.stdPower?.low?8:14;
   if(!sparks.has(chosen)&&sparks.size>=limit){
    let lowest=Infinity,drop;
    for(const [enemy,entry] of sparks){
     const strength=entry.priority+(entry.anchor?22:0)-(now-entry.start)*.17;
     if(strength<lowest){lowest=strength;drop=enemy}
    }
    if(drop)sparks.delete(drop);
   }
   lastFocus=now;
   focus.imprint=focus.anchor=true;
   focus.r=Math.min(H*.139,Math.max(focus.r*1.17,H*(focus.crown?.102:.075)));
   focus.wave=Math.max(focus.wave||0,focus.r*(focus.crown?2.45:1.87));
   sparks.set(chosen,focus);
   if(focus.crown||focus.slam)rupture(focus,now);
   // Sort on accented impacts only. Never sort the crowd or allocate per paint.
   const ordered=Array.from(sparks).sort((a,b)=>(b[1]===focus)-(a[1]===focus)||+!!b[1].anchor-(+!!a[1].anchor)||b[1].priority-a[1].priority);
   sparks.clear();for(const [enemy,entry] of ordered)sparks.set(enemy,entry);
  }
  if(sparks.size)startSparks(now);
  // Merge simultaneous full-screen accents to avoid strobing during volleys.
  if(white&&impactPrefs.flash&&now-lastPulse>500){
   // Keep a transparent overlay mounted between hits. Reparenting it
   // invalidates the entire HUD through body:has() rules in Chromium.
   lastPulse=now;const cover=flash??=document.createElement('div');
   if(!cover.isConnected){
   cover.style.cssText='position:fixed;inset:0;pointer-events:none;background:white;z-index:99999';
    cover.style.opacity='0';cover.setAttribute('aria-hidden','true');
    document.body.append(cover);
   }
   cover.animate([{opacity:.13},{opacity:0}],60);
  }
  if(power&&impactPrefs.camera&&now-lastCamera>290){
   lastCamera=now;camera?.cancel();
   const layer=dense||globalThis.stdPower?.low?$('enemies'):$('field');
   camera=layer.animate([0,-1,.77,-.53,.33,-.14,0].map(k=>({translate:k*power+'px '+k*power*-.42+'px'})),power>=8?210:145);
   camera.power=power;
  }
 }
 // A private presentation sequence never consumes combat RNG.
 let variation=0;
 function accent(){
  const seed=++variation;
  const noise=n=>Math.sin(seed*n)*.5+.5;
  return {angle:40*noise(2.31)-20,scale:.85+.30*noise(4.78),x:18*noise(1.63)-9,y:18*noise(3.41)-9};
 }
 // Keep the contact strip, weapon pass and shock ring in the same paint
 // as the kick and debris. One bounded cache for pre-coloured atlas cells.
 const decals=new Set(),inkCache=new Map()
 function ink(img,cols,rows,fx){
  const key=img.src+'|'+cols+'|'+(fx?fx.base+fx.edge:'')
  if(inkCache.has(key))return inkCache.get(key)
  const tile=document.createElement('canvas'),side=88
  tile.width=side*cols;tile.height=side*rows
  const c=tile.getContext('2d')
  if(!c)return img
  c.drawImage(stdBattleFx.compactArt?.get(img._fxKey)||img,0,0,tile.width,tile.height)
  if(fx){
   c.globalCompositeOperation='source-in'
   const g=c.createLinearGradient(0,0,tile.width*.46,tile.height)
   g.addColorStop(0,fx.edge);g.addColorStop(.58,fx.base);g.addColorStop(1,fx.edge)
   c.fillStyle=g;c.fillRect(0,0,tile.width,tile.height)
  }
  if(inkCache.size>=24)inkCache.delete(inkCache.keys().next().value)
  inkCache.set(key,tile)
  return tile
 }
 function decal(e,xy,size,name,fx,skill,angle,delay,hero){
  const slash=atlas.get(slot(fx,skill,name)),img=slash||texture('sheet-'+name)
  const n=slash?8:SHEET[name],cols=slash?4:n
  if(!n||!img.complete||!img.naturalWidth)return false
  const color=!slash&&skill!=='chain'&&skill!=='pierce'
  const detail=skill!=='chain'&&skill!=='pierce'&&(hero||skill||fx.kind==='claw'||fx.kind==='breath')
  const mark=detail&&fx.art&&texture(fx.kind==='breath'?'sl-claw-red':fx.art)
  if(mark&&!mark.naturalWidth)return false
  for(const d of decals)if(d.e===e&&skill===d.skill)decals.delete(d)
  // Keep the attack silhouette and full stroke lifetime of high-grade hits.
  if(decals.size>=10){
   let evict;for(const d of decals){if(!d.hero){evict=d;break}}
   if(!hero&&!evict)return true
   decals.delete(evict||decals.values().next().value)
  }
  decals.add({e,xy,size,hero,skill,angle,n,cols,slash,fx,v:accent(),start:performance.now()+delay,
   strip:ink(img,cols,slash?2:1,color&&fx),weapon:mark&&ink(mark,1,1,fx)})
  startSparks()
  return true
 }
 function drawDecals(now){
  for(const d of decals){
   const {e,xy,angle,skill,size,n,cols,slash,strip,weapon,fx,v}=d
   const t=(now-d.start)/(skill?295:255)
   if(t<0)continue
   if(t>=1){decals.delete(d);continue}
   const [x,y]=globalThis.enemyPaintPoint?.(e)||xy
   const j=Math.min(n-1,Math.floor(t*n)),w=strip.width/cols,h=strip.height/(slash?2:1)
   const arc=slash?t-.4:0,a=v.angle*Math.PI/180+(slash?angle+arc*2.27:t*.21)
   const r=size*v.scale*(.78+.35*t)
   pen.save();pen.translate(x,y)
   pen.save();pen.translate((v.x+arc*38)*size*.01,(v.y+(slash?Math.sin(t*Math.PI)*12:-16*t))*size*.01)
   pen.rotate(a);pen.globalAlpha=Math.min(1,t*5,(1-t)*3.2)
   pen.drawImage(strip,j%cols*w,Math.floor(j/cols)*h,w,h,-r/2,-r/2,r,r)
   pen.restore()
   if(fx.family==='blunt'){
    pen.strokeStyle=fx.edge;pen.lineWidth=2;pen.globalAlpha=1-t
    pen.beginPath();pen.arc(0,0,size*(.07+.47*t),0,2*Math.PI);pen.stroke()
   }
   if(weapon){
    const thrust=fx.kind==='spear'||fx.kind==='dart'
    if(d.hero&&fx.kind==='breath'&&t*295>46){
     const s=(t*295-46)/249
     pen.save();pen.rotate(1.047-1.92*s);pen.scale(-1,1)
     pen.globalAlpha=.86*Math.sin(s*Math.PI);pen.drawImage(weapon,-size/2,-size/2,size,size);pen.restore()
    }
    pen.rotate(angle+(thrust?0:t*2.3-1.18))
    pen.globalAlpha=Math.min(t/.38,(1-t)/.62)*.95
    pen.drawImage(weapon,size*((t-.5)*(thrust?.96:.33)-.5),-size/2,size,size)
   }
   pen.restore()
  }
 }
 const active=new Set();
 function impact(i,u,e,skill='',delay=0,repeat=false){
  if(!inUnitRange(i,u,e)||globalThis.motionBank?.visible===false||impactPrefs.sprites===false)return;
  if(packed()&&live>=6&&u.grade<6&&!skill)return;
  const xy=point(e),[x,y,h]=xy,[ax,ay]=origin(i);
  // Guardians have their own attack clock, independent of recipe impacts.
  const size=h*(skill==='chain'?2:skill?2.65:1.86);
  if(size<6)return;
  // Coalesce coincident claw contacts in this tick only. Preserve later hits and fades.
  const fx=unitFx.profile(u.id,u.grade);
  if(!skill&&fx.kind==='claw'&&!repeat){
   for(const v of active)if(v.source===u&&!v.skill&&v.tick===player.time&&v.delay===delay&&
     Math.hypot(v.xy[0]-x,v.xy[1]-y)<size*.12)return;
  }
  // Keep the preceding stroke through its fade on sparse boards.
  for(const v of active){
   if(!v.el.isConnected){v.dispose();continue}
   if(player.enemies.length>=80&&v.e===e&&v.skill===skill)v.dispose();
  }
  const element=UNIT[u.id]||ROLE_EL[dish(u.id).role]||'nature';
  const name=(skill==='chain'||skill==='pierce'?HIT_ART[skill]:SIGN[fx?.kind])||HIT_ART[skill]||EL_HIT[fx?.element]||EL_HIT[element]||'hit-nature';
  if(globalThis.stdPower?.low&&player.enemies.length>=80&&
     decal(e,xy,size,name,fx,skill,Math.atan2(y-ay,x-ax),delay,u.grade>=6))return;
  const el=sheetNode(name,size);if(!el)return;
  el.dataset.impact=skill||'basic';el.dataset.kind=fx.kind;el.dataset.art='sheet-'+name;
  const ms=skill?295:255;
  const extra=[];
  if(skill!=='chain'&&skill!=='pierce'&&(fx.kind==='claw'||fx.kind==='breath'||u.grade>=6||skill)){
   const detail=document.createElement('span');
   const art=fx.kind==='breath'?'sl-claw-red':fx.art;
   detail.style.cssText='position:absolute;inset:0';
   unitFx.tint(detail,fx,A+art+'.webp');el.append(detail);
   const aim=Math.atan2(y-ay,x-ax);
   const thrust=fx.kind==='spear'||fx.kind==='dart';
   const pass=thrust?['translateX(-54%)','translateX(5%)','translateX(42%)']:
    ['rotate(-68deg) translateX(-15%)','rotate(-8deg)','rotate(64deg) translateX(18%)'];
   extra.push(detail.animate(pass.map((pose,j)=>({transform:'rotate('+aim+'rad) '+pose,
    offset:[0,.38,1][j],opacity:[0,.95,0][j]})),{duration:ms,delay,fill:'both'}));
   if(fx.kind==='breath'&&u.grade>=6){
    const cross=detail.cloneNode();cross.style.scale='-1 1';el.append(cross);
    extra.push(cross.animate([{opacity:0,rotate:'60deg'},{opacity:.86,rotate:'0deg'},{opacity:0,rotate:'-50deg'}],
     {duration:ms-46,delay:delay+46,fill:'both'}));
   }
  }
  if(fx.family==='blunt'){
   const ring=document.createElement('span');
   ring.style.cssText='position:absolute;inset:65% 0 4%;border-radius:50%;border:2px solid #ffdb71;box-shadow:inset 0 0 3px white';
   ring.style.borderColor=fx.edge;el.append(ring);
   extra.push(ring.animate([{transform:'scale(.16)'},{offset:.7,transform:'scale(.96)'},{transform:'scale(1.24)',opacity:0}],{duration:ms,delay,fill:'both'}));
  }
  follow(el,e,xy);
  el.style.overflow='visible';
  const multi=repeat||fx.kind==='twin'||dish(u.id).profile?.hits>1;
  const strokes=multi&&!delay&&player.enemies.length<80?3:1;
  const span=ms-(strokes-1)*42;
  const {clip,frames}=strip(el,name,fx,skill,span,delay);
  const sweep=el.dataset.art==='vfx-slash',bearing=Math.atan2(y-ay,x-ax)*180/Math.PI;
  for(let j=0;j<strokes;j++){
   const tile=j?clip.cloneNode(true):clip,start=delay+42*j;
   if(j){
    el.append(tile);
    tile.firstChild.animate(frames,{duration:span,delay:start,fill:'both'});
   }
   const v=accent(),sign=j%2?-1:1;
   const keys=[0,.36,.7,1].map((t,k)=>{
    const arc=sweep?sign*(t-.4):0;
    const turn=v.angle+(sweep?bearing+arc*130:12*t);
    const x=v.x+arc*38,y=v.y+(sweep?Math.sin(t*Math.PI)*12:-16*t);
    return {offset:t,opacity:[0,1,.81,0][k],
     transform:'translate('+x+'%,'+y+'%) rotate('+turn+'deg) scale('+v.scale*(.78+.35*t)+')'};
   });
   tile.animate(keys,{duration:span,delay:start,fill:'both'});
  }
  const a=el.animate([{opacity:0},{offset:.09,opacity:1},{offset:.75,opacity:1},{opacity:0}],{duration:ms,delay,fill:'both'});
  const entry={el,e,xy,size,skill,source:u,tick:player.time,delay,dispose(){
   if(!active.delete(entry))return;
   for(const x of extra)x.cancel();
   release(el,a);
  }};
  el.trigger=a;active.add(entry);
  a.onfinish=a.oncancel=entry.dispose;
 }
 function pickTarget(s,i,u){
  const reach=rangeBox(i,unitRange(u),u.largeAt);
  let best=null;const boss=dish(u.id).role==='보스',elite=boss&&turnBattle(s);
  for(let j=0;j<s.enemies.length;j++){
   const e=s.enemies[j];
   if(!(e.hp>0))continue;
   if(!withinPath(reach,e.d,j))continue;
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
    const lead=Math.max(.14*sp(),profile?Math.min(profile.interval*.6,105/profile.velocity):LEAD);
    if(u.cd>lead){armed.set(u,true);continue}
    if(!(u.cd>0)||armed.get(u)===false)continue;
    if(typeof strategyFrozen==='function'&&strategyFrozen(s,u))continue;
    const t=pickTarget(s,i,u);if(!t)continue;
    armed.set(u,false);last.set(u,performance.now());
    shoot(i,u,t,Math.max(96,Math.ceil(u.cd*10)*100/sp()));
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
  const rank=tier(c.u.id,c.u.grade);
  if(!rank)return;
  const role=dish(c.u.id).role;
  const skill=c.recipe||(c.extra.length?(c.chain?'chain':'area'):role==='감속'||has(c.u,'감속')?'zone':has(c.u,'화상')?'burn':role==='방깎'||has(c.u,'방깎')||has(c.u,'약화')?'mark':has(c.u,'강타')&&c.target.type==='boss'?'boss':'');
  if(rank===1){
   if(skill&&impactPrefs.sprites)window.stdBattleFx.localHit(c,skill);
   return;
  }
  if(skill)skillFx({...c,skill});
  else if(!window.stdBattleFx.chargedHit(c))impact(c.i,c.u,c.target,'',0,c.again);
 }
 // Secondary contacts are attached synchronously. Dispatch in attack
 // order after the simulation, sharing one microtask across catch-up steps.
 const contactsDue=[];
 function releaseContacts(){
  for(let j=0;j<contactsDue.length;j++){
   try{emit(contactsDue[j])}catch(e){console.warn('battlefx',e)}
  }
  contactsDue.length=0;
 }
 const basePose=queuePose;
 queuePose=function(s,i,u,target){
  const r=basePose.apply(this,arguments);
  try{
   if(ok(s)&&inUnitRange(i,u,target)&&ready()){
    retire(flights.get(i),true);
    const flight=streaks.get(i);
    if(flight&&flight.u===u){flight.landed=true;flight.target=target;if(flight.mark)land(flight)}
    // A full projectile pool must not discard the recipe or its secondary hits.
    if(performance.now()-(last.get(u)||0)>LEAD*1000/sp()+260){
     last.set(u,performance.now());shoot(i,u,target,75,true);
    }
    // Only the pose sheet hides the actor. Keep authored strikes on visible sprites.
    const pending=pendingPoses.get(s)?.get(i);
    if(pending&&grids[i]?.querySelector('.bfPose'))pending.released=true;
    if(!tier(u.id,u.grade)){cur=null;return}
    const c=cur={s,i,u,target,extra:[],chain:false,again:false,recipe:''};
    if(contactsDue.push(c)===1)queueMicrotask(releaseContacts);
   }
  }catch(e){console.warn('battlefx',e)}
  return r;
 };
 const baseHit=queueHit;
 queueHit=function(s,i,e,from,branch,loss,source){
  const c=cur;
  if(source!=='range'&&c&&s===c.s&&i===c.i&&s.board[i]===c.u&&loss>0){
   if(e!==c.target){c.extra.push(e);if(branch==='chain')c.chain=true;if(branch==='pierce')c.recipe='pierce'}
   else if(branch)c.again=true;
  }
  return baseHit.apply(this,arguments);
 };
 function skillFx(c){
  if(!tier(c.u.id,c.u.grade))return;
  const cfg=SKILL[c.skill];
  if(!cfg||impactPrefs.sprites===false||!ok(c.s)||!ready()||!inUnitRange(c.i,c.u,c.target))return;
  const now=performance.now(),gap=c.skill==='burn'||c.skill==='zone'||c.skill==='mark'?900:320;
  if(player.enemies.length>=80&&now-(skillAt.get(c.u)??-Infinity)<gap/Math.sqrt(sp())){
   impact(c.i,c.u,c.target);return;
  }
  skillAt.set(c.u,now);stat.skills[c.skill]=(stat.skills[c.skill]||0)+1;
  const seq=window.stdBattleFx.skillSequence(c),delay=seq?.delay||0;
  if(seq?.local)return;
  if(!seq?.impact)impact(c.i,c.u,c.target,c.skill,delay,c.again);
  if(['chain','pierce','area'].includes(c.skill))window.stdBattleFx.connect(c,delay,seq?.impact);
  // One detonation for the whole area. Chain and pierce progress in hit order.
  if(c.skill==='chain'||c.skill==='pierce'){
   const seen=new Set([c.target]),interval=Math.min(c.skill==='chain'?65:38,120/Math.max(1,c.extra.length));
   for(const e of c.extra){
    if(seen.has(e))continue;
    impact(c.i,c.u,e,c.skill,delay+seen.size*interval);
    seen.add(e);
    if(player.enemies.length>=80&&seen.size===4)break;
   }
  }
  if(now-(tagAt.get(c.u)||0)<1100||player.enemies.length>=80)return;
  const xy=point(c.target),el=node('b');if(!el)return;
  tagAt.set(c.u,now);
  el.dataset.k=c.skill;el.textContent=cfg[0];
  el.style.cssText='left:0;top:0;font-size:11px;translate:-50% -100%;-webkit-text-stroke:2px #522200';
  follow(el,c.target,xy,-xy[2]*.47);
  const a=el.animate([{scale:'.85'},{scale:'1'},{scale:'1'}],{duration:295});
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
 // Prime the empty effects surface once per field size during preparation.
 const field=document.getElementById('enemies');
 if(field)new ResizeObserver(([{contentRect:r}])=>{
  if(r.width<40||r.height<40||!globalThis.stdTurn?.on()||stdTurn.phase!=='prep')return;
  ready();
  if(!globalThis.stdPower?.low||sparkFrame)return;
  const w=Math.round(r.width),h=Math.round(r.height);
  if(pen.canvas.width!==w||pen.canvas.height!==h){pen.canvas.width=w;pen.canvas.height=h;pen.clearRect(0,0,w,h)}
 }).observe(field);
 function preparePasses(){
  if(!ready()||!impactPrefs.sprites||reduce())return
  if(!sparkLayer.isConnected)field.append(sparkLayer)
  globalThis.stdBattleFx.warmSurface?.()
 }
 const looks=u=>globalThis.nyamVolley?.element?.(Number(globalThis.art53?.resolve(u.id)?.slice(1)));
 window.stdBattleFx={preparePasses,tier,preferRange,sweep,clear,atlas,sheetSlot,slots,slot,reactions,contacts,ownsFlight:u=>!!u&&ok(player),describe,SHAPE,SIGNATURE,pickTarget,paint,point,origin,shoot,impact,skillFx,ready,element:u=>looks(u)||globalThis.unitFx?.profile(u.id,u.grade).element||UNIT[u.id]||ROLE_EL[dish(u.id).role]||'nature',weapon:weaponOf,ROLE,SKILL,stat,live:()=>live,count:()=>layer?layer.childElementCount:0};
})();

// Area art has its own surface. Never lease or evict an impact strip.
(()=>{
 const fx=globalThis.stdBattleFx;
 if(!fx)return;
 const perfOn=(()=>{try{return localStorage.getItem('nyamnyam.play.perf1215')!=='off'}catch{return true}})(); // 12-16: 범위 이펙트 모듈에도 정의(없어서 스킬 범위 연출이 매번 오류로 멈췄음)
 const art=new Map(),casts=new Set();
 const canvas=document.createElement('canvas'),ctx=combatPen(canvas);
 canvas.className='skillRangeArt';canvas.setAttribute('aria-hidden','true');
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:10;contain:strict';
 const lookup={
  lightning:['sheet-hit-lightning','wp-laser','sl-arc-bolt','sk-chain'],
  fire:['sk-area','sk-pierce','sl-rise-fire','wp-cannon'],
  ice:['sheet-hit-ice','wp-iceshard','sl-crescent-ice','shot-ice'],
  water:['sheet-water-skill','wp-iceshard','sl-sweep-cyan','sheet-water-hit'],
  holy:['sl-holy-cross','wp-holylance','sl-cross-gold','shot-spear'],
  nature:['sl-whirl-green','wp-leafspiral','sl-sweep-cyan','sheet-hit-nature'],
  magic:['sheet-grape-skill','wp-arcane','sl-shadow-purple','sheet-grape-hit'],
  earth:['sl-smash-gold','shot-spear','sk-burst','shot-spear']
 };
 const names=new Set([...Object.values(lookup).flat(),'hit-shock','hit-flash','sheet-hit-earth',
  'sheet-manual-aoe','sk-boss','sk-chain','sheet-boss-warning-border','sheet-hit-lightning','wp-laser','sl-arc-bolt']);
 for(const name of names){
  const image=new Image();image.src='art/fx/'+name+'.webp';art.set(name,image);
 }
 // Warm the common hit and projectile textures serially off the main thread.
 // The original HTML images remain the fallback and full-resolution source.
 const compactArt=new Map()
 let worker=null
 function prepareArt(){
  if(worker||compactArt.size||!globalThis.stdPower?.low||!window.Worker||
    !window.OffscreenCanvas||!window.createImageBitmap)return
  try{
   const w=worker=new Worker('skill-raster.js?v=impact17')
   const timer=setTimeout(stop,30000)
   function stop(){clearTimeout(timer);w.terminate();worker=null}
   w.onerror=stop
   w.onmessage=({data:{name,bitmap,done}})=>{
    if(done){stop();return}
    compactArt.set(name,bitmap)
   }
   w.postMessage([...new Set(['crown-sigil','crown-nova','sheet-hit-fire','sheet-hit-space','sheet-hit-earth','hit-flash',
    'sheet-hit-ice','sheet-hit-nature','sheet-hit-holy','sl-claw-red','wp-arrowfire',...names])])
  }catch{worker?.terminate();worker=null}
 }
 fx.compactArt=compactArt
 fx.phase=el=>sheets.get(el)
 addEventListener('nyampower',prepareArt)
 prepareArt()
 const clamp=t=>Math.max(0,Math.min(1,t)),out=t=>1-(1-clamp(t))**3;
 let owner,raf=0,hero,W,H;
 function stamp(name,x,y,w,h,alpha=1,rot=0,t=0,glow=false){
  const grid=name.startsWith('sheet-')&&fx.atlas.get(fx.sheetSlot[name.slice(6)]);
  const image=grid||(globalThis.stdPower?.low&&compactArt.get(name))||art.get(name);
  const iw=image?.naturalWidth??image?.width,ih=image?.naturalHeight??image?.height;
  if(!iw||alpha<=0||w<=0||h<=0)return;
  const sh=ih/(grid?2:1),sw=name.startsWith('sheet-')?sh:iw;
  const columns=iw/sw,n=grid?8:columns;
  const k=Math.min(n-1,Math.floor(clamp(t)*n));
  // The given dimensions are a bounding box. Preserve each cell's aspect.
  const scale=Math.min(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
  if(!rot&&!glow&&!grid){
   const previous=ctx.globalAlpha;
   ctx.globalAlpha=clamp(alpha);
   ctx.drawImage(image,k%columns*sw,Math.floor(k/columns)*sh,sw,sh,x-dw/2,y-dh/2,dw,dh);
   ctx.globalAlpha=previous;
   return;
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=clamp(alpha);
  if(glow||grid)ctx.globalCompositeOperation='screen';
  ctx.drawImage(image,k%columns*sw,Math.floor(k/columns)*sh,sw,sh,-dw/2,-dh/2,dw,dh);
  ctx.restore();
 }
 // Optional Arena cells. Snapshot the available phases once per cast, so
 // finishing a download during flight never changes the current sequence.
 const root='art/fx/skill/',sheets=new Map();
 // Use pre-scaled sheets. Re-decoding the 32 originals on the first
 // low-power frame can stall the main thread for several seconds.
 let lite=!!globalThis.stdPower?.low;
 async function loadPhase(element,phase,config,small){
  const {rows,cols,frames=rows*cols,blend}=config;
  if(![rows,cols,frames].every(n=>Number.isSafeInteger(n)&&n>0)||frames>rows*cols)return;
  if(phase==='impact'?(frames<12||frames>16):phase!=='projectile'&&frames!==8)return;
  const file=element+'_'+phase+'.webp';
  // Decode the impact bitmap directly. Avoid rasterizing each sheet through
  // a synchronous main-thread OffscreenCanvas while a wave is running.
  if(small&&phase==='impact'&&window.createImageBitmap){
   try{
    const response=await fetch(root+'lite/'+file);
    if(response.ok){
     const image=await createImageBitmap(await response.blob());
     if(small!==lite){image.close();return}
     if(!(image.width%cols||image.height%rows)){
      const sheet={image,cols,rows,frames,sw:image.width/cols,sh:image.height/rows,blend,contrast:element==='nature'};
      sheets.set(element,{...sheets.get(element),[phase]:sheet});return;
     }
     image.close();
    }
   }catch{}
  }
  const image=new Image();
  image.decoding='async';
  image.src=root+(small?'lite/':'')+file;
  try{await image.decode()}catch{
   if(!small||!lite)return;
   image.src=root+file;
   await image.decode();
  }
  if(small!==lite)return;
  if(image.naturalWidth%cols||image.naturalHeight%rows)return;
  const sw=image.naturalWidth/cols,sh=image.naturalHeight/rows;
  const sheet={image,cols,rows,frames,sw,sh,blend,contrast:element==='nature'&&phase!=='residue'};
  // Decode does not guarantee that a WebP has been rasterized. Commit the
  // small impact cells during the staggered load, never during a damage tick.
  if(small&&phase==='impact'&&image.naturalWidth<=512&&image.naturalHeight<=512){
   try{
    const bitmap=typeof OffscreenCanvas!=='undefined'&&OffscreenCanvas.prototype.transferToImageBitmap;
    const c=bitmap?new OffscreenCanvas(image.naturalWidth,image.naturalHeight):document.createElement('canvas')
    if(!bitmap){c.width=image.naturalWidth;c.height=image.naturalHeight}
    c.getContext('2d',{willReadFrequently:true}).drawImage(image,0,0)
    sheet.image=bitmap?c.transferToImageBitmap():window.createImageBitmap?await createImageBitmap(c):c
   }catch{}
  }
  if(small!==lite){sheet.image.close?.();return}
  sheets.set(element,{...sheets.get(element),[phase]:sheet});
 }
 const manifest=fetch(root+'index.json').then(r=>r.json());
 let loadGeneration=0;
 function loadSheets(small){
  const generation=++loadGeneration;
  return manifest.then(({defaults,elements,available})=>{
   const requests=[];
   for(const [element,overrides] of Object.entries(elements)){
    if(!/^[a-z0-9-]+$/.test(element))continue;
    for(const phase of ['cast','projectile','impact','residue']){
     const config=overrides[phase]===undefined?defaults[phase]:overrides[phase];
     if(config&&(!available||available.includes(element+'_'+phase)))requests.push({element,phase,config});
    }
   }
   const load=job=>loadPhase(job.element,job.phase,job.config,small);
   if(!small)return Promise.allSettled(requests.map(load));
   // Limit decode bursts while preparation switches into an active wave.
   // Choose the next element from the board, then finish optional residue.
   const work=async()=>{
    while(requests.length&&generation===loadGeneration){
     const active=new Set();
     if(typeof player!=='undefined'&&player?.board){
      for(const u of player.board)if(u)active.add(fx.element(u));
     }
     for(const key of window.nyamWardrobe?.active?.phases||[])active.add(key);
     for(const c of casts)if(c.element)active.add(c.element);
     let i=requests.findIndex(q=>active.has(q.element)&&q.phase!=='residue');
     if(i<0)i=requests.findIndex(q=>active.has(q.element));
     // Keep all four authored phases for the active board ahead of unrelated
     // textures. Re-evaluate after a short yield if the board changes.
     if(i<0&&globalThis.stdTurn?.phase==='fight'&&document.body.dataset.turn==='fight'){
      // Do not block skillSheetsReady on fights that never return to prep.
      // Leave time for the first hits before streaming background sheets.
      await new Promise(r=>setTimeout(r,260));
      if(generation!==loadGeneration||!requests.length)return;
     }
     const job=requests.splice(Math.max(i,0),1)[0];
     try{await load(job)}catch{}
     if(requests.length)await new Promise(r=>setTimeout(r,active.size?36:5));
    }
   };
   return Promise.allSettled([work(),work()]);
  }).catch(()=>{}); // Offline, missing or invalid manifest keeps the original effects.
 }
 fx.skillSheetsReady=loadSheets(lite);
 addEventListener('nyampower',()=>{
  const small=!!globalThis.stdPower?.low;
  if(small===lite)return;
  lite=small;
  dirty=true;
  // In-flight casts keep their original phase snapshots.
  fx.skillSheetsReady=loadSheets(lite);
 });
 function cell(sheet,t,x,y,size,opacity,angle=0){
  const {image,cols,frames,sw,sh,blend}=sheet;
  const k=Math.min(frames-1,Math.floor(clamp(t)*frames)),scale=size/Math.max(sw,sh);
  // Axis-aligned cells need no transform stack or extra drawing surface.
  if(angle===0&&!(sheet.contrast&&opacity>.6)){
   const alpha=ctx.globalAlpha,op=ctx.globalCompositeOperation,dw=sw*scale,dh=sh*scale;
   ctx.globalAlpha=clamp(opacity);
   if(blend==='screen')ctx.globalCompositeOperation='screen';
   ctx.drawImage(image,k%cols*sw,Math.floor(k/cols)*sh,sw,sh,x-dw/2,y-dh/2,dw,dh);
   if(blend==='screen')ctx.globalCompositeOperation=op;
   ctx.globalAlpha=alpha;
   return;
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=clamp(opacity);
  if(sheet.contrast&&opacity>.6){ctx.shadowColor='#123524';ctx.shadowOffsetY=1;ctx.shadowBlur=2}
  else if(blend==='screen')ctx.globalCompositeOperation='screen';
  ctx.drawImage(image,k%cols*sw,Math.floor(k/cols)*sh,sw,sh,-sw*scale/2,-sh*scale/2,sw*scale,sh*scale);
  ctx.restore();
 }
 // A short elemental follow-through for real hits between range casts.
 // Only visual time is budgeted. Never mutate cooldowns, targets or damage.
 const pigments={
  fire:['#801922','#ff4721','#ffda42'],earth:['#54251e','#fa7424','#ffce59'],
  magic:['#481568','#b636ff','#ffaaff'],holy:['#854116','#ffbd27','#ffffac'],
  ice:['#162b84','#1b96ff','#a4ffff'],water:['#123885','#00baff','#6dfff5'],
  nature:['#15482d','#47d836','#dfff54'],lightning:['#392285','#587cff','#68ffff']
 };
 const accentAt=new WeakMap();
 // Mid-rarity skills use one local animation. Extra victims keep recoil,
 // without duplicating the whole explosion at every point on the lane.
 function focus(element,shape,x,y,size,main){
  const tight=globalThis.stdPower?.low||player.enemies.length>=80;
  let count=0;
  for(const c of casts){
   if(c.area.kind!=='focus')continue;
   if(!main&&Math.hypot(x-c.area.x,y-c.area.y)<size*.32)return;
   count++;
  }
  if(count>=(tight?3:6)){
   if(!main)return;
   const old=Array.from(casts).find(c=>c.area.kind==='focus'&&!c.area.main);
   if(old)casts.delete(old);
   else if(count>=(tight?5:9))return;
  }
  enqueue({kind:'focus',element,shape,x,y,size,main},[],main?365:240);
 }
 fx.localHit=(c,skill)=>{
  const now=performance.now();
  if(now-(accentAt.get(c.u)??-Infinity)<(globalThis.stdPower?.low?540:390)||!surface())return;
  accentAt.set(c.u,now);
  const [x,y,h]=globalThis.enemyPaintPoint?.(c.target)||fx.point(c.target);
  const el=skill==='chain'?'lightning':skill==='burn'?'fire':fx.element(c.u);
  focus(el,skill,x,y,Math.max(H*.15,Math.min(H*.23,h*2)),false);
 };
 function drawFocus(a,t){
  const {x,y,size:r,element,main,shape}=a;
  const hit=sheets.get(element)?.impact;
  const fade=clamp((1-t)*2),p=out(t*1.45);
  const side=r*(.68+.32*p);
  if(hit)cell(hit,.1+.88*t,x,y,side,fade);
  else stamp((lookup[element]||lookup.magic)[0],x,y,side,side,fade,0,t);
  if(!main)return;
  const [,edge,light]=pigments[element]||pigments.magic;
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);
  ctx.globalAlpha=fade*.9;
  ctx.beginPath();
  if(shape==='cross'||shape==='line'||shape==='fan'){
   const d=p*.59;
   ctx.moveTo(-d,0);ctx.lineTo(d,0);
   if(shape==='cross'){ctx.moveTo(0,-d);ctx.lineTo(0,d)}
   if(shape==='fan'){ctx.moveTo(-d*.72,d*.4);ctx.quadraticCurveTo(0,-d,d*.72,d*.4)}
  }else{
   ctx.ellipse(0,.11,p*.50,p*.15,0,.28,Math.PI*1.94);
  }
  ctx.lineWidth=.042*(1-t);ctx.strokeStyle=edge;ctx.stroke();
  ctx.lineWidth=.014*(1-t);ctx.strokeStyle=light;ctx.stroke();
  ctx.restore();
 }
 // Spend full-size passes on the big casts. Extra simultaneous casts get
 // their own point of contact even when the expensive passes are occupied.
 function hasRoom(signature){
  let count=0;
  for(const c of casts)if(c.area.primary||c.area.sovereign&&!c.area.echo)count++;
  return count<((globalThis.stdPower?.low||player.enemies.length>=80)?1:2)+(signature?1:0);
 }
 fx.chargedHit=c=>{
  if(!impactPrefs.sprites||!(c.u.rangeEnergy>0))return;
  // 제 그림이 있는 요리몬은 평타에 긴 광선과 사슬을 쏘지 않는다. 스킬보다 커 보였다(대표 2027-01-01)
  if(globalThis.finale?.has(Number(globalThis.art53?.resolve(c.u.id)?.slice(1))))return;
  const now=performance.now(),lite=globalThis.stdPower?.low||player.enemies.length>=80;
  if(!hasRoom(false)||now-(accentAt.get(c.u)??-Infinity)<(lite?680:520))return;
  if(!surface())return;
  let count=0;
  for(const v of casts)if(v.area.kind==='charged'&&++count>=(lite?3:6))return;
  const [sx,sy]=unitCenter(c.i,player.board[c.i]),[x,y,h]=globalThis.enemyPaintPoint?.(c.target)||fx.point(c.target);
  const {element}=skillRange.describe(dish(c.u.id),c.u.grade);
  const size=Math.min(H*.36,Math.max(h*2.36,H*.21)*(c.u.grade>=6?1.42:c.u.grade>=3?1.2:1));
  accentAt.set(c.u,now);
  enqueue({kind:'charged',element,from:[sx*W/100,sy*H/100],to:[x,y],size,lite},[],360);
  return true;
 };
 // Pull a tapered streak back from the actual contact. The dark outside
 // edge keeps hot colours legible on daylight stages as well as night ones.
 function wake(a,x,y,t){
  if(t>=1)return;
  const [dark,hot,light]=window.nyamWardrobe?.active?.palette||pigments[a.element]||pigments.magic;
  const dx=a.from[0]-x,dy=a.from[1]-y,d=Math.hypot(dx,dy);
  if(d<3)return;
  const length=d*(1-t*t),w=Math.min(d*.14,a.size*.085)*(1-t);
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
  const bend=w*(a.element==='earth'||a.element==='ice'?0:1.42);
  function ribbon(k,color,opacity){
   ctx.fillStyle=color;ctx.globalAlpha=opacity*(1-t*t);
   ctx.beginPath();ctx.moveTo(-w*k,0);
   ctx.quadraticCurveTo(.28*length,bend-w*k,length,0);
   ctx.quadraticCurveTo(.32*length,bend+w*k,-w*k,0);ctx.fill();
  }
  ribbon(1.8,dark,.8);ribbon(1.34,hot,1);ribbon(.68,light,1);ribbon(.23,'#fff',1);
  ctx.restore();
 }
 function shatter(a,x,y,t){
  const [dark,hot,light]=window.nyamWardrobe?.active?.palette||pigments[a.element]||pigments.earth;
  const r=a.size,p=out(t*1.6),fade=clamp((1-t)*1.65);
  const count=a.lite?5:9;
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);
  for(let j=0;j<count;j++){
   const side=j%2?1:-1,spread=(.08+.49*j/count)*side;
   const height=.29+.24*((j*7)%5)/4;
   const u=spread*p,v=(y<H*.23?1:-1)*(height*p-.57*t*t);
   const b=(.019+.019*(j%3))*fade;
   ctx.globalAlpha=fade;ctx.fillStyle=j%3?hot:dark;ctx.beginPath();
   ctx.moveTo(u-b,v);ctx.lineTo(u+side*b*.8,v-b*1.94);
   ctx.lineTo(u+b,v);ctx.lineTo(u-side*b*.8,v+b*.86);ctx.fill();
   ctx.fillStyle=light;ctx.beginPath();ctx.moveTo(u-b,v);ctx.lineTo(u+side*b*.8,v-b*1.94);
   ctx.lineTo(u,v);ctx.fill();
  }
  ctx.restore();
 }
 function charged(a,t){
  const [x,y]=a.to;
  wake(a,x,y,t*1.86);
  const phases=sheets.get(a.element);
  if(phases?.impact)cell(phases.impact,.12+.86*t,x,y,a.size,clamp((1-t)*2));
  else stamp((lookup[a.element]||lookup.magic)[0],x,y,a.size,a.size,1-t,0,t);
  shatter(a,x,y,t);
 }
 const gatherMs=112,flightMs=128,contactMs=gatherMs+flightMs,burstMs=310,fadeMs=205;
 function sequence(element,from,to,size,target,grade=0){
  let phases=sheets.get(element);
  // Existing sheets only. Use the original if any phase is still warming.
  const style=window.nyamWardrobe?.active;
  if(style?.phases){
   const [a,b,c,d]=style.phases;
   const cast=sheets.get(a)?.cast,projectile=sheets.get(b)?.projectile,
    impact=sheets.get(c)?.impact,residue=sheets.get(d)?.residue;
   if(cast&&projectile&&impact&&residue)phases={cast,projectile,impact,residue};
  }
  if(!phases||!surface())return;
  const low=document.documentElement.classList.contains('lowPower');
  const lite=low&&(player.enemies.length>=24||casts.size>=3);
  if(target){
   const h=globalThis.enemyPaintPoint?.(target)?.[2];
   if(h>0)size=Math.max(h*1.85,Math.min(size,h*(lite?2.15:2.85)));
  }
  const primary=grade>0;
  if(primary)size=Math.min(H*.66,Math.max(size,H*.34)*(grade>=6?1.5:grade>=3?1.28:1.1));
  const area={kind:'sequence',element,phases,from,to,size,target,lite,primary,arc:style?.mark===5&&!lite&&!low&&!matchMedia('(prefers-reduced-motion:reduce)').matches};
  enqueue(area,[],contactMs+burstMs+fadeMs);
  return {delay:contactMs,impact:!!phases.impact};
 }
 fx.skillSequence=c=>{
  const element=c.skill==='chain'?'lightning':c.skill==='burn'?'fire':fx.element(c.u);
  if(!sheets.has(element))return;
  // A simultaneous range skill already owns this unit's launch.
  if(performance.now()-(accentAt.get(c.u)??-Infinity)<50)return;
  if(!hasRoom(false)||casts.size>=(globalThis.stdPower?.low?5:9)){
   fx.localHit(c,c.skill);return {delay:0,impact:true,local:true};
  }
  accentAt.set(c.u,performance.now());
  const target=fx.point(c.target);
  return sequence(element,fx.origin(c.i),target,target[2]*2.65,c.target);
 };
 function drawSequence({area,elapsed,dense}){
  // Follow live enemies without layout reads. Lock the last point for the debris.
  if(area.target){
   const p=globalThis.enemyPaintPoint?.(area.target);
   if(p)area.to=p.slice(0,2);
   if(elapsed>=contactMs)area.target=null;
  }
  const {phases,element,from:[sx,sy],to:[x,y],size}=area;
  const [,bolt,,fragment]=lookup[element]||lookup.magic;
  if(elapsed<gatherMs){
   const t=elapsed/gatherMs;
   if(phases.cast)cell(phases.cast,t,sx,sy,size*(area.primary?.67:.86),1);
   else stamp('hit-flash',sx,sy,size*(1-.8*t),size*(1-.8*t),Math.sin(Math.PI*t),t*2,0,true);
  }else if(elapsed<contactMs){
   const dx=x-sx,dy=y-sy,angle=Math.atan2(dy,dx);
   if(area.primary)wake(area,sx+dx*(elapsed-gatherMs)/flightMs,sy+dy*(elapsed-gatherMs)/flightMs,0);
   for(let j=area.lite?0:dense?1:4;j>=0;j--){
    const age=elapsed-gatherMs-j*10;
    if(age<0)continue;
    const t=age/flightMs,px=sx+t*dx,py=sy+t*dy-(area.arc?Math.min(size*.36,sy*.45,y*.45)*4*t*(1-t):0);
    const d=size*(.52-.065*j),alpha=j ? .5*(1-j/5) : 1,loop=age/64%1;
    if(phases.projectile)cell(phases.projectile,loop,px,py,d,alpha,area.arc?Math.atan2(dy-Math.min(size*.36,sy*.45,y*.45)*4*(1-2*t),dx):angle);
    else stamp(bolt,px,py,d,d,alpha,angle,loop);
   }
  }else if(elapsed<contactMs+burstMs){
   // Missing impacts are handled by the native contact strip or area renderer.
   const hit=(elapsed-contactMs)/burstMs;
   if(area.primary)wake(area,x,y,hit*1.85);
   if(phases.impact)cell(phases.impact,hit,x,y,size,1);
   if(area.primary)shatter(area,x,y,hit);
  }else{
   const t=(elapsed-contactMs-burstMs)/fadeMs,alpha=(1-t)**2;
   if(phases.residue)cell(phases.residue,t,x,Math.min(H-size*.06,y+size*.14),size,alpha);
   else if(!area.lite)for(let i=0;i<(dense?2:5);i++){
    const a=i*2.4,r=size*(.24+.29*t),d=size*(.2-.12*t);
    stamp(fragment,x+Math.cos(a)*r,y+Math.sin(a)*r+size*.14*t*t,d,d,alpha*.75,a+t,t);
   }
  }
 }
 function ray(art,x,y,dx,dy,width,t,alpha){
  // Each sample is a complete moving sprite. The tail drains past the endpoint.
  const angle=Math.atan2(dy,dx),length=Math.hypot(dx,dy);
  const n=Math.min(player.enemies.length>=80?6:18,Math.max(4,Math.ceil(length/width*1.3)));
  for(let j=n;j>=0;j--){
   const q=j/n,u=1.55*t-.55*q;
   if(u<0||u>1)continue;
   const head=j===0,d=width*(head?1.45:1.12-.58*q),a=alpha*(1-.85*q)*clamp((1-u)*12);
   stamp(head?art:'wp-laser',x+dx*u,y+dy*u,d,d,a,angle,u,!head);
   if(head)stamp('hit-flash',x+dx*u,y+dy*u,d*.7,d*.7,a*.8,angle+t*3,0,true);
  }
 }
 function ripple(x,y,r,t,dense){
  const n=dense?4:8;
  for(let j=0;j<n;j++){
   const a=j*2.4,dist=.42+.5*j/n,delay=.09+.38*j/n;
   const u=(t-delay)/(1-delay);
   if(u<=0||u>=1)continue;
   const d=r*(.55+.36*out(u*3)),offset=dist*r*(.7+.3*out(u*2));
   stamp('sheet-manual-aoe',x+offset*Math.cos(a),y+offset*Math.sin(a)-r*u*.12,d,d,
    Math.min(1,u*7,(1-u)*3)*.91,a*.06,u);
  }
 }
 function arcs(c,t){
  const chain=c.area.kind==='chain',count=c.points.length-1;
  for(let j=0;j<count;j++){
   const u=(t-j*.53/count)/.47;
   if(u<0||u>=1)continue;
   const [x,y]=c.points[j],[bx,by]=c.points[j+1],dx=bx-x,dy=by-y;
   const alpha=Math.min(1,u*10,(1-u)*2);
   if(!chain){ray('wp-holylance',x,y,dx,dy,31,u,alpha);continue}
   const d=Math.hypot(dx,dy)||1;
   const bend=(k)=>Math.sin(k*4.3+j*7+u*3)*Math.min(12,d*.18)*Math.sin(k*Math.PI/8);
   ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
   const head=clamp(u*2.8)*8,tail=clamp((u-.42)/.58)*8;
   const drawPoint=k=>ctx.lineTo(x+dx*k/8-dy/d*bend(k),y+dy*k/8+dx/d*bend(k));
   drawPoint(tail);
   for(let k=Math.ceil(tail);k<head;k++)drawPoint(k);
   drawPoint(head);
   for(const [width,color] of [[8,'#5141e680'],[4,'#4bdfff'],[1.8,'white']]){
    ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
   }
   ctx.restore();
   stamp('hit-flash',x+dx*head/8,y+dy*head/8,36,36,alpha,u*3,0,true);
  }
 }
 function storm(c,t,alpha){
  const {element,points,dense}=c;
  const tide=element==='water'||element==='ice',fire=element==='fire';
  const progress=out(t*1.35);
  if(t<.28&&impactPrefs.flash){
   stamp('sheet-boss-warning-border',W/2,H/2,W,H,.95,0,t/.28);
   stamp('hit-flash',W/2,H/2,W*1.55,H*1.6,.5*(1-t/.28),0,0,true);
  }
  const n=dense?4:7;
  for(let j=0;j<n;j++){
   const x=(j+.5)*W/n,y=H*(.12+.78*((j*3.7+1.1)%n)/n);
   if(tide){
    const wave=H*(1.06-progress+.09*Math.sin(j*1.32+t*4));
    stamp('sl-sweep-cyan',x,wave,2.3*W/n,H*.44,alpha*.84,-.32);
    stamp('sheet-water-skill',x,wave,W*1.8/n,H*.61,alpha*.76,0,(t+j*.038)%1);
    stamp('sheet-water-hit',x,y,H*.45,H*.45,alpha,0,t);
   }else if(fire){
    const f=clamp(t*2.3-(j%3)*.105);
    stamp('wp-cannon',x+H*.56*(1-f),y-H*(1-f),H*.47,H*.21,alpha,2.08);
    stamp('sheet-manual-aoe',x,y,H*.55*f,H*.55*f,alpha*f,0,clamp((t-.22)*1.3));
   }else{
    const p=clamp(t*2.5-(j%3)*.12);
    ray('sk-chain',x,0,0,y,H*.28,clamp(t*1.5-j%3*.07),alpha);
    stamp('sl-arc-bolt',x,y,W*.8/n,H*.18,alpha*p,j+t*3,0,true);
    stamp('sheet-hit-lightning',x,y,H*.35,H*.35,alpha,0,p,true);
   }
  }
  // All actual victims flash together, including agents outside ordinary reach.
  for(const [x,y] of points)stamp('hit-flash',x*W/100,y*H/100,42*(1-t),42*(1-t),alpha*.83,t*3,0,true);
 }
 const IMPACT={fire:'sheet-hit-fire',ice:'sheet-hit-ice',water:'sheet-hit-water',nature:'sheet-hit-nature',magic:'sheet-hit-space',holy:'sheet-hit-holy',earth:'sheet-hit-earth',lightning:'sheet-hit-lightning'};
 function draw(c,t){
  if(c.area.kind==='rigContact'){
   const {n,x,y,size}=c.area;ctx.save();ctx.translate(x*W*.01,y*H*.01);ctx.scale(size,size)
   regalia.contact(ctx,n,t,true);ctx.restore();return;
  }
  if(c.area.kind==='rigWake'){
   const {n,key,x,y,r,angle}=c.area;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);
   regalia.trail(ctx,n,r,t,key,c.area.skill);ctx.restore();return;
  }
  if(c.area.kind==='finale'&&!c.area.jab&&c.clock>=0&&c.clock<.42){
   const cast=sheets.get(finale.tone(c.area.finale))?.cast;
   if(cast)cell(cast,c.clock/.42,c.area.x*W/100,c.area.y*H/100-H*.01,H*(c.area.great?.4:.3),1);
  }
  if(c.area.kind==='finale')return finale.draw(ctx,c.area,c.clock,W,H,c.dense||globalThis.stdPower?.low,(h,v)=>{
   const p=h.e&&globalThis.enemyPaintPoint?.(h.e);if(p&&(p[0]||p[1]))h.spot=[p[0],p[1]];else if(!h.spot)h.spot=pos(h.e.d).map((q,k)=>q*(k?H:W)/100);
   const [x,y]=h.spot,d=H*(c.area.jab?.1:.15);
   const tone=finale.tone(c.area.finale),hit=sheets.get(tone)?.impact;
   if(hit){cell(hit,.1+.9*v,x,y,d*2,1);return}
   stamp(IMPACT[tone],x,y,d,d,Math.min(1,(1-v)*2.6),0,v,true);
  });
  if(c.area.kind==='focus')return drawFocus(c.area,t);
  if(c.area.kind==='charged')return charged(c.area,t);
  if(c.area.sovereign){
   // Hold the contact silhouette for two low-power paints. Accelerate
   // the rupture afterwards and let the ballistic fall run in real time.
   t=t<.12?t*.34:t<.34?.0408+(t-.12)*1.36:t;
   if(!c.area.echo&&c.area.sovereign>=91&&c.area.sovereign!==96&&c.area.sovereign!==98)wake(c.area,c.area.cx*W/100,c.area.cy*H/100,t*2.9);
   return sovereign.cast(ctx,c.area,t,W,H,c.dense||globalThis.stdPower?.low);
  }
  if(c.area.kind==='sequence'){drawSequence(c);return}
  if(c.area.kind==='chain'||c.area.kind==='pierce'){arcs(c,t);return}
  const {area:a,dense}=c,[core,beam,slash,shard]=lookup[a.effect]||lookup[a.element]||lookup.magic;
  const x=a.cx*W/100,y=a.cy*H/100,w=a.w*W/100,h=a.h*H/100;
  const p=out(t*2.5),fade=clamp((1-t)*2.4),alpha=fade*clamp(t*14);
  switch(a.kind){
   case 'world':storm(c,t,alpha);return;
   case 'strike':
    stamp('sk-boss',x+(1-p)*w,y-(1-p)*h,w*1.48,h*1.55,alpha,.72*t);
    stamp(slash,x,y,w*1.24*p,h*1.24*p,alpha,t*.6,t,true);
    break;
   case 'ring':
    stamp('hit-shock',x,y,w*2.24*p,h*2.45*p,alpha);
    ripple(x,y,Math.min(w,h),t,dense);
    if(!a.customImpact)stamp(core,x,y,w*p,h*p,alpha,t*.8,t);break;
   case 'blast':{
    stamp('sheet-hit-earth',x,y,5*w,5*h,alpha,0,t*.83);
    if(!a.customImpact)stamp('sheet-manual-aoe',x,y,3*w,3*h,alpha*.94,0,t);
    ripple(x,y,Math.min(w,h)*2,t,dense);
    if(!a.customImpact)stamp(core,x,y-h*.48*p,w*1.68*p,h*1.76*p,alpha*.88,0,t);
    stamp('sl-smash-gold',x,y-h*.26,w*2.3*p,h*1.45*p,alpha*.62,t*.5,0,true);
    const n=dense?5:11;
    for(let j=0;j<n;j++){
     const angle=j*2*Math.PI/n+.2,r=2*p*(j%2?.8:1);
     stamp(shard,x+w*r*Math.cos(angle),y+h*r*Math.sin(angle),w*.6,h*.41,alpha,angle+t*2,t);
    }
    break;
   }
   case 'line':case 'cross':
    ray(beam,0,y,W,0,h,t,alpha);
    if(a.kind==='cross')ray(beam,x,0,0,H,w,t,alpha);
    stamp(slash,x,y,w*1.36,h*1.36,alpha,t*1.6);break;
   case 'fan':{
    const n=dense?3:5,sx=a.x*W/100,sy=a.y*H/100;
    for(let j=0;j<n;j++){
     const angle=a.angle+(j/(n-1)-.5)*Math.PI/3;
     const dx=w*a.reach*Math.cos(angle),dy=h*a.reach*Math.sin(angle);
     const offset=.105;
     ray(beam,sx+dx*offset,sy+dy*offset,dx*(1-offset),dy*(1-offset),
      h*(dense?1.15:.8),t,alpha*(j===(n>>1)?.88:.66));
     stamp(slash,sx+p*dx,sy+p*dy,w*1.18,h*1.18,alpha,angle+t*2,t);
    }
    break;
   }
   case 'zone':{
    const n=dense?3:6;
    for(let j=0;j<=n;j++){
     const phase=c.elapsed/475+j*.13,pulse=phase%1;
     const [aX,aY]=skillRange.roadPoint(a.d,4*j/n-2+.13*Math.sin(phase*6.28));
     const tile=a.element==='nature'?'wp-leafspiral':a.element==='ice'?'shot-ice':a.element==='fire'?'sl-rise-fire':core;
     const lift=Math.sin(pulse*Math.PI),d=w*(.63+.28*lift);
     stamp(tile,aX*W/100,aY*H/100+h*.17,d,d,alpha*.81,a.element==='fire'?.25*Math.sin(phase*6.28):phase*2,pulse);
     stamp(shard,aX*W/100,aY*H/100-pulse*h*.64,w*.4,h*.4,alpha*lift,phase*3,pulse,true);
    }
    break;
   }
  }
 }
 function clear(){
  battleScene.cancel(raf);raf=0;nextContact=0;casts.clear();canvas.remove();hero?.remove();hero=null;
 }
 function paint(now){
  raf=0;
  if(owner!==player||!playing||ended||document.hidden||!impactPrefs.sprites||
    (globalThis.stdTurn?.on()&&stdTurn.phase==='prep')){clear();return}
  if(paused||modal){raf=battleScene.request(paint);return}
  ctx.clearRect(0,0,W,H);
  // 스킬 그림은 늘 맨 위에 그린다
  const big=c=>c.area.kind==='finale'&&!c.area.jab;
  for(const c of [...casts].sort((a,b)=>big(a)-big(b))){
   if(now<c.start)continue;
   if((c.area.sovereign||c.area.kind==='focus'||c.area.primary)&&!c.presented){
    c.presented=true;
    c.start=Math.max(c.start,now-18);
   }
   if(c.area.sovereign&&!c.area.echo&&c.elapsed!=null&&c.elapsed<c.ms*.52){
    // Keep a readable impact and follow-through on slow frames, with bounded catch-up.
    const miss=Math.min(180-(c.extra||0),now-c.start-c.elapsed-c.ms*.19);
    if(miss>0){c.extra=(c.extra||0)+miss;c.start+=miss}
   }
   c.elapsed=now-c.start;
   if(c.area.kind==='finale'){
    // 그림의 시계는 게임 시간을 따른다. 판정은 0.1초마다라 사이를 메운다
    const sim=player.time-c.time,step=Math.min(.1,Math.max(0,now-(c.seen??now))/1000)*speed;c.seen=now;
    c.clock=c.clock==null?sim:Math.min(sim+.1,Math.max(sim-.04,c.clock+step));
    if(c.clock>=finale.length(c.area)||sim<-.05){retireCast(c);continue}
    draw(c,0);continue;
   }
   const t=!c.area.sovereign&&c.area.kind==='zone'?Math.min(1,Math.max((player.time-c.time)/2,Math.min(.12,c.elapsed/2000))):c.elapsed/c.ms;
   if(t>=1||t<-.1){retireCast(c);continue}
   draw(c,clamp(t));
  }
  if(casts.size)raf=battleScene.request(paint);
  else if(!globalThis.stdTurn?.on())canvas.remove();
 }
 function cutin(u){
  hero?.remove();
  const el=hero=document.createElement('div');
  el.className='rangeCutin';el.setAttribute('aria-hidden','true');
  el.style.cssText='position:absolute;left:4%;top:22%;height:56%;aspect-ratio:1;pointer-events:none;z-index:7';
  el.innerHTML=resultArt(dish(u.id),u.grade);
  const child=el.firstElementChild;
  if(child){child.style.setProperty('width','100%','important');child.style.setProperty('height','100%','important')}
  $('enemies').append(el);
  const a=el.animate([{transform:'translateX(-125%)',opacity:0},{offset:.25,transform:'translateX(0)',opacity:1},
   {offset:.75,transform:'translateX(9%)',opacity:1},{transform:'translateX(55%)',opacity:0}],400);
  a.oncancel=a.onfinish=()=>el.remove();
 }
 // The primary victim can already be dead when skillRange selects a target.
 // Paint the confirmed contact only. Never rerun combat or mark another victim.
 const lastSignature=new WeakMap(),lastFullCast=new WeakMap();
 // A synchronized attacker must not always draw the short echo. Once the
 // preceding impact is receding, hand its slot to a waiting skill. At most
 // one such tail may overlap, and ordinary contacts can never claim it.
 function handoffTail(u,now){
  if(now-(lastFullCast.get(u)??-Infinity)<1350)return false;
  let fading=false,count=0;
  for(const c of casts){
   if(c.area.primary||c.area.sovereign&&!c.area.echo){
    ++count;
    if(c.presented&&c.elapsed>=c.ms*.57)fading=true;
   }
  }
  return fading&&count<((globalThis.stdPower?.low||player.enemies.length>=80)?3:4);
 }
 let nextContact=0;
 fx.signatureHit=(q,e)=>{
  const u=player.board[q.i],now=performance.now();
  if(!u||u.id!==q.dishId||!Number.isFinite(e?.d)||!impactPrefs.sprites||now<nextContact)return;
  const lite=globalThis.stdPower?.low||player.enemies.length>=80;
  if(now-(lastSignature.get(u)??-Infinity)<(lite?1460:1190)||!hasRoom(true))return;
  const [x,y]=unitCenter(q.i,u),[cx,cy]=pos(e.d),w=rangeX[2]-rangeX[1],h=rangeY[2]-rangeY[1];
  const spec=skillRange.describe(dish(u.id),u.grade);
  fx.rangeCast(q.i,u,{...spec,x,y,w,h,cx,cy,d:e.d,uid:e.uid,angle:Math.atan2((cy-y)/h,(cx-x)/w),contactOnly:true},[e]);
 };
 function rangeCast(i,u,area,victims){
  // Painted in the colour of the figure that casts it. Reach, damage and victims stay as resolved.
  area={...area,element:fx.element(u)};
  if(!playing||ended||paused||modal||document.hidden)return;
  const rank=fx.tier(u.id,u.grade);
  if(!area.contactOnly)fx.preferRange(i,u,rank,area,victims);
  // 낮은 등급도 제 스킬 그림은 나온다
  if(!rank&&(area.contactOnly||!globalThis.finale?.has(Number(globalThis.art53?.resolve(u.id)?.slice(1))))||!Number.isFinite(area.cx+area.cy))return;
  const world=area.kind==='world';
  const cue={strike:'burst',ring:'area',blast:'area',line:'pierce',cross:'chain',fan:'pierce',
   zone:area.element==='fire'?'burn':'zone'};
  if(!area.contactOnly)globalThis.combatAudio?.play(world?'legend':'hit',u.grade,{element:area.element},cue[area.kind]);
  if(!impactPrefs.sprites||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(!surface())return;
  const dense=player.enemies.length>=80;
  accentAt.set(u,performance.now());
  const no=Number(globalThis.art53?.resolve(u.id)?.slice(1));
  const signature=globalThis.sovereign?.has(no);
  // 여섯별과 일곱별의 필살기. 길을 달리며 때린다. 한꺼번에 많이 나오면 나머지는 맞은 자리만 친다
  if(!area.contactOnly&&area.chart&&globalThis.finale?.has(no)){
   finale.warm(no);
   let live=0;for(const c of casts)if(c.area.kind==='finale'&&!c.area.jab)live++;
   globalThis.crownRig?.pulse(i,area);
   if(live<(globalThis.stdPower?.low||dense?2:3)){globalThis.regalia?.accent(no);enqueue({...area,kind:'finale',kind0:area.kind,finale:no,great:rank>=3,small:rank<2},[],1e6)}
   // 셋이 이미 떠 있으면 맞은 자리의 작은 빛만 낸다
   else{const hits=area.chart.hits.slice(0,5);if(hits.length)enqueue({...area,kind:'finale',kind0:'strike',finale:no,small:true,jab:true,chart:{lead:0,runs:[],hits,end:area.chart.end}},[],1e6)}
   return;
  }
  // 평타는 자기 무기로 맞은 적만 짧게 찌른다. 화면을 덮는 도형을 쓰지 않는다(대표 2026-12-31)
  if(area.contactOnly&&victims[0]&&globalThis.finale?.has(no)){
   finale.warm(no);
   let live=0;for(const c of casts)if(c.area.jab)live++;
   nextContact=performance.now()+(globalThis.stdPower?.low||dense?365:280);lastSignature.set(u,performance.now());
   if(live<3)enqueue({...area,kind:'finale',kind0:'strike',finale:no,small:true,jab:true,chart:{lead:0,runs:[{from:0,to:0,at:0,dur:0}],hits:[{e:victims[0],at:0}],end:0}},[],1e6);
   return;
  }
  if(signature){
   // Keep the mid-tier cue local even when its roster card has signature art.
   // Expand the painting only. The simulation already resolved all victims.
   const amplitude=rank>=3?1.72:rank===2?1.55:.74;
   area={...area,w:area.w*amplitude,h:area.h*amplitude};
   const stamp=performance.now();
   lastSignature.set(u,stamp);
   nextContact=stamp+(globalThis.stdPower?.low||dense?365:280);
   const primary=victims.find(e=>e.uid===area.uid);
   if(primary){
    const [cx,cy]=art53.paintPoint(primary,area.cx,area.cy);
    area={...area,cx,cy};
   }
   // Kept wholly on the field: half of a great blow used to be lost past the edge.
   if(rank>=2&&!area.contactOnly)area={...area,cx:Math.max(15,Math.min(85,area.cx)),cy:Math.max(27,Math.min(73,area.cy))};
  }
  if(signature&&!hasRoom(rank>=2)&&(rank<2||area.contactOnly||!handoffTail(u,performance.now()))){
   // A third overlapping ultimate still gets its own silhouette and contact,
   // without more camera, long wakes or repeated victim bursts.
   globalThis.crownRig?.pulse(i,area,true);
   enqueue({...area,kind:'echo',sovereign:no,from:[area.x*W/100,area.y*H/100],
    hits:[],size:H*.28,echo:true},[],345);
   return;
  }
  if(!signature&&(rank===1||!hasRoom(false))){
   const target=victims.find(e=>e.uid===area.uid);
   const hit=target&&globalThis.enemyPaintPoint?.(target);
   const size=Math.min(area.w*W,area.h*H)/100;

   focus(area.element,area.kind,hit?.[0]??area.cx*W/100,hit?.[1]??area.cy*H/100,
    size*(rank===1?1.62:2.25),true);
   return;
  }
  if(signature){
   if(!area.contactOnly)lastFullCast.set(u,performance.now());
   globalThis.crownRig?.pulse(i,area)
   if(!area.contactOnly||rank>=2)globalThis.regalia?.accent(no)
   enqueue({...area,sovereign:no,from:[area.x*W/100,area.y*H/100],size:H*.48,hits:victims.slice(0,dense?4:12).map(e=>art53.paintPoint(e,...pos(e.d)))},[],Math.max(rank>=3?1080:rank===2?940:545,760/Math.sqrt(speed)))
   return
  }
  if(world&&enhancedFeedback())cutin(u);
  const points=world?victims.slice(0,dense?16:80).map(e=>pos(e.d)):[];
  const seq=sequence(area.element,[area.x*W/100,area.y*H/100],[area.cx*W/100,area.cy*H/100],
   2.2*Math.min(area.w*W/100,area.h*H/100),
   area.kind==='strike'?victims.find(e=>e.uid===area.uid):null,u.grade);
  if(seq?.impact&&area.kind==='strike')return;
  enqueue(seq?.impact?{...area,customImpact:true}:area,points,world?500:470,seq?.delay);
 }
 // 12-15 저사양: 크기는 ResizeObserver 로만 다시 읽는다(이펙트마다 clientWidth 를 읽으면 강제 레이아웃). 끄기: localStorage nyamnyam.play.perf1215=off
 let sized=null,dirty=true;
 let rasterScale=1;
 function surface(){
  if(owner!==player){clear();owner=player}
  const host=$('enemies');
  if(perfOn&&sized!==host&&typeof ResizeObserver==='function'){sized=host;dirty=true;new ResizeObserver(()=>{dirty=true}).observe(host)}
  const scale=globalThis.stdPower?.low?(battleScene.fxScale||1):1;
  if(scale!==rasterScale&&!casts.size){dirty=true;rasterScale=scale}
  if(perfOn&&!dirty&&W&&H&&ctx.canvas.width){if(canvas.parentNode!==host)host.append(canvas);return true}
  // Share the lane observer with the enemy renderer. A layout read here can
  // synchronously flush the entire grid on the first cast after a resize.
  const w=perfOn&&typeof laneWidth==='number'&&laneWidth?Math.round(laneWidth):host.clientWidth;
  const h=perfOn&&typeof laneHeight==='number'&&laneHeight?Math.round(laneHeight):host.clientHeight;
  if(!canvas.isConnected||dirty||W!==w||H!==h){
   W=w;H=h;if(!W||!H)return;
   const ratio=Math.min(globalThis.stdPower?.low?1.25:2,devicePixelRatio||1)*rasterScale;
   ctx.canvas.width=Math.round(W*ratio);ctx.canvas.height=Math.round(H*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);if(canvas.parentNode!==host)host.append(canvas);
  }
  dirty=false;
  return true;
 }
 const freeCasts=[];
 function retireCast(c){
  casts.delete(c);
  c.area=c.points=null;c.elapsed=c.clock=c.seen=undefined;c.extra=0;c.presented=false;
  if(freeCasts.length<48)freeCasts.push(c);
 }
 function enqueue(area,points,ms,delay=0){
  const cast=freeCasts.pop()||{};
  cast.area=area;cast.points=points;cast.element=area.element;cast.ms=ms;cast.time=player.time;
  cast.start=performance.now()+delay;cast.dense=player.enemies.length>=80;
  casts.add(cast);
  if(!raf)raf=battleScene.request(paint);
 }
 fx.connect=(c,delay=0,customImpact=false)=>{
  if(!surface())return;
  const [x,y]=fx.point(c.target);
  if(c.skill==='area'){
   enqueue({kind:'ring',customImpact,cx:x*100/W,cy:y*100/H,w:10,h:100/6,element:fx.element(c.u)},[],345,delay);
   return;
  }
  const points=[[x,y]];
  for(const e of new Set(c.extra)){
   if(e!==c.target)points.push(fx.point(e).slice(0,2));
   if(player.enemies.length>=80&&points.length===4)break;
  }
  if(points.length>1)enqueue({kind:c.skill},points,355,delay);
 };
 const previous=fx.clear;
 fx.clear=()=>{clear();previous()};
 fx.rigWake=(n,key,x,y,r,angle,ms,skill=true)=>{
  if((owner!==player||!canvas.isConnected||!W||!H)&&!surface())return false;
  enqueue({kind:'rigWake',n,key,x,y,r,angle,skill},[],ms);
  return true;
 };
 fx.rigContact=(n,x,y,duration)=>{
  if(!globalThis.stdPower?.low||!surface())return false
  enqueue({kind:'rigContact',n,x,y,size:.08*W},[],duration);return true
 }
 fx.warmSurface=surface;
 fx.rangeCast=rangeCast;
})();
