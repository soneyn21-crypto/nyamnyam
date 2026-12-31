// 12/14 대표 '몬스터가 백날 너구리만 보인다 — 우리 몬스터 에셋 많으니 가져다 써': 스테이지·단계마다 적 외형을 바꾸고, 같은 무리 안에서도 섞어 보이게 함.
// 외형만 바꾸며 적 종류(일반·돌격·방패·분열)의 능력·판정은 그대로 둔다. 보스는 기존 보스 그림 유지.
(()=>{
 'use strict';
 // 정예는 험상궂은 악당으로. 웃는 구름과 두더지는 쓰지 않는다(대표 2026-12-31 "적은 너무 하찮게만 생겼어")
 const eliteArt={iron:'v_icelord',mirror:'v_clamknight',thief:'v_blackgarlic',sprint:'v_chilihound',split:'v_moldorc',mist:'v_plaguechef',bless:'v_warlord'};
 const POOL={
  child:['bean','grape','axolotl'],
  normal:['raccoon','mouse','cat','pcat','mfox','pfox','monkey','tmonkey','rabbit','hedge','wmole','sheep','csheep','llama','lduck','kiwibird','toucan','rbird','imp','corn','broc','cheese','choco','cupcake','icecream','tmush','ginkgo'],
  fast:['bee','mbee','mosq','moth','bat','crow','ladybug','rbfly','ant','earwig','spider','kowl','cfairy','snake','cham','mlizard'],
  armor:['boar','pboar','turtle','fturtle','beetle','hbear','mbear','pbear','goat','ccrab','cbeaver','mossbot','chest','hpony','unicorn'],
  split:['jelly','flame','moon','moct','aworm','snail','rsnail','stink','swhale','wshark','sdragon','sdrg2','ipeng']
 };

 // 12/15 대표 '그림체 맞는 기존 그림은 몬스터·보스로 사용': 기존 그림 분류표의 엘리트·보스·일반 전환분을 무리에 섞음(원본은 그대로 보관)
 POOL.normal.push('g_ex05','g_friedEgg','g_goldCrab','g_grilledFish','g_kimbap','g_pasta','g_pekingDuck','g_porcini','g_pudding','g_r06curryhq','g_salmonSushi','g_soup','g_strawberryCake','g_trufflePasta','g_tunaRose');
 POOL.armor.push('g_abaloneMoon','g_azureDragon','g_bisqueRamen','g_blackRisotto','g_blini','g_cheeseToast','g_ex27','g_foieOpera','g_lambCrown','g_ricecake','g_thermidor','g_wagyu');
 POOL.split.push('g_u23','g_u41','g_u42','g_u43','g_u44','g_u45','g_u51','g_u53','g_u55','g_u56','g_u57','g_u58','g_u59','g_u60','g_u61','g_u62','g_u63','g_u65');
 // 12-31 대표 "적은 너무 하찮게만 생겼어": 보스 부하처럼 생긴 악당 20종으로 갈았다. 갈라져 나온 새끼는 어미와 같은 모습이다.
 // 원본과 만드는 도구는 운영 저장소 handoff/20261231-mobs 에 있다.
 {const pulp=['moldorc','kimchighoul','rotpump'];
  const NEW={child:pulp,split:pulp,normal:['burnguard','moldorc','rotpump','kimchighoul','blackgarlic','boneham','oliveguard'],
   fast:['chilihound','squidrider','frostbat','wasabiraptor','pepperwasp'],armor:['ironpot','crabtank','durian','walnut','clamknight']};
  const have=new Set(window.NYAM_MOB_WALK||[]);
  for(const t in NEW){const l=NEW[t].map(n=>'v_'+n).filter(n=>have.has(n));if(l.length)POOL[t]=l}}
 const stageKey=()=>{try{return (player?.stageNo||1)*31+(player?.levelNo||1)*7}catch{return 7}};
 // 한 판에 종류별 3가지 외형을 골라 섞어 씀(판마다 바뀜)
 function pick(type,uid,elite){
  if(elite&&eliteArt[elite])return 'art/mob/'+eliteArt[elite]+'.webp';
  const list=POOL[type];if(!list)return null;
  const offset=(uid>>>0)%3;
  return 'art/mob/'+list[(stageKey()+offset)%list.length]+'.webp';
 }
 window.mobVariant=e=>{
  if(!e||e.type==='boss')return null;
  if(typeof mode!=='undefined'&&mode!=='solo'&&e.type!=='child')return null;
  return pick(e.type,e.uid,e.elite);
 };
 // Both renderers resolve the same spawn ID before the first paint.
 // 12-16: 아레나로 만든 4칸 걷기 시트(art/mob/walk/이름.webp)가 있으면 칸을 넘겨 걷게 함
 const WALK=new Set(window.NYAM_MOB_WALK||[]);
 const walkName=src=>{const m=/art\/mob\/([A-Za-z0-9_]+)\.webp$/.exec(src||'');return m&&WALK.has(m[1])?m[1]:null};
 window.mobWalkName=walkName;
 const sheets=new Map();
 for(const name of WALK){
  const img=new Image();img.src='art/mob/walk/'+name+'.webp';
  sheets.set(name,img);
 }
 const walking=new Set();let walkTick=0;
 setInterval(()=>{if(!walking.size||document.hidden||typeof paused!=='undefined'&&paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return;walkTick=(walkTick+1)%4;  for(const p of walking){if(!p.isConnected){walking.delete(p);continue}p.style.setProperty('background-position',((walkTick+p._wp)%4*100/3)+'% 100%','important')}},130);
 window.applyMobArt=(piece,e)=>{
  const original=window.mobVariant(e);if(!original)return;
  const wn=walkName(original);
  piece.walkLeft=!!wn;
  if(wn){
   piece.style.setProperty('background-image','url('+sheets.get(wn).src+')','important');
   piece.style.setProperty('background-size','400% 100%','important');
   piece.style.setProperty('background-position','0% 100%','important');
   piece.style.setProperty('background-repeat','no-repeat','important');
   piece._wp=(e.uid|0)&3;walking.add(piece);return;
  }
  walking.delete(piece);
  const src=window.stdPower?.asset(original)||original;
  piece.style.setProperty('background-image','url('+src+')','important');
  piece.style.setProperty('background-size','contain','important');
  piece.style.setProperty('background-position','center bottom','important');
  piece.style.setProperty('background-repeat','no-repeat','important');
 };
  // 미리 받아 두기(첫 등장 깜빡임 방지)
  setTimeout(()=>{for(const t of ['normal','fast','armor','split'])for(let u=0;u<3;u++){const s=pick(t,u);if(s)new Image().src=window.stdPower?.asset(s)||s}},1500);
})();
