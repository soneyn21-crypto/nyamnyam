// 조커와 뽑기가 같은 타임라인을 사용한다. 실제 카드는 제자리에 두고 뒷면만 날린다.
(() => {
 const ORDER=['N','R','SR','SSR','UR'];
 const colors=['#c7af82','#59bbff','#c288ff','#ffce55'];
 // 뽑기 내부 등급 기준. SSR과 UR은 같은 전설 프레임을 쓴다.
 const grade={N:0,R:1,SR:2,SSR:3,UR:3};
 const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 const poses=[];
 if(!navigator.webdriver&&!reduced()){
  for(let i=1;i<=6;i++){
   const image=new Image();
   image.fetchPriority='low';
   image.src='art/dealer/pose'+i+'.webp';
   poses.push(image);
  }
 }
 let stop;
 const JOKER_PACE=2.5;
 function reveal(host,cards,levels,done,joker=false){
  stop?.();
  const layer=document.createElement('div');
  layer.className='dealStage';
  layer.setAttribute('aria-hidden','true');
  host.append(layer);
  const animations=[],timers=[],sounds=[];
  // 2026-12-13 대표 "삐에로는 3배속 적용시키지마 이상해": 조커 딜러(삐에로)는 게임 배속과 무관하게
  // 보통 빠르기로 보이도록 조커 연출 전체를 PACE배로 느리게 재생한다(뽑기 연출은 그대로).
  const pace=joker?JOKER_PACE:1;
  const at=(ms,fn)=>timers.push(setTimeout(fn,ms*pace));
  function animate(node,frames,duration,delay=0,easing='ease-in-out'){
   animations.push(node.animate(frames,{duration:duration*pace,delay:delay*pace,easing,fill:'both'}));
  }
  function sound(file){
   // main sound-match: 효과음 음량 슬라이더를 따르도록 combatAudio로 보낸다(없으면 직접 재생).
   if(window.combatAudio?.ui)return window.combatAudio.ui('../s/'+file+'.mp3',.65);
   if(typeof audioAllowed==='function'&&!audioAllowed())return;
   const a=window.combatAudio?.ui('../s/'+file+'.mp3',.65);if(!a)return;
   sounds.push(a);
  }
  function finish(event,natural=false){
   event?.stopPropagation();
   if(stop!==finish)return;
   stop=null;
   window.removeEventListener('resize',finish);
   timers.forEach(clearTimeout);
   animations.forEach(a=>a.cancel());
   if(!natural)sounds.forEach(a=>a.pause());
   layer.remove();
   done();
  }
  stop=finish;
  layer.onclick=finish;
  window.addEventListener('resize',finish);
  // 레이아웃과 조커 도구 위치가 확정된 뒤 카드 중심을 측정한다.
  requestAnimationFrame(()=>{
   if(stop!==finish)return;
   const rects=cards.map(c=>c.getBoundingClientRect());
   if(rects.some(r=>!r.height))return finish();
   const start=joker?600:500;
   const gap=Math.min(100,300/Math.max(1,cards.length-1));
   const gold=levels.includes(3);
   const burst=start+840;
   const end=gold?burst+250:start+gap*(cards.length-1)+(levels.includes(2)?720:500);
   at(end,()=>finish(null,true));
   if(joker){
    const available=poses.filter(p=>p.naturalWidth);
    available.forEach((p,i)=>{
     const img=p.cloneNode();
     img.className='dealDealer';
     layer.append(img);
     const times=[0,155,290,370,450,560,790];
     const from=times[Math.floor(i*6/available.length)];
     const to=times[Math.floor((i+1)*6/available.length)];
     animate(img,[{visibility:'hidden'},{offset:.001,visibility:'visible'},{offset:.999,visibility:'visible'},{visibility:'hidden'}],to-from,from,'linear');
     animate(img,[{opacity:0,transform:'translateY(12%)'},{offset:.15,opacity:1,transform:'none'},{offset:.3,opacity:1,transform:'rotate(5deg) translateY(4%)'},{offset:.5,transform:'none'},{offset:.8,opacity:1},{opacity:0}],790);
    });
   }else{
    const pack=document.createElement('div');
    pack.className='gfxPack';
    pack.innerHTML='<b></b>';
    layer.append(pack);
    animate(pack,[{opacity:0,transform:'translateY(-35%) rotate(-9deg)'},{offset:.43,opacity:1,transform:'scale(1.05)'},{offset:.72,transform:'rotate(4deg)',opacity:1},{opacity:0,transform:'scale(1.35)',filter:'brightness(2)'}],510);
    sound('summon_open');
   }
   const shade=document.createElement('div');
   shade.className='dealShade';
   layer.prepend(shade);
   animate(shade,[{opacity:.86},{opacity:.86,offset:start/end},{opacity:0,offset:(start+300)/end},
    ...(gold?[{opacity:.83,offset:(burst-170)/end},{opacity:0,offset:(burst+110)/end}]:[]),{opacity:0}],end,0,'linear');
   // 여러 전설이 함께 나오면 암전·진동·소리를 한 번만 재생한다.
   if(gold){
    at(burst-350,()=>sound('summon_mythic'));
    at(burst,()=>{
     sound('jackpot');
     if(document.getElementById('arrivalHaptic')?.checked)navigator.vibrate?.([35,25,60]);
    });
   }
   cards.forEach((card,i)=>{
    const {left,top,width,height}=rects[i];
    const level=levels[i],legend=level===3;
    const back=document.createElement('div');
    back.className='dealBack';
    Object.assign(back.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
    back.style.setProperty('--edge',colors[level]);
    layer.append(back);
    if(legend)back.style.zIndex=1;
    const x=innerWidth/2-left-width/2,y=innerHeight*(joker ? .61 : .5)-top-height/2;
    const scale=Math.min(110,innerHeight*.29)/height;
    const stack=(dx,angle)=>'translate('+(x+dx)+'px,'+y+'px) rotate('+angle+'deg) scale('+scale+')';
    const side=i%2?1:-1,angle=(i-(cards.length-1)/2)*4;
    const launch=start+i*gap,land=launch+260;
    const flip=legend?burst:land+[80,120,270][level];
    const frames=[{transform:stack(0,angle),opacity:0,offset:(joker?0:380)/flip},
     {transform:stack(0,angle),opacity:1,offset:(joker?245:500)/flip}];
    if(joker){
     // 두 묶음을 엇갈려 섞고 마지막에 부채꼴로 벌린다.
     [290,385,480,565].forEach((t,k)=>frames.push({offset:t/flip,transform:stack(k%2?0:side*(k? -55:55),k%2?angle:side*17)}));
    }
    frames.push({offset:launch/flip,transform:stack(angle*2,angle*2)},
     {offset:land/flip,transform:'none'});
    if(legend){
     for(let k=0;k<6;k++)frames.push({offset:(flip-265+k*35)/flip,transform:'scale(1.06) rotate('+(k%2?3:-3)+'deg)'});
     const rays=document.createElement('div');
     rays.className='dealRays';
     rays.style.left=left+width/2+'px';
     rays.style.top=top+height/2+'px';
     layer.insertBefore(rays,layer.querySelector('.dealBack'));
     animate(rays,[{opacity:0,transform:'scale(.3)'},{offset:.58,opacity:1,transform:'rotate(14deg)'},{opacity:0,transform:'scale(1.4) rotate(24deg)'}],500,flip-290);
    }
    frames.push({offset:(flip-65)/flip,opacity:1,transform:level>=2?'scale(1.07)':'none'},
     {transform:'perspective(750px) rotateY(90deg)',opacity:0});
    animate(back,frames.map(f=>({easing:'ease-in-out',...f})),flip,0,'linear');
    // main sound-match: 카드마다 넘김 소리, 금색(SR) 카드는 컷인 소리. 전설은 위의 암전 소리가 맡는다.
    at(flip,()=>{window.combatAudio?.play('card-flip');if(level===2)window.combatAudio?.play('cutin',4)});
    if(level)animate(back,[{boxShadow:'0 0 0 transparent'},{boxShadow:'0 0 0 3px var(--edge),0 0 26px 6px var(--edge)'}],140,land-120);
    animate(card,[{transform:'perspective(750px) rotateY(-90deg)',opacity:0},
     {offset:.48,opacity:1,transform:'scale('+[1,1.03,1.06,1.14][level]+')',filter:legend?'brightness(1.9)':'none'},
     {transform:'none',opacity:1,filter:'none'}],legend?240:160,flip);
   });
  });
 }
 window.stdJokerFx=(cards,unlock)=>{
  if(navigator.webdriver||reduced()||!Element.prototype.animate)return unlock();
  reveal(document.body,cards,cards.map(c=>Math.max(0,Number(c.dataset.jokerTier)-1)),unlock,true);
 };
 const art=id=>{try{return summonedArt(collectionLab.list.find(r=>r.id===id),1)||''}catch{try{return foodEvolutionArt(id,1)||''}catch{return ''}}};
 const nm=id=>{try{return foodMonsterName(id,1)}catch{return id}};
 window.stdGachaFx=(receipts,grades)=>{
  if(!receipts?.length||navigator.webdriver)return;
  stop?.();
  document.querySelector('dialog.gfx')?.remove();
  const SHOW=window.stdFoil?.show||{},BON=window.stdFoil?.bonus||{};
  const top=grades.reduce((a,f)=>ORDER.indexOf(f)>ORDER.indexOf(a)?f:a,'N');
  const d=document.createElement('dialog');d.className='gfx';d.dataset.top=top;d.style.setProperty('--gc',colors[grade[top]]);
  d.innerHTML='<div class="gfxGrid" data-n="'+receipts.length+'"></div><small class="gfxHint">화면을 누르면 빨리 넘겨요</small><button type="button" class="gfxOk" hidden>확인</button>';
  const grid=d.querySelector('.gfxGrid'),cards=[];
  receipts.forEach((r,i)=>{
   const f=grades[i]||'N',c=document.createElement('div');c.className='gfxCard';c.dataset.f=f;c.style.setProperty('--cc',colors[grade[f]]);
   c.innerHTML='<div class="gfxFace"><em>'+(SHOW[f]||f)+'</em>'+(BON[f]?'<span class="cardBonus">+'+BON[f]+'%</span>':'')+'<span class="gfxArt">'+art(r.id)+'</span><strong></strong>'+(r.duplicate?'':'<u>NEW</u>')+'</div>';
   c.querySelector('strong').textContent=nm(r.id);c.querySelectorAll('.gfxArt [data-evo-species]').forEach(x=>x.removeAttribute('data-evo-species'));grid.append(c);cards.push(c);
  });
  document.body.append(d);d.addEventListener('cancel',e=>e.preventDefault());d.showModal();

  function finish(){
   d.querySelector('.gfxOk').hidden=false;
   d.querySelector('.gfxHint').hidden=true;
   d.onclick=()=>{d.close();d.remove()};
  }
  if(reduced()||!Element.prototype.animate)finish();
  else reveal(d,cards,cards.map(c=>grade[c.dataset.f]),finish);
 };
 const css=document.createElement('style');
 css.textContent=`
.dealStage,.dealShade{position:fixed;inset:0;background:#080610;pointer-events:none}
.dealStage{z-index:2147483646;background:transparent;overflow:hidden;pointer-events:auto;touch-action:manipulation;display:grid;place-items:center}
.dealDealer{position:absolute;bottom:36%;width:min(80vw,66dvh);height:62dvh;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 5px 16px #05020c88)}
.dealBack{position:absolute;box-sizing:border-box;border-radius:9px;border:2px solid #d6b677;outline:1px solid #e9d49f88;outline-offset:-6px;
 background:url(logo.webp) center/72% auto no-repeat,repeating-linear-gradient(45deg,#ffffff08 0 1px,transparent 1px 7px),radial-gradient(ellipse,#35436d,#110e22)}
.dealRays{position:absolute;translate:-50% -50%;width:145vmax;aspect-ratio:1;background:repeating-conic-gradient(#ffcf6088 0deg,transparent 5deg 12deg,#ffe5a1aa 13deg,transparent 15deg 29deg);mask-image:radial-gradient(#000,transparent 68%)}
.gfx::backdrop{background:#0b0712}
.gfx:not([open]){display:none}
.gfx{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;z-index:2147483600;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,#2a1d3d,#0b0712 75%);overflow:hidden;font-family:Kitchen,sans-serif;animation:gfxBg .3s ease both}
@keyframes gfxBg{from{opacity:0}}
.gfxPack{position:relative;width:min(34dvh,180px);aspect-ratio:7/10;border-radius:14px;background:linear-gradient(160deg,#3b5a8a,#1b2742);border:3px solid #BCA57E;box-shadow:0 0 30px var(--gc),0 0 80px color-mix(in srgb,var(--gc) 60%,transparent);}
.gfxPack b{position:absolute;inset:10%;background:url(logo.webp) center/contain no-repeat}
.gfxPack::before,.gfxPack::after{content:"";position:absolute;left:0;right:0;height:9px;background:repeating-linear-gradient(90deg,#BCA57E 0 6px,transparent 6px 12px)}.gfxPack::before{top:-3px}.gfxPack::after{bottom:-3px}
.gfxGrid{position:absolute;inset:6dvh 3vw 15dvh;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.4dvh 1.2vw;place-content:center;justify-items:center;pointer-events:none}
.gfxGrid[data-n="1"]{grid-template-columns:minmax(0,1fr)}.gfxGrid[data-n="5"]{grid-template-columns:repeat(5,minmax(0,1fr))}
.gfxCard{position:relative;width:min(100%,calc(38dvh * .574));aspect-ratio:560/976}
.gfxGrid[data-n="1"] .gfxCard{width:min(60vw,43dvh)}.gfxGrid[data-n="5"] .gfxCard{width:min(100%,43dvh)}
.gfxFace{position:absolute;inset:0;box-shadow:0 0 12px var(--cc)}
.gfxFace em{font:900 clamp(10px,2.6dvh,15px)/1.2 Kitchen,sans-serif;font-style:normal;padding:1px 8px;border-radius:7px;background:var(--cc);color:#1d1326}
.gfxArt{flex:1;min-height:0;width:86%;display:grid;place-items:center}.gfxArt>*,.gfxArt .piece{display:block!important;width:min(100%,22dvh)!important;height:auto!important;aspect-ratio:1!important;max-height:100%;font-size:min(9dvh,44px)}
.gfxFace strong{font:normal clamp(10px,2.7dvh,15px)/1.15 Kitchen,sans-serif;text-align:center;word-break:keep-all}
.gfxFace u{position:absolute;top:4px;right:4px;text-decoration:none;font:900 10px Kitchen,sans-serif;background:#e2412c;color:#fff;border-radius:6px;padding:1px 5px}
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

`;
 document.head.append(css);
})();
