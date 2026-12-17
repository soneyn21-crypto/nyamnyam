// 2026-12-13 대표: "스프라이트나 에셋이나 움직임 기법이나 모션 같은 것도 모아서 인게임 적용까지"
// 표시만 담당하는 층(판정·피해·저장·소리는 건드리지 않음). 기존 확정 연출(hitfeel·battlefx·dishes 타격감) 위에 얹는다.
// 1) 적 등장: 땅에서 쏙 튀어나오며 찌그러졌다 펴짐 + 흙먼지 고리
// 2) 적 처치: 몽글몽글 연기 구름 + 반짝 별 (보스는 금빛 큰 타격 시트)
// 3) 위험 경고: 살아있는 적이 한도의 70%를 넘으면 판 가장자리가 붉게 숨쉬듯 깜빡임(88% 이상은 더 진하고 빠르게)
// 그림: art/fx/kn/ (Kenney Particle Pack CC0, CodeManu VFX via Brackeys VFX Bundle) — CREDITS-art.md 참고
(function(){
 if(typeof dealDamage!=='function'||window.stdJuice)return;
 const A='art/fx/kn/';
 const st=document.createElement('style');st.textContent=`
#field .jzLayer{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden;border-radius:inherit}
.jzP{position:absolute;left:0;top:0;width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);background:var(--c,#fff);
 -webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat;will-change:transform,opacity}
.jzSheet{position:absolute;left:0;top:0;width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);background:url(${A}sheet-big-hit.webp) 0 0/1100% 100% no-repeat;mix-blend-mode:screen}
#field .jzDanger{position:absolute;inset:0;pointer-events:none;z-index:8;border-radius:inherit;opacity:0;transition:opacity .4s;
 box-shadow:inset 0 0 22px 6px rgba(232,52,52,.55),inset 0 0 60px 10px rgba(232,52,52,.25)}
#field .jzDanger.on{opacity:1;animation:jzPulse 1.2s ease-in-out infinite}
#field .jzDanger.hot{animation-duration:.6s;box-shadow:inset 0 0 26px 10px rgba(232,40,40,.7),inset 0 0 80px 16px rgba(232,40,40,.32)}
@keyframes jzPulse{0%,100%{opacity:.35}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){#field .jzDanger.on{animation:none;opacity:.6}}`;
 document.head.append(st);
 const reduced=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch{return false}};
 const sprites=()=>typeof impactPrefs==='undefined'||impactPrefs.sprites!==false;
 const liveGame=()=>{try{return typeof player!=='undefined'&&player&&player.status==='live'&&!document.hidden&&!reduced()}catch{return false}};
 let layer=null,live=0,lastSpawnPuff=0;
 const field=()=>document.getElementById('field');
 const L=()=>{const f=field();if(!f)return null;if(!layer||layer.parentNode!==f){layer=document.createElement('div');layer.className='jzLayer';layer.setAttribute('aria-hidden','true');// Isolate particle creation and expiration from the HUD selectors.
   if(layer.attachShadow){
    const root=layer.attachShadow({mode:'open'});
    root.append(st.cloneNode(true));
   }
   f.append(layer)}return layer};
 const at=(el,e)=>{
  const l=L();if(!l||!el?.isConnected)return null;
  // The lane and the effect layer share field coordinates. A simulation
  // tick may kill several enemies before the browser lays out the frame.
  const point=globalThis.enemyPaintPoint?.(e);
  if(point&&(point[0]||point[1])&&e.type!=='boss')return point;
  const a=el.getBoundingClientRect(),b=l.getBoundingClientRect();return [a.left+a.width/2-b.left,a.top+a.height/2-b.top,a.width]};
 // 부드러운 입자 하나: 이동·크기·회전·투명도를 WAAPI 한 번으로. 끝나면 스스로 지움.
 function particle(img,x,y,size,color,frames,ms,easing,cap=36,target=null){
  if(globalThis.stdPower?.low&&live>=4)return;
  const l=target||L();if(!l||live>cap)return;
  const d=document.createElement('i');d.className='jzP';
  d.style.setProperty('--m','url('+A+img+'.webp)');d.style.setProperty('--s',Math.round(size)+'px');d.style.setProperty('--c',color);
  (l.shadowRoot||l).append(d);live++;
  const k=frames.map(f=>({transform:'translate('+(x+(f.dx||0))+'px,'+(y+(f.dy||0))+'px) scale('+(f.s??1)+') rotate('+(f.r||0)+'deg)',opacity:f.o??1,offset:f.t}));
  const a=d.animate(k,{duration:ms,easing:easing||'cubic-bezier(.2,.7,.3,1)',fill:'forwards'});
  const done=()=>{d.remove();live=Math.max(0,live-1)};a.onfinish=done;a.oncancel=done;
 }
 function sheet(x,y,size,ms){
  if(globalThis.stdPower?.low)return;
  const l=L();if(!l||live>60)return;
  const d=document.createElement('i');d.className='jzSheet';d.style.setProperty('--s',Math.round(size)+'px');
  d.style.translate=x+'px '+y+'px';(l.shadowRoot||l).append(d);live++;
  const N=11,k=[];for(let i=0;i<N;i++)k.push({backgroundPosition:(i/(N-1)*100)+'% 0'});
  const a=d.animate(k,{duration:ms,easing:'steps('+(N-1)+',jump-end)',fill:'forwards'});
  const done=()=>{d.remove();live=Math.max(0,live-1)};a.onfinish=done;a.oncancel=done;
 }
 // ── 1) 처치: 연기 구름 + 반짝 별
 function puff(x,y,w,boss){
  const s=Math.max(34,w*(boss?2.2:1.35)),n=boss?5:3,cols=['#fff8e8','#fff1d6','#ffe9f0'];
  if(boss){sheet(x,y,s*1.6,520);particle('circle-05',x,y,s*1.8,'#fff3c4',[{s:.3,o:.9},{s:1.4,o:0}],420,'ease-out',60)}
  for(let i=0;i<n;i++){
   const a=Math.random()*Math.PI*2,r=s*(.18+Math.random()*.22);
   if(i===0)particle('smoke-08',x,y+s*.12,s*.9,'#d9bf98',[{s:.4,o:.55},{t:.35,s:1,o:.45},{s:1.2,o:0,dy:6}],520,undefined,boss?60:36);
   particle(i%2?'smoke-07':'smoke-08',x,y,s*(.7+Math.random()*.3),cols[i%3],
    [{s:.35,o:.95,r:0},{t:.3,s:.95,o:.9,dx:Math.cos(a)*r*.6,dy:Math.sin(a)*r*.6},{s:1.25,o:0,dx:Math.cos(a)*r,dy:Math.sin(a)*r-8,r:(Math.random()-.5)*60}],
    (boss?640:470)+Math.random()*120,undefined,boss?60:36);
  }
  const stars=boss?6:2;
  for(let i=0;i<stars;i++){
   const a=Math.random()*Math.PI*2,r=s*(.35+Math.random()*.35);
   particle(i%2?'star-06':'star-07',x,y,s*.55,i%2?'#ffe27a':'#ffffff',
    [{s:.2,o:0},{t:.25,s:1,o:1,dx:Math.cos(a)*r*.7,dy:Math.sin(a)*r*.7},{s:.1,o:0,dx:Math.cos(a)*r,dy:Math.sin(a)*r,r:90}],
    380+Math.random()*160,'ease-out',boss?60:36);
  }
 }
 const base=dealDamage;
 window.dealDamage=function(target,amount,cap){
  const loss=base.apply(this,arguments);
  try{
   // Batched enemies already have a canvas finisher. Avoid scanning the
   // entire wave for every kill when there is no DOM sprite to decorate.
   if(loss>0&&target&&!(target.hp>0)&&!globalThis.stdPower?.low){
    const n=mobNodes.get(target);
    if(n&&liveGame()&&sprites()&&player.enemies.includes(target)){
     const p=at(n.el,target);if(p)puff(p[0],p[1],p[2],target.type==='boss');
    }
   }
  }catch{}
  return loss;
 };
 // ── 2) 등장: 새 적 노드가 붙으면(막 출발한 적만) 쏙 튀어나오기 + 흙먼지
 function entrance(el){
  try{
   if(globalThis.stdPower?.low||!liveGame()||!sprites()||el.classList.contains('hfGhost'))return;
   let e=null;for(const [k,v] of mobNodes)if(v.el===el){e=k;break}
   if(!e||!(e.d<.02))return;
   const boss=e.type==='boss';
   el.animate([{scale:'.2 .2',opacity:0,offset:0},{scale:'1.25 .75',opacity:1,offset:.45},{scale:'.88 1.14',offset:.7},{scale:'1 1',opacity:1}],{duration:boss?420:300,easing:'ease-out'});
   const now=performance.now();if(now-lastSpawnPuff<140&&!boss)return;lastSpawnPuff=now;
   requestAnimationFrame(()=>{const p=at(el,e);if(!p)return;
    particle('smoke-10',p[0],p[1]+p[2]*.25,Math.max(30,p[2]*(boss?2.4:1.5)),'#e9dcbc',[{s:.3,o:.85},{s:1.2,o:0}],boss?560:380,'ease-out')});
  }catch{}
 }
 function watch(){
  const box=document.getElementById('enemies');if(!box||box.dataset.jz)return;box.dataset.jz='1';
  new MutationObserver(ms=>{for(const m of ms)for(const el of m.addedNodes)if(el.nodeType===1&&el.classList.contains('enemy'))entrance(el)}).observe(box,{childList:true});
 }
 // ── 3) 위험 경고
 let dangerEl=null;
 function danger(){
  try{
   const f=field();if(!f)return;
   if(!dangerEl||dangerEl.parentNode!==f){dangerEl=document.createElement('div');dangerEl.className='jzDanger';dangerEl.setAttribute('aria-hidden','true');f.append(dangerEl)}
   let r=0;
   if(typeof player!=='undefined'&&player&&player.status==='live'&&typeof defeatLimit==='function')r=player.enemies.length/defeatLimit();
   dangerEl.classList.toggle('on',r>=.7);dangerEl.classList.toggle('hot',r>=.88);
  }catch{}
 }
 watch();(globalThis.stdPower?.every||setInterval)(()=>{watch();danger()},300);
 window.stdJuice={on:true,puff,particle};
})();
