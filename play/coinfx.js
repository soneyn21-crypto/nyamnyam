// 2026-12-13 대표: "돈 벌릴 때 짤랑 하든 뭐든 해서 돈 벌리는 기분이 들게" — 전투 코인이 늘면 금화가 코인 칸으로 날아들고 짤랑 소리 + 숫자 튐 + "+300G".
// 표시만 담당(계산·저장 안 건드림). 단위 표시는 coinunit.js 와 같은 ×100.
(()=>{
 const K=100,css=document.createElement('style');css.textContent=`
 .cfxCoin{position:fixed;z-index:60;width:22px;height:22px;pointer-events:none;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#fff7c2 0 18%,#ffd84a 38%,#e9a514 70%,#a86a00 100%);box-shadow:0 0 6px #ffd76aaa,inset 0 -2px 0 #9a5f00}
 .cfxCoin i{position:absolute;right:-4px;top:-4px;width:14px;height:14px;background:white;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}
 .cfxGain{position:fixed;z-index:61;pointer-events:none;font:900 clamp(13px,3.4dvh,19px) Kitchen,sans-serif;color:#fff3b0;
  -webkit-text-stroke:3px #6b3a00;paint-order:stroke fill;white-space:nowrap;letter-spacing:.02em}
 #coins.cfxBump{animation:cfxBump .32s cubic-bezier(.3,1.8,.5,1)}
 @keyframes cfxBump{0%{scale:1}35%{scale:1.32;color:#fff6a8;text-shadow:0 0 10px #ffd76a}100%{scale:1}}
 @media (prefers-reduced-motion:reduce){.cfxCoin{display:none}}`;document.head.append(css);
 // A payout should not invalidate unrelated HUD and lobby :has() rules.
 const payout=document.createElement('div');
 payout.style.display='contents';
 payout.setAttribute('aria-hidden','true');
 const payouts=payout.attachShadow({mode:'open'});
 payouts.append(css.cloneNode(true));
 document.body.append(payout);
 let last=null,owner=null,sndAt=0,acc=0,accT=0;
 const allowed=()=>{try{return typeof audioAllowed!=='function'||audioAllowed()}catch{return true}};
 function clink(n){const now=performance.now();if(now-sndAt<110||!allowed())return;sndAt=now;
  window.combatAudio?.play(n>=5?'coin-get':'coin-collect')}
 const pool=Array.from({length:12},()=>{
  const el=document.createElement('i');el.className='cfxCoin';el.innerHTML='<i></i>';
  el.style.left=el.style.top='-11px';
  return {el,busy:false};
 });
 const origins=[];
 function earned(s,e){
  if(s!==player||origins.length>=pool.length)return;
  const p=globalThis.enemyPaintPoint?.(e),[x,y]=pos(e.d);
  origins.push({s,x:p?.[0]&&laneWidth?p[0]/laneWidth:x/100,y:p?.[1]&&laneHeight?p[1]/laneHeight:y/100});
 }
 // HUD and lane are stationary during a wave. Avoid synchronous layout
 // in each kill burst, including reads after appending individual coins.
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let geometry,observedHud,observedLane;
 const invalidate=()=>{geometry=null};
 addEventListener('resize',invalidate);
 addEventListener('scroll',invalidate,true);
 const sizeObserver=new ResizeObserver(invalidate);
 function burst(delta){
  const hud=document.getElementById('coins');if(!hud)return;
  const measure=globalThis.nyamFrameRect||((el)=>el.getBoundingClientRect());
  const lane=document.getElementById('enemies'),now=performance.now();
  if(!lane)return;
  if(!geometry||geometry.hud!==hud||geometry.lane!==lane||now-geometry.time>5000){
   const r=measure(hud),field=measure(lane);
   if(!r.width||!field.width)return;
   if(hud!==observedHud||lane!==observedLane){
    sizeObserver.disconnect();sizeObserver.observe(hud);sizeObserver.observe(lane);
    observedHud=hud;observedLane=lane;
   }
   geometry={hud,lane,time:now,r,field,height:innerHeight};
  }
  const {r,field,height}=geometry;
  const tx=r.left+r.width/2,ty=r.top+r.height/2;
  const n=origins.length||Math.min(6,Math.ceil(Math.log2(delta+1)));
  // Batch the payout under load. Keep the actual first drop position
  // and the full amount, but animate only one representative per group.
  const dense=globalThis.stdCombatPerf?.low||owner?.enemies.length>=180;
  let launched=0;
  if(!reduced.matches)for(const slot of pool){
   if(launched>=(dense?1:n))break;
   if(slot.busy)continue;
   const i=launched++,p=origins[i],sx=field.left+field.width*(p?.x??.5),sy=field.top+field.height*(p?.y??.45);
   const c=slot.el,bend=(Math.random()-.5)*74;
   slot.busy=true;payouts.append(c);
   const dropX=sx+bend*.46,dropY=Math.min(height-14,sy+12);
   const point=(x,y,k)=>'translate('+x+'px,'+y+'px) scale('+k+')';
   const frames=[{offset:0,transform:point(sx,sy,.42)},
    {offset:.16,transform:point(sx+bend*.24,sy-29,1.04),easing:'ease-in'},
    {offset:.31,transform:point(dropX,dropY,.84)},
    {offset:.38,transform:point(dropX,dropY-3,1.1)}];
   const glint=c.firstElementChild.animate([{transform:'scale(0)'},{offset:.35,transform:'scale(0)'},
    {offset:.44,transform:'scale(1.3)'},{offset:.54,transform:'scale(0)'},{transform:'scale(0)'}],
    {duration:850,delay:i*32,fill:'both'});
   for(let j=0;j<=12;j++){
    const u=j/12,t=u*u,x=dropX+(tx-dropX)*t+bend*4*u*(1-u);
    const y=dropY+(ty-dropY)*t-4*u*(1-u)*Math.min(55,sy*.42);
    frames.push({offset:.5+.5*u,transform:point(x,y,1-.6*t)});
   }
   const a=slot.run=c.animate(frames,{duration:850,delay:i*32,fill:'both'});
   a.oncancel=()=>{glint.cancel();c.remove();slot.busy=false;slot.run=null};
   a.onremove=()=>{if(!c.isConnected)slot.busy=false};
   a.onfinish=()=>{
    c.remove();slot.busy=false;
    a.oncancel=null;a.cancel();
    glint.cancel();slot.run=null;
    if(i%3===0)clink(n);
    if(!i&&!dense)hud.animate([{transform:'scale(1)'},{transform:'scale(1.22)'},{transform:'scale(1)'}],240);
   };
  }
  if(!launched)clink(n);
  if(dense)return;
  const g=document.createElement('b');g.className='cfxGain';g.textContent='+'+(delta*K).toLocaleString('ko-KR')+'G';payouts.append(g);
  g.animate([{translate:(r.left)+'px '+(r.bottom+2)+'px',opacity:0,scale:'.7'},{offset:.2,opacity:1,scale:'1.1'},{offset:.75,opacity:1,scale:'1'},{translate:(r.left)+'px '+(r.bottom+16)+'px',opacity:0}],{duration:1100,fill:'both'}).onfinish=()=>g.remove();
 }
 function tick(){
  let s=null;try{s=player}catch{}
  if(s&&s!==owner){
   geometry=null;owner=s;last=s.coins;acc=accT=origins.length=0;
   for(const slot of pool)if(slot.busy)slot.run?.cancel();
  }
  else if(s&&typeof s.coins==='number'&&last!=null&&s.status==='live'){
   const d=s.coins-last;last=s.coins;
   if(d>0){acc+=d;if(!accT)accT=performance.now()}
   if(acc&&performance.now()-accT>140){if(!(navigator.webdriver&&!window.stdCoinFxInTest))burst(acc);origins.length=0;acc=0;accT=0}
  }
 }
 window.stdCoinFx={burst,tick,earned};
})();
