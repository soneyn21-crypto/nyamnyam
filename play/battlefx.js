// 2026-12-13 대표: "몬스터를 보고 공격해야 하는데 죄다 정면 보고 … 스킬도 안 쓰고", "이펙트랑 소스 준 것도 활용해"
// 기존 확정 연출(포즈 그림·명중 표시·피해 숫자·타격감)은 그대로 두고 그 위에 얹는 층. 판정·피해·저장은 건드리지 않음.
// 1) 공격 직전 적 쪽으로 몸을 젖혔다가 달려들기  2) 역할별 발사체가 적에게 날아감  3) 스킬 발동 시 전용 이펙트 + 한 단어 표시
// 그림은 전부 기존 원본(src/c14 fxw_*, sk_*)을 줄이고 색만 입힌 것(art/fx/).
(function(){
 if(typeof step!=='function'||typeof queuePose!=='function'||window.stdBattleFx)return;
 const A='art/fx/',LEAD=.2,MAX=30;
 const ROLE={
  속사:{shot:'shot-yellow',size:30,ms:[70,150],reach:9},
  광역:{shot:'shot-bomb',size:30,ms:[150,260],reach:15,lob:1,hit:'hit-shock',hs:58},
  감속:{shot:'shot-ice',size:30,ms:[100,190],reach:11,turn:45,hit:'hit-ice',hs:38},
  보스:{shot:'shot-red',size:50,ms:[90,170],reach:18,hit:'hit-flash',hs:60},
  방깎:{shot:'shot-blade',size:34,ms:[110,200],reach:13,spin:1,hit:'hit-cross',hs:46},
  화력:{shot:'shot-orange',size:42,ms:[90,170],reach:15,hit:'hit-flash',hs:44},
  경제:{shot:'shot-star',size:22,ms:[110,200],reach:10,spin:1},
  지원:{shot:'shot-leaf',size:26,ms:[110,200],reach:9,spin:1},
  기본:{shot:'shot-white',size:32,ms:[90,170],reach:11}
 };
 const SKILL={
  chain:['연쇄','sk-chain',64],area:['폭발','sk-area',104],pierce:['관통','sk-pierce',0],zone:['빙결','sk-zone',96],
  mark:['약화','sk-mark',74],burn:['화상','sk-burn',66],burst:['강타','sk-burst',96],boss:['보스 특효','sk-boss',110]
 };
 // 프레임 시트(가로 한 줄): 이름 → 칸 수
 const SHEET={'water-hit':8,'water-skill':12,'grape-hit':8,'grape-shot':8,'grape-skill':12,'berry-shot':8,'manual-aoe':8,
  'hit-fire':8,'hit-ice':8,'hit-lightning':8,'hit-water':8,'hit-earth':8,'hit-nature':8,'hit-holy':8,'hit-space':8};
 // 속성: 날아가는 것(그림 또는 시트) · 맞은 자리 시트 · 스킬 큰 시트
 const EL={
  water:{shot:'shot-water',hit:'water-hit',big:'water-skill',hs:74,size:26},
  ice:{shot:'shot-ice',hit:'hit-ice',big:'water-skill',hs:70,size:28,turn:45},
  fire:{sheet:'berry-shot',hit:'hit-fire',big:'manual-aoe',hs:76,size:58},
  holy:{shot:'shot-holy',hit:'hit-holy',big:'manual-aoe',hs:74,size:30,spin:1},
  magic:{sheet:'grape-shot',hit:'grape-hit',big:'grape-skill',hs:74,size:56},
  nature:{shot:'shot-leaf',hit:'hit-nature',big:'manual-aoe',hs:66,size:26,spin:1},
  earth:{shot:'shot-rock',hit:'hit-earth',big:'manual-aoe',hs:80,size:28,lob:1},
  spear:{shot:'shot-spear',hit:'hit-nature',big:'manual-aoe',hs:66,size:46},
  blade:{shot:'shot-blade',hit:'grape-hit',big:'grape-skill',hs:66,size:36,spin:1},
  bolt:{shot:'shot-yellow',hit:'hit-lightning',big:'manual-aoe',hs:70,size:32}
 };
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
 const elOf=u=>EL[UNIT[u.id]||ROLE_EL[dish(u.id).role]||'nature'];
 // 2026-12-13 대표: "공격 다양성 고대무기~현대무기부터 판타지 마법까지" — 무기를 든 전사형(G3~5)은 시대 무기, 전설형(G6+)은 마법/현대 화기를 쏜다.
 // 아기형(G1~2)은 지금처럼 재료를 던진다. 그림: Arena 제작 wp-*.webp(오른쪽을 향함).
 const WP={arrowfire:[.34],slingrock:[.4,0,1],axe:[.46,1],boulder:[.48,0,1],bolt:[.24],dagger:[.25],hammer:[.66,1],shuriken:[.46,1],
  musket:[.64],cannon:[.65,0,1],rocket:[.58],laser:[.61],arcane:[.47],iceshard:[.39],leafspiral:[.45],holylance:[.51]};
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
 let layer=null,W=1,H=1,live=0,warm=false;const stat={shots:0,skills:{}};
 const last=new WeakMap(),armed=new WeakMap(),skillAt=new WeakMap(),tagAt=new WeakMap();
 const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 const ok=s=>s===player&&playing&&!paused&&!ended&&!document.hidden&&!reduce()&&(typeof enhancedFeedback!=='function'||enhancedFeedback());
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
  if(!warm){warm=true;for(const n of new Set([...Object.values(EL).map(e=>e.shot),'chain'].filter(Boolean)))new Image().src=A+n+'.webp'}
  return W>40;
 }
 // Keep a small pool of dense-wave shots in their own layout boundary.
 const shots=[];
 const packed=()=>sp()===3&&player?.enemies.length>=60;
 function release(el,animation){
  animation.onfinish=animation.oncancel=null;
  live=Math.max(0,live-1);
  if(el.localName!=='i'||!packed()||!el.isConnected||shots.length>=3){el.remove();return}
  for(const a of el.getAnimations())a.cancel();
  el.style.visibility='hidden';
  shots.push(el);
 }
 function node(tag,img,w,h){
  if(live>=(player?.enemies.length>=60?(sp()===3?2:10):MAX))return null;
  const el=tag==='i'&&shots.length?shots.pop():document.createElement(tag);
  if(el.isConnected){el.className='';el.style.cssText=''}
  if(img){el.style.backgroundImage='url('+A+img+'.webp)';el.style.width=w+'px';el.style.height=(h||w)+'px';el.style.marginLeft=-w/2+'px';el.style.marginTop=-(h||w)/2+'px'}
  if(el.parentNode!==layer)layer.append(el);live++;return el;
 }
 function play(el,frames,opt,then){
  const a=el.animate(frames,{fill:'both',easing:'linear',...opt});
  const done=()=>{release(el,a);then&&then()};
  a.onfinish=done;a.oncancel=done;return a;
 }
 const px=(x,y)=>[x*W/100,y*H/100];
 const sp=()=>Math.max(1,typeof speed==='number'?speed:1);
 // 맞은 자리 이펙트
 function burst(img,x,y,size,ms,spin=0){
  const el=node('i',img,size);if(!el)return;
  const [a,b]=px(x,y);
  play(el,[{translate:a+'px '+b+'px',scale:'.35',opacity:1,rotate:'0deg'},{offset:.35,scale:'1.08',opacity:1},{translate:a+'px '+b+'px',scale:'1.2',opacity:0,rotate:spin+'deg'}],{duration:ms});
 }
 // 시트 재생: 칸을 차례로 넘김(from~to). 위치 이동은 frames로 따로 줌
 function sheetNode(name,size){
  const el=node('i','sheet-'+name,size);if(!el)return null;
  el.classList.add('sh');el.style.backgroundSize=(SHEET[name]*100)+'% 100%';return el;
 }
 function stepFrames(el,name,from,to,ms,delay=0){
  const n=SHEET[name],k=[];for(let f=from;f<=to;f++)k.push({backgroundPosition:(f*100/(n-1))+'% 0'});
  if(k.length<2)k.push(k[0]);
  return el.animate(k,{duration:ms,delay,fill:'both',easing:'steps('+(k.length-1)+',jump-end)'});
 }
 // 맞은 자리에서 시트를 처음부터 끝까지(터짐 → 흩어짐 → 사라짐)
 function sheetBurst(name,x,y,size,ms,rot=0){
  const el=sheetNode(name,size);if(!el)return;const [a,b]=px(x,y),n=SHEET[name];
  el.style.translate=a+'px '+b+'px';el.style.rotate=rot+'deg';
  const an=stepFrames(el,name,0,n-1,ms);
  const done=()=>{release(el,an)};an.onfinish=done;an.oncancel=done;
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
  const ts=[setTimeout(()=>set(2),t1),setTimeout(()=>set(3),t2),setTimeout(()=>{ov.remove();pc.style.visibility=vis},t3)];
  ov.dataset.t=ts.join(',');return true;
 }
 // 2026-12-13: 전사형 이상(G3+) 명중 때 속성별 베기 궤적(Arena sl-*.webp)을 겹친다. 대표 참고 영상(검기 스킬) 반영.
 const SLASH={blade:'cross-gold',spear:'thrust-orange',fire:'rise-fire',ice:'crescent-ice',bolt:'arc-bolt',nature:'whirl-green',
  earth:'smash-gold',magic:'shadow-purple',holy:'holy-cross',water:'sweep-cyan'};
 const SLASH_AR={'cross-gold':.78,'thrust-orange':.76,'rise-fire':1,'crescent-ice':.92,'arc-bolt':.91,'whirl-green':.75,'smash-gold':1,'shadow-purple':.93,'holy-cross':1.11,'sweep-cyan':.67,'claw-red':.86,'crescent-pink':.97};
 function slashAt(u,x,y,ang){
  if((u.grade||1)<3)return;const k=UNIT[u.id]||ROLE_EL[dish(u.id).role]||'nature';let img=SLASH[k];if(!img)return;
  if(dish(u.id).role==='방깎'&&Math.random()<.5)img='claw-red';
  const w=Math.round((u.grade>=6?92:70)*Math.min(1.3,(H||300)/300)),el=node('i','sl-'+img,w,Math.round(w*(SLASH_AR[img]||1)));if(!el)return;
  const [a,b]=px(x,y),rot=img==='thrust-orange'?ang+180:(img==='rise-fire'||img==='smash-gold'||img==='holy-cross'||img==='whirl-green')?0:ang;
  play(el,[{translate:a+'px '+b+'px',rotate:(rot-25)+'deg',scale:'.55',opacity:0},{offset:.18,opacity:1,scale:'1.05'},{offset:.55,opacity:.9,rotate:(rot+8)+'deg'},
   {translate:a+'px '+b+'px',rotate:(rot+14)+'deg',scale:'1.18',opacity:0}],{duration:Math.max(220,420/Math.sqrt(sp())),easing:'ease-out'});
 }
 // 발사체
 function shoot(i,u,target,leadMs){
  if(packed()&&live>=2)return;
  const cfg=ROLE[dish(u.id).role]||ROLE.기본,E=elOf(u);
  const [x,y]=unitCenter(i),[tx,ty]=pos(target.d),[ax,ay]=px(x,y),[bx,by]=px(tx,ty);
  const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,ang=Math.atan2(dy,dx)*180/Math.PI;
  if(poseFx(i,u,ux,leadMs))stat.poses=(stat.poses||0)+1;
  else if(!(sp()===3&&player.enemies.length>=60&&globalThis.motionBank?.get(u.id)?.body))lunge(i,ux,uy,cfg,leadMs);
  stat.shots++;
  const wait=leadMs*.45,fly=Math.max(cfg.ms[0]/sp(),Math.min(cfg.ms[1],leadMs-wait));
  const grade=Math.min(1.45,1+(u.grade||1)*.06),size=(E.size||30)*grade;
  const sx=ax+ux*10,sy=ay+uy*10,rot=E.spin?0:ang+(E.turn||0);
  // 대표 지시(12-13): 기본 공격은 요리 재료를 실제로 던짐(dishes.js foodShot). 그 경우엔 날아가는 것은 재료에 맡기고
  // 여기서는 몸 동작 + 맞은 자리의 속성 프레임 시트만 담당한다. 재료가 없는 요리몬만 속성 발사체를 쏜다.
  const wpn=weaponOf(u);
  const thrown=!wpn&&!!dish(u.id).need?.length&&typeof impactPrefs!=='undefined'&&impactPrefs.sprites!==false;
  if(thrown){setTimeout(()=>{if(layer?.isConnected&&target.hp>=0){slashAt(u,...pos(target.d),ang);}if(layer?.isConnected&&target.hp>=0)sheetBurst(E.hit,...pos(target.d),E.hs*grade*.8,Math.max(220,380/Math.sqrt(sp())))},wait+fly);return}
  let el;
  let lob=E.lob,spin=E.spin;
  if(wpn){const [ar,sp_,lb]=WP[wpn],w=Math.round(58*grade*(u.grade>=6?1.25:1));el=node('i','wp-'+wpn,w,Math.round(w*ar));if(!el)return;lob=lb;spin=sp_}
  else if(E.sheet){el=sheetNode(E.sheet,size);if(!el)return;stepFrames(el,E.sheet,1,5,fly,wait)}
  else{el=node('i',E.shot,size);if(!el)return}
  const rot2=spin?0:ang;
  const mid=lob?{offset:.5,translate:(sx+(bx-sx)*.5)+'px '+(sy+(by-sy)*.5-Math.min(34,len*.28))+'px',scale:'1.5'}:null;
  const frames=[{translate:sx+'px '+sy+'px',rotate:(wpn?rot2:rot)+'deg',scale:'.6',opacity:0},{offset:.12,opacity:1,scale:'1'}];
  if(mid)frames.push(mid);
  frames.push({translate:bx+'px '+by+'px',rotate:(spin?720:(wpn?rot2:rot))+'deg',scale:'1',opacity:1});
  play(el,frames,{duration:fly,delay:wait,easing:lob?'linear':'cubic-bezier(.3,0,.7,1)'},()=>{
   if(layer?.isConnected){slashAt(u,tx,ty,ang);sheetBurst(E.hit,tx,ty,E.hs*grade*.8,Math.max(220,380/Math.sqrt(sp())))}
  });
 }
 function pickTarget(s,i,u){
  const [cx,cy]=unitCenter(i),range=unitRange(u)**2+1e-8;
  let best=null;const boss=dish(u.id).role==='보스',elite=boss&&turnBattle(s);
  for(const e of s.enemies){
   if(!(e.hp>0))continue;
   const [ex,ey]=pos(e.d);
   if((cx-ex)**2+(cy-ey)**2>range)continue;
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
   if(packed()&&live>=2)return r;
   for(let i=0;i<s.board.length;i++){
    const u=s.board[i];if(!u)continue;
    if(u.cd>LEAD){armed.set(u,true);continue}
    if(!(u.cd>0)||!armed.get(u))continue;
    if(typeof strategyFrozen==='function'&&strategyFrozen(s,u))continue;
    const t=pickTarget(s,i,u);if(!t)continue;
    armed.set(u,false);last.set(u,performance.now());
    shoot(i,u,t,Math.max(60,u.cd*1000/sp()));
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
 }
 const basePose=queuePose;
 queuePose=function(s,i,u,target){
  const r=basePose.apply(this,arguments);
  try{
   if(ok(s)&&ready()){
    if(packed()&&live>=2){cur=null;return r}
    if(performance.now()-(last.get(u)||0)>LEAD*1000/sp()+260){last.set(u,performance.now());shoot(i,u,target,70)}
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
 queueHit=function(s,i,e,from,branch){
  const c=cur;
  if(c&&s===c.s&&i===c.i&&s.board[i]===c.u){
   if(e!==c.target){c.extra.push(e);if(branch==='chain')c.chain=true}
   else if(branch)c.again=true;
  }
  return baseHit.apply(this,arguments);
 };
 function label(i,key,text){
  const now=performance.now(),u=player.board[i];if(!u||now-(tagAt.get(u)||0)<1500)return;
  tagAt.set(u,now);
  const el=node('b');if(!el)return;
  el.dataset.k=key;el.textContent=text;
  const [x,y]=unitCenter(i),[a,b]=px(x,y),top=b-(heights.get(grids[i])||50)*.55;
  play(el,[{left:a+'px',top:top+'px',translate:'-50% -20%',scale:'.5',opacity:0},{offset:.18,translate:'-50% -50%',scale:'1.25',opacity:1},{offset:.32,scale:'1'},{offset:.78,opacity:1,translate:'-50% -90%'},{left:a+'px',top:top+'px',translate:'-50% -130%',scale:'1',opacity:0}],{duration:760});
 }
 function skillFx(c){
  const cfg=SKILL[c.skill];if(!cfg||!ok(c.s)||!ready())return;
  const now=performance.now(),gap=c.skill==='burn'||c.skill==='zone'||c.skill==='mark'?900:320;
  if(now-(skillAt.get(c.u)||0)<gap/Math.sqrt(sp()))return;
  skillAt.set(c.u,now);stat.skills[c.skill]=(stat.skills[c.skill]||0)+1;
  label(c.i,c.skill,cfg[0]);
  const [x,y]=unitCenter(c.i),[tx,ty]=pos(c.target.d),k=Math.min(1.3,Math.max(.75,H/300));
  const cell=grids[c.i]?.querySelector('.food');
  if(sp()!==3||player.enemies.length<60)cell?.animate?.([{filter:'brightness(1.9) saturate(1.3)'},{filter:'none'}],{duration:260});
  const E=elOf(c.u),T=Math.sqrt(sp());
  if(c.skill==='pierce'){
   // 큰 발사체가 적을 뚫고 지나가며 맞은 적마다 터짐
   const [ax,ay]=px(x,y),[bx,by]=px(tx,ty),dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx)*180/Math.PI;
   const ex=bx+dx/l*W*.18,ey=by+dy/l*W*.18,size=(E.size||30)*1.9;
   const el=E.sheet?sheetNode(E.sheet,size):node('i',E.shot||'shot-white',size);
   if(el){if(E.sheet)stepFrames(el,E.sheet,2,5,420/T);play(el,[{translate:ax+'px '+ay+'px',rotate:ang+'deg',scale:'.5',opacity:0},{offset:.12,opacity:1,scale:'1.1'},{offset:.8,opacity:1},{translate:ex+'px '+ey+'px',rotate:ang+'deg',scale:'1',opacity:0}],{duration:420/T,easing:'cubic-bezier(.2,0,.8,1)'})}
   [c.target,...c.extra].slice(0,3).forEach((e,n)=>setTimeout(()=>sheetBurst(E.hit,...pos(e.d),E.hs*k,420/T),(140+n*70)/T));
   return;
  }
  if(c.skill==='chain'){
   let p=c.target;sheetBurst('hit-lightning',tx,ty,92*k,420/T);
   c.extra.slice(0,3).forEach((e,n)=>{
    const [ax,ay]=px(...pos(p.d)),[bx,by]=px(...pos(e.d)),len=Math.hypot(bx-ax,by-ay),ang=Math.atan2(by-ay,bx-ax)*180/Math.PI;
    const el=node('i','chain',Math.max(24,len),22*k);
    if(el){el.style.marginLeft='0';el.style.transformOrigin='0 50%';el.style.backgroundSize='100% 100%';
     play(el,[{translate:ax+'px '+ay+'px',rotate:ang+'deg',scale:'.05 1',opacity:1},{offset:.45,scale:'1 1.3',opacity:1},{translate:ax+'px '+ay+'px',rotate:ang+'deg',scale:'1 .2',opacity:0}],{duration:260,delay:n*80})}
    setTimeout(()=>sheetBurst('hit-lightning',...pos(e.d),80*k,400/T),(n*80+120));p=e;
   });
   return;
  }
  // 큰 기술: 모으기 → 터짐 → 퍼짐 → 서서히 사라짐 (프레임 시트 전체 재생)
  const big={area:['manual-aoe',150,720],zone:[E.big==='grape-skill'?'water-skill':E.big==='manual-aoe'?'water-skill':E.big,118,760],
   mark:['grape-skill',104,700],burn:['hit-fire',112,560],burst:[E.hit,128,520],boss:['hit-holy',140,600]}[c.skill];
  if(big)sheetBurst(big[0],tx,ty,big[1]*k,big[2]/T);
  if(c.skill==='boss')sheetBurst(E.big,tx,ty,150*k,760/T);
  if(c.skill==='area')c.extra.slice(0,2).forEach((e,n)=>setTimeout(()=>sheetBurst(E.hit,...pos(e.d),E.hs*k,380/T),120+n*60));
 }
 // 레시피 고유 스킬(관통·강타 등)이 실제로 발동했으면 그 이름으로 보여 준다.
 if(typeof extraSkill==='function'){
  const baseSkill=extraSkill;
  extraSkill=function(s,i,u){
   const c=cur,mine=c&&s===c.s&&i===c.i&&c.u===u?c:null;
   if(!mine)return baseSkill.apply(this,arguments);
   const n=mine.extra.length,again=mine.again,before=pendingPoses.get(s)?.get(i)?.skill;
   mine.again=false;
   try{return baseSkill.apply(this,arguments)}
   finally{
    const sk=(typeof EXTRA_MAP!=='undefined'&&EXTRA_MAP.get(u.id)?.skill)||'';
    if(sk&&SKILL[sk]&&(mine.extra.length>n||mine.again||(!before&&pendingPoses.get(s)?.get(i)?.skill===sk)))mine.recipe=sk;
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
 window.stdBattleFx={element:u=>UNIT[u.id]||ROLE_EL[dish(u.id).role]||'nature',weapon:weaponOf,ROLE,SKILL,stat,live:()=>live,count:()=>layer?layer.childElementCount:0};
})();
