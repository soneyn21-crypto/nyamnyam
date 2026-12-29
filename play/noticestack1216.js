// 12-16 대표 '알림이 알림을 가림 — 겹치는 거 아예 없게': 화면 위 알림(토스트·주문 띠·발견 알림·전투 띠)을
// 위에서부터 차례로 쌓아, 겹치면 아래로 내려 놓음. 오래된 토스트는 최대 3개까지만 남김.
(()=>{
 'use strict';
 const TOAST='.stdToast,.ui-toast';
 const FIELD='#prepOrder,.orderBadge,.discoveryNotice,#rareArrival:not([hidden]),.killBurst,.eliteWin,.eliteIntro,#battleMoment:not([hidden]),.fsBanner,.fusionPop,.newControl';
 const GAP=6;
 const shown=el=>{if(!el.isConnected||el.hidden)return null;const r=el.getBoundingClientRect();if(r.width<4||r.height<4)return null;const s=getComputedStyle(el);if(s.visibility==='hidden'||s.display==='none'||+s.opacity<.05&&!el.matches('.fusionPop'))return null;const dy=parseFloat(el.style.marginTop)||0;
  return {left:r.left,right:r.right,top:r.top-dy,bottom:r.bottom-dy,height:r.height}};
 const overlap=(a,b)=>a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-2&&b.top<a.bottom-2;
 function layout(){
  // 1) 토스트: 최신 3개만, 위에서부터 줄 세움
  const toasts=[...document.querySelectorAll(TOAST)];
  while(toasts.length>3)toasts.shift().remove();
  // 2) 화면 고정 알림(전장 띠 등)이 차지한 자리
  const fixed=[];
  // Subtract previous offsets, then read all bounds before writing new offsets.
  const fields=[...document.querySelectorAll(FIELD)].filter(el=>!el.closest('[hidden]'));
  const offsets=new Map([...fields,...toasts].map(el=>[el,0]));
  if(!toasts.length&&fields.length<2){fields[0]?.style.removeProperty('margin-top');return}
  for(const el of fields){const r=shown(el);if(r)fixed.push({el,r})}
  if(toasts.length){
   // During a locked solo wave, the covered hand is free of skill targets.
   const dock=document.body.dataset.turn==='fight'&&document.getElementById('drawPanel')?.getBoundingClientRect()
   const field=document.getElementById('homeScreen')?.hidden&&
    (dock?.width>=175&&dock.height>=88?dock:document.getElementById('field')?.getBoundingClientRect());
   for(const t of toasts)if(t.matches('body>.stdToast')){
    if(field?.width>100){
     t.style.setProperty('--notice-x',field.left+field.width/2+'px');
     t.style.setProperty('--notice-y',field.top+4+'px');
     t.style.setProperty('--notice-width',field.width-12+'px');
    }else for(const key of ['x','y','width'])t.style.removeProperty('--notice-'+key);
   }
  }
  const bounds=toasts.map(t=>[t,shown(t)]);
  // 전장 알림끼리 겹치면 나중 것을 아래로
  fixed.sort((a,b)=>a.r.top-b.r.top);
  for(let i=1;i<fixed.length;i++){const cur=fixed[i];let dy=0;
   for(let j=0;j<i;j++){const p=fixed[j];const moved={left:cur.r.left,right:cur.r.right,top:cur.r.top+dy,bottom:cur.r.bottom+dy};
    if(overlap(moved,p.r))dy=p.r.bottom+GAP-cur.r.top}
   if(dy>0){offsets.set(cur.el,Math.round(dy));cur.r={left:cur.r.left,right:cur.r.right,top:cur.r.top+dy,bottom:cur.r.bottom+dy}}
  }
  // 3) 토스트를 다른 알림과 서로 안 겹치게 아래로 쌓기
  let taken=fixed.map(f=>f.r);
  for(const [t,r] of bounds){if(!r)continue;let dy=0,again=true,n=0;
   while(again&&n++<8){again=false;const m={left:r.left,right:r.right,top:r.top+dy,bottom:r.bottom+dy};for(const o of taken)if(overlap(m,o)){dy=o.bottom+GAP-r.top;again=true;break}}
   if(r.bottom+dy>innerHeight-4){
    for(let y=5;y+r.height<innerHeight;y+=GAP){
     if(!taken.some(o=>overlap({left:r.left,right:r.right,top:y,bottom:y+r.height},o))){dy=y-r.top;break}
    }
   }
   if(dy!==0)offsets.set(t,Math.round(dy));
   taken.push({left:r.left,right:r.right,top:r.top+dy,bottom:r.bottom+dy})}
  for(const [el,dy] of offsets){
   if(!dy)el.style.removeProperty('margin-top');
   else if(el.style.marginTop!==dy+'px')el.style.setProperty('margin-top',dy+'px','important');
  }
 }
 let q=0;
 function update(){q=0;try{layout()}catch{}}
 // One measurement after layout. Disconnect before adjusting offsets.
 const ready=new ResizeObserver(()=>{ready.disconnect();update()});
 const kick=()=>{if(!q)q=requestAnimationFrame(()=>{
  if(globalThis.stdPower?.low)ready.observe(document.documentElement);else update();
 })};
 // Reflow only if a notice actually changes. Mobs and attack trails
 // come and go every tick and should never trigger a HUD measurement.
 const selector=TOAST+','+FIELD.replaceAll(':not([hidden])','');
 const boxes=new ResizeObserver(kick);
 const attrs=new MutationObserver(kick);
 const watched=new Set();
 function watch(){
  const current=new Set(document.querySelectorAll(selector));
  if(current.size===watched.size&&[...current].every(el=>watched.has(el)))return;
  boxes.disconnect();attrs.disconnect();watched.clear();
  for(const el of current){
   watched.add(el);boxes.observe(el);
   attrs.observe(el,{attributes:true,attributeFilter:['hidden','class']});
  }
  kick();
 }
 new MutationObserver(ms=>{
  for(const m of ms){
   if(watched.has(m.target)){kick();continue}
   for(const nodes of [m.addedNodes,m.removedNodes])for(const el of nodes){
    if(el.nodeType===1&&(el.matches(selector)||el.childElementCount&&el.querySelector(selector))){watch();return}
   }
  }
 }).observe(document.body,{childList:true,subtree:true});
 addEventListener('resize',kick);
 addEventListener('animationstart',e=>{if(watched.has(e.target))kick()});
 addEventListener('animationend',e=>{if(watched.has(e.target))kick()});
 watch();
})();
