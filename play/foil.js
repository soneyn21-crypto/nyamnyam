// 2026-12-13 대표 지시: 같은 요리몬 카드라도 유희왕처럼 레어 테두리(R·SR·SSR)를 수집 — 조잡하지 않고 자연스럽게
//  - 뽑을 때마다 카드 한 장마다 테두리 등급을 정한다(일반 N 66.5% · R 25% · SR 7% · SSR 1.5%, SSR은 60장 안에 1장 보장)
//  - 테두리는 외형·수집 전용: 공격력·판정은 그대로(돈 주고 강해지는 느낌 없이 모으는 재미)
//  - 승급: 중복 카드 + 골드로 한 단계씩 올릴 수 있다(골드 소비처)
//  - 저장 키 nyamnyam.play.foil.v1 (요리몬 저장 데이터는 건드리지 않음)
(() => {
 const KEY='nyamnyam.play.foil.v1',ORDER=['N','R','SR','SSR','UR'],NAME={N:'레어',R:'슈퍼 레어',SR:'더블 슈퍼 레어',SSR:'울트라 레어',UR:'레전더리 레어'},BONUS={N:0,R:3,SR:6,SSR:10,UR:15},SHOW={N:'R',R:'SR',SR:'SSR',SSR:'UR',UR:'LR'};
 const RATE=[['UR',.005],['SSR',.03],['SR',.095],['R',.27]],PITY=60;
 const UP={N:{cards:2,gold:500},R:{cards:3,gold:2000},SR:{cards:5,gold:8000},SSR:{cards:8,gold:30000}};
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&typeof v==='object'&&v.ids)return v}catch{}return {ids:{},pity:0,pulls:0}};
 const S=read(),save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
 const best=id=>{const o=S.ids[id];if(!o)return 'N';for(let i=ORDER.length-1;i>0;i--)if(o[ORDER[i]])return ORDER[i];return 'N'};
 const add=(id,r)=>{(S.ids[id]||(S.ids[id]={}))[r]=((S.ids[id][r])|0)+1};
 function roll(){
  S.pulls++;S.pity++;
  if(S.pity>=PITY){S.pity=0;return 'SSR'}
  let n=Math.random();for(const [r,p] of RATE){if((n-=p)<0){if(r==='SSR'||r==='UR')S.pity=0;return r}}
  return 'N';
 }
 window.stdFoil={best,show:SHOW,order:ORDER,name:NAME,up:UP,bonus:BONUS,state:S,
  counts(){const c={N:0,R:0,SR:0,SSR:0,UR:0};for(const id in S.ids)c[best(id)]++;return c},
  grantSSR(){try{const own=collectionLab.list.filter(r=>collectionLab.state.cards[r.id]>0&&ORDER.indexOf(best(r.id))<3);if(!own.length)return null;const r=own[Math.floor(Math.random()*own.length)];add(r.id,'SSR');save();return r}catch{return null}}
 };

 // 전투 반영: 솔로 전투(연습 제외)에서 카드 등급만큼 공격 보너스
 try{if(typeof window.collectionFactor==='function'&&!window.collectionFactor.stdFoil){const base=window.collectionFactor;window.collectionFactor=function(id){let v=base(id);try{if(mode==='solo'&&!tutorialActive)v*=1+BONUS[best(id)]/100}catch{}return v};window.collectionFactor.stdFoil=true}}catch{}
 // 뽑기 결과에 테두리 붙이기
 let last=[];
 const hook=()=>{
  try{
   if(typeof collectionLab==='undefined'||collectionLab.__stdFoil)return;collectionLab.__stdFoil=true;
   const base=collectionLab.drawMany;
   collectionLab.drawMany=function(...a){const r=base.apply(this,a);if(r&&r.length){last=r.map(x=>{const f=roll();add(x.id,f);return f});save();pending=true;try{window.stdGachaFx?.(r,last)}catch{}}return r};
  }catch{}
 };
 hook();addEventListener('load',hook);setTimeout(hook,1200);

 let names=null,pending=false;
 const idOf=t=>{
  if(!names){names=new Map();try{for(const r of collectionLab.list)names.set(foodMonsterName(r.id,1),r.id)}catch{names=null;return null}}
  return names.get(t)||null;
 };
 const tag=(el,f,fresh)=>{
  if(el.dataset.foil===f&&!fresh)return;
  el.dataset.foil=f;
  const face=el.querySelector('.cardFace')||el;
  face.querySelectorAll(':scope>.foilTag,:scope>.cardBonus').forEach(n=>n.remove());
  {const b=document.createElement('i');b.className='foilTag';b.textContent=SHOW[f];b.title=NAME[f]+' · 공격 +'+BONUS[f]+'%';face.append(b)}
  if(BONUS[f]){
   const bonus=document.createElement('span');bonus.className='cardBonus';
   bonus.textContent='+'+BONUS[f]+'%';face.append(bonus);
  }
 };
 function paint(){
  const lab=document.getElementById('collectionLab');if(!lab?.open)return;
  // 방금 뽑은 결과: 이번에 나온 테두리 그대로
  const grid=lab.querySelector('.drawResult .collectionResults');
  if(grid&&pending&&!grid.dataset.foilDone){
   const cards=[...grid.querySelectorAll(':scope>.collectionCard')];
   if(cards.length===last.length){cards.forEach((c,i)=>tag(c,last[i],true));grid.dataset.foilDone='1';pending=false;
    const top=last.reduce((a,f)=>ORDER.indexOf(f)>ORDER.indexOf(a)?f:a,'N');
    if(ORDER.indexOf(top)>=2&&!document.querySelector('dialog.gfx'))flash(top);}
  }
  // 나머지 카드: 가진 것 중 가장 좋은 테두리
  for(const c of lab.querySelectorAll('.collectionCard,.collectionUpgrade')){
   if(c.closest('[data-foil-done]'))continue;
   const id=idOf(c.querySelector('strong')?.textContent?.trim()||'');if(!id)continue;
   tag(c,best(id));
   if(c.classList.contains('collectionUpgrade'))upgradeBtn(c,id);
  }
  // 강화 화면 위에 수집 현황
  const nav=lab.querySelector('.labNav button[aria-pressed=true]')?.textContent.trim();
  const body=lab.querySelector('.collectionBody');
  if(body&&nav==='강화'&&!body.querySelector('.foilSummary')){
   const c=window.stdFoil.counts(),s=document.createElement('div');s.className='foilSummary';
   s.innerHTML='<b>카드 등급</b>'+ORDER.map(k=>'<span data-f="'+k+'">'+SHOW[k]+' '+c[k]+'</span>').join('')+'<small>R → SR +3% → SSR +6% → UR +10% → LR +15% (공격) · 같은 카드를 합성하면 등급이 올라요</small>';
   body.prepend(s);
  }
  // 확률 공개: 테두리 확률도 함께
  const sum=lab.querySelector('.drawRateSummary');
  if(sum&&!sum.querySelector('.foilOdds')){const p=document.createElement('small');p.className='foilOdds';p.textContent='카드 등급 확률 · R 60% · SR 27% · SSR 9.5% · UR 3% · LR 0.5% (UR 이상은 '+PITY+'장 안에 1장 보장)';sum.append(p)}
 }
 function upgradeBtn(row,id){
  const cur=best(id),next=ORDER[ORDER.indexOf(cur)+1];
  let b=row.querySelector(':scope>.foilUp');
  if(!next){b?.remove();return}
  const need=UP[cur],have=(()=>{try{return collectionLab.state.cards[id]|0}catch{return 0}})(),gold=window.stdWallet?.gold|0;
  if(!b){b=document.createElement('button');b.type='button';b.className='foilUp';row.append(b)}
  const ok=have-1>=need.cards&&gold>=need.gold;
  b.textContent='합성 → '+SHOW[next]+' (공격 +'+BONUS[next]+'%) · 카드 '+need.cards+'장 + '+need.gold.toLocaleString('ko-KR')+'골드';
  b.disabled=!ok;b.title=ok?'':'같은 카드 '+need.cards+'장(1장은 남겨 둬요)과 골드가 필요해요';
  b.onclick=()=>{
   try{
    if(!(collectionLab.state.cards[id]-1>=need.cards)||window.stdWallet.gold<need.gold)return;
    collectionLab.state.cards[id]-=need.cards;collectionLab.state.rev++;collectionLab.setTrialGrowth(collectionLab.state.trialGrowth);
    window.stdWallet.gold-=need.gold;add(id,next);save();
    row.dataset.foil='';tag(row,next,true);row.classList.add('foilUpFx');setTimeout(()=>row.classList.remove('foilUpFx'),1200);
    flash(next);
    // 카드 수가 바뀌었으니 강화 화면을 새로 그린다(강화 가능 여부·진행 막대까지 맞추기)
    setTimeout(()=>{document.querySelector('#collectionLab[open] .labNav button[aria-pressed=true]')?.click()},650);
   }catch{}
  };
 }
 function flash(f){
  const d=document.createElement('div');d.className='foilFlash';d.dataset.f=f;d.innerHTML='<b>'+SHOW[f]+'</b><small>'+SHOW[f]+' 승급 성공! 공격 +'+BONUS[f]+'%</small>';
  (document.querySelector('dialog[open]')||document.body).append(d);setTimeout(()=>d.remove(),1600);
  try{navigator.vibrate?.(f==='SSR'?[40,30,40,30,90]:[40])}catch{}
 }
 new MutationObserver(()=>{if(!busy){busy=true;requestAnimationFrame(()=>{busy=false;paint()})}}).observe(document.body,{childList:true,subtree:true});
 let busy=false;

 const css=document.createElement('style');
 css.textContent=`
#collectionLab .collectionCard[data-foil],#collectionLab .collectionUpgrade[data-foil]{position:relative}
#collectionLab [data-foil="N"]{box-shadow:0 0 0 2px #8fc3ff!important}
#collectionLab [data-foil="R"]{box-shadow:0 0 0 2px #d9b8ff,0 0 0 4px #8a55d6,0 0 10px rgba(160,100,255,.45)!important}
#collectionLab [data-foil="SR"]{box-shadow:0 0 0 2px #ffe08a,0 0 0 4px #b8862b,0 0 14px rgba(255,200,70,.55)!important}
#collectionLab [data-foil="UR"]{box-shadow:0 0 18px rgba(200,140,255,.6)!important}
#collectionLab [data-foil="UR"]::before{content:"";position:absolute;inset:-3px;border-radius:inherit;padding:3px;pointer-events:none;z-index:1;
 background:conic-gradient(from var(--fa,0deg),#ff8fb1,#ffd36b,#8ff0b4,#7fd2ff,#c79bff,#ff8fb1);
 -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:foilSpin 4s linear infinite}
#collectionLab [data-foil="SR"]::after,#collectionLab [data-foil="UR"]::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
 background:linear-gradient(110deg,transparent 38%,rgba(255,255,255,.55) 48%,transparent 58%) no-repeat;background-size:260% 100%;animation:foilSheen 3.2s ease-in-out infinite;mix-blend-mode:soft-light}
#collectionLab [data-foil="UR"]::after{background:linear-gradient(110deg,transparent 35%,rgba(255,180,230,.5) 44%,rgba(170,230,255,.55) 50%,rgba(255,240,160,.5) 56%,transparent 65%) no-repeat;background-size:260% 100%;mix-blend-mode:screen}
@property --fa{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes foilSpin{to{--fa:360deg}}
@keyframes foilSheen{0%,55%{background-position:130% 0}100%{background-position:-30% 0}}
.foilTag{position:absolute;top:4px;right:4px;z-index:2;padding:1px 7px;border-radius:7px;font:900 12px/1.3 Kitchen,sans-serif;font-style:normal;letter-spacing:.04em;pointer-events:none}
[data-foil="N"]>.foilTag{background:#3f7fd0;color:#fff;border:1px solid #cfe4ff}
[data-foil="R"]>.foilTag{background:linear-gradient(#b98cff,#7a45cf);color:#fff;border:1px solid #e6d4ff}
[data-foil="SR"]>.foilTag{background:linear-gradient(#fff1b8,#d9a53a);color:#4a3205;border:1px solid #9c6f1c}
[data-foil="UR"]>.foilTag{background:linear-gradient(90deg,#ff9ec0,#ffe08a,#9ff0c0,#9fd8ff,#d3a8ff);color:#3a1f4a;border:1px solid #fff}
#collectionLab [data-foil="SSR"]{box-shadow:0 0 0 3px #ff5b5b,0 0 0 5px #ffd84a,0 0 22px rgba(255,90,60,.8)!important}
#collectionLab [data-foil="SSR"]::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(110deg,transparent 30%,rgba(255,230,120,.65) 45%,rgba(255,120,90,.55) 52%,transparent 66%) no-repeat;background-size:260% 100%;animation:foilSheen 2s ease-in-out infinite;mix-blend-mode:screen}
[data-foil="SSR"]>.foilTag{background:linear-gradient(90deg,#ff4d4d,#ffcf3f);color:#3a0d00;border:1px solid #fff2b0}
.foilSummary span[data-f="SSR"]{background:linear-gradient(90deg,#ff4d4d,#ffcf3f);color:#3a0d00}
.foilFlash[data-f="SSR"] b{background:linear-gradient(90deg,#ff4d4d,#ffcf3f,#ff4d4d);-webkit-background-clip:text;background-clip:text}
.foilUp{grid-column:1/-1;margin-top:4px;min-height:34px;border-radius:9px;border:1.5px solid #BCA57E;background:linear-gradient(#5a3a6e,#3b2550);color:#fff3d6;font:15px Kitchen,sans-serif}
.foilUp:disabled{opacity:.5;background:#8a7b6a}
.foilUpFx{animation:foilPop .9s cubic-bezier(.2,1.4,.4,1)}
@keyframes foilPop{30%{transform:scale(1.04)}}
.foilSummary{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0 0 8px;padding:8px 12px;border-radius:12px;background:#2f2338;color:#f6ead6;font:15px Kitchen,sans-serif}
.foilSummary span{padding:1px 9px;border-radius:8px;font-weight:900}
.foilSummary span[data-f="N"]{background:#3f7fd0;color:#fff}.foilSummary span[data-f="R"]{background:#9a66e6;color:#fff}.foilSummary span[data-f="SR"]{background:#e9bd57;color:#3e2a05}
.foilSummary span[data-f="UR"]{background:linear-gradient(90deg,#ff9ec0,#ffe08a,#9ff0c0,#9fd8ff,#d3a8ff);color:#3a1f4a}
.foilSummary small{flex-basis:100%;opacity:.85;font-size:12.5px}
.foilOdds{display:block;margin-top:4px;opacity:.9}
.foilFlash{position:fixed;left:50%;top:42%;translate:-50% -50%;z-index:2147483000;display:grid;place-items:center;padding:14px 30px;border-radius:18px;pointer-events:none;
 background:radial-gradient(circle,#3b2550,#1b1226);color:#fff;border:2px solid #ffe08a;box-shadow:0 0 40px rgba(255,210,120,.7);animation:foilIn 1.6s ease both}
.foilFlash b{font:900 clamp(34px,10dvh,64px)/1 Kitchen,sans-serif;letter-spacing:.06em;background:linear-gradient(90deg,#fff1b8,#e9bd57);-webkit-background-clip:text;background-clip:text;color:transparent}
.foilFlash[data-f="UR"] b{background:linear-gradient(90deg,#ff9ec0,#ffe08a,#9ff0c0,#9fd8ff,#d3a8ff);-webkit-background-clip:text;background-clip:text}
.foilFlash small{font:15px Kitchen,sans-serif;opacity:.95}
@keyframes foilIn{0%{opacity:0;scale:.6}15%{opacity:1;scale:1.08}25%{scale:1}80%{opacity:1}100%{opacity:0;scale:1.05}}
@media (prefers-reduced-motion:reduce){#collectionLab [data-foil]::after,#collectionLab [data-foil="UR"]::before{animation:none}.foilFlash{animation:none;opacity:1}}
`;
 document.head.append(css);
})();
