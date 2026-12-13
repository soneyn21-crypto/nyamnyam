// 2026-12-13 대표: "요리몬이 몬스터 잡을 때 타격감이 너무 없어" — 기존 확정 연출(번쩍임·포즈·피해 숫자)은 그대로 두고 그 위에 얹는 층.
// 맞을 때: 흰 섬광과 밀림 + 불꽃 / 죽을 때: 터지며 날아감 + 파편 + 소리(5연속부터 충격음 강조) + 진동 / 연속 처치 숫자 / 보스 처치: 화면 번쩍 + 크게 흔들림
(function(){
 if(typeof dealDamage!=='function'||window.stdHitFeel)return;
 const st=document.createElement('style');st.textContent=`
#field .hfLayer{position:absolute;inset:0;pointer-events:none;z-index:7;overflow:hidden;border-radius:inherit}
.hfSpark{position:absolute;width:var(--s,26px);height:var(--s,26px);translate:-50% -50%;background:
 radial-gradient(circle,#fff 0 18%,rgba(255,236,150,.95) 19% 34%,transparent 36%),
 conic-gradient(from 0deg,transparent 0 6%,#ffe27a 7% 10%,transparent 11% 23%,#fff 24% 27%,transparent 28% 40%,#ffb347 41% 44%,transparent 45% 57%,#fff 58% 61%,transparent 62% 74%,#ffe27a 75% 78%,transparent 79% 91%,#fff 92% 95%,transparent 96%);
 border-radius:50%;mix-blend-mode:screen;animation:hfSpark .17s ease-out forwards}
@keyframes hfSpark{0%{scale:.3;opacity:1;rotate:0deg}60%{opacity:1}100%{scale:1.35;opacity:0;rotate:28deg}}
.hfGhost{position:absolute;translate:-50% -50%;animation:hfGhost .36s cubic-bezier(.2,.7,.3,1) forwards;filter:brightness(2.2) saturate(.6)}
.hfGhost .hp,.hfGhost .enemyBossTag{display:none!important}
#field .hfGhost.hfCorpse{animation:hfCorpse 2.4s linear forwards;filter:none;z-index:0}
#field .hfCorpse .hp{display:none!important}
@keyframes hfCorpse{0%{translate:-50% -50%;filter:brightness(3) saturate(0);opacity:1;rotate:0deg}5%{translate:calc(-50% + var(--dx)*.6) calc(-50% - 10px);filter:brightness(2.2) saturate(.3)}11%{translate:calc(-50% + var(--dx)) -50%;filter:brightness(1.2) saturate(.6);rotate:var(--rot);scale:1.04 .92}18%{filter:brightness(.85) saturate(.55);scale:1 .95;opacity:1}50%{opacity:1}100%{translate:calc(-50% + var(--dx)) -48%;rotate:var(--rot);scale:1 .9;filter:brightness(.7) saturate(.4);opacity:0}}
@keyframes hfGhost{0%{scale:1.25;opacity:1}35%{filter:brightness(1.5)}100%{translate:calc(-50% + var(--dx)) calc(-50% + var(--dy));scale:.35;rotate:var(--rot);opacity:0}}
.hfRing{position:absolute;width:var(--s,44px);height:var(--s,44px);translate:-50% -50%;border-radius:50%;border:3px solid #fff3b0;box-shadow:0 0 10px #ffd54a,inset 0 0 8px #ffd54a;animation:hfRing .3s ease-out forwards}
@keyframes hfRing{0%{scale:.2;opacity:1}100%{scale:1.5;opacity:0;border-width:1px}}
.hfBit{position:absolute;width:7px;height:7px;border-radius:2px;translate:-50% -50%;background:var(--c,#ffe27a);animation:hfBit .42s cubic-bezier(.15,.6,.4,1) forwards}
@keyframes hfBit{0%{opacity:1;scale:1.2}100%{translate:calc(-50% + var(--dx)) calc(-50% + var(--dy));opacity:0;scale:.3;rotate:200deg}}
.hfCombo{position:absolute;right:8px;top:8px;font:900 clamp(18px,6dvh,30px) Kitchen,sans-serif;color:#fff;-webkit-text-stroke:1.5px #7a2d12;paint-order:stroke fill;text-shadow:0 2px 0 #7a2d12,0 0 12px #ffb347;white-space:nowrap;transform-origin:100% 0}
.hfCombo small{font-size:.55em;margin-left:3px;color:#ffe27a}
.hfCombo.pop{animation:hfCombo .22s cubic-bezier(.2,1.8,.4,1)}
@keyframes hfCombo{0%{scale:1.6}100%{scale:1}}
.hfCombo.out{transition:opacity .35s;opacity:0}
.hfFlash{position:absolute;inset:0;background:radial-gradient(circle at var(--x) var(--y),rgba(255,255,255,.95),rgba(255,220,120,.5) 35%,transparent 70%);animation:hfFlash .45s ease-out forwards}
@keyframes hfFlash{0%{opacity:1}100%{opacity:0}}`;
 document.head.append(st);
 const reduced=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch{return false}};
 let layer=null,live=0,lastHit=new WeakMap(),lastVib=0,combo=0,comboAt=0,comboEl=null,comboTimer=0;
 const L=()=>{const f=document.getElementById('field');if(!f)return null;if(!layer||layer.parentNode!==f){layer=document.createElement('div');layer.className='hfLayer';layer.setAttribute('aria-hidden','true');f.append(layer);comboEl=null}return layer};
 const put=(cls,x,y,ms,vars)=>{const l=L();if(!l||live>46)return null;const d=document.createElement('div');d.className=cls;d.style.left=x+'px';d.style.top=y+'px';if(vars)for(const k in vars)d.style.setProperty(k,vars[k]);l.append(d);live++;setTimeout(()=>{d.remove();live--},ms);return d};
 // Both layers fill the field. Reuse the interpolated pose, avoiding a
 // synchronous layout after each damage flash in a multi-target attack.
 const hitPoint=n=>{
  if(typeof laneWidth!=='undefined'&&laneWidth&&laneHeight&&Number.isFinite(n.screenX)){
   const size=Math.max(10,Math.min(32,.13*Math.min(laneWidth,laneHeight)));
   return [n.screenX,n.screenY,size,laneWidth,laneHeight];
  }
  return at(n.el);
 };
 const at=el=>{const l=L();if(!l||!el?.isConnected)return null;const a=el.getBoundingClientRect(),b=l.getBoundingClientRect();return [a.left+a.width/2-b.left,a.top+a.height/2-b.top,a.width,b.width,b.height]};
 function pop(boss){
  window.combatAudio?.play(boss?'death':'fall',boss?8:2,{combo});
 }
 function showCombo(){
  const l=L();if(!l)return;if(!comboEl||!comboEl.isConnected){comboEl=document.createElement('div');comboEl.className='hfCombo';l.append(comboEl)}
  comboEl.innerHTML=combo+'<small>연속!</small>';comboEl.classList.remove('out','pop');void comboEl.offsetWidth;comboEl.classList.add('pop');
  clearTimeout(comboTimer);comboTimer=setTimeout(()=>{comboEl?.classList.add('out');combo=0},1500);
 }
 function onHit(e,dead){
  let n;try{n=mobNodes.get(e)}catch{return}
  if(!n||!n.el?.isConnected||globalThis.motionBank?.visible===false)return;
  const now=performance.now(),boss=e.type==='boss';
  if(!dead){
   if(now-(lastHit.get(e)||0)<110)return;lastHit.set(e,now);
   flashEnemy(n,e,boss);
   if(live<14){const p=hitPoint(n);if(p)put('hfSpark',p[0]+(Math.random()-.5)*p[2]*.4,p[1]+(Math.random()-.5)*p[2]*.4,180,{'--s':Math.max(18,p[2]*(boss?1.1:.9))+'px'})}
   return;
  }
  const p=hitPoint(n);if(!p)return;const [x,y,w,W,H]=p;
  let dx=x-W/2,dy=y-H/2;const len=Math.hypot(dx,dy)||1;dx=dx/len;dy=dy/len;const far=boss?70:38+Math.random()*18;
  const l=L();
  // 메이플식: 하얗게 번쩍 → 살짝 튕겨 밀림 → 그 자리에 쓰러져 2~3초에 걸쳐 서서히 사라짐
  if(l&&live<40){
   const g=n.el.cloneNode(true),fall=typeof enemyReaction==='function'&&enemyReaction(n,true);
   g.className=n.el.className+' hfGhost hfCorpse';g.removeAttribute('aria-label');
   g.style.left=x+'px';g.style.top=y+'px';g.style.translate='-50% -50%';
   const ms=fall?(boss?680:420):(boss?3000:2400);
   g.style.animationDuration=ms+'ms';g.style.position='absolute';g.style.pointerEvents='none';
   if(fall){
    g.style.animation='none';g.firstElementChild.style.filter='';
    g.firstElementChild.animate(fall,{duration:ms,fill:'forwards'});
   }else{
    const side=dx<0?-1:1;
    g.style.setProperty('--dx',side*(boss?16:10)+'px');g.style.setProperty('--rot',side*(boss?10:16)+'deg');
   }
   (document.getElementById('enemies')||l).append(g);live++;setTimeout(()=>{g.remove();live--},ms+30);
  }
  put('hfRing',x,y,310,{'--s':Math.max(34,w*(boss?2.6:1.5))+'px'});
  const bits=boss?10:4,cols=['#ffe27a','#fff','#ff8a5c','#ffd54a'];
  for(let i=0;i<bits;i++){const a=Math.random()*Math.PI*2,r=(boss?46:24)+Math.random()*22;put('hfBit',x,y,430,{'--dx':Math.cos(a)*r+'px','--dy':Math.sin(a)*r+'px','--c':cols[i%4]})}
  combo=now-comboAt<1500?combo+1:1;comboAt=now;if(combo>=5)showCombo();
  pop(boss);
  try{if(now-lastVib>90||boss){lastVib=now;navigator.vibrate?.(boss?[25,30,70]:8)}}catch{}
  if(boss){
   put('hfFlash',0,0,460,{'--x':x+'px','--y':y+'px'});
   try{document.getElementById('field').animate([{translate:'0 0'},{translate:'-7px 3px'},{translate:'6px -4px'},{translate:'-5px -2px'},{translate:'4px 3px'},{translate:'-2px 1px'},{translate:'0 0'}],{duration:380,easing:'ease-out'})}catch{}
   // 줌 펀치: 보스 마무리 한 방에만, 맞은 자리 쪽으로 살짝 확대됐다 돌아옴
   try{const f=document.getElementById('field');f.style.transformOrigin=x+'px '+y+'px';f.animate([{scale:'1'},{offset:.18,scale:'1.07'},{offset:.55,scale:'1.07'},{scale:'1'}],{duration:520,easing:'ease-out'})}catch{}
  }else if(combo>=8&&combo%4===0){
   try{document.getElementById('field').animate([{translate:'0 0'},{translate:'-3px 1px'},{translate:'3px -1px'},{translate:'0 0'}],{duration:140})}catch{}
  }
 }
 const base=dealDamage;
 window.dealDamage=function(target,amount,cap){
  const loss=base.apply(this,arguments);
  try{
   if(loss>0&&target&&typeof player!=='undefined'&&player&&player.status==='live'&&!document.hidden&&!reduced()&&player.enemies.includes(target))onHit(target,!(target.hp>0));
  }catch{}
  return loss;
 };
 window.stdHitFeel={on:true};
})();
