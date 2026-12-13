// 2026-12-13 대표: "뽑기하는데 아무런 연출이 없어" — 카드팩 개봉 연출
// 팩 등장·흔들림(최고 등급 색으로 빛남) → 터지는 섬광 → 카드가 뒷면으로 깔리고 한 장씩 뒤집힘(높은 등급은 뜸 들이고 번쩍) → 확인
// 화면을 누르면 빨리 넘김. 결과 데이터는 그대로이고 보여 주기만 한다.
(() => {
 const ORDER=['N','R','SR','SSR','UR'],COL={N:'#6fb2ff',R:'#b98cff',SR:'#ffd257',SSR:'#ff5a3c',UR:'#c79bff'};
 const snd=(f,v=.8)=>{try{if(typeof audioAllowed==='function'&&!audioAllowed())return;const a=new Audio('../s/'+f);a.volume=v;a.play().catch(()=>{})}catch{}};
 const art=id=>{try{return summonedArt(collectionLab.list.find(r=>r.id===id),1)||''}catch{try{return foodEvolutionArt(id,1)||''}catch{return ''}}};
 const nm=id=>{try{return foodMonsterName(id,1)}catch{return id}};
 const LINE={SR:'황금빛 한 접시!',SSR:'궁극의 요리 등장!',UR:'전설이 깨어났다!'};
 function call(d,f,name,ms){
  const SHOW=window.stdFoil?.show||{};
  const c=document.createElement('div');c.className='gfxCall';c.dataset.f=f;c.style.setProperty('--cc',COL[f]);
  c.innerHTML='<i></i><b></b><strong></strong><small></small>';c.querySelector('b').textContent=SHOW[f]||f;c.querySelector('strong').textContent=name;c.querySelector('small').textContent=LINE[f]||'';
  d.append(c);setTimeout(()=>c.remove(),ms);
 }
 window.stdGachaCall=call;
 window.stdGachaFx=(receipts,grades)=>{
  if(!receipts?.length||(navigator.webdriver&&!window.stdGachaInTest))return;
  document.querySelector('dialog.gfx')?.remove();
  const SHOW=window.stdFoil?.show||{},BON=window.stdFoil?.bonus||{};
  const top=grades.reduce((a,f)=>ORDER.indexOf(f)>ORDER.indexOf(a)?f:a,'N'),ti=ORDER.indexOf(top);
  const d=document.createElement('dialog');d.className='gfx';d.dataset.top=top;d.style.setProperty('--gc',COL[top]);
  d.innerHTML='<i class="gfxRays"></i><div class="gfxPack"><b></b></div><div class="gfxGrid" data-n="'+receipts.length+'"></div><small class="gfxHint">화면을 누르면 빨리 넘겨요</small><button type="button" class="gfxOk" hidden>확인</button>';
  const grid=d.querySelector('.gfxGrid'),cards=[];
  receipts.forEach((r,i)=>{
   const f=grades[i]||'N',c=document.createElement('div');c.className='gfxCard';c.dataset.f=f;c.style.setProperty('--cc',COL[f]);
   c.innerHTML='<div class="gfxIn"><i class="gfxBack"></i><div class="gfxFace"><em>'+(SHOW[f]||f)+'</em>'+(BON[f]?'<span class="cardBonus">+'+BON[f]+'%</span>':'')+'<span class="gfxArt">'+art(r.id)+'</span><strong></strong>'+(r.duplicate?'':'<u>NEW</u>')+'</div></div>';
   c.querySelector('strong').textContent=nm(r.id);c.querySelectorAll('.gfxArt [data-evo-species]').forEach(x=>x.removeAttribute('data-evo-species'));grid.append(c);cards.push(c);
  });
  document.body.append(d);d.addEventListener('cancel',e=>e.preventDefault());d.showModal();
  let fast=false,done=false,timers=[];
  const at=(ms,fn)=>timers.push(setTimeout(fn,fast?Math.min(ms,60):ms));
  const finish=()=>{done=true;d.classList.add('gfxDone');d.querySelector('.gfxOk').hidden=false;d.querySelector('.gfxHint').hidden=true};
  const flip=i=>{
   if(i>=cards.length){at(250,finish);return}
   const c=cards[i],fi=ORDER.indexOf(c.dataset.f),hi=fi>=2;
   const go=()=>{c.classList.add('on');if(hi){c.classList.add('hi');if(!fast)call(d,c.dataset.f,c.querySelector('strong').textContent,fi>=3?1500:1100);snd(fi>=3?'summon_mythic.mp3':'summon_rare.mp3',.7);try{navigator.vibrate?.(fi>=3?[40,30,80]:[30])}catch{}}at(hi?(fi>=3?1550:1150):150,()=>flip(i+1))};
   if(hi&&!fast){c.classList.add('tease');at(650,go)}else go();
  };
  const open=()=>{d.classList.add('gfxOpen');snd(ti>=2?'summon_rare.mp3':'summon_open.mp3',.6);at(520,()=>{d.classList.add('gfxDeal');at(450,()=>flip(0))})};
  d.classList.add('gfxIntro');at(ti>=3?1500:1000,open);
  d.addEventListener('click',e=>{
   if(done){d.close();d.remove();return}
   if(!fast){fast=true;for(const t of timers)clearTimeout(t);timers=[];d.classList.add('gfxOpen','gfxDeal','gfxFast');cards.forEach(c=>{c.classList.remove('tease');c.classList.add('on');if(ORDER.indexOf(c.dataset.f)>=2)c.classList.add('hi')});setTimeout(finish,250)}
  });
 };
 const css=document.createElement('style');
 css.textContent=`
.gfx::backdrop{background:#0b0712}
.gfx:not([open]){display:none}
.gfx{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;z-index:2147483600;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,#2a1d3d,#0b0712 75%);overflow:hidden;font-family:Kitchen,sans-serif;animation:gfxBg .3s ease both}
@keyframes gfxBg{from{opacity:0}}
.gfxRays{position:absolute;left:50%;top:50%;width:220vmax;height:220vmax;translate:-50% -50%;background:repeating-conic-gradient(from 0deg,transparent 0 9deg,color-mix(in srgb,var(--gc) 28%,transparent) 9deg 13deg);animation:gfxSpin 18s linear infinite;opacity:.0;transition:opacity .5s}
.gfxIntro .gfxRays{opacity:.55}.gfxDeal .gfxRays{opacity:.22}
@keyframes gfxSpin{to{rotate:360deg}}
.gfxPack{position:relative;width:min(34dvh,180px);aspect-ratio:7/10;border-radius:14px;background:linear-gradient(160deg,#3b5a8a,#1b2742);border:3px solid #BCA57E;box-shadow:0 0 30px var(--gc),0 0 80px color-mix(in srgb,var(--gc) 60%,transparent);animation:gfxDrop .45s cubic-bezier(.2,1.5,.4,1) both,gfxShake .5s ease-in-out .45s 2}
.gfxPack b{position:absolute;inset:10%;background:url(logo.webp) center/contain no-repeat}
.gfxPack::before,.gfxPack::after{content:"";position:absolute;left:0;right:0;height:9px;background:repeating-linear-gradient(90deg,#BCA57E 0 6px,transparent 6px 12px)}.gfxPack::before{top:-3px}.gfxPack::after{bottom:-3px}
.gfx[data-top="SSR"] .gfxPack,.gfx[data-top="UR"] .gfxPack{animation:gfxDrop .45s cubic-bezier(.2,1.5,.4,1) both,gfxShake .32s ease-in-out .45s 3,gfxGlow .5s ease-in-out .45s 2}
@keyframes gfxDrop{from{opacity:0;transform:translateY(-60dvh) rotate(-12deg)}}
@keyframes gfxShake{25%{transform:rotate(-7deg) scale(1.04)}75%{transform:rotate(7deg) scale(1.04)}}
@keyframes gfxGlow{50%{filter:brightness(1.7)}}
.gfxOpen .gfxPack{animation:gfxBurst .5s ease-out both}
@keyframes gfxBurst{0%{transform:scale(1)}40%{transform:scale(1.25);filter:brightness(3)}100%{transform:scale(2.4);opacity:0;filter:brightness(6)}}
.gfxDeal .gfxPack{display:none}
.gfxOpen::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,#fff,var(--gc) 40%,transparent 70%);animation:gfxFlash .6s ease-out both;pointer-events:none}
@keyframes gfxFlash{0%{opacity:0}25%{opacity:1}100%{opacity:0}}
.gfxGrid{position:absolute;inset:6dvh 3vw 15dvh;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.4dvh 1.2vw;place-content:center;justify-items:center;opacity:0;pointer-events:none}
.gfxGrid[data-n="1"]{grid-template-columns:minmax(0,1fr)}.gfxGrid[data-n="5"]{grid-template-columns:repeat(5,minmax(0,1fr))}
.gfxDeal .gfxGrid{opacity:1}
.gfxCard{width:min(100%,calc((79dvh - 1.4dvh)/2*.574));aspect-ratio:560/976;perspective:700px;animation:gfxDealIn .35s cubic-bezier(.2,.9,.3,1) both}
.gfxGrid[data-n="1"] .gfxCard{width:min(60vw,50dvh)}.gfxGrid[data-n="5"] .gfxCard{width:min(100%,50dvh)}
.gfxCard:nth-child(n){animation-delay:calc((var(--i,0))*40ms)}
@keyframes gfxDealIn{from{opacity:0;transform:translateY(30dvh) scale(.5)}}
.gfxIn{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .42s cubic-bezier(.3,1.4,.5,1);transform:rotateY(180deg)}
.gfxCard.on .gfxIn{transform:none}
.gfxFast .gfxIn{transition-duration:.15s}
.gfxBack,.gfxFace{position:absolute;inset:0;border-radius:9px;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.gfxBack{transform:rotateY(180deg);background:url(logo.webp) center/70% no-repeat,radial-gradient(circle,#2c3e63,#121a2c);border:2px solid #BCA57E}
.gfxFace{display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6% 4% 5%;background:linear-gradient(#fffaf0,#f1e3c8);border:3px solid var(--cc);box-shadow:0 0 10px color-mix(in srgb,var(--cc) 70%,transparent);color:#3a2a1c;overflow:hidden}
.gfxFace em{font:900 clamp(10px,2.6dvh,15px)/1.2 Kitchen,sans-serif;font-style:normal;padding:1px 8px;border-radius:7px;background:var(--cc);color:#1d1326}
.gfxArt{flex:1;min-height:0;width:86%;display:grid;place-items:center}.gfxArt>*,.gfxArt .piece{display:block!important;width:min(100%,22dvh)!important;height:auto!important;aspect-ratio:1!important;max-height:100%;font-size:min(9dvh,44px)}
.gfxFace strong{font:normal clamp(10px,2.7dvh,15px)/1.15 Kitchen,sans-serif;text-align:center;word-break:keep-all}
.gfxFace u{position:absolute;top:4px;right:4px;text-decoration:none;font:900 10px Kitchen,sans-serif;background:#e2412c;color:#fff;border-radius:6px;padding:1px 5px}
.gfxCard.tease{animation:gfxTease .65s ease-in-out both}.gfxCard.tease .gfxBack{box-shadow:0 0 22px var(--cc),0 0 44px var(--cc);border-color:var(--cc)}
@keyframes gfxTease{20%{transform:rotate(-5deg) scale(1.08)}40%{transform:rotate(5deg) scale(1.1)}60%{transform:rotate(-4deg) scale(1.12)}80%{transform:rotate(4deg) scale(1.14)}100%{transform:scale(1.14)}}
.gfxCard.hi{animation:gfxPop .5s cubic-bezier(.2,1.6,.4,1) both;z-index:2}.gfxCard.hi .gfxFace{box-shadow:0 0 18px var(--cc),0 0 40px var(--cc)}
.gfxCard.hi .gfxFace::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.7) 48%,transparent 60%) no-repeat;background-size:260% 100%;animation:gfxSheen 1.8s ease-in-out infinite;mix-blend-mode:soft-light}
.gfxCard[data-f="UR"] .gfxFace{border-image:conic-gradient(#ff8fb1,#ffd36b,#8ff0b4,#7fd2ff,#c79bff,#ff8fb1) 1}
@keyframes gfxPop{0%{transform:scale(1.14)}50%{transform:scale(1.28)}100%{transform:scale(1)}}
@keyframes gfxSheen{0%,50%{background-position:130% 0}100%{background-position:-30% 0}}
.gfxCall{position:absolute;inset:0;z-index:5;display:grid;place-content:center;justify-items:center;gap:.6dvh;pointer-events:none;animation:gfxCallBg 1.1s ease both}
.gfxCall[data-f="SSR"],.gfxCall[data-f="UR"]{animation-duration:1.5s}
.gfxCall i{position:absolute;left:-10%;right:-10%;top:30%;height:40%;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--cc) 85%,#000) 18%,color-mix(in srgb,var(--cc) 60%,#000) 82%,transparent);transform:skewY(-5deg);box-shadow:0 0 40px var(--cc);animation:gfxBand .35s cubic-bezier(.2,.9,.2,1) both}
.gfxCall b{position:relative;font:900 clamp(60px,26dvh,150px)/.9 Kitchen,sans-serif;letter-spacing:.06em;color:#fff;-webkit-text-stroke:3px #1d1326;text-shadow:0 0 22px var(--cc),0 6px 0 #1d1326;animation:gfxSlam .45s cubic-bezier(.2,1.7,.4,1) both}
.gfxCall[data-f="UR"] b{background:linear-gradient(90deg,#ff9ec0,#ffe08a,#9ff0c0,#9fd8ff,#d3a8ff);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:2px #fff}
.gfxCall[data-f="SSR"] b{background:linear-gradient(#fff3a0,#ff5a3c);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:2px #fff}
.gfxCall strong{position:relative;font:normal clamp(18px,6dvh,34px) Kitchen,sans-serif;color:#fff;text-shadow:0 2px 0 #1d1326;animation:gfxUp .4s ease .15s both}
.gfxCall small{position:relative;font:normal clamp(13px,3.6dvh,20px) Kitchen,sans-serif;color:#fff3c4;letter-spacing:.12em;animation:gfxUp .4s ease .28s both}
@keyframes gfxCallBg{0%{background:rgba(255,255,255,.85)}12%{background:rgba(8,5,14,.72)}82%{opacity:1}100%{opacity:0;background:rgba(8,5,14,.72)}}
@keyframes gfxBand{from{transform:skewY(-5deg) scaleX(0)}}
@keyframes gfxSlam{0%{transform:scale(4);opacity:0}60%{transform:scale(.92);opacity:1}100%{transform:scale(1)}}
@keyframes gfxUp{from{opacity:0;transform:translateY(14px)}}
.gfxHint{position:absolute;bottom:4dvh;color:#e8dcc4;opacity:.8;font-size:13px}
html body .gfx button.gfxOk{position:absolute;bottom:3dvh;left:50%;translate:-50% 0;width:auto!important;min-width:180px!important;min-height:46px!important;padding:0 24px!important;border-radius:12px!important;border:2px solid #BCA57E!important;background:linear-gradient(#4f7a5f,#314B40)!important;color:#fff!important;font:normal 19px Kitchen,sans-serif!important;animation:gfxBg .3s both}
html body .gfx button.gfxOk[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){.gfx *,.gfx{animation-duration:.01s!important;transition-duration:.01s!important}}

/* 2026-12-13 대표 "디자인 수정" — 등급별 카드 틀 */
dialog.gfx .gfxFace{border:0;border-radius:6px;padding:0;background:var(--frame) center/100% 100% no-repeat;display:block;overflow:visible}
dialog.gfx .gfxCard[data-f="N"]{--frame:url(art/joker-frame-0.webp)}
dialog.gfx .gfxCard[data-f="R"]{--frame:url(art/joker-frame-2.webp)}
dialog.gfx .gfxCard[data-f="SR"]{--frame:url(art/joker-frame-3.webp)}
dialog.gfx .gfxCard[data-f="SSR"],dialog.gfx .gfxCard[data-f="UR"]{--frame:url(art/joker-frame-4.webp)}
dialog.gfx .gfxFace em{position:absolute;left:50%;top:5.2%;translate:-50% 0;background:none;padding:0;color:#fff;font:900 clamp(12px,3.6dvh,22px)/1 Kitchen,sans-serif;white-space:nowrap;-webkit-text-stroke:3px #2a1a0c;paint-order:stroke fill;letter-spacing:.03em}
dialog.gfx .gfxArt{position:absolute;left:14%;right:14%;top:12%;height:47%;width:auto;display:grid;place-items:center}
dialog.gfx .gfxArt>*{width:100%!important;height:100%!important;background-size:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.55))}
dialog.gfx .gfxFace strong{position:absolute;left:10%;right:10%;top:70%;height:22%;display:grid;place-items:center;color:#3a2412;font-size:clamp(13px,4dvh,24px);font-weight:900;white-space:nowrap}
dialog.gfx .gfxCard[data-f="UR"] .gfxFace{filter:drop-shadow(0 0 6px #fff) saturate(1.15)}
dialog.gfx .gfxCard[data-f="UR"] .gfxFace::after{content:"";position:absolute;inset:0;border-radius:6px;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 45%,rgba(255,160,240,.35) 52%,transparent 66%) 0 0/250% 100%;mix-blend-mode:screen;animation:gfxShine 1.8s linear infinite;pointer-events:none}
@keyframes gfxShine{to{background-position:-250% 0}}
dialog.gfx .gfxBack{border-radius:6px}
`;
 document.head.append(css);
})();
