/* 에셋 연결 (web-claude, 2026-12-08) — 그림만 바꾸는 층. 전투 판정·저장·승인된 Codex 연출은 건드리지 않는다.
   1) 전장 모서리 장식(과수원·눈 지역)  2) 장비 칸 등급 테두리  3) 하위 유닛 투사체·명중 효과(유닛별 키, 공용 키 교체 없음)
   그림을 못 읽으면 원래 화면 그대로 그린다. game.js는 수정하지 않고 전역 함수만 감싼다. */
(function(){
'use strict';
const A=p=>{try{return av(p)}catch(e){return p}};
const img={};
function get(k,path){let i=img[k];if(!i){i=new Image();i.src=A(path);img[k]=i}return i.complete&&i.naturalWidth>0?i:null}
function draw(i,x,y,box,rot){const s=box/Math.max(i.naturalWidth,i.naturalHeight),w=i.naturalWidth*s,h=i.naturalHeight*s;
 if(rot){cx.save();cx.translate(x,y);cx.rotate(rot);cx.drawImage(i,-w/2,-h/2,w,h);cx.restore()}else cx.drawImage(i,x-w/2,y-h/2,w,h)}

/* 1) 전장 모서리 장식 — ART2의 기존 두 자리만. 현재 맵의 두 Image만 보유한다. */
const CORNER={1:['mapcorner_orchard_tree_84','mapcorner_orchard_bush_84'],8:['mapcorner_snow_tree_84','mapcorner_snow_crystal_84']};
let alPageHidden=false,cornerMap=-1,cornerPair=null,cornerGeneration=0;
function releaseImage(e){if(!e||!e.i)return;const i=e.i;e.i=null;i.onload=i.onerror=null;try{i.removeAttribute('src')}catch(e){}}
function cornerClear(){const old=cornerPair;cornerPair=null;cornerMap=-1;cornerGeneration++;if(old)old.forEach(releaseImage)}
function cornerIndex(){try{return !alPageHidden&&G&&(state==='play'||state==='over')?mapOf(Math.max(1,G.r)):-1}catch(e){return -1}}
function cornerLoad(k){const e={i:null,status:'pending'},gen=cornerGeneration;
 try{const i=e.i=new Image();i.onload=()=>{if(gen===cornerGeneration&&e.i===i&&e.status==='pending')e.status=i.complete&&i.naturalWidth>0&&i.naturalHeight>0?'ready':'error'};
  i.onerror=()=>{if(gen===cornerGeneration&&e.i===i)e.status='error'};i.src=A('a/'+k+'.webp');
 }catch(error){e.status='error'}return e}
function cornerSelect(mi){mi=CORNER[mi]?mi:-1;if(mi===cornerMap)return;cornerClear();cornerMap=mi;if(mi!==-1)cornerPair=CORNER[mi].map(cornerLoad)}
const fit0=window.fitImg;
if(typeof fit0==='function'){
 window.fitImg=function(n,x,y,box,a){
  const L=n==='d_sd_coral1'&&x===24&&y===74&&box===28,R=n==='d_sd_shell'&&x===376&&y===74&&box===26;
  if((L||R)&&a==null){cornerSelect(cornerIndex());const e=cornerPair&&cornerPair[L?0:1],i=e&&e.i;
   if(i&&e.status!=='error'&&i.complete&&i.naturalWidth>0&&i.naturalHeight>0){
    try{draw(i,x,y,box);cx.globalAlpha=1;return}catch(error){e.status='error'}
   }
  }
  return fit0.apply(this,arguments)};
}
const cornerDraw0=window.draw;
if(typeof cornerDraw0==='function')window.draw=function(){cornerSelect(cornerIndex());return cornerDraw0.apply(this,arguments)};

/* 2) 장비 등급 프레임 — 읽힌 그림과 적용 가능한 CSS가 있을 때만 기본 테두리를 바꾼다. */
const eqFrames=Object.create(null);
const EQ_FRAME_CSS='#ov .eqt.al_f::before{content:"";position:absolute;inset:-3px -2px;pointer-events:none;background:center/100% 100% no-repeat;background-image:var(--al-eqf);z-index:0}#ov .eqt.al_f>*{z-index:1}#ov .eqt.al_f>.ei,#ov .eqt.al_f>.eg{position:relative}#ov .eqt.al_f{box-shadow:0 3px 0 #eaded6}#ov .eqt.al_f.on{box-shadow:0 0 12px var(--gc)}';
function eqCss(){try{
 let st=document.getElementById('al_eqf');if(!st){st=document.createElement('style');st.id='al_eqf';st.textContent=EQ_FRAME_CSS;document.head.appendChild(st)}
 else if(st.textContent!==EQ_FRAME_CSS)st.textContent=EQ_FRAME_CSS;
 return !!(st.sheet&&st.sheet.cssRules&&st.sheet.cssRules.length);
 }catch(e){return false}}
function eqGrade(b){if(b.classList.contains('empty')||typeof GC==='undefined')return -1;
 const c=(b.style.getPropertyValue('--gc')||'').trim().toLowerCase(),g=GC.findIndex(v=>v.toLowerCase()===c);return g>=0&&g<9?g:-1}
function eqUnmark(b){if(b.classList.contains('al_f'))b.classList.remove('al_f');if(b.style.getPropertyValue('--al-eqf'))b.style.removeProperty('--al-eqf')}
function eqRelease(g){releaseImage(eqFrames[g]);delete eqFrames[g]}
function eqLoad(g,url){const e={i:null,status:'pending',url};eqFrames[g]=e;
 try{const i=e.i=new Image();i.onload=()=>{if(eqFrames[g]!==e||e.i!==i||e.status!=='pending')return;e.status=i.complete&&i.naturalWidth>0&&i.naturalHeight>0?'ready':'error';eqSync()};
  i.onerror=()=>{if(eqFrames[g]!==e||e.i!==i)return;e.status='error';eqSync()};i.src=url;
 }catch(error){e.status='error'}return e}
function eqSync(){try{
 const tiles=Array.from(document.querySelectorAll('.eqt')),ov=document.getElementById('ov'),active=!alPageHidden&&ov&&ov.classList.contains('on'),wanted=new Set();
 const rows=tiles.map(b=>{const g=active&&ov.contains(b)?eqGrade(b):-1;if(g>=0)wanted.add(g);return{b,g}});
 const cssOK=wanted.size>0&&eqCss();
 Object.keys(eqFrames).forEach(g=>{if(!cssOK||!wanted.has(+g))eqRelease(g)});
 if(cssOK)wanted.forEach(g=>{const url=A('a/eqf_g'+g+'.webp');if(eqFrames[g]&&eqFrames[g].url!==url)eqRelease(g);if(!eqFrames[g])eqLoad(g,url)});
 rows.forEach(({b,g})=>{const e=cssOK&&g>=0&&eqFrames[g],i=e&&e.i;
  if(i&&e.status!=='error'&&i.complete&&i.naturalWidth>0&&i.naturalHeight>0){
   const v='url('+JSON.stringify(e.url)+')';if(b.style.getPropertyValue('--al-eqf')!==v)b.style.setProperty('--al-eqf',v);if(!b.classList.contains('al_f'))b.classList.add('al_f');
  }else eqUnmark(b)
 });
 }catch(e){/* Optional decoration must not interrupt the existing UI. */}}
function eqMutation(m){if(m.type==='attributes')return m.target.id==='ov'||m.target.classList&&m.target.classList.contains('eqt');
 if(m.target&&(m.target.id==='ov'||m.target.closest&&m.target.closest('#ov')))return true;
 return Array.from(m.addedNodes||[]).concat(Array.from(m.removedNodes||[])).some(n=>n.nodeType===1&&(n.id==='ov'||n.classList&&n.classList.contains('eqt')||n.querySelector&&n.querySelector('.eqt')))}
new MutationObserver(ms=>{if(ms.some(eqMutation))eqSync()}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});
window.addEventListener('pagehide',()=>{alPageHidden=true;cornerClear();eqSync()});
window.addEventListener('pageshow',()=>{alPageHidden=false;eqSync()});
eqSync();

/* 3) 하위 유닛 — LowerTier_VFX R01~R07. 투사체 겉모양은 해당 유닛의 기존 탄 위치에만, 명중 효과는 기존 명중 순간에 한 번 */
const PROJ={u05:'u05_banana_boomerang',u06:'u06_water_droplet',u07:'u07_walnut_cluster',u08:'u08_blueberry_projectile',
 u12:'u12_popcorn_projectile',u14:'u14_ice_shard',u19:'u19_candy_projectile',u28:'u28_poison_bubble'};
const SPIN={u05:1};
const HIT={u15:'u15_watermelon_slam_contact',u16:'u16_honey_contact_splash',u21:'u21_banana_blade_arc',u28:'u28_poison_puff',u29:'u29_ground_contact'};
for(const k in HIT){const key='lt_'+HIT[k];if(!IMRAW[key]){const i=new Image();i.src=A('a/'+key+'.webp');IMRAW[key]=i}}
// R01/R03 source directions; all eight projectile canvases have the same centered pivot.
const PROJ_FORWARD={u06:-Math.PI/4,u14:-3*Math.PI/4};
const PROJ_FAILED=new WeakSet();
function drawProjectile(i,s){
 const scale=s.sz*.8/Math.max(i.naturalWidth,i.naturalHeight),w=i.naturalWidth*scale,h=i.naturalHeight*scale;
 const rawTravel=Number.isFinite(s.ang)?s.ang:Math.atan2(s.ty-s.y,s.tx-s.x);
 const view=window.NyamAdaptiveCombat,adapted=!!(view&&typeof view.inFrame==='function'&&view.inFrame());
 const travel=adapted?view.projectAngle(rawTravel):rawTravel;
 const angle=SPIN[s.k]?(T||0)*14:PROJ_FORWARD[s.k]!=null?(Number.isFinite(travel)?travel:0)-PROJ_FORWARD[s.k]:0;
 const token=adapted?view.beginBillboard(s.x,s.y):false;
 try{cx.save();try{cx.translate(s.x,s.y);if(angle)cx.rotate(angle);cx.drawImage(i,-w/2,-h/2,w,h)}finally{cx.restore()}}
 finally{if(adapted)view.endBillboard(token)}
}
const ds0=window.drawShots;
if(typeof ds0==='function'){
 window.drawShots=function(){
  if(!G||!G.shots||!G.shots.some(s=>PROJ[s.k]&&!s.raw&&s.cannon==null))return ds0.apply(this,arguments);
  // Preserve b1dad8c draw order and both existing fallbacks without replacing G.shots.
  for(const s of G.shots){const p=PROJ[s.k];const i=p&&!s.raw&&s.cannon==null?get('p_'+p,'a/lt_'+p+'.webp'):null;
   if(i&&!PROJ_FAILED.has(i)){try{drawProjectile(i,s);continue}catch(error){PROJ_FAILED.add(i)}}
   if(s.img)fitImg(s.img,s.x,s.y,s.sz);
   else cell('us_'+s.k,2,1,4,2,s.x,s.y,s.sz*1.3,false,s.ang)}
 };
}
const hs0=window.hitShot;
if(typeof hs0==='function'){
 window.hitShot=function(s){
  const r=hs0.apply(this,arguments);
  try{const h=s&&HIT[s.k],u=h&&U[s.k];if(!M.lowfx&&G.fx.length<70&&u&&s.t&&IMRAW['lt_'+h]&&IMRAW['lt_'+h].naturalWidth){const[x,y]=ppos(s.t.p);fx(x,y,'lt_'+h,Math.max(56,(u.r||30)*1.8),.35)}}catch(e){}
  return r};
}
window.__ASSETLINK={corner:CORNER,proj:PROJ,hit:HIT,eqf:9};
})();
