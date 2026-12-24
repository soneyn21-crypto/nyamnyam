// 12-16 신규 요리몬(art/yorimon 001~011, 대표 확정본) 전투 연결.
// - 유닛 데이터(이름·재료·대표 그림)는 data/units.json 에 있음(foodEvolutionHQ07 = px/NNN_pt.webp, 기존 그림은 art.legacyHQ07 로 보존).
// - 여기서는 그림만: 판 위에서 대기 프레임 반복, 공격 시 공격 프레임 재생. 기존 돌진·반동 모션(transform)은 그대로 두고 프레임만 겹친다.
(function(){
 'use strict';
 const ART=globalThis.YORIMON_ART;
 if(!ART||typeof globalThis.foodEvolutionArt!=='function'||globalThis.yorimon)return;
 const units=globalThis.nyamUnits?.byId||{};
 const bySpecies={};
 for(const u of Object.values(units))if(u?.art?.yorimon&&ART[u.art.yorimon])bySpecies[u.id]=ART[u.art.yorimon];
 const stageOf=grade=>grade>=6?2:grade>=3?1:0;
 const pos=(i,n)=>n>1?(i*100/(n-1)).toFixed(4)+'%':'0%';

 // 그림 미리 받기: 판에 처음 올라올 때 해당 단계 시트만(지연 로드), 같은 시트는 한 번만.
 const warmed=new Map();
 function warm(src){
  if(warmed.has(src))return warmed.get(src);
  const img=new Image();img.decoding='async';img.src=src;
  const p=(img.decode?img.decode():Promise.resolve()).then(()=>true,()=>false);
  warmed.set(src,p);return p;
 }

 const css=document.createElement('style');
 css.textContent=`
.yoriActor{background-position:0% var(--yrow,0%)}
/* The board and both breathing layers sample one frame of the same horizontal sheet. */
#grid .yoriActor{--boardStripSize:var(--yn) 100%;background-image:var(--ys)!important;background-size:var(--boardStripSize)!important;background-position:0% 0%;image-rendering:auto}
#grid .yoriActor[data-yidle="2"]{animation:yoriIdle2 .9s steps(1,end) infinite var(--yd,0s)}
#grid .yoriActor[data-yidle="1"]{animation:yoriBreath 1.6s ease-in-out infinite var(--yd,0s)}
@keyframes yoriIdle2{0%{background-position:0% 0%}50%{background-position:var(--y1) 0%}}
@keyframes yoriBreath{50%{scale:1 1.035}}
body[data-power-low] #grid .yoriActor,.battleSleeping #grid .yoriActor{animation:none!important}
@media (prefers-reduced-motion:reduce){#grid .yoriActor{animation:none!important}}`;
 document.head.append(css);

 const origArt=globalThis.foodEvolutionArt;
 function yoriArt(id,grade,appearance){
  const html=origArt(id,grade,appearance);
  if(typeof html!=='string')return html;
  // 판마다 레시피의 모습이 바뀐다. 레시피가 아니라 실제로 그려진 요리몬의 시트를 써야 한다.
  const drawn=/data-unit53="r(\d+)"/.exec(html)?.[1],y=drawn?ART[drawn]:bySpecies[id];
  if(!y)return html;
  const st=y.stages[stageOf(grade)]||y.stages[0];
  warm(st.src);
  const row=stageOf(grade)*50;
  const vars=`--yrow:${row}%;--ys:url(${st.src});--yn:${st.n*100}%;--y1:${pos(1,st.n)};--yd:-${(Math.random()*1.5).toFixed(2)}s;`;
  // Keep the portrait row outside battle. A centered shorthand would
  // override the strip origin on the board and between raid attacks.
  return html.replace(/background:url\(([^)]+)\) center [\d.]+%\/100% 300% no-repeat/,'background-image:url($1);background-size:100% 300%;background-repeat:no-repeat').replace(/background-position:[^;"]*;?/,'').replace('class="piece dishArt cookedActor evoActor','class="piece dishArt cookedActor evoActor yoriActor')
   .replace('style="',`data-yori="${id}" data-yidle="${st.idle.length}" data-yn="${st.n}" style="${vars}`);
 }
 globalThis.foodEvolutionArt=yoriArt;

 // 공격: 프레임 재생(준비 → 최대공격 → 반동/복귀). 이미 판정이 끝난 뒤 호출되므로 준비 구간은 짧게.
 function playAttack(sprite,id){
  const y=ART[sprite?.dataset?.unit53?.slice(1)]||bySpecies[id];if(!y||!sprite?.animate||!sprite.classList.contains('yoriActor'))return null;
  if(document.documentElement.classList.contains('battleSleeping'))return null;
  const n=+sprite.dataset.yn||y.stages[0].n;
  const st=y.stages.find(s=>s.n===n&&sprite.style.getPropertyValue('--ys').includes(s.src))||y.stages[0];
  const seq=st.attack,hitAt=Math.max(0,seq.indexOf(st.hit));
  const t=[];let acc=0;
  seq.forEach((f,i)=>{t.push([acc,f]);acc+=i<hitAt?45:i===hitAt?110:70});
  const total=acc+40;
  const frames=t.map(([at,f])=>({offset:at/total,backgroundPosition:pos(f,n)+' 0%',easing:'step-end'}));
  frames.push({offset:1,backgroundPosition:'0% 0%'});
  try{
   const prev=sprite._yoriAnim;if(prev)prev.cancel();
   const a=sprite.animate(frames,{duration:total,composite:'replace'});
   sprite._yoriAnim=a;a.onfinish=a.oncancel=()=>{if(sprite._yoriAnim===a)sprite._yoriAnim=null};
   return a;
  }catch{return null}
 }
 const origStrike=globalThis.strikeEvolutionActor;
 if(typeof origStrike==='function'){
  globalThis.strikeEvolutionActor=function(cell,dx,dy,id,grade){
   const r=origStrike.apply(this,arguments);
   const actor=cell?.querySelector?.('.food .yoriActor');if(actor)playAttack(actor,id);
   return r;
  };
 }
 globalThis.yorimon={species:bySpecies,playAttack,warm,count:Object.keys(bySpecies).length};
})();
